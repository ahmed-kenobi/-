(function () {
  var rid = new URLSearchParams(location.search).get("id"), user, r = null, ai = { summary: null, explanations: {} };
  var order = { high: 0, med: 1, low: 2 };
  function line(key, value) { return h("p", {}, h("b", {}, t(key) + ": "), h("bdi", {}, value)); }
  function draw() {
    if (!r) return;
    var f = r.findings.slice().sort(function (a, b) { return order[a.severity] - order[b.severity]; });
    var high = f.filter(function (x) { return x.severity === "high" && x.status !== "closed"; }).length;
    put("#report", h("div", { class: "sheet" },
      h("div", { class: "row between" }, h("h1", {}, t("report_of") + " ", h("bdi", {}, L(r.company))), h("button", { class: "btn line noprint", onclick: function () { print(); } }, t("print"))),
      h("p", { class: "muted" }, h("span", { class: "ltr" }, r.url), " | " + t("created") + ": ", h("span", { class: "ltr" }, r.created)),
      h("p", {}, h("span", { class: "tag def" }, svcName(r.service))), track(r.state),
      h("h2", {}, t("summary")),
      f.length ? [line("sum_count", String(f.length)), line("sum_high", String(high))] : h("p", {}, t("sum_none")),
      ai.summary ? h("div", { class: "ai-pub" }, h("p", {}, h("bdi", {}, ai.summary.summary)),
        ai.summary.points.length ? h("ul", {}, ai.summary.points.map(function (p) { return h("li", {}, h("bdi", {}, p)); })) : null,
        h("p", { class: "small muted" }, t("ai_label"))) : null,
      h("h2", {}, t("findings")),
      f.map(function (x) {
        return h("div", { class: "item" },
          h("div", { class: "row" }, sevTag(x.severity), h("span", { class: "tag " + x.side }, t("side_" + x.side)), h("span", { class: "tag" + (x.status === "closed" ? " ok" : "") }, t("st_" + x.status))),
          h("h3", {}, h("bdi", {}, L(x.title))),
          line("asset", L(x.asset)), line("evidence", L(x.evidence)), line("fix", L(x.fix)),
          ai.explanations[x.id] ? h("div", { class: "ai-pub" }, h("p", {}, h("bdi", {}, ai.explanations[x.id].explanation)),
            ai.explanations[x.id].steps.length ? h("ol", {}, ai.explanations[x.id].steps.map(function (p) { return h("li", {}, h("bdi", {}, p)); })) : null,
            h("p", { class: "small muted" }, t("ai_label"))) : null,
          h("p", { class: "muted small" }, t("confidence") + ": " + t("conf_" + x.confidence) + " | " + t("owner") + ": ", h("bdi", {}, L(x.owner)), " | " + t("due") + ": ", h("span", { class: "ltr" }, x.due)),
          x.status === "open" && user.role === "client" && r.state !== "closed"
            ? h("button", { class: "btn sm noprint", onclick: function () { API.review(r.id, x.id, { status: "retest" }).then(function (n) { r = n; draw(); say("fixed_ok", true); }).catch(oops); } }, t("i_fixed"))
            : null);
      }),
      h("h2", {}, t("limits")),
      line("in_scope", L(r.scope)), line("out_scope", L(r.excluded) || t("none")), line("window", L(r.window)),
      h("p", { class: "muted small" }, t("report_note"))));
  }
  ready.then(function (u) { user = u; return API.request(rid); }).then(function (x) {
    if (["delivered", "fixing", "retest", "closed"].indexOf(x.state) < 0) { say("not_ready"); return; }
    r = x;
    return API.aiPublished(rid).catch(function () { return ai; }).then(function (p) { ai = p; draw(); });
  }).catch(oops);
  onLang(draw);
})();
