"""
قاعدة البيانات (sqlite3).

الاستخدام من داخل routers:
    from database import get_db
    with get_db() as db:
        row = db.execute("SELECT * FROM users WHERE email = ?", [email]).fetchone()
الحفظ يتم تلقائيًا إذا انتهت الكتلة بدون خطأ، وإلا يتراجع.

دائمًا استخدموا ? لمدخلات المستخدم، ولا تلصقوها في نص SQL.
العمودان group_name و time_window ترجعونهما للواجهة باسم group و window.
المعرّفات أرقام في القاعدة، والواجهة تتوقعها نصوصًا: str(row["id"])
"""
import os
import sqlite3
from contextlib import contextmanager
from pathlib import Path

from dotenv import load_dotenv

BASE = Path(__file__).resolve().parent
load_dotenv(BASE / ".env")
DB_PATH = os.getenv("SECUREY_DB")
if DB_PATH is None or DB_PATH == "":
    DB_PATH = str(BASE / "securey.db")

SCHEMA = """
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'client' CHECK (role IN ('client','staff','admin'))
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS services (
  id TEXT PRIMARY KEY,
  group_name TEXT NOT NULL CHECK (group_name IN ('dev','biz')),
  price INTEGER CHECK (price IS NULL OR price >= 0),
  star INTEGER NOT NULL DEFAULT 0,
  visible INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  announce_ar TEXT NOT NULL DEFAULT '',
  announce_en TEXT NOT NULL DEFAULT '',
  announce_ru TEXT NOT NULL DEFAULT '',
  contact TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS requests (
  id INTEGER PRIMARY KEY,
  owner_id INTEGER NOT NULL REFERENCES users(id),
  company TEXT NOT NULL,
  url TEXT NOT NULL,
  service TEXT NOT NULL REFERENCES services(id),
  scope TEXT NOT NULL,
  excluded TEXT NOT NULL DEFAULT '',
  time_window TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'pending_auth' CHECK (state IN
    ('pending_auth','approved','scheduled','running','review','delivered','fixing','retest','closed','stopped')),
  created TEXT NOT NULL DEFAULT (date('now','localtime'))
);
CREATE TABLE IF NOT EXISTS state_log (
  id INTEGER PRIMARY KEY,
  request_id INTEGER NOT NULL REFERENCES requests(id),
  user_id INTEGER NOT NULL REFERENCES users(id),
  state TEXT NOT NULL,
  changed_at TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);
CREATE TABLE IF NOT EXISTS findings (
  id INTEGER PRIMARY KEY,
  request_id INTEGER NOT NULL REFERENCES requests(id),
  title TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('high','med','low')),
  side TEXT NOT NULL CHECK (side IN ('def','att')),
  confidence TEXT NOT NULL CHECK (confidence IN ('high','med','low')),
  asset TEXT NOT NULL,
  evidence TEXT NOT NULL,
  fix TEXT NOT NULL,
  owner TEXT NOT NULL,
  due TEXT NOT NULL,
  review TEXT NOT NULL DEFAULT 'pending' CHECK (review IN ('pending','confirmed','rejected')),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','retest','closed'))
);
CREATE TABLE IF NOT EXISTS quotes (
  id INTEGER PRIMARY KEY,
  service TEXT NOT NULL REFERENCES services(id),
  company TEXT NOT NULL,
  email TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','contacted','closed')),
  created TEXT NOT NULL DEFAULT (date('now','localtime'))
);
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  service TEXT NOT NULL REFERENCES services(id),
  price INTEGER NOT NULL,
  company TEXT NOT NULL,
  email TEXT NOT NULL,
  created TEXT NOT NULL DEFAULT (date('now','localtime'))
);
CREATE TABLE IF NOT EXISTS ai_drafts (
  id INTEGER PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('explain','summary')),
  request_id INTEGER NOT NULL REFERENCES requests(id),
  finding_id INTEGER REFERENCES findings(id),
  content TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','approved')),
  created_by INTEGER NOT NULL REFERENCES users(id),
  approved_by INTEGER REFERENCES users(id),
  created TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);
"""

# (id, group, price, star)  السعر None يعني بالتفاوض
SERVICES = [
    ["dev_full", "dev", 2900, 1], ["web", "dev", 1200, 0], ["ios", "dev", 1500, 0],
    ["code", "dev", 900, 0], ["server", "dev", 700, 0],
    ["biz_full", "biz", None, 1], ["blue", "biz", None, 0], ["red", "biz", None, 0],
]


@contextmanager
def get_db():
    db = sqlite3.connect(DB_PATH, timeout=10)
    db.row_factory = sqlite3.Row
    db.execute("PRAGMA foreign_keys = ON")
    try:
        with db:  # commit أو rollback
            yield db
    finally:
        db.close()


def _create_account(db, prefix, role, name):
    from security import hash_password  # هنا لتفادي الاستيراد الدائري

    email = os.getenv(f"SECUREY_{prefix}_EMAIL", "").strip().lower()
    password = os.getenv(f"SECUREY_{prefix}_PASSWORD", "")
    if email == "" or password == "":
        print(f"[securey] لم يُضبط حساب {role}. راجع ملف .env.example")
        return
    row = db.execute("SELECT role FROM users WHERE email = ?", [email]).fetchone()
    if row:
        if row["role"] != role:
            print(f"[securey] البريد {email} مستخدم بدور {row['role']}، لم يُغيَّر")
        return
    if len(password) < 12:
        print(f"[securey] كلمة مرور {role} أقصر من 12 حرفًا، لم يُنشأ الحساب")
        return
    db.execute("INSERT INTO users (email, name, password_hash, role) VALUES (?, ?, ?, ?)",
               [email, name, hash_password(password), role])


def init_db():
    with get_db() as db:
        db.executescript(SCHEMA)
        db.executemany("INSERT OR IGNORE INTO services (id, group_name, price, star) VALUES (?, ?, ?, ?)", SERVICES)
        db.execute("INSERT OR IGNORE INTO settings (id, contact) VALUES (1, 'contact@securey.test')")
        _create_account(db, "ADMIN", "admin", "Admin")
        _create_account(db, "STAFF", "staff", "Staff")
