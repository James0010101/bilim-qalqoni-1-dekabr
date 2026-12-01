import hashlib
import hmac
import io
import json
import mimetypes
import os
import secrets
import socket
import sqlite3
import time
from datetime import datetime
from http import cookies
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side

BASE_DIR = Path(__file__).resolve().parent
PUBLIC_DIR = BASE_DIR / "public"
DB_PATH = BASE_DIR / "results.db"

ADMIN_USER = "Admin"
ADMIN_PASS = "admin090"
SECRET_KEY = secrets.token_bytes(32)
SESSION_TTL_SECONDS = 12 * 3600

VALID_CLASSES = {
    f"{grade}-{letter}"
    for grade in range(7, 12)
    for letter in ("A", "B")
} | {"Ustoz"}
TOTAL_QUESTIONS = 15


def init_db() -> None:
    """Initialize SQLite database and results table."""
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS results (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                first_name TEXT NOT NULL,
                last_name TEXT NOT NULL,
                classroom TEXT NOT NULL,
                score INTEGER NOT NULL,
                total INTEGER NOT NULL,
                percent INTEGER NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.commit()


def create_token(username: str) -> str:
    """Create an HMAC-signed session token."""
    exp = int(time.time()) + SESSION_TTL_SECONDS
    payload = f"{username}:{exp}".encode("utf-8")
    sig = hmac.new(SECRET_KEY, payload, hashlib.sha256).hexdigest()
    return f"{username}:{exp}:{sig}"


def verify_token(token: str | None) -> bool:
    """Verify HMAC-signed session token and expiration."""
    if not token:
        return False
    parts = token.split(":")
    if len(parts) != 3:
        return False
    username, exp_str, sig = parts
    if username != ADMIN_USER:
        return False
    try:
        exp = int(exp_str)
    except ValueError:
        return False
    if exp < int(time.time()):
        return False
    expected_sig = hmac.new(
        SECRET_KEY, f"{username}:{exp}".encode("utf-8"), hashlib.sha256
    ).hexdigest()
    return hmac.compare_digest(sig, expected_sig)


def query_results(classroom: str = "", search: str = "") -> list[dict]:
    """Fetch quiz results ordered by newest first, with optional filters."""
    sql = (
        "SELECT id, first_name, last_name, classroom, score, total, percent, created_at "
        "FROM results WHERE 1=1"
    )
    params: list = []
    if classroom and classroom in VALID_CLASSES:
        sql += " AND classroom = ?"
        params.append(classroom)
    if search:
        like = f"%{search.strip()}%"
        sql += " AND (first_name LIKE ? OR last_name LIKE ?)"
        params.extend([like, like])
    sql += " ORDER BY id DESC"

    with sqlite3.connect(DB_PATH) as conn:
        conn.row_factory = sqlite3.Row
        rows = conn.execute(sql, params).fetchall()
    return [dict(r) for r in rows]


def build_excel(rows: list[dict]) -> bytes:
    """Generate a styled .xlsx workbook from quiz results."""
    wb = Workbook()
    ws = wb.active
    ws.title = "Natijalar"

    headers = [
        "№",
        "Ism",
        "Familiya",
        "Sinf",
        "To‘g‘ri javoblar",
        "Jami savollar",
        "Foiz (%)",
        "Sana va vaqt",
    ]

    header_fill = PatternFill(start_color="18181B", end_color="18181B", fill_type="solid")
    header_font = Font(name="Calibri", size=11, bold=True, color="FFFFFF")
    body_font = Font(name="Calibri", size=11, color="111827")
    thin_side = Side(style="thin", color="D4D4D8")
    cell_border = Border(left=thin_side, right=thin_side, top=thin_side, bottom=thin_side)

    ws.append(headers)
    for col_idx in range(1, len(headers) + 1):
        cell = ws.cell(row=1, column=col_idx)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal="center", vertical="center")
        cell.border = cell_border
    ws.row_dimensions[1].height = 26

    for idx, row in enumerate(rows, start=1):
        ws.append(
            [
                idx,
                row["first_name"],
                row["last_name"],
                row["classroom"],
                row["score"],
                row["total"],
                row["percent"],
                row["created_at"],
            ]
        )
        r_idx = idx + 1
        ws.row_dimensions[r_idx].height = 20
        for c_idx in range(1, len(headers) + 1):
            c = ws.cell(row=r_idx, column=c_idx)
            c.font = body_font
            c.border = cell_border
            c.alignment = Alignment(
                horizontal="center" if c_idx in (1, 4, 5, 6, 7, 8) else "left",
                vertical="center",
            )

    widths = [6, 20, 22, 10, 18, 16, 12, 22]
    for i, w in enumerate(widths, start=1):
        col_letter = ws.cell(row=1, column=i).column_letter
        ws.column_dimensions[col_letter].width = w

    ws.freeze_panes = "A2"
    buf = io.BytesIO()
    wb.save(buf)
    return buf.getvalue()


