use crate::server_processes::ServerProcesses;
use iced::widget::{button, column, container, image, row, text_editor};
use iced::{ContentFit, Element, Length, Subscription, Theme, time};
use std::fs;
use std::io::{Read, Write};
use std::net::{SocketAddr, TcpStream};
use std::path::Path;
use std::process::Command;
use std::sync::mpsc::{self, Receiver, Sender};
use std::thread;
use std::time::{Duration, Instant};

const MAX_OUTPUT_CHARS: usize = 1_000_000;
const HEALTH_CHECK_INTERVAL: Duration = Duration::from_secs(3);
const GAME_SERVER_ADDR: &str = "127.0.0.1:8081";
const CADDY_ADDR: &str = "127.0.0.1:8080";
const GAME_COVER_BYTES: &[u8] = include_bytes!("../../GameCover.jpg");
const DEFAULT_WINDOW_WIDTH: f32 = 542.0;
const DEFAULT_WINDOW_HEIGHT: f32 = 771.0;

pub fn run() -> iced::Result {
    iced::application(
        "Reflasher Online Master Panel",
        MasterPanel::update,
        MasterPanel::view,
    )
    .window(iced::window::Settings {
        size: iced::Size::new(DEFAULT_WINDOW_WIDTH, DEFAULT_WINDOW_HEIGHT),
        resizable: true,
        ..Default::default()
    })
    .subscription(MasterPanel::subscription)
    .theme(|_| Theme::Dark)
    .run()
}

struct MasterPanel {
    servers: ServerProcesses,
    output: String,
    output_content: text_editor::Content,
    server_healthy: bool,
    caddy_running: bool,
    health_tx: Sender<(bool, bool)>,
    health_rx: Receiver<(bool, bool)>,
    health_checking: bool,
    last_health_check: Option<Instant>,
}

impl Default for MasterPanel {
    fn default() -> Self {
        let (health_tx, health_rx) = mpsc::channel();
        let mut panel = Self {
            servers: ServerProcesses::default(),
            output: String::new(),
            output_content: text_editor::Content::new(),
            server_healthy: false,
            caddy_running: false,
            health_tx,
            health_rx,
            health_checking: false,
            last_health_check: None,
        };
        panel.trigger_health_check();
        panel
    }
}

#[derive(Debug, Clone)]
enum Message {
    ToggleServer,
    StartClient,
    OutputAction(text_editor::Action),
    Tick,
}

impl MasterPanel {
    fn update(&mut self, message: Message) {
        match message {
            Message::ToggleServer => {
                if self.server_healthy {
                    if self.servers.is_running() {
                        self.servers.stop();
                    }
                    if let Err(error) = send_stop_request() {
                        self.append_output(&format!("Stop request failed: {error}\n"));
                    }
                    self.server_healthy = false;
                    self.append_output("Server stopped.\n");
                    self.trigger_health_check();
                } else if self.caddy_running {
                    if self.servers.is_running() {
                        self.servers.stop();
                    }
                    if let Err(error) = stop_caddy_process() {
                        self.append_output(&format!("Stop Caddy failed: {error}\n"));
                    } else {
                        self.append_output("Caddy stopped.\n");
                    }
                    self.caddy_running = false;
                    self.trigger_health_check();
                } else {
                    match self.servers.start() {
                        Ok(()) => {
                            self.append_output("Starting server on http://localhost:8080/\n");
                        }
                        Err(error) => self.append_output(&format!("{error}\n")),
                    }
                }
            }
            Message::StartClient => {
                if let Err(error) = open_browser("http://localhost:8080/") {
                    self.append_output(&format!("Could not open the browser: {error}\n"));
                }
            }
            Message::OutputAction(action) => {
                if !action.is_edit() {
                    self.output_content.perform(action);
                }
            }
            Message::Tick => {
                let lines: Vec<String> = self.servers.drain_output().collect();
                for line in lines {
                    self.append_output(&line);
                }
                if let Some(message) = self.servers.poll() {
                    self.append_output(&format!("{message}\n"));
                    self.servers.stop();
                }
                while let Ok((healthy, caddy_running)) = self.health_rx.try_recv() {
                    self.server_healthy = healthy;
                    self.caddy_running = caddy_running;
                    self.health_checking = false;
                }
                let should_check = self
                    .last_health_check
                    .map_or(true, |last| last.elapsed() >= HEALTH_CHECK_INTERVAL);
                if should_check && !self.health_checking {
                    self.trigger_health_check();
                }
            }
        }
    }

    fn trigger_health_check(&mut self) {
        self.health_checking = true;
        self.last_health_check = Some(Instant::now());
        let tx = self.health_tx.clone();
        thread::spawn(move || {
            let _ = tx.send((check_server_health(), check_caddy_running()));
        });
    }

