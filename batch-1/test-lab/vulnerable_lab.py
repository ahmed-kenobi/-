"""
مختبر ثغرات تجريبي لاختبار فحص securey.
يشتغل على جهازك فقط (127.0.0.1) ولا يُفتح للشبكة. كل الأسرار والبيانات وهمية.
التشغيل:  python3 vulnerable_lab.py
العنوان:  http://127.0.0.1:9000
"""
import sqlite3
from html import escape
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import urlparse, parse_qs

HOST, PORT = "127.0.0.1", 9000

db = sqlite3.connect(":memory:", check_same_thread=False)
db.execute("CREATE TABLE products (id INTEGER, name TEXT, price INTEGER)")
db.execute("CREATE TABLE users (id INTEGER, email TEXT, secret TEXT)")
db.executemany("INSERT INTO products VALUES (?,?,?)", [(1, "قهوة", 20), (2, "شاي", 10), (3, "عسل", 45)])
db.executemany("INSERT INTO users VALUES (?,?,?)", [
    (1, "owner@lab.test", "FAKE-SECRET-1"), (2, "ali@lab.test", "FAKE-SECRET-2"), (3, "sara@lab.test", "FAKE-SECRET-3")])

PAGE = """<!doctype html><meta charset="utf-8"><title>متجر المختبر</title>
<body dir="rtl" style="font-family:sans-serif;max-width:640px;margin:30px auto">
<h1>متجر المختبر (موقع تجريبي)</h1>
<form action="/search"><input name="q" placeholder="ابحث"><button>بحث</button></form>
<p><a href="/product?id=1">منتج 1</a> | <a href="/product?id=2">منتج 2</a> | <a href="/files/">الملفات</a> | <a href="/admin-old/login">إدارة</a></p>
<!-- TODO: احذفوا صفحة /admin-old قبل الإطلاق، وكلمة المرور القديمة في /.env -->
<script src="/app.js"></script></body>"""

APP_JS = 'var API_KEY = "FAKE-KEY-sk_live_0000000000000000"; // مفتاح وهمي لكنه مكشوف في الواجهة\n'
ENV = "DB_PASSWORD=FAKE-password-123\nJWT_SECRET=FAKE-jwt-secret\n"
ROBOTS = "User-agent: *\nDisallow: /admin-old/\nDisallow: /backup/\n"
SQLDUMP = "-- نسخة قاعدة بيانات وهمية\nINSERT INTO users VALUES (1,'owner@lab.test','FAKE-SECRET-1');\n"


class H(BaseHTTPRequestHandler):
    server_version = "Apache/2.2.15"   # نسخة قديمة معلنة
    sys_version = ""

    def send(self, body, ctype="text/html; charset=utf-8", code=200, extra=None):
        data = body.encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Set-Cookie", "session=abc123; Path=/")   # بدون HttpOnly/Secure/SameSite
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, *a):
        pass

    def do_GET(self):
        u = urlparse(self.path)
        q = {k: v[0] for k, v in parse_qs(u.query).items()}
        p = u.path
        if p == "/":
            return self.send(PAGE)
        if p == "/search":                                   # XSS
            return self.send(PAGE + "<h3>نتائج البحث عن: " + q.get("q", "") + "</h3>")
        if p == "/product":                                  # SQL injection
            try:
                rows = db.execute("SELECT name, price FROM products WHERE id = " + q.get("id", "0")).fetchall()
            except Exception as e:
                return self.send("خطأ في قاعدة البيانات: " + escape(str(e)) +
                                 "\nSQL: SELECT name, price FROM products WHERE id = " + q.get("id", ""), code=500)
            return self.send(PAGE + "<pre>" + escape(str(rows)) + "</pre>")
        if p == "/error":                                    # رسالة خطأ مفصلة
            return self.send('Traceback (most recent call last):\n  File "/srv/app/main.py", line 42, in handler\n'
                             '    db.connect("mysql://root:FAKE-password-123@10.0.0.5/shop")\nConnectionError', code=500,
                             ctype="text/plain; charset=utf-8")
        if p == "/go":                                       # إعادة توجيه مفتوحة
            return self.send("", code=302, extra={"Location": q.get("url", "/")})
        if p == "/api/user":                                 # IDOR + CORS مفتوح
            r = db.execute("SELECT id, email, secret FROM users WHERE id = ?", [q.get("id", "0")]).fetchone()
            return self.send(str(r), ctype="application/json", extra={"Access-Control-Allow-Origin": "*"})
        if p == "/app.js":
            return self.send(APP_JS, ctype="application/javascript")
        if p == "/.env":
            return self.send(ENV, ctype="text/plain; charset=utf-8")
        if p == "/robots.txt":
            return self.send(ROBOTS, ctype="text/plain; charset=utf-8")
        if p == "/backup/db.sql":
            return self.send(SQLDUMP, ctype="text/plain; charset=utf-8")
        if p in ("/files/", "/backup/"):                     # عرض محتوى المجلد
            return self.send("<h1>Index of " + p + "</h1><ul><li><a href='/backup/db.sql'>db.sql</a></li></ul>")
        if p == "/admin-old/login":                          # كلمة مرور افتراضية بدون حد للمحاولات
            return self.send("<form method=post><input name=u placeholder=user><input name=p type=password>"
                             "<button>دخول</button></form>")
        return self.send("غير موجود", code=404)

    def do_POST(self):
        if urlparse(self.path).path == "/admin-old/login":
            n = int(self.headers.get("Content-Length", 0))
            f = {k: v[0] for k, v in parse_qs(self.rfile.read(n).decode()).items()}
            if f.get("u") == "admin" and f.get("p") == "admin":
                return self.send("تم الدخول للوحة الإدارة (وهمية)")
            return self.send("بيانات خاطئة", code=401)
        return self.send("غير موجود", code=404)


if __name__ == "__main__":
    print("المختبر شغال: http://%s:%d  (Ctrl+C للإيقاف)" % (HOST, PORT))
    HTTPServer((HOST, PORT), H).serve_forever()
