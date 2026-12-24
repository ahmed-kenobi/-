"""
مسارات الذكاء الاصطناعي. ملف مستقل خارج routers/ حتى لا يختلط بشغل الفريق.
الفكرة: الذكاء الاصطناعي يكتب مسودة، والموظف يراجعها ويعتمدها، والعميل لا يرى إلا المعتمد.
"""
import json
from typing import List

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel

import ai_service
from database import get_db
from security import current_user, rate_limit, require_staff

router = APIRouter()

PUBLISHED = ["delivered", "fixing", "retest", "closed"]
STAFF = ["staff", "admin"]

# وصف مختصر لكل خدمة. السعر يؤخذ من قاعدة البيانات لا من هنا.
SERVICE_INFO = {
    "dev_full": "Complete Security Package: website, app, code and server tested in one engagement with a single report.",
    "web": "Web Application Penetration Testing: tests the site as an attacker might, within a written scope and without damage.",
    "ios": "iOS App Penetration Testing: examines the app, what it stores and how it talks to the server.",
    "code": "Secure Code Review: reads the code to catch flaws at the source, before release.",
    "server": "Server Security Assessment: reviews server settings, ports and patching.",
    "biz_full": "Complete Company Security Package: ongoing defense and authorized offensive testing in one agreement.",
    "blue": "Blue Team Service: a defensive team that monitors, hardens and responds.",
    "red": "Red Team Service: an attacker simulation, with written permission, that puts defenses to a real test.",
}


def limited(key, limit, seconds):
    try:
        rate_limit(key, limit, seconds)
    except HTTPException:
        raise HTTPException(status_code=429, detail="e_ai_busy")


def lang_of(value):
    return value if value in ai_service.LANGS else "ar"


def text_field(value, size):
    return str(value or "").strip()[:size]


def finding_input(f):
    return {
        "id": f["id"], "title": ai_service.clip(f["title"], 200), "severity": f["severity"],
        "asset": ai_service.clip(f["asset"], 200), "evidence": ai_service.clip(f["evidence"], 600),
        "fix": ai_service.clip(f["fix"], 600), "status": f["status"], "due": f["due"],
    }


def load_request(db, request_id):
    row = db.execute("SELECT * FROM requests WHERE id = ?", [request_id]).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="e_missing")
    return row


def draft_out(row):
    return {
        "id": str(row["id"]), "kind": row["kind"], "request_id": str(row["request_id"]),
        "finding_id": None if row["finding_id"] is None else str(row["finding_id"]),
        "content": json.loads(row["content"]), "status": row["status"], "created": row["created"],
    }


def clean_list(value, count, size):
    out = []
    if isinstance(value, list):
        for item in value[:count]:
            s = text_field(item, size)
            if s:
                out.append(s)
    return out


def shape(kind, data, lang):
    if kind == "explain":
        content = {"explanation": text_field(data.get("explanation"), 1500), "steps": clean_list(data.get("steps"), 8, 300)}
        if content["explanation"] == "":
            raise HTTPException(status_code=502, detail="e_ai_bad")
    else:
        content = {"summary": text_field(data.get("summary"), 2000), "points": clean_list(data.get("points"), 8, 300)}
        if content["summary"] == "":
            raise HTTPException(status_code=502, detail="e_ai_bad")
    content["lang"] = lang
    return content


@router.get("/ai/status")
def status():
    return {"enabled": ai_service.enabled()}


class ChatIn(BaseModel):
    messages: List[dict]
    lang: str = "ar"


@router.post("/ai/chat")
def chat(data: ChatIn, request: Request):
    ip = request.client.host if request.client else "x"
    limited("aichat:" + ip, 10, 300)
    history = []
    for m in data.messages[-8:]:
        role = "assistant" if m.get("role") == "assistant" else "user"
        text = ai_service.clip(m.get("text"), 500)
        if text:
            history.append({"role": role, "text": text})
    if not history or history[-1]["role"] != "user":
        raise HTTPException(status_code=422, detail="e_fill")

    with get_db() as db:
        rows = db.execute("SELECT id, price FROM services WHERE visible = 1").fetchall()
    lines = []
    for r in rows:
        price = "negotiable (agreed after a quote request)" if r["price"] is None else str(r["price"]) + " SAR"
        lines.append("- " + r["id"] + ": " + SERVICE_INFO.get(r["id"], "") + " Price: " + price)
    reply = ai_service.chat(lang_of(data.lang), history, "\n".join(lines))
    return {"reply": reply[:1500], "ai": True}


class LangIn(BaseModel):
    lang: str = "ar"


