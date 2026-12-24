# تقرير شرح ملفي auth و requests

مشروع سكيوري، مجلد `backend/routers`.
التقرير مقسوم ثلاثة أقسام: قاموس الكلمات، شرح auth سطرًا بسطر، شرح requests سطرًا بسطر.
قاعدة التقرير: الكود في العمود الأول فقط، والشرح بالعربي في العمود الثاني.

---

## القسم الأول: قاموس الكلمات

### كلمات بايثون الأساسية

| الكلمة | معناها |
|---|---|
| `import` | يجيب أدوات جاهزة من ملف أو مكتبة حتى تستخدمها في ملفك |
| `from X import Y` | يجيب أداة وحدة Y من داخل X، فتكتبها باسمها مباشرة |
| `def` | يعرّف دالة: مجموعة أوامر لها اسم تنادونها وقت الحاجة |
| `return` | يرجع نتيجة الدالة لمن ناداها، وتنتهي الدالة عنده |
| `if` | ينفذ الأوامر تحته فقط إذا الشرط صحيح |
| `elif` | شرط إضافي يُفحص إذا الشرط الأول ما تحقق |
| `else` | يُنفذ إذا ما تحقق أي شرط قبله |
| `for x in قائمة` | يكرر الأوامر تحته مرة لكل عنصر في القائمة |
| `while` | يكرر الأوامر طول ما الشرط صحيح |
| `break` | يوقف التكرار فورًا |
| `and` | يكون الشرط صحيح إذا الطرفين صحيحين |
| `or` | يكون الشرط صحيح إذا واحد من الطرفين صحيح |
| `not` | يعكس الشرط: الصحيح يصير خطأ |
| `in` | يفحص هل العنصر موجود داخل قائمة |
| `not in` | يفحص أن العنصر غير موجود داخل قائمة |
| `is None` | يفحص أن القيمة فاضية تمامًا (لا شيء) |
| `is not None` | يفحص أن القيمة موجودة |
| `None` | قيمة تعني لا شيء، غير الصفر وغير النص الفاضي |
| `True` و `False` | القيمتان الصحيح والخطأ |
| `try` و `except` | جرّب هذا الكود، وإذا طلع خطأ من نوع معين نفذ بدله الكود تحت except |
| `raise` | يرمي خطأ بنفسك ويوقف الدالة |
| `with ... as ...` | يفتح شيء (مثل قاعدة البيانات) ويقفله لحاله في النهاية حتى لو صار خطأ |
| `class` | يعرّف قالب يصف شكل البيانات |
| `str` | نوع النص |
| `bool` | نوع صحيح/خطأ |
| `dict` | قاموس: أزواج مفتاح وقيمة، مثل `{"name": "Ali"}` |
| `list` | قائمة: عناصر مرتبة بين `[ ]` |
| `str \| None` | نص أو لا شيء (يعني الحقل اختياري) |
| `# تعليق` | سطر يتجاهله بايثون، للشرح فقط |

### دوال جاهزة في بايثون

| الكلمة | معناها |
|---|---|
| `len(x)` | يرجع عدد الحروف في النص أو عدد العناصر في القائمة |
| `str(x)` | يحوّل القيمة إلى نص، نحتاجه لأن الواجهة تتوقع الأرقام نصوص |
| `dict(x)` | يحوّل الصف إلى قاموس عادي |
| `.strip()` | يشيل المسافات من بداية النص ونهايته |
| `.lower()` | يحوّل الحروف الإنجليزية إلى صغيرة |
| `.get(مفتاح)` | يجيب القيمة من القاموس، ويرجع `None` بدل ما يطلع خطأ إذا المفتاح غير موجود |
| `.append(x)` | يضيف عنصر لآخر القائمة |

### أدوات FastAPI و pydantic

