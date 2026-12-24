"""
التسجيل والدخول.
شكل المستخدم الراجع: {"email", "name", "role"}   (استخدموا public_user)

رموز [ج..] مشروحة في ملف _NEW_TOPICS.md
اللي تعرفونه من السلايدات: الشروط، len، strip، lower، القواميس، الدوال و return
"""
from fastapi import APIRouter, Depends, HTTPException, Request, Response   # [ج1] [ج2] [ج4]
from pydantic import BaseModel
import sqlite3

from database import get_db
from security import (
    hash_password, verify_password, create_session, end_session,
    current_user, public_user, rate_limit,
)

router = APIRouter()

# قبل ما تبدؤون:
#   - البيانات القادمة من الصفحة تحتاج صنفًا يصفها: LoginIn و RegisterIn   [ج3]
#   - الكوكي تحتاج معاملًا اسمه response من النوع Response   [ج5]
#   - من security استوردوا: hash_password, verify_password, create_session,
#     end_session, current_user, public_user, rate_limit
#   - من database استوردوا: get_db

class Register_data(BaseModel):
        email: str
        password: str
        name: str

@router.post("/auth/register")
def register(RegisterIn: Register_data, response: Response):
    # يستقبل: email, password, name   [ج3]
    # 1) نظفوا البريد والاسم: strip و lower          (تعرفونه)
    email = RegisterIn.email.lower().strip()
    password = RegisterIn.password
    name = RegisterIn.name.strip()
    # 2) إذا طول كلمة المرور أقل من 8 أو حقل فاضي    (تعرفونه: if و len)
    #       أرجعوا خطأ "e_fill"                       [ج6]
    while True:
         if len(password) < 8 or password == "" or email == "" or name == "" :
            raise HTTPException(status_code=422, detail="e_fill")
         else:
              break
    # 3) ابحثوا: هل البريد موجود؟                    [ج7] [ج8]
    with get_db() as db:
        row = db.execute("SELECT id FROM users WHERE email = ?", (email,)).fetchone()

    if row is not None:
        raise HTTPException(status_code=403, detail="e_creds")
    # 4) أضيفوا المستخدم بدور client، وكلمة المرور من hash_password   [ج7] [ج9]
    password_hash = hash_password(password)
    try:
        with get_db() as db:
            cur = db.execute(
                "INSERT INTO users (email, name, password_hash, role) VALUES (?, ?, ?, ?)",
                (email, name, password_hash, "client"),
            )
            user_id = cur.lastrowid
    except sqlite3.IntegrityError:
        # شخصان سجلا بنفس البريد في نفس اللحظة
        raise HTTPException(status_code=403, detail="e_creds")
    # 5) create_session برقم المستخدم                 [ج5]
    create_session(response, user_id)
    # 6) return public_user(...)
    return public_user({"email": email, "name": name, "role": "client"})

# دالة مساعدة (من درس الدوال): خطوات 2 و 3 و 4 مكتوبة هنا مرة وحدة،
# ويستخدمها مساران: login و admin_login
def get_verified_user(email, password):
    # 2) هاتوا صف المستخدم بالبريد                    [ج7] [ج8]
    with get_db() as db:
        row = db.execute(
            "SELECT id, email, name, password_hash, role FROM users WHERE email = ?",
            (email,),
        ).fetchone()

    # 3) if: إذا ما فيه صف، مرروا None بدل كلمة المرور المخزنة لـ verify_password
    if row is None:
        stored = None
    else:
        stored = row["password_hash"]

    # 4) إذا النتيجة False: خطأ 403 مع "e_creds"       [ج6]
    #       نفس الرسالة للبريد الغلط وكلمة المرور الغلط
    if not verify_password(password, stored):
        raise HTTPException(status_code=403, detail="e_creds")

    return row


class login_data(BaseModel):
    email: str
    password: str
@router.post("/auth/login")
def login(loginIn: login_data, request: Request, response: Response):
    # يستقبل: email, password   [ج3]
    email = loginIn.email.strip().lower()
    password = loginIn.password
    # 1) rate_limit بمفتاح فيه عنوان الزائر: request.client.host   [ج5]
    rate_limit("login:" + request.client.host)
    # 2) و 3) و 4): في الدالة المساعدة فوق
    row = get_verified_user(email, password)
    # 5) create_session ثم return public_user(row)
    # يقبل كل الأدوار، لأن الموظف يدخل من نفس الصفحة
    create_session(response, row["id"])
    return public_user(row)


@router.post("/admin/login")
def admin_login(loginIn: login_data, request: Request, response: Response):
    # مثل login، وزيادة شرط: role لازم يساوي "admin" قبل فتح الجلسة
    email = loginIn.email.strip().lower()
    password = loginIn.password
    # مفتاح مختلف، فمحاولات دخول الإدارة تنعد لحالها
    rate_limit("admin_login:" + request.client.host)
    row = get_verified_user(email, password)
    # كلمة المرور صح لكن الحساب مو إدارة: نفس الخطأ، حتى ما ينكشف نوع الحساب
    if row["role"] != "admin":
        raise HTTPException(status_code=403, detail="e_creds")
    create_session(response, row["id"])
    return public_user(row)


@router.post("/auth/logout")
def logout(request: Request, response: Response):
    # end_session(request, response)   [ج5]
    end_session(request, response)
    # return {}                         (قاموس فاضي)
    return {}


@router.get("/me")
def me(user: dict = Depends(current_user)):
    # user = Depends(current_user)      [ج4]   ترجع 401 لحالها إذا ما فيه دخول
    # return public_user(user)
    return public_user(user)
