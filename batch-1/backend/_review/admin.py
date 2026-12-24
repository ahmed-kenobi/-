"""
لوحة الإدارة.
كل دالة هنا تبدأ بفحص الإدارة: user = Depends(require_admin)   [ج4]
رموز [ج..] مشروحة في ملف _NEW_TOPICS.md
اللي تعرفونه من السلايدات: for و append والقواميس والشروط
"""
from fastapi import APIRouter, Depends, HTTPException   # [ج1] [ج2] [ج4]
from pydantic import BaseModel

from database import get_db
from security import require_admin
from routers.requests import serialize_request

router = APIRouter()

# قبل ما تبدؤون:
#   - require_admin جاهزة في security، لا تعرّفونها من جديد
#   - البيانات القادمة تحتاج صنفًا يصفها   [ج3]
#   - الأخطاء: e_fill و e_missing و e_generic   [ج6]
#   - دالة serialize_request تبرمجونها في requests.py، وتاخذ معاملين: الصف والمستخدم


class ServiceIn(BaseModel):
    price: int | None = None        # اختياري
    visible: bool | None = None     # اختياري


class SettingsIn(BaseModel):
    announce: list[str]
    contact: str | None = None      # اختياري


class QuoteStatusIn(BaseModel):
    status: str


# دالتان مساعدتان (فكرة من درس الدوال): بدل تكرار نفس القاموس في أكثر من مسار
def service_dict(row) -> dict:
    return {
        "id": row["id"],
        "group": row["group_name"],      # العمود group_name والمفتاح group
        "price": row["price"],
        "star": bool(row["star"]),
        "visible": bool(row["visible"]),
    }


def settings_dict(row) -> dict:
    return {
        "announce": [row["announce_ar"], row["announce_en"], row["announce_ru"]],
        "contact": row["contact"],
    }


@router.get("/overview")
def overview(user: dict = Depends(require_admin)):
    # return {"services", "settings", "quotes", "orders", "requests"}
    with get_db() as db:
        # - services: الكل حتى المخفية                      [ج7] [ج8]
        service_rows = db.execute("SELECT * FROM services").fetchall()
        setting_row = db.execute("SELECT * FROM settings WHERE id = 1").fetchone()
        quote_rows = db.execute("SELECT * FROM quotes ORDER BY id").fetchall()
        order_rows = db.execute("SELECT * FROM orders ORDER BY id").fetchall()
        request_rows = db.execute("SELECT * FROM requests ORDER BY id").fetchall()

    # كل قائمة: for و append                            (تعرفونه)
    services = []
    for r in service_rows:
        services.append(service_dict(r))

    # - settings: {"announce": [ar, en, ru], "contact": ...}
    settings = settings_dict(setting_row)

    # - quotes: id (نص), service, company, email, details, status, created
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

    # - orders: id (نص), service, price, company, email, created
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

    # - requests: استخدموا serialize_request من routers.requests (الصف والمستخدم)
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


@router.post("/services/{service_id}")         # [ج10]
def update_service(service_id: str, data: ServiceIn, user: dict = Depends(require_admin)):
    # يستقبل: price (اختياري), visible                  [ج3]
    with get_db() as db:
        # 1) الخدمة موجودة                                  [ج8]
        service = db.execute("SELECT * FROM services WHERE id = ?", (service_id,)).fetchone()
        if service is None:
            raise HTTPException(status_code=404, detail="e_missing")

        if data.price is not None:
            # 2) إذا سعرها الحالي None فهي بالتفاوض: لا تغيروا السعر
            #    هنا نرفض الطلب بـ e_generic (البديل: تجاهل السعر بصمت، والقرار لكم)
            if service["price"] is None:
                raise HTTPException(status_code=400, detail="e_generic")
            # 3) وإلا: السعر 0 أو أكثر                          (تعرفونه)
            if data.price < 0:
                raise HTTPException(status_code=422, detail="e_fill")
            # 4) UPDATE ثم أرجعوا الخدمة                        [ج7]
            db.execute("UPDATE services SET price = ? WHERE id = ?", (data.price, service_id))

        if data.visible is not None:
            db.execute(
                "UPDATE services SET visible = ? WHERE id = ?",
                (1 if data.visible else 0, service_id),     # القاعدة تخزن 1 أو 0
            )

        service = db.execute("SELECT * FROM services WHERE id = ?", (service_id,)).fetchone()
    return service_dict(service)


@router.post("/settings")
def update_settings(data: SettingsIn, user: dict = Depends(require_admin)):
    # يستقبل: announce (قائمة من 3 نصوص), contact        [ج3]
    # تأكدوا أن len(announce) == 3                       (تعرفونه)
    if len(data.announce) != 3:
        raise HTTPException(status_code=422, detail="e_fill")

    # UPDATE صف الإعدادات رقم 1، ثم أرجعوا القيم الجديدة   [ج7]
    with get_db() as db:
        db.execute(
            "UPDATE settings SET announce_ar = ?, announce_en = ?, announce_ru = ? WHERE id = 1",
            (data.announce[0], data.announce[1], data.announce[2]),
        )
        if data.contact is not None:
            db.execute("UPDATE settings SET contact = ? WHERE id = 1", (data.contact,))
        row = db.execute("SELECT * FROM settings WHERE id = 1").fetchone()
    return settings_dict(row)


@router.post("/quotes/{quote_id}")
def update_quote(quote_id: str, data: QuoteStatusIn, user: dict = Depends(require_admin)):
    # يستقبل: status لازم تكون new أو contacted أو closed   [ج3]
    if data.status not in ["new", "contacted", "closed"]:
        raise HTTPException(status_code=422, detail="e_fill")

    # UPDATE ثم return {}                                [ج7]
    with get_db() as db:
        cur = db.execute("UPDATE quotes SET status = ? WHERE id = ?", (data.status, quote_id))
        if cur.rowcount == 0:                            # ما وُجد عرض بهذا الرقم
            raise HTTPException(status_code=404, detail="e_missing")
    return {}