    fn view(&self) -> Element<'_, Message> {
        let cover = image(image::Handle::from_bytes(GAME_COVER_BYTES))
            .width(Length::Fill)
            .content_fit(ContentFit::Contain);
        let server_button = if self.server_healthy {
            button("Stop Server").on_press(Message::ToggleServer)
        } else if self.servers.is_running() {
            button("Running...").style(button::secondary)
        } else if self.caddy_running {
            button("Stop Caddy").on_press(Message::ToggleServer)
        } else {
            button("Start Server").on_press(Message::ToggleServer)
        };
        let controls = row![
            server_button,
            button("Start Client").on_press(Message::StartClient),
        ]
        .spacing(10);

        let log_view = text_editor(&self.output_content)
            .font(iced::Font::MONOSPACE)
            .size(13)
            .height(Length::Fill)
            .on_action(Message::OutputAction);

        let body = column![
            controls,
            container(log_view).width(Length::Fill).height(Length::Fill)
        ]
        .spacing(12)
        .padding(12)
        .width(Length::Fill)
        .height(Length::Fill);

        column![cover, body]
            .width(Length::Fill)
            .height(Length::Fill)
            .into()
    }

    fn subscription(&self) -> Subscription<Message> {
        time::every(Duration::from_millis(100)).map(|_| Message::Tick)
    }

    fn append_output(&mut self, text: &str) {
        self.output.push_str(&text.replace("\r\n", "\n"));
        if self.output.len() > MAX_OUTPUT_CHARS {
            let drain_end = self
                .output
                .ceil_char_boundary(self.output.len() - MAX_OUTPUT_CHARS);
            self.output.drain(..drain_end);
        }
        self.output_content = text_editor::Content::with_text(&self.output);
    }
}

fn check_server_health() -> bool {
    let Ok(addr) = GAME_SERVER_ADDR.parse::<SocketAddr>() else {
        return false;
    };
    let Ok(mut stream) = TcpStream::connect_timeout(&addr, Duration::from_millis(250)) else {
        return false;
    };
    let _ = stream.set_read_timeout(Some(Duration::from_millis(250)));
    let _ = stream.set_write_timeout(Some(Duration::from_millis(250)));
    let request = format!(
        "GET /health HTTP/1.1\r\nHost: {GAME_SERVER_ADDR}\r\nConnection: close\r\n\r\n"
    );
    if stream.write_all(request.as_bytes()).is_err() {
        return false;
    }
    let mut response = [0u8; 64];
    let Ok(n) = stream.read(&mut response) else {
        return false;
    };
    let head = String::from_utf8_lossy(&response[..n]);
    head.starts_with("HTTP/1.1 200") || head.starts_with("HTTP/1.0 200")
}

fn send_stop_request() -> Result<(), String> {
    let api_key = read_env_key("server-master-api-key")
        .ok_or_else(|| "Missing server-master-api-key in .env".to_string())?;
    let addr = GAME_SERVER_ADDR
        .parse::<SocketAddr>()
        .map_err(|error| error.to_string())?;
    let mut stream = TcpStream::connect_timeout(&addr, Duration::from_millis(500))
        .map_err(|error| error.to_string())?;
    let _ = stream.set_read_timeout(Some(Duration::from_millis(500)));
    let _ = stream.set_write_timeout(Some(Duration::from_millis(500)));
    let request = format!(
        "POST /stop HTTP/1.1\r\nHost: {GAME_SERVER_ADDR}\r\nx-api-key: {api_key}\r\nContent-Length: 0\r\nConnection: close\r\n\r\n"
    );
    stream
        .write_all(request.as_bytes())
        .map_err(|error| error.to_string())?;
    let mut response = [0u8; 64];
    let _ = stream.read(&mut response);
    Ok(())
}

fn read_env_key(key: &str) -> Option<String> {
    let project = Path::new(env!("CARGO_MANIFEST_DIR")).parent()?;
    let content = fs::read_to_string(project.join(".env")).ok()?;
    for line in content.lines() {
        let trimmed = line.trim();
        if trimmed.is_empty() || trimmed.starts_with('#') {
            continue;
        }
        if let Some((k, v)) = trimmed.split_once('=')
            && k.trim() == key
        {
            return Some(v.trim().to_string());
        }
    }
    None
}

fn check_caddy_running() -> bool {
    let Ok(addr) = CADDY_ADDR.parse::<SocketAddr>() else {
        return false;
    };
    TcpStream::connect_timeout(&addr, Duration::from_millis(250)).is_ok()
}

fn stop_caddy_process() -> std::io::Result<()> {
    #[cfg(windows)]
    {
        Command::new("taskkill")
            .args(["/IM", "caddy.exe", "/F"])
            .status()?;
        Ok(())
    }
    #[cfg(not(windows))]
    {
        Command::new("pkill").arg("caddy").status()?;
        Ok(())
    }
}

fn open_browser(url: &str) -> std::io::Result<()> {
    #[cfg(windows)]
    {
        Command::new("cmd")
            .args(["/C", "start", "", url])
            .spawn()?;
        Ok(())
    }
    #[cfg(not(windows))]
    {
        Command::new("xdg-open").arg(url).spawn()?;
        Ok(())
    }
}
