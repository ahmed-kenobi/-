from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from database import get_db
from security import current_user, require_staff

router = APIRouter()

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

STAFF_ROLES = ["staff", "admin"]
PUBLISHED = ["delivered", "fixing", "retest", "closed"]
LEVELS = ["high", "med", "low"]


class RequestIn(BaseModel):
    company: str
    url: str
    service: str
    scope: str
    excluded: str = ""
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
    review: str = None
    status: str = None


def serialize_request(row, user):
    with get_db() as db:
        owner = db.execute(
            "SELECT email FROM users WHERE id = ?", [row["owner_id"]]
        ).fetchone()
        finding_rows = db.execute(
            "SELECT * FROM findings WHERE request_id = ? ORDER BY id", [row["id"]]
        ).fetchall()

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
        "window": row["time_window"],
        "state": row["state"],
        "created": row["created"],
        "findings": findings,
    }


def find_request(db, request_id, user):
    row = db.execute("SELECT * FROM requests WHERE id = ?", [request_id]).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="e_missing")
    if user["role"] not in STAFF_ROLES and row["owner_id"] != user["id"]:
        raise HTTPException(status_code=404, detail="e_missing")
    return row


@router.get("/requests")
def list_requests(user = Depends(current_user)):
    with get_db() as db:
        if user["role"] == "client":
            rows = db.execute(
                "SELECT * FROM requests WHERE owner_id = ? ORDER BY id", [user["id"]]
            ).fetchall()
        else:
            rows = db.execute("SELECT * FROM requests ORDER BY id").fetchall()

    result = []
    for row in rows:
        result.append(serialize_request(row, user))
    return result


@router.get("/requests/{request_id}")
def get_request(request_id: str, user = Depends(current_user)):
    with get_db() as db:
        row = find_request(db, request_id, user)
    return serialize_request(row, user)


@router.post("/requests")
def create_request(data: RequestIn, user = Depends(current_user)):
    if not data.authorized:
        raise HTTPException(status_code=400, detail="e_noauth")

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
        found = db.execute("SELECT id FROM services WHERE id = ?", [data.service]).fetchone()
        if found is None:
            raise HTTPException(status_code=400, detail="e_missing")

        cur = db.execute(
            "INSERT INTO requests (owner_id, company, url, service, scope, excluded, time_window) "
            "VALUES (?, ?, ?, ?, ?, ?, ?)",
            [user["id"], company, url, data.service, scope, excluded, window],
        )
        row = db.execute("SELECT * FROM requests WHERE id = ?", [cur.lastrowid]).fetchone()

    return serialize_request(row, user)


@router.post("/requests/{request_id}/state")
def change_state(request_id: str, data: StateIn, user = Depends(require_staff)):
    with get_db() as db:
        row = find_request(db, request_id, user)
        current = row["state"]
        new_state = data.state

        if new_state == "stopped":
            if current == "closed" or current == "stopped":
                raise HTTPException(status_code=400, detail="e_step")
        else:
            if NEXT.get(current) != new_state:
                raise HTTPException(status_code=400, detail="e_step")

        if new_state == "delivered":
            waiting = db.execute(
                "SELECT id FROM findings WHERE request_id = ? AND review = 'pending'",
                [row["id"]],
            ).fetchall()
            if len(waiting) > 0:
                raise HTTPException(status_code=400, detail="e_pending")

        if new_state == "closed":
            unfixed = db.execute(
                "SELECT id FROM findings "
                "WHERE request_id = ? AND review = 'confirmed' AND status != 'closed'",
                [row["id"]],
            ).fetchall()
            if len(unfixed) > 0:
                raise HTTPException(status_code=400, detail="e_open")

        db.execute("UPDATE requests SET state = ? WHERE id = ?", [new_state, row["id"]])
        db.execute(
            "INSERT INTO state_log (request_id, user_id, state) VALUES (?, ?, ?)",
            [row["id"], user["id"], new_state],
        )
        row = db.execute("SELECT * FROM requests WHERE id = ?", [row["id"]]).fetchone()

    return serialize_request(row, user)


@router.post("/requests/{request_id}/findings")
def add_finding(request_id: str, data: FindingIn, user = Depends(require_staff)):
    title = data.title.strip()
    asset = data.asset.strip()
    evidence = data.evidence.strip()
    fix = data.fix.strip()
    owner = data.owner.strip()
    due = data.due.strip()

    if title == "" or asset == "" or evidence == "" or fix == "" or owner == "" or due == "":
        raise HTTPException(status_code=422, detail="e_fill")

    if data.severity not in LEVELS or data.confidence not in LEVELS:
        raise HTTPException(status_code=422, detail="e_fill")
    if data.side not in ["def", "att"]:
        raise HTTPException(status_code=422, detail="e_fill")

    with get_db() as db:
        row = find_request(db, request_id, user)
        if row["state"] != "running" and row["state"] != "review":
            raise HTTPException(status_code=400, detail="e_stage")

        db.execute(
            "INSERT INTO findings "
            "(request_id, title, severity, side, confidence, asset, evidence, fix, owner, due) "
            "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (row["id"], title, data.severity, data.side, data.confidence,
             asset, evidence, fix, owner, due),
        )
        row = db.execute("SELECT * FROM requests WHERE id = ?", [row["id"]]).fetchone()

    return serialize_request(row, user)


@router.post("/requests/{request_id}/findings/{finding_id}")
def update_finding(request_id: str, finding_id: str, data: FindingUpdateIn,
                   user = Depends(current_user)):
    with get_db() as db:
        row = find_request(db, request_id, user)

        f = db.execute(
            "SELECT * FROM findings WHERE id = ? AND request_id = ?",
            [finding_id, row["id"]],
        ).fetchone()
        if f is None:
            raise HTTPException(status_code=404, detail="e_missing")

        if user["role"] in STAFF_ROLES:
            if data.review != None:
                if data.review not in ["pending", "confirmed", "rejected"]:
                    raise HTTPException(status_code=422, detail="e_fill")
                db.execute("UPDATE findings SET review = ? WHERE id = ?", [data.review, f["id"]])
            if data.status != None:
                if data.status not in ["open", "retest", "closed"]:
                    raise HTTPException(status_code=422, detail="e_fill")
                db.execute("UPDATE findings SET status = ? WHERE id = ?", [data.status, f["id"]])
        else:
            allowed = (
                data.status == "retest"
                and data.review is None
                and f["review"] == "confirmed"
                and f["status"] == "open"
                and row["state"] in ["delivered", "fixing", "retest"]
            )
            if not allowed:
                raise HTTPException(status_code=403, detail="e_role")
            db.execute("UPDATE findings SET status = 'retest' WHERE id = ?", [f["id"]])

        row = db.execute("SELECT * FROM requests WHERE id = ?", [row["id"]]).fetchone()

    return serialize_request(row, user)
