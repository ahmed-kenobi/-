(function () {
  var shown = ["delivered", "fixing", "retest", "closed"], list = null, services = [], user;
  function draw() {
    var chosen = $("#svc").value;
    put("#svc", services.map(function (s) { return h("option", { value: s.id, selected: s.id === chosen }, svcName(s.id)); }));
    if (!list) return;
    var all = list.reduce(function (a, r) { return a.concat(r.findings); }, []);
    var open = all.filter(function (f) { return f.status !== "closed"; });
    put("#stats", [
      [list.filter(function (r) { return r.state !== "closed" && r.state !== "stopped"; }).length, "stat_active"],
      [open.length, "stat_open"],
      [open.filter(function (f) { return f.severity === "high"; }).length, "stat_high"]
    ].map(function (s) { return h("div", { class: "sheet stat" }, h("b", {}, String(s[0])), t(s[1])); }));
    if (!list.length) { put("#list", h("div", { class: "sheet" }, t("empty_requests"))); return; }
    put("#list", list.slice().reverse().map(function (r) {
      return h("div", { class: "sheet", style: "margin-bottom:18px" },
        h("div", { class: "row between" }, h("h3", {}, h("bdi", {}, L(r.company))), h("span", { class: "tag def" }, svcName(r.service))),
        h("p", { class: "ltr muted" }, r.url), track(r.state),
        shown.indexOf(r.state) > -1
          ? h("p", {}, h("a", { class: "btn sm", href: "report.html?id=" + encodeURIComponent(r.id) }, t("open_report")))
          : h("p", { class: "muted small" }, t("report_wait")));
    }));
  }
  function refresh() { return API.requests().then(function (l) { list = l; draw(); }); }
  Promise.all([ready, catalog]).then(function (r) { user = r[0]; services = r[1].services; return refresh(); }).catch(oops);
  $("#new").onclick = function () { $("#f").hidden = false; $("#company").focus(); };
  $("#cancel").onclick = function () { $("#f").hidden = true; };
  $("#f").onsubmit = function (e) {
    e.preventDefault();
    var d = { service: $("#svc").value };
    ["company", "url", "window", "scope", "excluded"].forEach(function (k) { d[k] = $("#" + k).value.trim(); });
    d.authorized = $("#authorized").checked;
    API.create(d).then(function () { e.target.reset(); e.target.hidden = true; say("request_ok", true); return refresh(); }).catch(oops);
  };
  onLang(draw);
})();
