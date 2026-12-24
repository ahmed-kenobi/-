# الخادم

## التشغيل (ماك)
من داخل مجلد backend:

    python3 -m venv .venv
    source .venv/bin/activate
    pip install -r requirements.txt
    cp .env.example .env      # ثم اكتبوا كلمتي المرور داخله
    fastapi dev main.py

في ويندوز سطر التفعيل: `.venv\Scripts\activate`

- الموقع: http://127.0.0.1:8000
- تجربة المسارات: http://127.0.0.1:8000/docs

المسار اللي ما برمجتوه يرجع 501.

الجاهز: database.py و security.py و main.py. شرح استخدامها في أول كل ملف.

## استقبال البيانات
الدوال الحالية بدون مدخلات للجسم. لكل مسار يستقبل بيانات، عرّفوا صنفًا من `pydantic.BaseModel`
بالحقول المكتوبة في التعليق، وأضيفوه معاملًا للدالة.

## الربط بالواجهة (بعد ما تخلصون)
1. في `frontend/assets/js/api.js` غيّروا `MOCK = true` إلى `false`.
2. احذفوا سطر `mock.js` من ملفات HTML السبعة، ثم احذفوا الملف نفسه.

التفاصيل الكاملة للمسارات في `frontend/API.md`.
