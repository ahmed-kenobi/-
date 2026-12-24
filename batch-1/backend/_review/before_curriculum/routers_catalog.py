"""
الخدمات وعروض الأسعار والشراء التجريبي.

رموز [ج..] مشروحة في ملف _NEW_TOPICS.md
اللي تعرفونه من السلايدات: for و append والقواميس والشروط
"""
from fastapi import APIRouter, Depends, HTTPException, Request   # [ج1] [ج2] [ج4]
from pydantic import BaseModel

from database import get_db
from security import current_user, rate_limit

router = APIRouter()

# قبل ما تبدؤون:
#   - البيانات القادمة من الصفحة تحتاج صنفًا يصفها: QuoteIn و OrderIn   [ج3]
#   - "مسجّل دخول" تعني: user: dict = Depends(current_user)   [ج4]
#     وهي ترجع 401 لحالها إذا ما فيه دخول، فما تحتاجون require_user
#   - الأخطاء: e_fill للحقول الغلط، و e_missing للخدمة غير الموجودة   [ج6]


class QuoteIn(BaseModel):
    service: str
    company: str
    email: str
    details: str | None = None      # اختياري


class OrderIn(BaseModel):
    service: str
    company: str
    email: str


@router.get("/catalog")
def catalog():
    # 1) هاتوا الخدمات التي visible = 1              [ج7] [ج8]
    with get_db() as db:
        rows = db.execute(
            "SELECT id, group_name, price, star, visible FROM services WHERE visible = 1"
        ).fetchall()

    # 2) أنشئوا قائمة فاضية، وبـ for أضيفوا لكل صف قاموسًا   (تعرفونه)
    #       المفاتيح: id, group, price, star, visible
    #       انتبهوا: العمود اسمه group_name والمفتاح المطلوب group
    #       star و visible حولوهما بـ bool
    services = []
    for row in rows:
        services.append({
            "id": row["id"],
            "group": row["group_name"],
            "price": row["price"],
            "star": bool(row["star"]),
            "visible": bool(row["visible"]),
        })

    # 3) هاتوا صف الإعدادات رقم 1                    [ج8]
    with get_db() as db:
        setting = db.execute(
            "SELECT announce_ar, announce_en, announce_ru, contact FROM settings WHERE id = 1"
        ).fetchone()

    # 4) return {"services": ..., "settings": {"announce": [ar, en, ru], "contact": ...}}
    return {
        "services": services,
        "settings": {
            "announce": [setting["announce_ar"], setting["announce_en"], setting["announce_ru"]],
            "contact": setting["contact"],
        },
    }


@router.post("/quotes")
def create_quote(data: QuoteIn, request: Request):
    # يستقبل: service, company, email, details   [ج3]   (بدون تسجيل دخول)

    # 1) rate_limit("quote:" + عنوان الزائر)          [ج5]
    rate_limit("quote:" + request.client.host)

    # 2) الشركة والبريد غير فاضيين، وحددوا أقصى طول بـ len
    company = data.company.strip()
    email = data.email.strip().lower()
    details = (data.details or "").strip()      # العمود لا يقبل None، فنحوله لنص فاضي

    if company == "" or email == "":
        raise HTTPException(status_code=422, detail="e_fill")
    if len(company) > 100 or len(email) > 100 or len(details) > 2000:
        raise HTTPException(status_code=422, detail="e_fill")

    with get_db() as db:
        # 3) تأكدوا أن الخدمة موجودة، وإلا "e_missing"    [ج6] [ج8]
        found = db.execute("SELECT id FROM services WHERE id = ?", (data.service,)).fetchone()
        if found is None:
            raise HTTPException(status_code=400, detail="e_missing")

        # 4) أضيفوا الصف. الحالة new تنحط تلقائيًا        [ج7]
        db.execute(
            "INSERT INTO quotes (service, company, email, details) VALUES (?, ?, ?, ?)",
            (data.service, company, email, details),
        )

    # 5) return {}
    return {}


@router.post("/orders")
def create_order(data: OrderIn, user: dict = Depends(current_user)):
    # يستقبل: service, company, email   [ج3]   ويلزم دخول [ج4]
    # ممنوع أي حقل لبيانات بطاقة
    company = data.company.strip()
    email = data.email.strip().lower()

    if company == "" or email == "":
        raise HTTPException(status_code=422, detail="e_fill")
    if len(company) > 100 or len(email) > 100:
        raise HTTPException(status_code=422, detail="e_fill")

    with get_db() as db:
        # 1) هاتوا الخدمة: لازم موجودة و visible و السعر ليس None   [ج8]
        s = db.execute(
            "SELECT id, price, visible FROM services WHERE id = ?", (data.service,)
        ).fetchone()
        if s is None or not s["visible"] or s["price"] is None:
            raise HTTPException(status_code=400, detail="e_missing")

        # 2) السعر خذوه من الصف (s["price"])، لا من البيانات القادمة
        # 3) أضيفوا الطلب في جدول orders                  [ج7] [ج9]
        #    العمود user_id مطلوب: رقم المستخدم من user["id"]
        cur = db.execute(
            "INSERT INTO orders (user_id, service, price, company, email) VALUES (?, ?, ?, ?, ?)",
            (user["id"], s["id"], s["price"], company, email),
        )
        order = db.execute(
            "SELECT id, service, price, company, email, created FROM orders WHERE id = ?",
            (cur.lastrowid,),
        ).fetchone()

    # 4) return قاموس: id (نص), service, price, company, email
    return {
        "id": str(order["id"]),
        "service": order["service"],
        "price": order["price"],
        "company": order["company"],
        "email": order["email"],
        "created": order["created"],
    }
