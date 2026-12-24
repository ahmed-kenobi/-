"""
كلمات المرور والجلسات والصلاحيات.

الاستخدام من داخل routers:
    from fastapi import Depends
    from security import current_user, require_staff, require_admin

    @router.get("/me")
    def me(user = Depends(current_user)):
        return public_user(user)
"""
import hashlib
import os
import secrets
import time

from fastapi import HTTPException, Request, Response
from pwdlib import PasswordHash

from database import get_db

COOKIE = "securey_session"
SESSION_SECONDS = 8 * 60 * 60
HTTPS = os.getenv("SECUREY_HTTPS") == "1"

_hasher = PasswordHash.recommended()  # Argon2
_dummy_hash = _hasher.hash(secrets.token_urlsafe(16))
_attempts = {}


def hash_password(password):
    return _hasher.hash(password)


def verify_password(password, password_hash):
    """مرروا None إذا البريد غير موجود: يأخذ نفس الوقت تقريبًا فلا ينكشف وجود الحساب."""
    if password_hash is None:
        # نتحقق من بصمة وهمية فقط حتى ياخذ نفس الوقت، والنتيجة دائمًا False
        _hasher.verify(password, _dummy_hash)
        return False
    return _hasher.verify(password, password_hash)


def rate_limit(key, limit=5, seconds=300):
    """مثال: rate_limit("login:" + request.client.host)
    يُحفظ في الذاكرة، فيتصفّر مع إعادة تشغيل الخادم."""
    now = time.time()
    recent = []
    for t in _attempts.get(key, []):
        if now - t < seconds:
            recent.append(t)
    if len(recent) >= limit:
        _attempts[key] = recent
        raise HTTPException(status_code=429, detail="e_generic")
    recent.append(now)
    _attempts[key] = recent


def _digest(token):
    return hashlib.sha256(token.encode()).hexdigest()


def create_session(response, user_id):
    token = secrets.token_urlsafe(32)
    now = int(time.time())
    with get_db() as db:
        db.execute("DELETE FROM sessions WHERE expires_at <= ?", [now])
        db.execute("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)",
                   [_digest(token), user_id, now + SESSION_SECONDS])
    response.set_cookie(COOKIE, token, max_age=SESSION_SECONDS, httponly=True,
                        samesite="strict", secure=HTTPS)


def end_session(request, response):
    token = request.cookies.get(COOKIE)
    if token:
        with get_db() as db:
            db.execute("DELETE FROM sessions WHERE token_hash = ?", [_digest(token)])
    response.delete_cookie(COOKIE, httponly=True, samesite="strict", secure=HTTPS)


def current_user(request: Request):
    token = request.cookies.get(COOKIE)
    if token:
        with get_db() as db:
            row = db.execute(
                "SELECT u.id, u.email, u.name, u.role FROM sessions s JOIN users u ON u.id = s.user_id "
                "WHERE s.token_hash = ? AND s.expires_at > ?", [_digest(token), int(time.time())]).fetchone()
        if row:
            return {"id": row["id"], "email": row["email"], "name": row["name"], "role": row["role"]}
    raise HTTPException(status_code=401, detail="e_auth")


def public_user(user):
    """الشكل الذي تتوقعه الواجهة. لا ترجعوا صف المستخدم كاملًا."""
    return {"email": user["email"], "name": user["name"], "role": user["role"]}


def require_staff(request: Request):
    user = current_user(request)
    if user["role"] not in ["staff", "admin"]:
        raise HTTPException(status_code=403, detail="e_role")
    return user


def require_admin(request: Request):
    user = current_user(request)
    if user["role"] != "admin":
        raise HTTPException(status_code=403, detail="e_role")
    return user
