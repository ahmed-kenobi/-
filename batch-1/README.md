# securey | سكيوري

منصة خدمات أمن سيبراني للشركات الصغيرة والمتوسطة والمطورين. مشروع طلابي، نموذج أولي: البيانات والأسعار والدفع تجريبية.

A student prototype of a cybersecurity services platform. All data, prices and payments are demo values.

## المحتوى
- `frontend-next/` الواجهة الحالية (Next.js)، عربي وإنجليزي
- `backend/` الخادم (Python / FastAPI)
- `frontend/` الواجهة القديمة
- `flowchart.pdf` و `flowchart.drawio` المخطط الانسيابي
- `test-lab/` كود فيه ثغرات مقصودة للتجربة فقط، لا تنشره على خادم حقيقي

## التشغيل
الواجهة (تحتاج Node.js):

    cd frontend-next
    cp .env.example .env.local
    npm install
    npm run dev

الخادم (تحتاج Python):

    cd backend
    python3 -m venv .venv
    source .venv/bin/activate
    pip install -r requirements.txt
    cp .env.example .env    # اكتب قيمك في الملف
    uvicorn main:app --port 8000

على Mac تقدر تشغّل الاثنين بملف `start.command` بعد تجهيز بيئة الخادم.

## ملاحظات
- أغلب ميزات الواجهة الجديدة تجريبية وتُحفظ في المتصفح، وليست مربوطة بالخادم.
- القيم في ملفات `.env` تجريبية لأغراض المشروع.

استُخدمت أدوات ذكاء اصطناعي (Claude) في بناء أجزاء من المشروع.