@router.post("/ai/findings/{finding_id}/explain")
def explain(finding_id: int, data: LangIn, user=Depends(require_staff)):
    limited("ai:u" + str(user["id"]), 30, 600)
    with get_db() as db:
        f = db.execute("SELECT * FROM findings WHERE id = ?", [finding_id]).fetchone()
    if f is None:
        raise HTTPException(status_code=404, detail="e_missing")
    lang = lang_of(data.lang)
    task = (
        "Explain ONE security finding to a non-technical small-business owner. Use only the finding data. "
        "Return JSON: {\"explanation\": plain paragraph of at most 90 words saying what the problem is and why it matters, "
        "\"steps\": 3 to 5 short practical fix steps the owner or their developer can follow}. "
        "Do not add severity or facts that are not in the data."
    )
    out = ai_service.ask_json(task, lang, "FINDING DATA:\n" + json.dumps(finding_input(f), ensure_ascii=False))
    content = shape("explain", out, lang)
    with get_db() as db:
        cur = db.execute(
            "INSERT INTO ai_drafts (kind, request_id, finding_id, content, created_by) VALUES ('explain', ?, ?, ?, ?)",
            [f["request_id"], f["id"], json.dumps(content, ensure_ascii=False), user["id"]])
        row = db.execute("SELECT * FROM ai_drafts WHERE id = ?", [cur.lastrowid]).fetchone()
    return draft_out(row)


@router.post("/ai/requests/{request_id}/summary")
def summary(request_id: int, data: LangIn, user=Depends(require_staff)):
    limited("ai:u" + str(user["id"]), 30, 600)
    with get_db() as db:
        req = load_request(db, request_id)
        rows = db.execute(
            "SELECT * FROM findings WHERE request_id = ? AND review = 'confirmed' ORDER BY id", [request_id]).fetchall()
    if not rows:
        raise HTTPException(status_code=400, detail="e_ai_nodata")
    lang = lang_of(data.lang)
    payload = {
        "company": ai_service.clip(req["company"], 100), "service": req["service"],
        "scope": ai_service.clip(req["scope"], 600), "excluded": ai_service.clip(req["excluded"], 600),
        "confirmed_findings": [finding_input(f) for f in rows],
    }
    task = (
        "Write an executive summary of a security assessment for the company owner, based ONLY on the confirmed findings "
        "and scope given. Return JSON: {\"summary\": at most 150 words, mention the number of findings by severity as counted "
        "in the data and what to do first, \"points\": 3 to 5 short key points}. State that the review covered only the agreed scope. "
        "Do not claim the company is secure."
    )
    out = ai_service.ask_json(task, lang, "ASSESSMENT DATA:\n" + json.dumps(payload, ensure_ascii=False), 2500)
    content = shape("summary", out, lang)
    with get_db() as db:
        cur = db.execute(
            "INSERT INTO ai_drafts (kind, request_id, content, created_by) VALUES ('summary', ?, ?, ?)",
            [request_id, json.dumps(content, ensure_ascii=False), user["id"]])
        row = db.execute("SELECT * FROM ai_drafts WHERE id = ?", [cur.lastrowid]).fetchone()
    return draft_out(row)


@router.post("/ai/requests/{request_id}/prioritize")
def prioritize(request_id: int, data: LangIn, user=Depends(require_staff)):
    limited("ai:u" + str(user["id"]), 30, 600)
    with get_db() as db:
        load_request(db, request_id)
        rows = db.execute(
            "SELECT * FROM findings WHERE request_id = ? AND review != 'rejected' AND status != 'closed' ORDER BY id",
            [request_id]).fetchall()
    if len(rows) < 2:
        raise HTTPException(status_code=400, detail="e_ai_nodata")
    lang = lang_of(data.lang)
    known = {str(f["id"]): f for f in rows}
    task = (
        "Suggest the order in which a small team should fix these findings, most urgent first. Weigh severity, how exposed the "
        "asset seems from the data, and how easy the fix is. Return JSON: {\"order\": [{\"id\": the finding id as given, "
        "\"reason\": one short sentence}], \"note\": one short sentence}. Include every id exactly once. This is only a suggestion."
    )
    out = ai_service.ask_json(task, lang, "FINDINGS:\n" + json.dumps([finding_input(f) for f in rows], ensure_ascii=False))
    order, seen = [], set()
    for item in out.get("order") if isinstance(out.get("order"), list) else []:
        if not isinstance(item, dict):
            continue
        fid = str(item.get("id"))
        if fid in known and fid not in seen:
            seen.add(fid)
            order.append({"id": fid, "title": known[fid]["title"], "reason": text_field(item.get("reason"), 300)})
    for fid, f in known.items():
        if fid not in seen:
            order.append({"id": fid, "title": f["title"], "reason": ""})
    return {"order": order, "note": text_field(out.get("note"), 300), "ai": True}


class QuoteDraftIn(BaseModel):
    service: str
    details: str = ""
    lang: str = "ar"