| الكلمة | معناها |
|---|---|
| `APIRouter()` | مجموعة مسارات (روابط) تنربط بالتطبيق الرئيسي في main.py |
| `@router.get("/x")` | يقول: لما أحد يطلب الرابط x بطريقة GET (قراءة) شغّل الدالة تحتي |
| `@router.post("/x")` | نفس الشي لكن بطريقة POST (إرسال بيانات) |
| `{request_id}` في الرابط | جزء متغير من الرابط، ينمرر للدالة كمعامل بنفس الاسم |
| `BaseModel` | الصنف الأساسي من pydantic، نرث منه حتى يفحص FastAPI البيانات القادمة |
| `Request` | يمثل الطلب القادم من المتصفح (منه نعرف عنوان الزائر والكوكي) |
| `Response` | يمثل الرد، نحطّ عليه الكوكي |
| `HTTPException(status_code, detail)` | يوقف الدالة ويرجع للمتصفح رمز خطأ ورسالة |
| `Depends(دالة)` | يقول لـ FastAPI: شغّل هذي الدالة أولًا وأعطني نتيجتها في المعامل |
| `request.client.host` | عنوان الزائر، نستخدمه في حد المحاولات |

### رموز الأخطاء (HTTP status)

| الرمز | معناه عندنا |
|---|---|
| `200` | نجح |
| `400` | الطلب غلط بسبب حالة الطلب أو المراحل |
| `401` | ما سجلت دخول |
| `403` | ممنوع (بيانات دخول غلط أو صلاحية ناقصة) |
| `404` | غير موجود |
| `422` | الحقول ناقصة أو غلط |
| `429` | محاولات كثيرة، انتظر |
| `501` | الدالة لسا ما انكتبت (كانت stub) |

### مفاتيح الأخطاء (تترجمها الواجهة)

| المفتاح | معناه |
|---|---|
| `e_auth` | لازم تسجل دخول |
| `e_creds` | بيانات الدخول أو التسجيل غير صالحة |
| `e_fill` | حقول ناقصة أو قيمة غير مسموحة |
| `e_generic` | خطأ عام (نستخدمه مع حد المحاولات) |
| `e_missing` | العنصر غير موجود |
| `e_noauth` | ما أكدت أنك تملك الموقع أو معك إذن |
| `e_role` | صلاحيتك لا تكفي |
| `e_stage` | المرحلة الحالية ما تسمح بهذا الإجراء |
| `e_step` | قفزة غير مسموحة بين المراحل |
| `e_pending` | فيه نتائج لسا ما انراجعت |
| `e_open` | فيه نتائج مؤكدة لسا ما انقفلت |

### أوامر قاعدة البيانات (sqlite3)

| الكلمة | معناها |
|---|---|
| `get_db()` | يفتح قاعدة البيانات، ويحفظ التغييرات لحاله في النهاية، ويتراجع إذا صار خطأ |
| `db.execute(sql, (قيم,))` | ينفذ أمر SQL، وعلامة `?` مكان كل قيمة، والقيم في قوسين (tuple) |
| `.fetchone()` | يجيب صف واحد، أو `None` إذا ما فيه |
| `.fetchall()` | يجيب كل الصفوف في قائمة |
| `cur.lastrowid` | رقم الصف اللي انضاف توًّا |
| `SELECT ... FROM ... WHERE` | اجلب أعمدة من جدول بشرط |
| `INSERT INTO ... VALUES` | أضف صف جديد |
| `UPDATE ... SET ... WHERE` | عدّل صفوف موجودة |
| `ORDER BY id` | رتّب النتيجة بحسب الرقم |
| `?` | مكان القيمة. لا تلصقون مدخلات المستخدم في نص SQL أبدًا (هذا يمنع SQL injection) |
| `sqlite3.IntegrityError` | خطأ يطلع إذا انكسر شرط في الجدول، مثل بريد مكرر |
| `row["col"]` | تجيب قيمة عمود من صف |

### دوال المشروع (من security.py و database.py)

