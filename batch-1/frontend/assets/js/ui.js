(function () {
  "use strict";
  /* h() يبني العناصر بنصوص صافية، فما يتحول إدخال المستخدم إلى HTML */
  function h(tag, props) {
    var el = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) {
      if (k.slice(0, 2) === "on") el.addEventListener(k.slice(2), props[k]);
      else if (k === "class") el.className = props[k];
      else if (props[k] !== false && props[k] != null) el.setAttribute(k, props[k] === true ? "" : props[k]);
    });
    [].slice.call(arguments, 2).forEach(function add(c) {
      if (Array.isArray(c)) c.forEach(add);
      else if (c != null && c !== false) el.append(c);
    });
    return el;
  }
  window.h = h;
  window.$ = function (s) { return document.querySelector(s); };
  window.put = function (sel) { var el = $(sel); el.replaceChildren(); [].slice.call(arguments, 1).forEach(function add(c) { if (Array.isArray(c)) c.forEach(add); else if (c) el.append(c); }); };
  window.NEXT = { pending_auth: "approved", approved: "scheduled", scheduled: "running", running: "review", review: "delivered", delivered: "fixing", fixing: "retest", retest: "closed" };
  window.sevTag = function (s) { return h("span", { class: "tag " + s }, t("sev_" + s)); };
  window.svcName = function (id) { return t(id + "_n"); };
  window.track = function (state) {
    if (state === "stopped") return h("p", {}, h("span", { class: "tag high" }, t("stopped")));
    var keys = Object.keys(NEXT).concat("closed"), at = keys.indexOf(state);
    return h("ol", { class: "track", "aria-label": t("stages") }, keys.map(function (k, i) {
      return h("li", { class: i < at ? "done" : i === at ? "now" : "", "aria-current": i === at ? "step" : false }, t(k));
    }));
  };
  var lastMsg = null;
  window.say = function (key, good) {
    var el = $("#msg"); if (!el) return;
    lastMsg = key; el.textContent = key ? t(key) : ""; el.className = "msg" + (good ? " good" : "");
    if (key) el.scrollIntoView({ block: "nearest" });
  };
  window.oops = function (e) { if (e.status === 401) location.href = "login.html"; else say(e.message); };

  var page = document.body.dataset.page, user = null, announce = null;
  function theme() { return document.documentElement.dataset.theme; }
  function setTheme(v) { document.documentElement.dataset.theme = v; try { localStorage.setItem("securey_theme", v); } catch (e) {} chrome(); }
  function link(href, key, id) { return h("a", { href: href, "aria-current": page === id ? "page" : false }, t(key)); }
  function logout() { API.logout().then(function () { location.href = "index.html"; }); }

  var drawer = h("dialog", { class: "drawer", id: "drawer" });
  drawer.addEventListener("click", function (e) { if (e.target === drawer || e.target.closest("a")) drawer.close(); });
  document.body.append(drawer);

  function chrome() {
    var role = user && user.role;
    var links = [link("index.html", "nav_home", "home"), link("index.html#developers", "nav_dev"), link("index.html#startups", "nav_biz"), link("index.html#how", "nav_how"), link("buy.html", "nav_buy", "buy")];
    if (role === "client") links.push(link("dashboard.html", "nav_dash", "dash"));
    if (role === "staff" || role === "admin") links.push(link("staff.html", "nav_staff", "staff"));
    links.push(link("admin.html", "nav_admin", "admin"));
    if (!user) links.push(link("login.html", "nav_login", "login"));
    var dark = theme() === "dark";
    put("#top", h("div", { class: "wrap" },
      h("a", { class: "brand", href: "index.html" }, h("i", { "aria-hidden": "true" }), h("bdi", {}, "securey | سكيوري")),
      h("div", { class: "tools" },
        h("select", { id: "langSel", "aria-label": t("language"), onchange: function () { setLang(this.value); $("#langSel").focus(); } },
          [["ar", "العربية"], ["en", "English"]].map(function (x) { return h("option", { value: x[0], selected: x[0] === lang() }, x[1]); })),
        h("button", { class: "icon", id: "themeBtn", type: "button", "aria-label": t(dark ? "theme_light" : "theme_dark"), title: t(dark ? "theme_light" : "theme_dark"), onclick: function () { setTheme(dark ? "light" : "dark"); $("#themeBtn").focus(); } }, dark ? "☀" : "☾"),
        h("button", { class: "icon", id: "burger", type: "button", "aria-label": t("menu"), "aria-haspopup": "dialog", onclick: function () { drawer.showModal(); } }, "☰"))));
    drawer.setAttribute("aria-label", t("menu"));
    put("#drawer", h("div", { class: "row between" }, h("b", {}, t("menu")), h("button", { class: "icon", type: "button", "aria-label": t("close"), onclick: function () { drawer.close(); } }, "✕")),
      h("nav", {}, links), user ? h("p", { style: "margin-top:18px" }, h("button", { class: "btn line", onclick: logout }, t("nav_logout"))) : null);
    if (API.isMock) {
      var d = $(".demo"); if (!d) { d = h("div", { class: "demo" }); document.body.prepend(d); }
      d.replaceChildren(t("demo") + " ", h("button", { onclick: function () { window.mockReset(); } }, t("reset")));
    }
    var bar = $(".announce"), text = announce && L(announce);
    if (bar) bar.remove();
    if (text) $("#top").after(h("div", { class: "announce" }, text));
  }
  window.setUser = function (u) { user = u; chrome(); };
  translate(); chrome();
  onLang(function () { chrome(); if (lastMsg) say(lastMsg, $("#msg").classList.contains("good")); });
  window.catalog = API.catalog().then(function (c) { announce = c.settings.announce; chrome(); return c; });
  /* يرجع المستخدم الحالي ويحوّل غير المصرح له. الحماية الحقيقية لازم تكون في الخادم. */
  window.ready = API.me().catch(function () { return null; }).then(function (u) {
    setUser(u);
    var staff = u && (u.role === "staff" || u.role === "admin");
    if (((page === "dash" || page === "report") && !u) || (page === "staff" && !staff)) { location.href = "login.html"; return new Promise(function () {}); }
    return u;
  });
})();