@router.post("/ai/quote-draft")
def quote_draft(data: QuoteDraftIn, user=Depends(require_staff)):
    limited("ai:u" + str(user["id"]), 30, 600)
    with get_db() as db:
        svc = db.execute("SELECT id, price FROM services WHERE id = ?", [data.service]).fetchone()
    if svc is None:
        raise HTTPException(status_code=400, detail="e_missing")
    details = ai_service.clip(data.details, 2000)
    if details == "":
        raise HTTPException(status_code=422, detail="e_fill")
    lang = lang_of(data.lang)
    task = (
        "Prepare a DRAFT scope for a security-service quotation from the customer's description. Return JSON: "
        "{\"scope\": what would be tested or reviewed, based only on what the customer wrote, \"out_of_scope\": what is not covered, "
        "\"assumptions\": up to 5 short assumptions, \"questions\": up to 5 questions staff must ask the customer before starting "
        "(ownership/authorization, environments, dates, contacts)}. Do NOT state any price, duration or guarantee."
    )
    user_text = "SERVICE: " + svc["id"] + " - " + SERVICE_INFO.get(svc["id"], "") + "\nCUSTOMER DESCRIPTION:\n" + details
    out = ai_service.ask_json(task, lang, user_text)
    return {
        "scope": text_field(out.get("scope"), 1500), "out_of_scope": text_field(out.get("out_of_scope"), 1000),
        "assumptions": clean_list(out.get("assumptions"), 5, 250), "questions": clean_list(out.get("questions"), 5, 250),
        "catalog_price": svc["price"], "lang": lang, "ai": True,
    }


@router.get("/ai/requests/{request_id}/drafts")
def drafts(request_id: int, user=Depends(require_staff)):
    with get_db() as db:
        load_request(db, request_id)
        rows = db.execute("SELECT * FROM ai_drafts WHERE request_id = ? ORDER BY id", [request_id]).fetchall()
    return [draft_out(r) for r in rows]


class DraftIn(BaseModel):
    explanation: str = None
    steps: List[str] = None
    summary: str = None
    points: List[str] = None
    approve: bool = False


@router.put("/ai/drafts/{draft_id}")
def edit_draft(draft_id: int, data: DraftIn, user=Depends(require_staff)):
    with get_db() as db:
        row = db.execute("SELECT * FROM ai_drafts WHERE id = ?", [draft_id]).fetchone()
        if row is None:
            raise HTTPException(status_code=404, detail="e_missing")
        content = json.loads(row["content"])
        if row["kind"] == "explain":
            if data.explanation is not None:
                content["explanation"] = text_field(data.explanation, 1500)
            if data.steps is not None:
                content["steps"] = clean_list(data.steps, 8, 300)
            if content["explanation"] == "":
                raise HTTPException(status_code=422, detail="e_fill")
        else:
            if data.summary is not None:
                content["summary"] = text_field(data.summary, 2000)
            if data.points is not None:
                content["points"] = clean_list(data.points, 8, 300)
            if content["summary"] == "":
                raise HTTPException(status_code=422, detail="e_fill")
        status = row["status"]
        if data.approve:
            # اعتماد نسخة جديدة يستبدل النسخة المعتمدة القديمة لنفس العنصر
            db.execute(
                "DELETE FROM ai_drafts WHERE kind = ? AND request_id = ? AND status = 'approved' AND id != ? "
                "AND (finding_id IS ? OR finding_id = ?)",
                [row["kind"], row["request_id"], row["id"], row["finding_id"], row["finding_id"]])
            status = "approved"
        elif data.explanation is not None or data.summary is not None or data.steps is not None or data.points is not None:
            status = "draft"  # أي تعديل بعد الاعتماد يرجع المسودة لغير معتمدة
        db.execute(
            "UPDATE ai_drafts SET content = ?, status = ?, approved_by = ? WHERE id = ?",
            [json.dumps(content, ensure_ascii=False), status, user["id"] if status == "approved" else None, row["id"]])
        out = db.execute("SELECT * FROM ai_drafts WHERE id = ?", [row["id"]]).fetchone()
    return draft_out(out)


@router.get("/ai/requests/{request_id}/published")
def published(request_id: int, user=Depends(current_user)):
    """ما يراه العميل: المعتمد فقط، وبعد تسليم التقرير، وللنتائج المؤكدة فقط."""
    with get_db() as db:
        req = load_request(db, request_id)
        is_staff = user["role"] in STAFF
        if not is_staff and (req["owner_id"] != user["id"] or req["state"] not in PUBLISHED):
            raise HTTPException(status_code=404, detail="e_missing")
        rows = db.execute(
            "SELECT d.* FROM ai_drafts d LEFT JOIN findings f ON f.id = d.finding_id "
            "WHERE d.request_id = ? AND d.status = 'approved' AND (d.finding_id IS NULL OR f.review = 'confirmed') ORDER BY d.id",
            [request_id]).fetchall()
    result = {"summary": None, "explanations": {}}
    for r in rows:
        item = draft_out(r)["content"]
        if r["kind"] == "summary":
            result["summary"] = item
        else:
            result["explanations"][str(r["finding_id"])] = item
    return result
