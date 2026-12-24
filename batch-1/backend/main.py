"""
securey | سكيوري - الخادم
هذا الملف يربط الأجزاء ببعض. منطق المشروع تكتبونه في database.py و security.py و routers/

الملفات خارج routers/ جاهزة. شغلكم داخل routers/ بهذا الترتيب:
  1) auth.py   2) catalog.py   3) requests.py (أهم ملف)   4) admin.py
"""
from pathlib import Path

from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from database import init_db
from routers import admin, auth, catalog, requests
import ai_routes

app = FastAPI(title="securey API")

# تنشأ الجداول عند تشغيل الخادم
init_db()

app.include_router(auth.router, prefix="/api")
app.include_router(catalog.router, prefix="/api")
app.include_router(requests.router, prefix="/api")
app.include_router(admin.router, prefix="/api/admin")
app.include_router(ai_routes.router, prefix="/api")


@app.exception_handler(RequestValidationError)
def validation_error(request, exc):
    # الواجهة تتوقع مفتاح ترجمة، لا تفاصيل التحقق
    return JSONResponse(status_code=422, content={"detail": "e_fill"})

# الواجهة تُقدَّم من نفس الخادم. لازم يبقى هذا السطر آخر شيء
FRONTEND = Path(__file__).resolve().parent.parent / "frontend"
if FRONTEND.is_dir():
    app.mount("/", StaticFiles(directory=FRONTEND, html=True), name="frontend")
