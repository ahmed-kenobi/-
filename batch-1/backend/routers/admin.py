from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from database import get_db
from security import require_admin
from routers.requests import serialize_request

router = APIRouter()


class ServiceIn(BaseModel):
    price: int = None
    visible: bool = None


class SettingsIn(BaseModel):
    announce: list[str]
    contact: str = None


class QuoteStatusIn(BaseModel):
    status: str


def service_dict(row):
    return {
        "id": row["id"],
        "group": row["group_name"],
        "price": row["price"],
        "star": bool(row["star"]),
        "visible": bool(row["visible"]),
    }


def settings_dict(row):
    return {
        "announce": [row["announce_ar"], row["announce_en"], row["announce_ru"]],
        "contact": row["contact"],
    }


@router.get("/overview")
def overview(user = Depends(require_admin)):
    with get_db() as db:
        service_rows = db.execute("SELECT * FROM services").fetchall()
        setting_row = db.execute("SELECT * FROM settings WHERE id = 1").fetchone()
        quote_rows = db.execute("SELECT * FROM quotes ORDER BY id").fetchall()
        order_rows = db.execute("SELECT * FROM orders ORDER BY id").fetchall()
        request_rows = db.execute("SELECT * FROM requests ORDER BY id").fetchall()

    services = []
    for r in service_rows:
        services.append(service_dict(r))

    settings = settings_dict(setting_row)

    quotes = []
    for q in quote_rows:
        quotes.append({
            "id": str(q["id"]),
            "service": q["service"],
            "company": q["company"],
            "email": q["email"],
            "details": q["details"],
            "status": q["status"],
            "created": q["created"],
        })

    orders = []
    for o in order_rows:
        orders.append({
            "id": str(o["id"]),
            "service": o["service"],
            "price": o["price"],
            "company": o["company"],
            "email": o["email"],
            "created": o["created"],
        })

    requests = []
    for r in request_rows:
        requests.append(serialize_request(r, user))

    return {
        "services": services,
        "settings": settings,
        "quotes": quotes,
        "orders": orders,
        "requests": requests,
    }


@router.post("/services/{service_id}")
def update_service(service_id: str, data: ServiceIn, user = Depends(require_admin)):
    with get_db() as db:
        service = db.execute("SELECT * FROM services WHERE id = ?", [service_id]).fetchone()
        if service is None:
            raise HTTPException(status_code=404, detail="e_missing")

        if data.price != None:
            if service["price"] is None:
                raise HTTPException(status_code=400, detail="e_generic")
            if data.price < 0:
                raise HTTPException(status_code=422, detail="e_fill")
            db.execute("UPDATE services SET price = ? WHERE id = ?", [data.price, service_id])

        if data.visible != None:
            if data.visible:
                visible_number = 1
            else:
                visible_number = 0
            db.execute("UPDATE services SET visible = ? WHERE id = ?", [visible_number, service_id])

        service = db.execute("SELECT * FROM services WHERE id = ?", [service_id]).fetchone()
    return service_dict(service)


@router.post("/settings")
def update_settings(data: SettingsIn, user = Depends(require_admin)):
    if len(data.announce) != 3:
        raise HTTPException(status_code=422, detail="e_fill")

    with get_db() as db:
        db.execute(
            "UPDATE settings SET announce_ar = ?, announce_en = ?, announce_ru = ? WHERE id = 1",
            [data.announce[0], data.announce[1], data.announce[2]],
        )
        if data.contact != None:
            db.execute("UPDATE settings SET contact = ? WHERE id = 1", [data.contact])
        row = db.execute("SELECT * FROM settings WHERE id = 1").fetchone()
    return settings_dict(row)


@router.post("/quotes/{quote_id}")
def update_quote(quote_id: str, data: QuoteStatusIn, user = Depends(require_admin)):
    if data.status not in ["new", "contacted", "closed"]:
        raise HTTPException(status_code=422, detail="e_fill")

    with get_db() as db:
        cur = db.execute("UPDATE quotes SET status = ? WHERE id = ?", [data.status, quote_id])
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="e_missing")
    return {}
