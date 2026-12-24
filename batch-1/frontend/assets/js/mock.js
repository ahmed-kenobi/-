/* خادم وهمي للعرض فقط. احذفه بعد ربط البايثون. لا توجد هنا أي حماية حقيقية. */
(function () {
  "use strict";
  var KEY = "securey_demo_v2";
  /* حسابات تجريبية مكتوبة مسبقًا. أي زائر يقدر يقرأها من هذا الملف: للعرض فقط. */
  var ACCOUNTS = {
    "admin@securey.test": { password: "Admin#Demo2026", role: "admin", name: "Admin" },
    "staff@securey.test": { password: "Staff#Demo2026", role: "staff", name: "Staff" }
  };
  function svc(id, group, price, star) { return { id: id, group: group, price: price, star: !!star, visible: true }; }
  function seed() {
    return { user: null, seq: 3, quotes: [], orders: [],
      settings: { announce: ["", "", ""], contact: "contact@securey.test" },
      services: [ svc("dev_full", "dev", 2900, true), svc("web", "dev", 1200), svc("ios", "dev", 1500), svc("code", "dev", 900), svc("server", "dev", 700),
                  svc("biz_full", "biz", null, true), svc("blue", "biz", null), svc("red", "biz", null) ],
      requests: [
      { id: "R-1", owner: "client@demo.test", company: ["متجر الواحة", "Oasis Store"], url: "https://shop.example.test", service: "web", state: "fixing",
        scope: ["الموقع العام وصفحة الدخول", "Public site and login page"], excluded: ["بوابة الدفع الخارجية", "External payment gateway"],
        window: ["من 12 إلى 4 فجرًا", "Midnight to 4 a.m."], created: "2026-12-10",
        findings: [
          { id: "F-1", title: ["صفحة الدخول لا تحدّ عدد المحاولات", "Login page does not limit attempts"], severity: "high", confidence: "high", side: "att", asset: "/login",
            evidence: ["مثال تجريبي: قُبلت محاولات خاطئة متتالية دون إيقاف.", "Demo example: repeated wrong attempts were accepted."],
            fix: ["حدّد عدد المحاولات وأضف تحققًا بخطوتين.", "Limit attempts and add two-step verification."],
            owner: ["مطوّر الموقع", "Site developer"], due: "2026-12-20", review: "confirmed", status: "open" },
          { id: "F-2", title: ["ترويسات أمان ناقصة", "Missing security headers"], severity: "med", confidence: "high", side: "def", asset: "shop.example.test",
            evidence: ["مثال تجريبي: لا توجد سياسة محتوى في رد السيرفر.", "Demo example: no content security policy in the response."],
            fix: ["أضف سياسة المحتوى وفعّل النقل الآمن الإلزامي.", "Add a content security policy and enforce HTTPS."],
            owner: ["مسؤول السيرفر", "Server admin"], due: "2026-12-27", review: "confirmed", status: "retest" }
        ] },
      { id: "R-2", owner: "other@demo.test", company: ["مكتب النخلة", "Palm Office"], url: "https://office.example.test", service: "server", state: "pending_auth",
        scope: ["سيرفر الموقع التعريفي", "Company site server"], excluded: "", window: ["عطلة نهاية الأسبوع", "Weekend"], created: "2026-12-15", findings: [] }
    ] };
  }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || seed(); } catch (e) { return seed(); } }
  var db = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} }
  function fail(msg, status) { var e = new Error(msg); e.status = status || 400; throw e; }
  function today() { return new Date().toISOString().slice(0, 10); }
  function view(r) {
    var copy = JSON.parse(JSON.stringify(r));
    if (!staffish()) {
      var published = ["delivered", "fixing", "retest", "closed"].indexOf(r.state) > -1;
      copy.findings = published ? copy.findings.filter(function (f) { return f.review === "confirmed"; }) : [];
    }
    return copy;
  }
  function staffish() { return db.user && (db.user.role === "staff" || db.user.role === "admin"); }
  function handle(method, path, body) {
    var p = path.split("/").slice(1).map(decodeURIComponent), m;
    if (path === "/catalog") return { services: db.services.filter(function (x) { return x.visible; }), settings: db.settings };
    if (path === "/quotes") {
      if (!body.company || !body.email) fail("e_fill");
      db.quotes.push({ id: "Q-" + Date.now(), company: body.company, email: body.email, details: body.details, service: body.service, status: "new", created: today() }); return {};
    }
    if (path === "/admin/login") {
      var a = ACCOUNTS[body.email];
      if (!a || a.role !== "admin" || a.password !== body.password) fail("e_creds", 403);
      db.user = { email: body.email, name: a.name, role: a.role }; return db.user;
    }
    if (path === "/auth/login" || path === "/auth/register") {
      if (!body.email || !body.password) fail("e_fill");
      var acc = ACCOUNTS[body.email];
      if (acc && (path === "/auth/register" || acc.password !== body.password)) fail("e_creds", 403);
      db.user = { email: body.email, name: acc ? acc.name : body.name || body.email, role: acc ? acc.role : "client" };
      return db.user;
    }
    if (path === "/auth/logout") { db.user = null; return {}; }
    if (!db.user) fail("e_auth", 401);
    if (path === "/me") return db.user;
    if (path === "/orders") {
      var chosen = db.services.filter(function (x) { return x.id === body.service && x.visible && x.price !== null; })[0];
      if (!chosen) fail("e_missing");
      var o = { id: "O-" + Date.now(), service: chosen.id, price: chosen.price, company: body.company, email: body.email, created: today() };
      db.orders.push(o); return o;
    }
    if (p[0] === "admin") {
      if (db.user.role !== "admin") fail("e_role", 403);
      if (p[1] === "overview") return { services: db.services, settings: db.settings, quotes: db.quotes, orders: db.orders, requests: db.requests };
      if (p[1] === "services") {
        var item = db.services.filter(function (x) { return x.id === p[2]; })[0];
        if (!item) fail("e_missing", 404);
        if (item.price !== null && body.price !== undefined) { if (!(body.price >= 0)) fail("e_fill"); item.price = Number(body.price); }
        item.visible = !!body.visible; return item;
      }
      if (p[1] === "settings") { db.settings = { announce: body.announce, contact: body.contact }; return db.settings; }
      if (p[1] === "quotes") { db.quotes.forEach(function (q) { if (q.id === p[2]) q.status = body.status; }); return {}; }
      fail("e_missing", 404);
    }
    var mine = db.requests.filter(function (r) { return staffish() || r.owner === db.user.email; });
    if (path === "/requests" && method === "GET") return mine.map(view);
    if (path === "/requests") {
      if (!body.authorized) fail("e_noauth");
      var n = { id: "R-" + db.seq++, owner: db.user.email, company: body.company, url: body.url, service: body.service, scope: body.scope, excluded: body.excluded, window: body.window, state: "pending_auth", created: today(), findings: [] };
      db.requests.push(n); return view(n);
    }
    var r = mine.filter(function (x) { return x.id === p[1]; })[0];
    if (!r) fail("e_missing", 404);
    if (p.length === 2) return view(r);
    var isStaff = staffish();
    if (p[2] === "state") {
      if (!isStaff) fail("e_role", 403);
      if (window.NEXT[r.state] !== body.state && body.state !== "stopped") fail("e_step");
      if (body.state === "delivered" && r.findings.some(function (f) { return f.review === "pending"; })) fail("e_pending");
      if (body.state === "closed" && r.findings.some(function (f) { return f.review === "confirmed" && f.status !== "closed"; })) fail("e_open");
      r.state = body.state; return view(r);
    }
    if (p[2] === "findings" && p.length === 3) {
      if (!isStaff) fail("e_role", 403);
      if (["running", "review"].indexOf(r.state) < 0) fail("e_stage");
      r.findings.push(Object.assign({ id: "F-" + Date.now(), review: "pending", status: "open" }, body));
      return view(r);
    }
    if ((m = r.findings.filter(function (f) { return f.id === p[3]; })[0])) {
      if (body.status === "retest" && !isStaff) m.status = "retest";
      else if (!isStaff) fail("e_role", 403);
      else { if (body.review) m.review = body.review; if (body.status) m.status = body.status; }
      return view(r);
    }
    fail("e_missing", 404);
  }
  window.mockServer = function (method, path, body) {
    return new Promise(function (resolve, reject) {
      try { db = load(); var out = handle(method, path, body || {}); save(); resolve(JSON.parse(JSON.stringify(out))); }
      catch (e) { reject(e); }
    });
  };
  window.mockReset = function () { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); };
})();
