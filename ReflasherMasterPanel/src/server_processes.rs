use std::env;
use std::io::{BufRead, BufReader, Read};
use std::os::windows::process::CommandExt;
use std::path::{Path, PathBuf};
use std::process::{Child, Command, Stdio};
use std::sync::mpsc::{self, Receiver, Sender};
use std::thread;

const CREATE_NO_WINDOW: u32 = 0x08000000;

pub struct ServerProcesses {
    children: Vec<Child>,
    output: Receiver<String>,
    sender: Sender<String>,
}

impl Default for ServerProcesses {
    fn default() -> Self {
        let (sender, output) = mpsc::channel();
        Self {
            children: Vec::new(),
            output,
            sender,
        }
    }
}

impl ServerProcesses {
    pub fn start(&mut self) -> Result<(), String> {
        let project = project_directory();
        let caddy = find_caddy().ok_or("Caddy was not found. Install Caddy or add it to PATH.")?;
        let mut game_server = Command::new("cargo");
        game_server.args(["run", "--manifest-path", "rust-server/Cargo.toml"]);
        let mut file_server = Command::new(caddy);
        file_server
            .args(["file-server", "--root"])
            .arg(&project)
            .args(["--listen", "127.0.0.1:8080"]);
        let result = self
            .spawn(game_server, &project, "Game server")
            .and_then(|()| self.spawn(file_server, &project, "Caddy"));
        if result.is_err() {
            self.stop();
        }
        result
    }

    fn spawn(
        &mut self,
        mut command: Command,
        directory: &Path,
        name: &'static str,
    ) -> Result<(), String> {
        let mut child = command
            .current_dir(directory)
            .creation_flags(CREATE_NO_WINDOW)
            .stdin(Stdio::null())
            .stdout(Stdio::piped())
            .stderr(Stdio::piped())
            .spawn()
            .map_err(|error| format!("{name}: {error}"))?;
        if let Some(output) = child.stdout.take() {
            forward_output(output, self.sender.clone(), name);
        }
        if let Some(output) = child.stderr.take() {
            forward_output(output, self.sender.clone(), name);
        }
        self.children.push(child);
        Ok(())
    }

    pub fn is_running(&self) -> bool {
        !self.children.is_empty()
    }

    pub fn poll(&mut self) -> Option<String> {
        for child in &mut self.children {
            if let Ok(Some(status)) = child.try_wait() {
                return Some(format!("A server process exited with {status}."));
            }
        }
        None
    }

    pub fn drain_output(&self) -> impl Iterator<Item = String> + '_ {
        self.output.try_iter()
    }

    pub fn stop(&mut self) {
        for child in self.children.iter_mut().rev() {
            let _ = Command::new("taskkill")
                .args(["/PID", &child.id().to_string(), "/T", "/F"])
                .creation_flags(CREATE_NO_WINDOW)
                .stdout(Stdio::null())
                .stderr(Stdio::null())
                .status();
            let _ = child.kill();
            let _ = child.wait();
        }
        self.children.clear();
    }
}

impl Drop for ServerProcesses {
    fn drop(&mut self) {
        self.stop();
    }
}

fn forward_output(output: impl Read + Send + 'static, sender: Sender<String>, name: &'static str) {
    thread::spawn(move || {
        for line in BufReader::new(output).lines().map_while(Result::ok) {
            if sender.send(format!("[{name}] {line}\r\n")).is_err() {
                break;
            }
        }
    });
}

fn project_directory() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR"))
        .parent()
        .expect("Panel must be inside the project")
        .to_path_buf()
}

fn find_caddy() -> Option<PathBuf> {
    let executable = env::var_os("PATH")
        .into_iter()
        .flat_map(|paths| env::split_paths(&paths).collect::<Vec<_>>())
        .map(|directory| directory.join("caddy.exe"))
        .find(|path| path.is_file());
    executable.or_else(|| {
        let path = PathBuf::from(env::var_os("LOCALAPPDATA")?).join("Programs/Caddy/caddy.exe");
        path.is_file().then_some(path)
    })
}
