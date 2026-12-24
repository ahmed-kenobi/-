# المواضيع الجديدة عليكم (خارج السلايدات)

في التعليقات تلقون [ج1] و [ج2] ... وكل رقم هنا. ابحثوا بالجملة الإنجليزية كما هي.

| الرمز | الموضوع | ابحثوا بـ | مرجع رسمي |
|---|---|---|---|
| ج1 | ما هو GET و POST ورموز الحالة 401 و 403 و 404 | http methods and status codes | |
| ج2 | السطر الذي يبدأ بـ @router (مكتوب جاهز، افهموه فقط) | fastapi path operation decorator | https://fastapi.tiangolo.com/tutorial/bigger-applications/ |
| ج3 | استقبال البيانات بصنف BaseModel | fastapi request body pydantic basemodel | https://fastapi.tiangolo.com/tutorial/body/ |
| ج4 | Depends لفحص تسجيل الدخول | fastapi dependencies Depends | https://fastapi.tiangolo.com/tutorial/dependencies/ |
| ج5 | Response و Request والكوكي | fastapi response parameter cookies | https://fastapi.tiangolo.com/advanced/response-cookies/ |
| ج6 | إرجاع خطأ بـ raise HTTPException | fastapi HTTPException raise | https://fastapi.tiangolo.com/tutorial/handling-errors/ |
| ج7 | أوامر SELECT و INSERT و UPDATE و WHERE | sql select insert update where tutorial | |
| ج8 | sqlite3: علامة ? و fetchone و fetchall | python sqlite3 placeholders fetchone fetchall | https://docs.python.org/3/library/sqlite3.html |
| ج9 | رقم آخر صف مضاف | python sqlite3 lastrowid | https://docs.python.org/3/library/sqlite3.html |
| ج10 | متغير داخل المسار مثل {request_id} | fastapi path parameters | |
| ج11 | من قاعدة البيانات إلى قاموس | python sqlite3 row factory dict | https://docs.python.org/3/library/sqlite3.html |

## تعرفونها، لكن بشكل جديد
- with من درس الملفات: نفس الفكرة، لكن مع القاعدة: `with get_db() as db:`
- القاموس من درس القواميس: ما ترجعونه من الدالة يصير JSON تلقائيًا.
- try / except من درس قراءة الملفات: تستخدمونها مع أخطاء جديدة مثل ValueError.
- import: تستخدمون الصيغة `from security import rate_limit`.

## فخّ مشهور
إذا كان في الاستعلام علامة ? واحدة، اكتبوا القيمة هكذا `(email,)` بفاصلة. بدون الفاصلة يطلع خطأ.
