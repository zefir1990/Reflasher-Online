use crate::server_processes::ServerProcesses;
use iced::widget::{button, column, container, row, scrollable, text};
use iced::{Element, Length, Subscription, Theme, time};
use std::process::Command;
use std::time::Duration;

const MAX_OUTPUT_CHARS: usize = 1_000_000;

pub fn run() -> iced::Result {
    iced::application(
        "Reflasher Online Master Panel",
        MasterPanel::update,
        MasterPanel::view,
    )
    .subscription(MasterPanel::subscription)
    .theme(|_| Theme::Dark)
    .run()
}

#[derive(Default)]
struct MasterPanel {
    servers: ServerProcesses,
    output: String,
    running: bool,
}

#[derive(Debug, Clone)]
enum Message {
    ToggleServer,
    StartClient,
    Tick,
}

impl MasterPanel {
    fn update(&mut self, message: Message) {
        match message {
            Message::ToggleServer => {
                if self.servers.is_running() {
                    self.servers.stop();
                    self.append_output("Server stopped.\n");
                } else {
                    match self.servers.start() {
                        Ok(()) => {
                            self.append_output("Starting server on http://localhost:8080/\n");
                        }
                        Err(error) => self.append_output(&format!("{error}\n")),
                    }
                }
                self.running = self.servers.is_running();
            }
            Message::StartClient => {
                if let Err(error) = open_browser("http://localhost:8080/") {
                    self.append_output(&format!("Could not open the browser: {error}\n"));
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
                    self.running = false;
                }
            }
        }
    }

    fn view(&self) -> Element<'_, Message> {
        let server_label = if self.running {
            "Stop Server"
        } else {
            "Start Server"
        };
        let controls = row![
            button(server_label).on_press(Message::ToggleServer),
            button("Start Client").on_press(Message::StartClient),
        ]
        .spacing(10);

        let log_view = scrollable(
            container(text(&self.output).font(iced::Font::MONOSPACE).size(13))
                .width(Length::Fill)
                .padding(8),
        )
        .width(Length::Fill)
        .height(Length::Fill);

        column![controls, container(log_view).width(Length::Fill).height(Length::Fill)]
            .spacing(12)
            .padding(12)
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
