import os
import shutil
import subprocess
import sys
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


def main() -> int:
    project_directory = Path(__file__).resolve().parent
    try:
        executable = find_caddy()
        print("Serving Arctica Game at http://localhost:8080/", flush=True)
        return subprocess.run(
            [executable, "file-server", "--root", str(project_directory), "--listen", "127.0.0.1:8080"],
            check=False,
        ).returncode
    except FileNotFoundError as error:
        print(error, file=sys.stderr)
        return 1
    except KeyboardInterrupt:
        return 0


if __name__ == "__main__":
    sys.exit(main())
