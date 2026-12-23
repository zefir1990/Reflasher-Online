#![windows_subsystem = "windows"]

mod panel;
mod server_processes;

fn main() -> iced::Result {
    panel::run()
}
