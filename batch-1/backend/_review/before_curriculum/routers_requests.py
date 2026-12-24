"""
طلبات الفحص ونتائجها. أهم ملف.

رموز [ج..] مشروحة في ملف _NEW_TOPICS.md
اللي تعرفونه من السلايدات: القواميس، القوائم، for، الشروط، تقسيم المشكلة إلى دوال

المراحل بالترتيب:
  pending_auth > approved > scheduled > running > review > delivered > fixing > retest > closed
ومن أي مرحلة قبل الإغلاق: stopped

شكل الطلب الراجع:
  id (نص), owner (البريد), company, url, service, scope, excluded,
  window (من العمود time_window), state, created, findings[]
شكل النتيجة:
  id (نص), title, severity, side, confidence, asset, evidence, fix, owner, due, review, status
"""
from fastapi import APIRouter, Depends, HTTPException   # [ج2] [ج4]
from pydantic import BaseModel

from database import get_db
from security import current_user, require_staff

router = APIRouter()

# فكرة من درس القواميس: قاموس يعطيكم المرحلة التالية
NEXT = {
    "pending_auth": "approved",
    "approved": "scheduled",
    "scheduled": "running",
    "running": "review",
    "review": "delivered",
    "delivered": "fixing",
    "fixing": "retest",
    "retest": "closed",
}

# قوائم ثابتة نكتبها مرة وحدة ونستخدمها في أكثر من مكان
STAFF_ROLES = ["staff", "admin"]
PUBLISHED = ["delivered", "fixing", "retest", "closed"]      # بعد تسليم التقرير
LEVELS = ["high", "med", "low"]


# القوالب: كل قالب يصف البيانات اللي تجي من الصفحة   [ج3]
class RequestIn(BaseModel):
    company: str
    url: str
    service: str
    scope: str
    excluded: str = ""          # اختياري
    window: str
    authorized: bool


class StateIn(BaseModel):
    state: str


class FindingIn(BaseModel):
    title: str
    severity: str
    side: str
    confidence: str
    asset: str
    evidence: str
    fix: str
    owner: str
    due: str


class FindingUpdateIn(BaseModel):
    review: str | None = None   # اختياري
    status: str | None = None   # اختياري


def serialize_request(row, user) -> dict:
    # دالة عادية مثل دوال السلايدات. ابدؤوا بها لأن كل المسارات تستخدمها
    # 1) حولوا الصف إلى قاموس                          [ج11]
    # 2) حولوا id إلى نص بـ str، وضعوا owner = بريد صاحب الطلب   [ج7]
    # 3) هاتوا نتائج الطلب في قائمة                     [ج7] [ج8]
    with get_db() as db:
        owner = db.execute(
            "SELECT email FROM users WHERE id = ?", (row["owner_id"],)
        ).fetchone()
        finding_rows = db.execute(
            "SELECT * FROM findings WHERE request_id = ? ORDER BY id", (row["id"],)
        ).fetchall()

    # 4) إذا المستخدم client:
    #       قبل مرحلة delivered: القائمة فاضية
    #       بعدها: فقط review == "confirmed"           (تعرفونه: for و if)
    is_staff = user["role"] in STAFF_ROLES
    published = row["state"] in PUBLISHED

    findings = []
    for f in finding_rows:
        show = is_staff or (published and f["review"] == "confirmed")
        if show:
            findings.append({
                "id": str(f["id"]),
                "title": f["title"],
                "severity": f["severity"],
                "side": f["side"],
                "confidence": f["confidence"],
                "asset": f["asset"],
                "evidence": f["evidence"],
                "fix": f["fix"],
                "owner": f["owner"],
                "due": f["due"],
                "review": f["review"],
                "status": f["status"],
            })

    return {
        "id": str(row["id"]),
        "owner": owner["email"],
        "company": row["company"],
        "url": row["url"],
        "service": row["service"],
        "scope": row["scope"],
        "excluded": row["excluded"],
        "window": row["time_window"],      # العمود time_window والمفتاح window
        "state": row["state"],
        "created": row["created"],
        "findings": findings,
    }


def find_request(db, request_id, user):
    # دالة مساعدة تستخدمها المسارات التالية: تجيب الطلب وتفحص أن المستخدم يحق له
    # 1) هاتوا الصف                                    [ج8]
    row = db.execute("SELECT * FROM requests WHERE id = ?", (request_id,)).fetchone()
    # 2) غير موجود، أو client وليس صاحبه: 404 مع "e_missing"   [ج6]
    if row is None:
        raise HTTPException(status_code=404, detail="e_missing")
    if user["role"] not in STAFF_ROLES and row["owner_id"] != user["id"]:
        # نفس الخطأ، حتى ما يعرف العميل أن طلب غيره موجود
        raise HTTPException(status_code=404, detail="e_missing")
    return row