| الدالة | وظيفتها |
|---|---|
| `hash_password(p)` | تحوّل كلمة المرور إلى بصمة Argon2 لا ترجع |
| `verify_password(p, stored)` | تقارن كلمة المرور بالبصمة. مرروا `None` إذا البريد غير موجود |
| `rate_limit(key)` | تحدد 5 محاولات كل 5 دقائق لنفس المفتاح، وإلا 429 |
| `create_session(response, user_id)` | تفتح جلسة وتحط كوكي HttpOnly لمدة 8 ساعات |
| `end_session(request, response)` | تحذف الجلسة والكوكي |
| `current_user` | ترجع المستخدم الحالي أو 401 |
| `require_staff` | تسمح للموظف والإدارة فقط، وإلا 403 |
| `require_admin` | تسمح للإدارة فقط |
| `public_user(u)` | ترجع فقط email و name و role، حتى ما تكشفون الباقي |

---

## القسم الثاني: شرح auth.py

الأجزاء اللي تغيرت: الاستيراد، الدالة المساعدة، باقي login، admin_login، logout، me.
كود التسجيل (register) كتبه فريقكم وما لمسته.

### الاستيراد

| الكود | الشرح |
|---|---|
| `from fastapi import APIRouter, Depends, HTTPException, Request, Response` | أضفنا `Depends` لأن مسار me يحتاجها |
| `from security import (hash_password, ..., end_session, current_user, ...)` | أضفنا `end_session` للخروج و `current_user` لمسار me. القوسين تخلي الاستيراد على أكثر من سطر |
| (حذفنا) `from todo import todo` | ما عاد نحتاجه لأن ما بقي مسار فاضي |

### الدالة المساعدة get_verified_user

كتبناها مرة وحدة لأن login و admin_login يشتركون في نفس الخطوات 2 و 3 و 4.

| الكود | الشرح |
|---|---|
| `def get_verified_user(email, password):` | دالة تأخذ البريد وكلمة المرور وترجع صف المستخدم إذا صح الدخول |
| `with get_db() as db:` | تفتح القاعدة |
| `row = db.execute("SELECT id, email, name, password_hash, role FROM users WHERE email = ?", (email,)).fetchone()` | تدور على المستخدم بالبريد. `(email,)` فيه فاصلة لأنه قيمة وحدة |
| `if row is None:` | إذا ما لقينا مستخدم بهذا البريد |
| `stored = None` | نمرر لا شيء لـ verify_password، فتاخذ نفس الوقت تقريبًا ولا ينكشف أن البريد غير مسجل |
| `else: stored = row["password_hash"]` | غير كذا نمرر البصمة المخزنة |
| `if not verify_password(password, stored):` | إذا كلمة المرور غلط، أو ما فيه حساب |
| `raise HTTPException(status_code=403, detail="e_creds")` | نرجع نفس الخطأ في الحالتين، حتى ما يعرف المخترق أي واحد غلط |
| `return row` | نرجع الصف لمن ناداها |

### مسار login

| الكود | الشرح |
|---|---|
| `class login_data(BaseModel):` | قالب يصف الجسم القادم: بريد وكلمة مرور |
| `email: str` و `password: str` | الحقلين نصوص. لو ناقص حقل يرجع 422 تلقائيًا |
| `@router.post("/auth/login")` | الرابط (مع `/api` من main.py يصير `/api/auth/login`) |
| `def login(loginIn: login_data, request: Request, response: Response):` | المعامل `loginIn` هو البيانات، و `request` لمعرفة عنوان الزائر، و `response` لوضع الكوكي |
| `email = loginIn.email.strip().lower()` | ننظف البريد. نقرأ من اسم المعامل `loginIn` مو من اسم القالب |
| `password = loginIn.password` | كلمة المرور بدون strip، لأن المسافات ممكن تكون جزء منها |
| `rate_limit("login:" + request.client.host)` | الخطوة 1: أقصى 5 محاولات من نفس العنوان |
| `row = get_verified_user(email, password)` | الخطوات 2 و 3 و 4 عبر الدالة المساعدة |
| `create_session(response, row["id"])` | الخطوة 5: نفتح الجلسة ونحط الكوكي |
| `return public_user(row)` | نرجع فقط البريد والاسم والدور |

