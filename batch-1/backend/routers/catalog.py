from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel

from database import get_db
from security import current_user, rate_limit

router = APIRouter()


class QuoteIn(BaseModel):
    service: str
    company: str
    email: str
    details: str = ""


class OrderIn(BaseModel):
    service: str
    company: str
    email: str


@router.get("/catalog")
def catalog():
    with get_db() as db:
        rows = db.execute(
            "SELECT id, group_name, price, star, visible FROM services WHERE visible = 1"
        ).fetchall()

    services = []
    for row in rows:
        services.append({
            "id": row["id"],
            "group": row["group_name"],
            "price": row["price"],
            "star": bool(row["star"]),
            "visible": bool(row["visible"]),
        })

    with get_db() as db:
        setting = db.execute(
            "SELECT announce_ar, announce_en, announce_ru, contact FROM settings WHERE id = 1"
        ).fetchone()

    return {
        "services": services,
        "settings": {
            "announce": [setting["announce_ar"], setting["announce_en"], setting["announce_ru"]],
            "contact": setting["contact"],
        },
    }


@router.post("/quotes")
def create_quote(data: QuoteIn, request: Request):

    rate_limit("quote:" + request.client.host)

    company = data.company.strip()
    email = data.email.strip().lower()
    details = data.details.strip()

    if company == "" or email == "":
        raise HTTPException(status_code=422, detail="e_fill")
    if len(company) > 100 or len(email) > 100 or len(details) > 2000:
        raise HTTPException(status_code=422, detail="e_fill")

    with get_db() as db:
        found = db.execute("SELECT id FROM services WHERE id = ?", [data.service]).fetchone()
        if found is None:
            raise HTTPException(status_code=400, detail="e_missing")

        db.execute(
            "INSERT INTO quotes (service, company, email, details) VALUES (?, ?, ?, ?)",
            [data.service, company, email, details],
        )

    return {}


@router.post("/orders")
def create_order(data: OrderIn, user = Depends(current_user)):
    company = data.company.strip()
    email = data.email.strip().lower()

    if company == "" or email == "":
        raise HTTPException(status_code=422, detail="e_fill")
    if len(company) > 100 or len(email) > 100:
        raise HTTPException(status_code=422, detail="e_fill")

    with get_db() as db:
        s = db.execute(
            "SELECT id, price, visible FROM services WHERE id = ?", [data.service]
        ).fetchone()
        if s is None or not s["visible"] or s["price"] is None:
            raise HTTPException(status_code=400, detail="e_missing")

        cur = db.execute(
            "INSERT INTO orders (user_id, service, price, company, email) VALUES (?, ?, ?, ?, ?)",
            [user["id"], s["id"], s["price"], company, email],
        )
        order = db.execute(
            "SELECT id, service, price, company, email, created FROM orders WHERE id = ?",
            [cur.lastrowid],
        ).fetchone()

    return {
        "id": str(order["id"]),
        "service": order["service"],
        "price": order["price"],
        "company": order["company"],
        "email": order["email"],
        "created": order["created"],
    }
