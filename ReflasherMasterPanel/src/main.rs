#[cfg(windows)]
mod panel;
#[cfg(windows)]
mod server_processes;

#[cfg(windows)]
fn main() {
    panel::run();
}

#[cfg(not(windows))]
fn main() {
    eprintln!("Reflasher Online Master Panel requires Windows.");
}
