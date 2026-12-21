import os
import shutil
import signal
import subprocess
import sys
import time
from pathlib import Path


def find_caddy() -> str:
    executable = shutil.which("caddy")
    if executable:
        return executable
    local_application_data = os.environ.get("LOCALAPPDATA")
    if local_application_data:
        installed_executable = Path(local_application_data) / "Programs" / "Caddy" / "caddy.exe"
        if installed_executable.is_file():
            return str(installed_executable)
    raise FileNotFoundError("Caddy was not found. Install it or add it to PATH.")


def stop_process(process: subprocess.Popen) -> None:
    if process.poll() is not None:
        return
    if os.name == "nt":
        subprocess.run(
            ["taskkill", "/PID", str(process.pid), "/T", "/F"],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            check=False,
        )
    else:
        try:
            os.killpg(process.pid, signal.SIGTERM)
        except ProcessLookupError:
            return
    try:
        process.wait(timeout=5)
    except subprocess.TimeoutExpired:
        process.kill()
        process.wait()


def main() -> int:
    project_directory = Path(__file__).resolve().parent
    processes: list[subprocess.Popen] = []
    try:
        caddy_executable = find_caddy()
        cargo_executable = shutil.which("cargo")
        if not cargo_executable:
            raise FileNotFoundError("Cargo was not found. Install Rust or add Cargo to PATH.")
        process_options = {
            "cwd": project_directory,
            "creationflags": subprocess.CREATE_NEW_PROCESS_GROUP if os.name == "nt" else 0,
            "start_new_session": os.name != "nt",
        }
        processes.append(subprocess.Popen(
            [cargo_executable, "run", "--manifest-path", "rust-server/Cargo.toml"],
            **process_options,
        ))
        processes.append(subprocess.Popen(
            [caddy_executable, "file-server", "--root", str(project_directory), "--listen", "127.0.0.1:8080"],
            **process_options,
        ))
        print("Serving Arctica Game at http://localhost:8080/", flush=True)
        print("Starting the Rust game server on port 8081.", flush=True)
        while True:
            for process in processes:
                exit_code = process.poll()
                if exit_code is not None:
                    return exit_code
            time.sleep(0.2)
    except OSError as error:
        print(error, file=sys.stderr)
        return 1
    except KeyboardInterrupt:
        return 0
    finally:
        for process in reversed(processes):
            stop_process(process)


if __name__ == "__main__":
    sys.exit(main())