@router.get("/requests")
def list_requests(user: dict = Depends(current_user)):
    # يلزم دخول                                        [ج4]
    # client: WHERE owner_id = ?     staff و admin: الكل   [ج7] [ج8]
    with get_db() as db:
        if user["role"] == "client":
            rows = db.execute(
                "SELECT * FROM requests WHERE owner_id = ? ORDER BY id", (user["id"],)
            ).fetchall()
        else:
            rows = db.execute("SELECT * FROM requests ORDER BY id").fetchall()

    # for على الصفوف، وكل صف مرروه على serialize_request
    result = []
    for row in rows:
        result.append(serialize_request(row, user))
    return result


@router.get("/requests/{request_id}")          # [ج10]
def get_request(request_id: str, user: dict = Depends(current_user)):
    # 1) و 2): في الدالة المساعدة find_request
    with get_db() as db:
        row = find_request(db, request_id, user)
    return serialize_request(row, user)


@router.post("/requests")
def create_request(data: RequestIn, user: dict = Depends(current_user)):
    # يستقبل: company, url, service, scope, excluded, window, authorized   [ج3]
    # 1) authorized ليست True: خطأ "e_noauth"           [ج6]
    if data.authorized is not True:
        raise HTTPException(status_code=400, detail="e_noauth")

    # 2) الحقول المطلوبة غير فاضية، والخدمة موجودة
    company = data.company.strip()
    url = data.url.strip()
    scope = data.scope.strip()
    excluded = data.excluded.strip()
    window = data.window.strip()

    if company == "" or url == "" or scope == "" or window == "":
        raise HTTPException(status_code=422, detail="e_fill")
    if len(company) > 100 or len(url) > 300 or len(window) > 200:
        raise HTTPException(status_code=422, detail="e_fill")
    if len(scope) > 2000 or len(excluded) > 2000:
        raise HTTPException(status_code=422, detail="e_fill")

    with get_db() as db:
        found = db.execute("SELECT id FROM services WHERE id = ?", (data.service,)).fetchone()
        if found is None:
            raise HTTPException(status_code=400, detail="e_missing")

        # 3) owner_id من المستخدم الحالي، لا من البيانات     [ج4]
        # 4) أضيفوا الصف. الحالة pending_auth تنحط تلقائيًا  [ج7] [ج9]
        # لا تفتحوا الرابط ولا تفحصوه
        cur = db.execute(
            "INSERT INTO requests (owner_id, company, url, service, scope, excluded, time_window) "
            "VALUES (?, ?, ?, ?, ?, ?, ?)",
            (user["id"], company, url, data.service, scope, excluded, window),
        )
        row = db.execute("SELECT * FROM requests WHERE id = ?", (cur.lastrowid,)).fetchone()

    return serialize_request(row, user)


@router.post("/requests/{request_id}/state")
def change_state(request_id: str, data: StateIn, user: dict = Depends(require_staff)):
    # يستقبل: state   [ج3]    للموظف والإدارة: Depends(require_staff)   [ج4]
    with get_db() as db:
        row = find_request(db, request_id, user)
        current = row["state"]
        new_state = data.state

        # 1) الجديدة لازم تساوي NEXT[الحالية]، أو stopped قبل closed، وإلا "e_step"
        if new_state == "stopped":
            if current == "closed" or current == "stopped":
                raise HTTPException(status_code=400, detail="e_step")
        else:
            # .get ترجع None إذا المرحلة الحالية مو في القاموس (مثل stopped)
            if NEXT.get(current) != new_state:
                raise HTTPException(status_code=400, detail="e_step")

        # 2) قبل delivered: لا توجد نتيجة review == "pending"، وإلا "e_pending"
        if new_state == "delivered":
            waiting = db.execute(
                "SELECT id FROM findings WHERE request_id = ? AND review = 'pending'",
                (row["id"],),
            ).fetchone()
            if waiting is not None:
                raise HTTPException(status_code=400, detail="e_pending")

        # 3) قبل closed: كل نتيجة confirmed حالتها closed، وإلا "e_open"
        if new_state == "closed":
            unfixed = db.execute(
                "SELECT id FROM findings "
                "WHERE request_id = ? AND review = 'confirmed' AND status != 'closed'",
                (row["id"],),
            ).fetchone()
            if unfixed is not None:
                raise HTTPException(status_code=400, detail="e_open")

        # 4) حدّثوا state، وأضيفوا صفًا في state_log        [ج7]
        db.execute("UPDATE requests SET state = ? WHERE id = ?", (new_state, row["id"]))
        db.execute(
            "INSERT INTO state_log (request_id, user_id, state) VALUES (?, ?, ?)",
            (row["id"], user["id"], new_state),
        )
        row = db.execute("SELECT * FROM requests WHERE id = ?", (row["id"],)).fetchone()

    # 5) أرجعوا الطلب كاملًا بـ serialize_request
    return serialize_request(row, user)


