import json
import mimetypes
import hashlib
import hmac
import secrets
import shutil
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlparse


PORT = 3001
ROOT_DIR = Path(__file__).resolve().parent
DEFAULT_DATA_FILE = ROOT_DIR / "data" / "products.json"
DATA_LOCATION_FILE = ROOT_DIR / "data-location.txt"
AUTH_FILE = ROOT_DIR / "auth.json"
DEFAULT_PASSWORD = "salon123"
SESSION_COOKIE_NAME = "python_arranger_session"
SESSION_SECONDS = 8 * 60 * 60
ACTIVE_SESSIONS = {}

STARTER_STATE = {
    "activeFolderId": "folder-hair-products",
    "editingProductId": None,
    "folders": [
        {
            "id": "folder-hair-products",
            "name": "Hair Products",
            "products": [
                {
                    "id": "product-edge-control",
                    "name": "Edge Control Gel",
                    "price": 6.5,
                    "description": "Strong hold gel for smooth hairline styling.",
                    "image": "",
                    "details": [
                        {"id": "detail-size", "label": "Size", "value": "100 ml"},
                        {"id": "detail-stock", "label": "Stock", "value": "18"},
                    ],
                }
            ],
        },
        {
            "id": "folder-nail-products",
            "name": "Nail Products",
            "products": [
                {
                    "id": "product-gel-polish",
                    "name": "Gel Polish",
                    "price": 8,
                    "description": "Glossy polish with a salon-ready finish.",
                    "image": "",
                    "details": [
                        {"id": "detail-colour", "label": "Colour", "value": "Ruby red"},
                        {"id": "detail-finish", "label": "Finish", "value": "Gloss"},
                    ],
                }
            ],
        },
    ],
}


def ensure_data_file():
    data_file = get_data_file()
    data_file.parent.mkdir(parents=True, exist_ok=True)

    if not data_file.exists():
        data_file.write_text(json.dumps(STARTER_STATE, indent=2), encoding="utf-8")


def ensure_auth_file():
    if AUTH_FILE.exists():
        return

    password_hash = hash_password(DEFAULT_PASSWORD)
    AUTH_FILE.write_text(json.dumps(password_hash, indent=2), encoding="utf-8")


def hash_password(password):
    salt = secrets.token_hex(16)
    iterations = 250000
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), iterations)
    return {
        "salt": salt,
        "iterations": iterations,
        "hash": digest.hex(),
    }


def verify_password(password):
    ensure_auth_file()
    auth_data = json.loads(AUTH_FILE.read_text(encoding="utf-8"))
    expected_hash = auth_data.get("hash", "")
    salt = auth_data.get("salt", "")
    iterations = int(auth_data.get("iterations", 250000))
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), iterations)
    return hmac.compare_digest(digest.hex(), expected_hash)


def get_data_file():
    if not DATA_LOCATION_FILE.exists():
        DATA_LOCATION_FILE.write_text(str(DEFAULT_DATA_FILE), encoding="utf-8")
        return DEFAULT_DATA_FILE

    configured_path = DATA_LOCATION_FILE.read_text(encoding="utf-8").strip()

    if not configured_path:
        return DEFAULT_DATA_FILE

    data_file = Path(configured_path).expanduser()

    if not data_file.is_absolute():
        return ROOT_DIR / data_file

    return data_file


def make_backup(data_file):
    if not data_file.exists():
        return

    backup_dir = data_file.parent / "backups"
    backup_dir.mkdir(parents=True, exist_ok=True)
    timestamp = time.strftime("%Y%m%d-%H%M%S")
    backup_file = backup_dir / f"{data_file.stem}-{timestamp}{data_file.suffix}"
    shutil.copy2(data_file, backup_file)

    backups = sorted(backup_dir.glob(f"{data_file.stem}-*{data_file.suffix}"))
    for old_backup in backups[:-10]:
        old_backup.unlink(missing_ok=True)


def save_state_safely(state):
    data_file = get_data_file()
    data_file.parent.mkdir(parents=True, exist_ok=True)
    make_backup(data_file)
    data_file.write_text(json.dumps(state, indent=2), encoding="utf-8")


def validate_state(state):
    if not isinstance(state, dict):
        raise ValueError("Invalid product data.")

    folders = state.get("folders")
    if not isinstance(folders, list):
        raise ValueError("Invalid product data.")

    for folder in folders:
        if not isinstance(folder, dict):
            raise ValueError("Invalid folder data.")
        if not isinstance(folder.get("products", []), list):
            raise ValueError("Invalid product list.")