### مسار admin_login

| الكود | الشرح |
|---|---|
| `@router.post("/admin/login")` | رابط دخول الإدارة |
| `rate_limit("admin_login:" + request.client.host)` | مفتاح مختلف عن login حتى تنعد المحاولات لحالها |
| `row = get_verified_user(email, password)` | نفس التحقق |
| `if row["role"] != "admin":` | إذا الحساب موظف أو عميل |
| `raise HTTPException(status_code=403, detail="e_creds")` | نفس الخطأ، فما ينكشف أن هذا الحساب موجود وصلاحيته غير كافية |
| `create_session(...)` ثم `return public_user(row)` | تفتح الجلسة للإدارة فقط |

### مسار logout

| الكود | الشرح |
|---|---|
| `def logout(request: Request, response: Response):` | نحتاج request لقراءة الكوكي و response لحذفها |
| `end_session(request, response)` | تحذف الجلسة من القاعدة والكوكي من المتصفح |
| `return {}` | قاموس فاضي، هذا اللي تتوقعه الواجهة |

### مسار me

| الكود | الشرح |
|---|---|
| `def me(user: dict = Depends(current_user)):` | FastAPI يشغل current_user قبل الدالة. إذا ما فيه دخول يرجع 401 لحاله ولا تشتغل me |
| `return public_user(user)` | يرجع بيانات المستخدم الحالي |

---

## القسم الثالث: شرح requests.py

### الاستيراد والثوابت

| الكود | الشرح |
|---|---|
| `from fastapi import APIRouter, Depends, HTTPException` | الأدوات الأساسية |
| `from pydantic import BaseModel` | لتعريف قوالب البيانات |
| `from database import get_db` | للتعامل مع القاعدة |
| `from security import current_user, require_staff` | الأولى لأي مسجّل، والثانية للموظف والإدارة |
| `NEXT = {"pending_auth": "approved", ...}` | قاموس: لكل مرحلة المرحلة اللي بعدها. نستخدمه لمنع القفز |
| `STAFF_ROLES = ["staff", "admin"]` | قائمة أدوار الموظفين، حتى ما نكررها |
| `PUBLISHED = ["delivered", "fixing", "retest", "closed"]` | المراحل اللي بعد التسليم، العميل يشوف فيها النتائج |
| `LEVELS = ["high", "med", "low"]` | القيم المسموحة للخطورة والثقة |

### القوالب

| الكود | الشرح |
|---|---|
| `class RequestIn(BaseModel):` | شكل بيانات إنشاء طلب |
| `excluded: str = ""` | القيمة بعد `=` تعني أن الحقل اختياري |
| `authorized: bool` | لازم صح أو خطأ |
| `class StateIn(BaseModel): state: str` | المرحلة الجديدة المطلوبة |
| `class FindingIn(BaseModel):` | حقول النتيجة التسعة، كلها نصوص |
| `class FindingUpdateIn(BaseModel):` | حقلين اختياريين |
| `review: str \| None = None` | نص أو لا شيء، والافتراضي لا شيء، يعني الموظف يرسل واحد منهم أو الاثنين |

### دالة serialize_request

تحوّل صف القاعدة إلى الشكل اللي تتوقعه الواجهة.