@router.post("/requests/{request_id}/findings")
def add_finding(request_id: str, data: FindingIn, user: dict = Depends(require_staff)):
    # يستقبل: title, severity, side, confidence, asset, evidence, fix, owner, due   [ج3]
    # 1) موظف أو إدارة                                  [ج4]
    title = data.title.strip()
    asset = data.asset.strip()
    evidence = data.evidence.strip()
    fix = data.fix.strip()
    owner = data.owner.strip()
    due = data.due.strip()

    if title == "" or asset == "" or evidence == "" or fix == "" or owner == "" or due == "":
        raise HTTPException(status_code=422, detail="e_fill")

    # 3) تحققوا من القيم المسموحة: severity: high/med/low ، side: def/att
    #    confidence: high/med/low      (تعرفونه: in مع قائمة)
    if data.severity not in LEVELS or data.confidence not in LEVELS:
        raise HTTPException(status_code=422, detail="e_fill")
    if data.side not in ["def", "att"]:
        raise HTTPException(status_code=422, detail="e_fill")

    with get_db() as db:
        row = find_request(db, request_id, user)
        # 2) مرحلة الطلب running أو review، وإلا "e_stage"  (تعرفونه: or)
        if row["state"] != "running" and row["state"] != "review":
            raise HTTPException(status_code=400, detail="e_stage")

        # 4) أضيفوا النتيجة وأرجعوا الطلب كاملًا             [ج7]
        #    review و status تنحطان تلقائيًا (pending و open)
        db.execute(
            "INSERT INTO findings "
            "(request_id, title, severity, side, confidence, asset, evidence, fix, owner, due) "
            "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (row["id"], title, data.severity, data.side, data.confidence,
             asset, evidence, fix, owner, due),
        )
        row = db.execute("SELECT * FROM requests WHERE id = ?", (row["id"],)).fetchone()

    return serialize_request(row, user)


@router.post("/requests/{request_id}/findings/{finding_id}")
def update_finding(request_id: str, finding_id: str, data: FindingUpdateIn,
                   user: dict = Depends(current_user)):
    # يستقبل: review أو status، والاثنين اختياريين        [ج3]
    # الدخول فقط هنا، لأن العميل يستخدم هذا المسار أيضًا، والفرق نفحصه داخل الدالة
    with get_db() as db:
        row = find_request(db, request_id, user)

        # 1) النتيجة موجودة وتابعة لنفس الطلب               [ج8]
        f = db.execute(
            "SELECT * FROM findings WHERE id = ? AND request_id = ?",
            (finding_id, row["id"]),
        ).fetchone()
        if f is None:
            raise HTTPException(status_code=404, detail="e_missing")

        if user["role"] in STAFF_ROLES:
            # 2) موظف أو إدارة: غيّروا ما وصلكم
            if data.review is not None:
                if data.review not in ["pending", "confirmed", "rejected"]:
                    raise HTTPException(status_code=422, detail="e_fill")
                db.execute("UPDATE findings SET review = ? WHERE id = ?", (data.review, f["id"]))
            if data.status is not None:
                if data.status not in ["open", "retest", "closed"]:
                    raise HTTPException(status_code=422, detail="e_fill")
                db.execute("UPDATE findings SET status = ? WHERE id = ?", (data.status, f["id"]))
        else:
            # 3) client: فقط status == "retest"، لطلبه هو (find_request فحصها)، ولنتيجة confirmed
            #    ومفتوحة open، بعد delivered وقبل closed. غير ذلك 403 مع "e_role"   [ج6]
            allowed = (
                data.status == "retest"
                and data.review is None
                and f["review"] == "confirmed"
                and f["status"] == "open"
                and row["state"] in ["delivered", "fixing", "retest"]
            )
            if not allowed:
                raise HTTPException(status_code=403, detail="e_role")
            db.execute("UPDATE findings SET status = 'retest' WHERE id = ?", (f["id"],))

        row = db.execute("SELECT * FROM requests WHERE id = ?", (row["id"],)).fetchone()

    # 4) أرجعوا الطلب كاملًا
    return serialize_request(row, user)
