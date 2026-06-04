import getpass
import json
from pathlib import Path

from server import AUTH_FILE, hash_password


def main():
    print("Python Arranger password setup")
    print()
    password = getpass.getpass("New password: ")
    confirm = getpass.getpass("Confirm password: ")

    if not password:
        print("Password was not changed because it was blank.")
        return

    if password != confirm:
        print("Password was not changed because the entries did not match.")
        return

    AUTH_FILE.write_text(json.dumps(hash_password(password), indent=2), encoding="utf-8")
    print(f"Password updated in {Path(AUTH_FILE).resolve()}")


if __name__ == "__main__":
    main()