| الكود | الشرح |
|---|---|
| `def serialize_request(row, user) -> dict:` | تأخذ صف الطلب والمستخدم الحالي، وترجع قاموس |
| `owner = db.execute("SELECT email FROM users WHERE id = ?", (row["owner_id"],)).fetchone()` | نجيب بريد صاحب الطلب، لأن الواجهة تتوقع البريد مو الرقم |
| `finding_rows = db.execute("SELECT * FROM findings WHERE request_id = ? ORDER BY id", (row["id"],)).fetchall()` | كل نتائج هذا الطلب |
| `is_staff = user["role"] in STAFF_ROLES` | هل المستخدم موظف أو إدارة |
| `published = row["state"] in PUBLISHED` | هل الطلب وصل مرحلة التسليم |
| `findings = []` | قائمة فاضية نعبّيها |
| `for f in finding_rows:` | نمر على كل نتيجة |
| `show = is_staff or (published and f["review"] == "confirmed")` | الموظف يشوف الكل. العميل يشوف فقط المؤكدة وبعد التسليم |
| `if show: findings.append({...})` | نضيف النتيجة بالشكل المطلوب، و`id` نص بـ `str` |
| `return {"id": str(row["id"]), "owner": owner["email"], ..., "window": row["time_window"], ...}` | نبني الرد النهائي. العمود اسمه `time_window` والمفتاح اللي تتوقعه الواجهة `window` |

### دالة find_request

| الكود | الشرح |
|---|---|
| `def find_request(db, request_id, user):` | دالة مساعدة تستخدمها كل المسارات اللي تحتاج طلب معيّن |
| `row = db.execute("SELECT * FROM requests WHERE id = ?", (request_id,)).fetchone()` | نجيب الطلب بالرقم |
| `if row is None: raise HTTPException(404, "e_missing")` | غير موجود |
| `if user["role"] not in STAFF_ROLES and row["owner_id"] != user["id"]:` | عميل يطلب طلب غيره |
| `raise HTTPException(status_code=404, detail="e_missing")` | نرجع 404 مو 403، حتى ما يعرف العميل أن طلب غيره موجود |

### GET /requests

| الكود | الشرح |
|---|---|
| `def list_requests(user: dict = Depends(current_user)):` | يلزم تسجيل دخول |
| `if user["role"] == "client":` | العميل |
| `WHERE owner_id = ?` مع `(user["id"],)` | طلباته فقط |
| `else: SELECT * FROM requests` | الموظف والإدارة يشوفون الكل |
| `result = []` ثم `for row in rows: result.append(serialize_request(row, user))` | نحوّل كل صف للشكل المطلوب |
| `return result` | قائمة الطلبات |

### GET /requests/{request_id}

| الكود | الشرح |
|---|---|
| `def get_request(request_id: str, user=...)` | رقم الطلب من الرابط |
| `row = find_request(db, request_id, user)` | تجيب الطلب وتفحص الملكية |
| `return serialize_request(row, user)` | ترجعه بالشكل المطلوب |

### POST /requests

| الكود | الشرح |
|---|---|
| `def create_request(data: RequestIn, user=Depends(current_user))` | أي مسجّل يقدر ينشئ طلب |
| `if data.authorized is not True:` | إذا ما أكد أنه يملك الموقع أو معه إذن |
| `raise HTTPException(status_code=400, detail="e_noauth")` | نرفض |
| `company = data.company.strip()` وبقية الحقول | ننظف المسافات |
| `if company == "" or url == "" or scope == "" or window == "":` | الحقول المطلوبة ما تكون فاضية. `excluded` اختياري |
| `if len(company) > 100 or ...:` | حدود طول حتى ما أحد يرسل نصوص ضخمة |
| `found = db.execute("SELECT id FROM services WHERE id = ?", (data.service,)).fetchone()` | هل الخدمة موجودة |
| `INSERT INTO requests (owner_id, ..., time_window) VALUES (?, ...)` | نضيف الطلب. `owner_id` من `user["id"]` مو من البيانات، فما أحد يقدر يسجل طلب باسم غيره |
| الحالة الابتدائية | ما كتبناها لأن القاعدة تحط `pending_auth` تلقائيًا |
| `row = db.execute("SELECT * ... WHERE id = ?", (cur.lastrowid,)).fetchone()` | نجيب الصف اللي انضاف |
| `return serialize_request(row, user)` | نرجعه |

