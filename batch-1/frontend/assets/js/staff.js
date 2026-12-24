(function () {
  var list = null, current = new URLSearchParams(location.search).get("id");
  function refresh() { return API.requests().then(function (l) { list = l; if (!current && l.length) current = l[0].id; return AIStaff.init().then(function () { return current && AIStaff.enabled ? AIStaff.load(current) : null; }); }).then(draw); }
  function draw() {
    if (!list) return;
    var keep = {}, old = $("#detail form");
    if (old) new FormData(old).forEach(function (v, k) { keep[k] = v; });
    put("#queue", h("h2", {}, t("requests")), list.map(function (r) {
      return h("div", { class: "item" }, h("button", { class: "btn sm" + (r.id === current ? "" : " line"), "aria-pressed": String(r.id === current), onclick: function () { current = r.id; say(""); $("#detail").replaceChildren(); (AIStaff.enabled ? AIStaff.load(r.id) : Promise.resolve()).then(draw); } }, h("bdi", {}, L(r.company))), h("div", { class: "small muted" }, t(r.state)));
    }));
    detail(list.filter(function (r) { return r.id === current; })[0]);
    var form = $("#detail form");
    if (form) Object.keys(keep).forEach(function (k) { if (form.elements[k]) form.elements[k].value = keep[k]; });
  }
  function act(promise, after) { promise.then(function () { if (after) after(); say("saved", true); return refresh(); }).catch(oops); }
  function detail(r) {
    if (!r) { put("#detail", h("div", { class: "sheet" }, t("no_requests"))); return; }
    var live = r.state !== "closed" && r.state !== "stopped";
    var rows = [["requester", r.owner], ["service", svcName(r.service)], ["in_scope", L(r.scope)], ["out_scope", L(r.excluded) || t("none")], ["window", L(r.window)]];
    put("#detail", h("div", { class: "sheet" },
      h("h2", {}, h("bdi", {}, L(r.company))), h("p", { class: "ltr muted" }, r.url), track(r.state),
      h("div", { class: "scroll" }, h("table", {}, rows.map(function (x) { return h("tr", {}, h("th", {}, t(x[0])), h("td", {}, h("bdi", {}, x[1]))); }))),
      r.state === "pending_auth" ? h("p", { class: "gate", style: "margin-top:14px;padding:14px" }, t("auth_warn")) : null,
      live ? h("p", { class: "row", style: "margin-top:16px" },
        h("button", { class: "btn", id: "advance", onclick: function () { act(API.setState(r.id, NEXT[r.state])); } }, t("act_" + r.state)),
        h("button", { class: "btn att", onclick: function () { if (confirm(t("stop_confirm"))) act(API.setState(r.id, "stopped")); } }, t("stop"))) : null,
      h("h3", { style: "margin-top:24px" }, t("findings")),
      r.findings.length ? r.findings.map(function (f) {
        return h("div", { class: "item" },
          h("div", { class: "row" }, sevTag(f.severity), h("span", { class: "tag" }, t("rv_" + f.review)), h("span", { class: "tag" }, t("st_" + f.status))),
          h("b", {}, h("bdi", {}, L(f.title))), h("p", { class: "small muted" }, h("bdi", {}, L(f.evidence))),
          AIStaff.finding(r, f, draw),
          h("div", { class: "row" },
            r.state === "review" ? [h("button", { class: "btn sm", "data-ok": f.id, onclick: function () { act(API.review(r.id, f.id, { review: "confirmed" })); } }, t("confirm")), h("button", { class: "btn sm line", onclick: function () { act(API.review(r.id, f.id, { review: "rejected" })); } }, t("reject"))] : null,
            f.status === "retest" && live ? [h("button", { class: "btn sm", onclick: function () { act(API.review(r.id, f.id, { status: "closed" })); } }, t("fix_ok")), h("button", { class: "btn sm line", onclick: function () { act(API.review(r.id, f.id, { status: "open" })); } }, t("fix_no"))] : null));
      }) : h("p", { class: "muted" }, t("no_findings")),
      r.findings.length ? AIStaff.request(r, draw) : null,
      r.state === "running" || r.state === "review" ? form(r) : null));
  }
  function form(r) {
    function field(key, name, el) { el.id = "n_" + name; el.name = name; return [h("label", { for: el.id }, t(key)), el]; }
    function input() { return h("input", { required: true }); }
    function select(values, prefix) { return h("select", {}, values.map(function (v) { return h("option", { value: v }, t(prefix + v)); })); }
    return h("form", { onsubmit: function (e) {
        e.preventDefault(); var d = {}, f = e.target;
        new FormData(f).forEach(function (v, k) { d[k] = v; });
        act(API.addFinding(r.id, d), function () { $("#detail").replaceChildren(); });
      } },
      h("h3", { style: "margin-top:20px" }, t("add_finding")),
      field("title", "title", input()),
      field("severity", "severity", select(["high", "med", "low"], "sev_")),
      field("side", "side", select(["def", "att"], "side_")),
      field("confidence", "confidence", select(["high", "med", "low"], "conf_")),
      field("asset", "asset", input()), field("evidence", "evidence", input()), field("fix", "fix", input()),
      field("owner", "owner", input()), field("due", "due", h("input", { type: "date", required: true })),
      h("p", { style: "margin-top:14px" }, h("button", { class: "btn", id: "addBtn" }, t("add_finding"))));
  }
  ready.then(refresh).catch(oops);
  onLang(draw);
})();
