from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import BaseModel
import sqlite3

from database import get_db
from security import (
    hash_password, verify_password, create_session, end_session,
    current_user, public_user, rate_limit,
)

router = APIRouter()


class Register_data(BaseModel):
    email: str
    password: str
    name: str

@router.post("/auth/register")
def register(RegisterIn: Register_data, response: Response):
    email = RegisterIn.email.lower().strip()
    password = RegisterIn.password
    name = RegisterIn.name.strip()
    if len(password) < 8 or password == "" or email == "" or name == "":
        raise HTTPException(status_code=422, detail="e_fill")
    with get_db() as db:
        rows = db.execute("SELECT id FROM users WHERE email = ?", [email]).fetchall()

    if len(rows) > 0:
        raise HTTPException(status_code=403, detail="e_creds")
    password_hash = hash_password(password)
    try:
        with get_db() as db:
            cur = db.execute(
                "INSERT INTO users (email, name, password_hash, role) VALUES (?, ?, ?, ?)",
                [email, name, password_hash, "client"],
            )
            user_id = cur.lastrowid
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=403, detail="e_creds")
    create_session(response, user_id)
    return public_user({"email": email, "name": name, "role": "client"})

def get_verified_user(email, password):
    with get_db() as db:
        row = db.execute(
            "SELECT id, email, name, password_hash, role FROM users WHERE email = ?",
            [email],
        ).fetchone()

    if row is None:
        stored = None
    else:
        stored = row["password_hash"]

    if not verify_password(password, stored):
        raise HTTPException(status_code=403, detail="e_creds")

    return row


class login_data(BaseModel):
    email: str
    password: str
@router.post("/auth/login")
def login(loginIn: login_data, request: Request, response: Response):
    email = loginIn.email.strip().lower()
    password = loginIn.password
    rate_limit("login:" + request.client.host)
    row = get_verified_user(email, password)
    create_session(response, row["id"])
    return public_user(row)


@router.post("/admin/login")
def admin_login(loginIn: login_data, request: Request, response: Response):
    email = loginIn.email.strip().lower()
    password = loginIn.password
    rate_limit("admin_login:" + request.client.host)
    row = get_verified_user(email, password)
    if row["role"] != "admin":
        raise HTTPException(status_code=403, detail="e_creds")
    create_session(response, row["id"])
    return public_user(row)


@router.post("/auth/logout")
def logout(request: Request, response: Response):
    end_session(request, response)
    return {}


@router.get("/me")
def me(user = Depends(current_user)):
    return public_user(user)