### POST /requests/{id}/state

| الكود | الشرح |
|---|---|
| `user: dict = Depends(require_staff)` | الموظف والإدارة فقط. العميل يرجع له 403 |
| `current = row["state"]` و `new_state = data.state` | المرحلة الحالية والمطلوبة |
| `if new_state == "stopped":` | الإيقاف مسموح من أي مرحلة قبل الإغلاق |
| `if current == "closed" or current == "stopped": raise ... "e_step"` | ما نوقف طلب مقفل أو موقوف أصلًا |
| `if NEXT.get(current) != new_state: raise ... "e_step"` | المرحلة المطلوبة لازم تكون هي التالية بالضبط. `.get` ترجع `None` للمرحلة stopped فيرفض أي انتقال منها |
| `if new_state == "delivered":` | قبل التسليم |
| `SELECT id FROM findings WHERE request_id = ? AND review = 'pending'` | هل فيه نتيجة ما انراجعت |
| `if waiting is not None: raise ... "e_pending"` | إذا فيه، نرفض |
| `if new_state == "closed":` | قبل الإغلاق |
| `... review = 'confirmed' AND status != 'closed'` | هل فيه نتيجة مؤكدة ما انقفلت |
| `if unfixed is not None: raise ... "e_open"` | إذا فيه، نرفض |
| `UPDATE requests SET state = ? WHERE id = ?` | نغير المرحلة |
| `INSERT INTO state_log (request_id, user_id, state) VALUES (?, ?, ?)` | نسجل من غيّر وإلى أي مرحلة (سجل للمراجعة) |
| `return serialize_request(row, user)` | نرجع الطلب كامل |

### POST /requests/{id}/findings

| الكود | الشرح |
|---|---|
| `user = Depends(require_staff)` | الموظف والإدارة فقط |
| `title = data.title.strip()` وبقية الحقول | ننظف |
| `if title == "" or asset == "" or ...:` | ما يصير حقل فاضي |
| `if data.severity not in LEVELS or data.confidence not in LEVELS:` | القيم المسموحة high و med و low فقط |
| `if data.side not in ["def", "att"]:` | def دفاع و att هجوم |
| `if row["state"] != "running" and row["state"] != "review":` | النتائج تنضاف فقط أثناء الفحص أو المراجعة |
| `raise HTTPException(status_code=400, detail="e_stage")` | غير كذا نرفض |
| `INSERT INTO findings (...) VALUES (?, ...)` | نضيف. `review` و `status` ما نكتبهم، القاعدة تحط `pending` و `open` |
| `return serialize_request(row, user)` | نرجع الطلب كامل |

### POST /requests/{id}/findings/{finding_id}

| الكود | الشرح |
|---|---|
| `user = Depends(current_user)` | نستخدم current_user مو require_staff لأن العميل يستخدم هذا المسار أيضًا (لطلب إعادة الفحص)، ونفرّق بين الدورين داخل الدالة |
| `row = find_request(db, request_id, user)` | عميل يحاول على طلب غيره يرجع له 404 |
| `f = db.execute("SELECT * FROM findings WHERE id = ? AND request_id = ?", ...)` | النتيجة لازم تتبع نفس الطلب |
| `if f is None: raise ... 404 e_missing` | غير موجودة |
| `if user["role"] in STAFF_ROLES:` | فرع الموظف والإدارة |
| `if data.review is not None:` | إذا أرسل review |
| `if data.review not in ["pending", "confirmed", "rejected"]:` | فحص القيمة، وإلا 422 |
| `UPDATE findings SET review = ? WHERE id = ?` | نحدّثها. نفس الشي لـ status |
| `else:` | فرع العميل |
| `allowed = (data.status == "retest" and data.review is None and ...)` | العميل مسموح له فقط: status يساوي retest، وبدون review، لنتيجة مؤكدة ومفتوحة، والطلب في delivered أو fixing أو retest |
| `if not allowed: raise HTTPException(status_code=403, detail="e_role")` | غير كذا ممنوع |
| `UPDATE findings SET status = 'retest' WHERE id = ?` | نسجل طلب إعادة الفحص |
| `return serialize_request(row, user)` | نرجع الطلب كامل |