def is_safe_path(path):
    try:
        path.resolve().relative_to(ROOT_DIR)
        return True
    except ValueError:
        return False


class ProductArrangerHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        parsed_url = urlparse(self.path)

        if parsed_url.path == "/api/state":
            if not self.require_auth():
                return
            self.send_state()
            return

        if parsed_url.path == "/api/auth/status":
            self.send_json({"authenticated": self.is_authenticated()})
            return

        self.send_static_file(parsed_url.path)

    def do_POST(self):
        parsed_url = urlparse(self.path)

        if parsed_url.path == "/api/auth/login":
            self.login()
            return

        if parsed_url.path == "/api/auth/logout":
            self.logout()
            return

        self.send_json({"ok": False, "message": "Not found"}, status=404)

    def do_PUT(self):
        parsed_url = urlparse(self.path)

        if parsed_url.path != "/api/state":
            self.send_json({"ok": False, "message": "Not found"}, status=404)
            return

        if not self.require_auth():
            return

        try:
            content_length = int(self.headers.get("Content-Length", "0"))

            if content_length > 25 * 1024 * 1024:
                raise ValueError("Request body is too large.")

            body = self.rfile.read(content_length).decode("utf-8")
            state = json.loads(body)
            validate_state(state)

            save_state_safely(state)
            self.send_json({"ok": True})
        except (json.JSONDecodeError, UnicodeDecodeError, ValueError) as error:
            self.send_json({"ok": False, "message": str(error)}, status=400)
        except OSError as error:
            self.send_json({"ok": False, "message": f"Could not save product data: {error}"}, status=500)

    def send_state(self):
        ensure_data_file()
        state = json.loads(get_data_file().read_text(encoding="utf-8"))
        self.send_json(state)

    def login(self):
        try:
            content_length = int(self.headers.get("Content-Length", "0"))
            body = self.rfile.read(content_length).decode("utf-8")
            payload = json.loads(body)
            password = str(payload.get("password", ""))

            if not verify_password(password):
                self.send_json({"ok": False, "message": "Incorrect password."}, status=401)
                return

            token = secrets.token_urlsafe(32)
            ACTIVE_SESSIONS[token] = time.time() + SESSION_SECONDS
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Set-Cookie", f"{SESSION_COOKIE_NAME}={token}; HttpOnly; SameSite=Strict; Path=/")
            self.end_headers()
            self.wfile.write(json.dumps({"ok": True}).encode("utf-8"))
        except (json.JSONDecodeError, UnicodeDecodeError, ValueError):
            self.send_json({"ok": False, "message": "Invalid login request."}, status=400)

    def logout(self):
        token = self.get_session_token()
        if token:
            ACTIVE_SESSIONS.pop(token, None)

        self.send_response(200)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Set-Cookie", f"{SESSION_COOKIE_NAME}=; Max-Age=0; HttpOnly; SameSite=Strict; Path=/")
        self.end_headers()
        self.wfile.write(json.dumps({"ok": True}).encode("utf-8"))

    def get_session_token(self):
        cookies = self.headers.get("Cookie", "")
        for cookie in cookies.split(";"):
            name, _, value = cookie.strip().partition("=")
            if name == SESSION_COOKIE_NAME:
                return value
        return ""

    def is_authenticated(self):
        token = self.get_session_token()
        expires_at = ACTIVE_SESSIONS.get(token)

        if not token or not expires_at:
            return False

        if expires_at < time.time():
            ACTIVE_SESSIONS.pop(token, None)
            return False

        return True

    def require_auth(self):
        if self.is_authenticated():
            return True

        self.send_json({"ok": False, "message": "Login required."}, status=401)
        return False

    def send_static_file(self, request_path):
        requested_path = "/index.html" if request_path == "/" else request_path
        file_path = ROOT_DIR / unquote(requested_path).lstrip("/")

        if not is_safe_path(file_path) or not file_path.is_file():
            self.send_error(404, "Not found")
            return

        content_type = mimetypes.guess_type(file_path)[0] or "application/octet-stream"
        data = file_path.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def send_json(self, payload, status=200):
        data = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)


if __name__ == "__main__":
    ensure_data_file()
    ensure_auth_file()
    server = ThreadingHTTPServer(("localhost", PORT), ProductArrangerHandler)
    print(f"Python Arranger is running at http://localhost:{PORT}")
    print(f"Product data is stored in {get_data_file()}")
    print(f"Default password is {DEFAULT_PASSWORD}. Change it with change-password.bat.")
    server.serve_forever()
