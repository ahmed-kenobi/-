# عقد الربط بين الواجهة والخادم

الواجهة ترسل كل طلباتها من `assets/js/api.js` إلى `/api`. ابنوا هذه المسارات، ثم غيّروا `MOCK = true` إلى `false` واحذفوا سطر `mock.js` من ملفات HTML السبعة.

## قواعد عامة
- JSON في الطلب والرد. الخطأ: رمز 4xx و `{"detail": "رسالة عربية"}`.
- الجلسة بكوكي `HttpOnly` و `SameSite` (الواجهة لا تخزّن أي توكن).
- قدّموا الواجهة من نفس الخادم حتى لا تحتاجون CORS. سطر الربط في FastAPI يوضع **بعد** مسارات `/api`:
  `app.mount("/", StaticFiles(directory="frontend", html=True), name="frontend")`

## المسارات
| الطريقة | المسار | يرسل | يرجع | من |
|---|---|---|---|---|
| POST | /api/auth/register | email, password, name | User | الكل (دائمًا عميل) |
| POST | /api/auth/login | email, password | User | الكل |
| POST | /api/admin/login | email, password | User بدور admin | الكل |
| POST | /api/auth/logout | | {} | مسجّل |
| GET | /api/me | | User أو 401 | مسجّل |
| GET | /api/catalog | | services (الظاهرة), settings | الكل |
| POST | /api/quotes | service, company, email, details | {} | الكل (ضعوا حدًّا للتكرار) |
| POST | /api/orders | service, company, email | Order | مسجّل |
| GET | /api/requests | | Request[] | العميل: طلباته. الموظف والإدارة: الكل |
| GET | /api/requests/{id} | | Request | صاحبه أو موظف |
| POST | /api/requests | company, url, service, scope, excluded, window, authorized | Request | مسجّل |
| POST | /api/requests/{id}/state | state | Request | موظف أو إدارة |
| POST | /api/requests/{id}/findings | title, severity, side, confidence, asset, evidence, fix, owner, due | Request | موظف أو إدارة |
| POST | /api/requests/{id}/findings/{fid} | review أو status | Request | موظف أو إدارة. العميل: status=retest فقط |
| GET | /api/admin/overview | | services, settings, quotes, orders, requests | إدارة |
| POST | /api/admin/services/{id} | price, visible | Service | إدارة |
| POST | /api/admin/settings | announce (3 نصوص: ar, en, ru), contact | settings | إدارة |
| POST | /api/admin/quotes/{id} | status (new, contacted, closed) | {} | إدارة |

## الأشكال
- User: `email, name, role (client|staff|admin)`
- Service: `id, group (dev|biz), price (رقم، أو null للتفاوض), star, visible`
- معرّفات الخدمات ثابتة: `dev_full, web, ios, code, server, biz_full, blue, red` (نصوصها المترجمة في i18n.js)
- Request: `id, owner, company, url, service, scope, excluded, window, state, created (YYYY-MM-DD), findings[]`
- Finding: `id, title, severity (high|med|low), side (def|att), confidence (high|med|low), asset, evidence, fix, owner, due, review (pending|confirmed|rejected), status (open|retest|closed)`
- رسائل الخطأ في `detail` يفضّل تكون مفتاح ترجمة مثل `e_creds` أو `e_role` حتى تظهر بلغة المستخدم.

## المراحل
`pending_auth → approved → scheduled → running → review → delivered → fixing → retest → closed`
ومن أي مرحلة قبل الإغلاق: `stopped`.

## شروط لازم الخادم يفرضها (الواجهة وحدها لا تحمي شيئًا)
1. التحقق من الدور وملكية الطلب في كل مسار.
2. حساب الموظف ينشأ من الخادم فقط، لا من صفحة التسجيل.
3. كلمات المرور تُخزّن مجزّأة (hash).
4. لا قفز بين المراحل، ولا فحص قبل `approved`.
5. لا تسليم وفيه نتيجة `pending`، ولا إغلاق وفيه نتيجة مؤكدة غير `closed`.
6. العميل يرى النتائج المؤكدة فقط، وبعد `delivered`.
7. السعر يؤخذ من الخادم، ولا يُقبل من المتصفح.
8. الفحص نفسه لا يشتغل إلا على مواقع تملكونها أو معكم إذن مكتوب لها. للعرض استخدموا موقعًا تجريبيًا محليًا.