---

## قسم الاختبارات

اختبرت الملفين على نسخة من المشروع بجلسات حقيقية (كوكي حقيقية، مو تجاوز للصلاحيات). النتيجة: 68 فحص، كلها نجحت، ولا واحد رجع 500.

- auth: تسجيل ثم me ثم خروج ثم me يرجع 401؛ دخول صحيح؛ كلمة مرور غلط وبريد غير موجود يرجعان نفس 403؛ حقل ناقص 422؛ دخول موظف من login؛ admin_login يرفض الموظف والعميل (403) ويقبل الإدارة؛ المحاولة السادسة 429.
- requests: إنشاء بدون تأكيد ملكية 400؛ حقل فاضي 422؛ خدمة غير موجودة 400؛ الطلب يظهر لصاحبه فقط؛ عميل آخر يرجع له 404؛ محاولة حقن `owner_id` و `state` ما تأثر.
- المراحل: قفزة مرفوضة؛ مرحلة غير موجودة مرفوضة؛ تسليم مع نتيجة pending مرفوض؛ إغلاق مع نتيجة مؤكدة مفتوحة مرفوض؛ stopped تنفع قبل الإغلاق فقط؛ سجل state_log يتسجل.
- النتائج: العميل ما يشوف شي قبل التسليم، وبعده يشوف المؤكدة فقط؛ إضافة نتيجة خارج running و review مرفوضة؛ قيم غلط مرفوضة؛ العميل يقدر يطلب retest مرة وحدة فقط ولنتيجة مؤكدة مفتوحة.
- admin/overview يشتغل الحين مع وجود طلبات (كان يرجع 501 قبل كتابة requests).

ما اختبرته: الواجهة متصلة بالسيرفر الحقيقي (`MOCK` لسا `true`)، ماك، https، ضغط متزامن.

## ملاحظات

- ملف auth الأصلي (نسختكم) محفوظ كنسخة احتياطية في `backend/_review/auth_team_backup.py`.
- فحص `name == ""` موجود في register عندكم الحين، فثغرة الاسم المسافات انسدت.
- admin_login يرجع 403 e_creds لحساب غير إدارة، قصدًا، حتى ما ينكشف نوع الحساب.
- أخطاء "ما عندك إذن" على إنشاء الطلب ترجع 400 (e_noauth)، وما غيرت مفاتيح الأخطاء لأن الواجهة تعرف فقط المفاتيح المذكورة في القاموس.

## المصادر

| المصدر | الموثوقية | التاريخ |
|---|---|---|
| FastAPI، صفحات Request Body و Handling Errors و Dependencies و Response Cookies (fastapi.tiangolo.com) | رسمي | لا تاريخ ظاهر في الصفحات |
| Python Tutorial، Modules (docs.python.org) | رسمي | آخر تحديث 18 ديسمبر 2026 |
| Python Tutorial، Errors and Exceptions (docs.python.org) | رسمي | آخر تحديث 16 ديسمبر 2026 |
| `frontend/API.md` و `database.py` و `security.py` في مشروعكم | ملفات مشروعكم، قرأتها بنفسي | نسخ اليوم |

درجة الثقة في الكود: عالية، لأنه اتجرب فعليًا بالأرقام أعلاه.

## الخلاصة

- auth صار كامل: login و admin_login و logout و me، وكلها تعتمد على دالة مساعدة وحدة للتحقق.
- requests صار كامل بكل مساراته الستة والمراحل والصلاحيات، ويرتبط مع ما كتبناه قبل في catalog و admin.
- اللي كتبه فريقكم في register ما تغير.