class QuizHandler(BaseHTTPRequestHandler):
    server_version = "BilimQalqoni/1.0"

    def log_message(self, format: str, *args) -> None:
        # Compact server log
        print(f"[{datetime.now().strftime('%H:%M:%S')}] {self.address_string()} - {format % args}")

    def _send_json(self, status: int, data: dict, extra_headers: dict | None = None) -> None:
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        if extra_headers:
            for k, v in extra_headers.items():
                self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def _read_json(self) -> dict | None:
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            return None
        if length <= 0 or length > 65536:
            return None
        raw = self.rfile.read(length)
        try:
            data = json.loads(raw.decode("utf-8"))
            return data if isinstance(data, dict) else None
        except (UnicodeDecodeError, json.JSONDecodeError):
            return None

    def _is_admin(self) -> bool:
        auth = self.headers.get("Authorization", "")
        if auth.startswith("Bearer ") and verify_token(auth[7:].strip()):
            return True
        cookie_hdr = self.headers.get("Cookie", "")
        if cookie_hdr:
            c = cookies.SimpleCookie()
            try:
                c.load(cookie_hdr)
            except cookies.CookieError:
                return False
            morsel = c.get("admin_session")
            if morsel and verify_token(morsel.value):
                return True
        return False

    def _serve_file(self, rel_path: str) -> None:
        if rel_path in ("", "/", "/spid.html"):
            rel_path = "index.html"
        elif rel_path == "/admin":
            rel_path = "admin.html"
        else:
            rel_path = rel_path.lstrip("/")

        target = (PUBLIC_DIR / rel_path).resolve()
        if not str(target).startswith(str(PUBLIC_DIR.resolve())) or not target.is_file():
            self.send_error(404, "Not Found")
            return

        ctype, _ = mimetypes.guess_type(str(target))
        if not ctype:
            ctype = "application/octet-stream"
        if ctype.startswith("text/") or ctype in ("application/javascript", "application/json"):
            ctype = f"{ctype}; charset=utf-8"

        data = target.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_OPTIONS(self) -> None:
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path

        if path == "/api/admin/me":
            if not self._is_admin():
                self._send_json(401, {"ok": False, "error": "Ruxsat yo‘q"})
                return
            self._send_json(200, {"ok": True, "username": ADMIN_USER})
            return

        if path == "/api/admin/results":
            if not self._is_admin():
                self._send_json(401, {"ok": False, "error": "Ruxsat yo‘q"})
                return
            qs = parse_qs(parsed.query)
            classroom = qs.get("classroom", [""])[0]
            search = qs.get("q", [""])[0]
            rows = query_results(classroom=classroom, search=search)
            self._send_json(200, {"ok": True, "results": rows})
            return

        if path == "/api/admin/export":
            if not self._is_admin():
                self._send_json(401, {"ok": False, "error": "Ruxsat yo‘q"})
                return
            qs = parse_qs(parsed.query)
            classroom = qs.get("classroom", [""])[0]
            search = qs.get("q", [""])[0]
            rows = query_results(classroom=classroom, search=search)
            xlsx_bytes = build_excel(rows)
            filename = f"bilim_qalqoni_{classroom or 'barcha'}.xlsx"
            self.send_response(200)
            self.send_header(
                "Content-Type",
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            )
            self.send_header("Content-Disposition", f'attachment; filename="{filename}"')
            self.send_header("Content-Length", str(len(xlsx_bytes)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(xlsx_bytes)
            return

        self._serve_file(path)

    def do_POST(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path

        if path == "/api/results":
            data = self._read_json()
            if not data:
                self._send_json(400, {"ok": False, "error": "Noto‘g‘ri ma’lumot"})
                return
            first_name = str(data.get("firstName", "")).strip()[:60]
            last_name = str(data.get("lastName", "")).strip()[:60]
            classroom = str(data.get("classroom", "")).strip()
            try:
                score = int(data.get("score", -1))
            except (TypeError, ValueError):
                score = -1

            if not first_name or not last_name:
                self._send_json(400, {"ok": False, "error": "Ism va familiya majburiy"})
                return
            if classroom not in VALID_CLASSES:
                self._send_json(400, {"ok": False, "error": "Sinf noto‘g‘ri tanlangan"})
                return
            if score < 0 or score > TOTAL_QUESTIONS:
                self._send_json(400, {"ok": False, "error": "Ball noto‘g‘ri"})
                return

            percent = round((score / TOTAL_QUESTIONS) * 100)
            created_at = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            with sqlite3.connect(DB_PATH) as conn:
                cur = conn.execute(
                    """
                    INSERT INTO results (first_name, last_name, classroom, score, total, percent, created_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                    """,
                    (first_name, last_name, classroom, score, TOTAL_QUESTIONS, percent, created_at),
                )
                conn.commit()
                new_id = cur.lastrowid

            self._send_json(
                201,
                {"ok": True, "id": new_id},
                extra_headers={"Access-Control-Allow-Origin": "*"},
            )
            return

        if path == "/api/admin/login":
            data = self._read_json()
            if not data:
                self._send_json(400, {"ok": False, "error": "Ma’lumot yuborilmadi"})
                return
            username = str(data.get("username", ""))
            password = str(data.get("password", ""))
            if hmac.compare_digest(username, ADMIN_USER) and hmac.compare_digest(
                password, ADMIN_PASS
            ):
                token = create_token(ADMIN_USER)
                self._send_json(
                    200,
                    {"ok": True, "username": ADMIN_USER},
                    extra_headers={
                        "Set-Cookie": f"admin_session={token}; Path=/; HttpOnly; SameSite=Lax; Max-Age={SESSION_TTL_SECONDS}"
                    },
                )
                return
            self._send_json(401, {"ok": False, "error": "Login yoki parol noto‘g‘ri"})
            return

        if path == "/api/admin/logout":
            self._send_json(
                200,
                {"ok": True},
                extra_headers={
                    "Set-Cookie": "admin_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0"
                },
            )
            return

        self.send_error(404, "Not Found")

    def do_DELETE(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path
        if path.startswith("/api/admin/results/"):
            if not self._is_admin():
                self._send_json(401, {"ok": False, "error": "Ruxsat yo‘q"})
                return
            id_part = path.split("/")[-1]
            try:
                row_id = int(id_part)
            except ValueError:
                self._send_json(400, {"ok": False, "error": "Noto‘g‘ri ID"})
                return
            with sqlite3.connect(DB_PATH) as conn:
                conn.execute("DELETE FROM results WHERE id = ?", (row_id,))
                conn.commit()
            self._send_json(200, {"ok": True})
            return
        self.send_error(404, "Not Found")


def get_local_ip() -> str:
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except OSError:
        return "127.0.0.1"


def main() -> None:
    init_db()
    port = int(os.environ.get("PORT", "8000"))
    server = ThreadingHTTPServer(("0.0.0.0", port), QuizHandler)
    local_ip = get_local_ip()
    print("=" * 52)
    print("  BILIM QALQONI — 1-dekabr Viktorina Serveri")
    print(f"  Lokal manzil : http://localhost:{port}")
    print(f"  Tarmoq manzil: http://{local_ip}:{port}")
    print(f"  Admin panel  : http://localhost:{port}/admin")
    print("=" * 52)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer to‘xtatildi.")
        server.server_close()


if __name__ == "__main__":
    main()

