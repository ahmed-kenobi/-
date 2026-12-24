/* واجهات الذكاء الاصطناعي لفريق العمل: شرح النتائج، الملخص، الترتيب، ومسودة نطاق العرض.
   كل ناتج مسودة. الموظف يراجع ويعدّل ويعتمد، والعميل لا يرى إلا المعتمد. */
(function () {
  var cache = {}, extra = {}; // مسودات كل طلب، ونتيجة ترتيب الأولويات
  function lines(v) { return v.split("\n").map(function (x) { return x.trim(); }).filter(Boolean); }
  function working(btn, p, done) {
    btn.disabled = true; var old = btn.textContent; btn.textContent = t("ai_working");
    return p.then(function (r) { btn.disabled = false; btn.textContent = old; if (done) done(r); return r; })
      .catch(function (e) { btn.disabled = false; btn.textContent = old; oops(e); });
  }
  function load(rid, redraw) {
    return API.aiDrafts(rid).then(function (l) { cache[rid] = l; if (redraw) redraw(); }).catch(function () { cache[rid] = cache[rid] || []; });
  }
  function find(rid, kind, fid) {
    var list = (cache[rid] || []).filter(function (d) { return d.kind === kind && (fid == null || d.finding_id === String(fid)); });
    var best = list.filter(function (d) { return d.status === "draft"; }).pop() || list.pop();
    return best || null;
  }
  function editor(d, rid, redraw) {
    var c = d.content, isEx = d.kind === "explain", main, side;
    main = h("textarea", { rows: isEx ? 4 : 6, "aria-label": t(isEx ? "ai_explanation" : "ai_summary_t") }, isEx ? c.explanation : c.summary);
    side = h("textarea", { rows: 4, "aria-label": t(isEx ? "ai_steps" : "ai_points") }, (isEx ? c.steps : c.points).join("\n"));
    function body(approve) {
      var o = { approve: approve };
      if (isEx) { o.explanation = main.value; o.steps = lines(side.value); } else { o.summary = main.value; o.points = lines(side.value); }
      return o;
    }
    function save(approve, b) { working(b, API.aiEdit(d.id, body(approve)), function () { say(approve ? "saved" : "saved", true); load(rid, redraw); }); }
    var ok = d.status === "approved";
    return h("div", { class: "ai-draft" },
      h("div", { class: "row" }, h("span", { class: "tag " + (ok ? "ok" : "") }, t(ok ? "ai_approved" : "ai_not_approved")), h("span", { class: "small muted" }, t("ai_lang_note") + ": " + c.lang)),
      h("p", { class: "small muted" }, t("ai_draft_label")),
      h("label", {}, t(isEx ? "ai_explanation" : "ai_summary_t")), main,
      h("label", {}, t(isEx ? "ai_steps" : "ai_points")), side,
      h("div", { class: "row", style: "margin-top:10px" },
        h("button", { class: "btn sm", type: "button", onclick: function () { save(true, this); } }, t("ai_approve")),
        h("button", { class: "btn sm line", type: "button", onclick: function () { save(false, this); } }, t("ai_save"))));
  }
  window.AIStaff = {
    enabled: false,
    init: function () { return API.aiStatus().then(function (s) { window.AIStaff.enabled = !!(s && s.enabled); }).catch(function () {}); },
    load: load,
    finding: function (r, f, redraw) {
      if (!AIStaff.enabled) return null;
      var d = find(r.id, "explain", f.id);
      return h("div", { class: "ai-wrap" },
        h("button", { class: "btn sm line", type: "button", onclick: function () {
          working(this, API.aiExplain(f.id), function () { return load(r.id, redraw); }); } }, t("ai_explain")),
        d ? editor(d, r.id, redraw) : null);
    },
    request: function (r, redraw) {
      if (!AIStaff.enabled) return null;
      var d = find(r.id, "summary"), pr = extra[r.id];
      return h("div", { class: "sheet ai-panel", style: "margin-top:24px" },
        h("div", { class: "row" },
          h("button", { class: "btn sm line", type: "button", onclick: function () {
            working(this, API.aiSummary(r.id), function () { return load(r.id, redraw); }); } }, t("ai_summary_btn")),
          h("button", { class: "btn sm line", type: "button", onclick: function () {
            working(this, API.aiPrioritize(r.id), function (x) { extra[r.id] = x; redraw(); }); } }, t("ai_prio_btn"))),
        d ? editor(d, r.id, redraw) : null,
        pr ? h("div", { class: "ai-draft" }, h("p", { class: "small muted" }, t("ai_prio_note")),
          h("ol", {}, pr.order.map(function (o) { return h("li", {}, h("b", {}, h("bdi", {}, L(o.title))), o.reason ? " - " : "", h("bdi", {}, o.reason)); })),
          pr.note ? h("p", { class: "small" }, h("bdi", {}, pr.note)) : null) : null);
    },
    quote: function (q, target) {
      return h("button", { class: "btn sm line", type: "button", onclick: function () {
        working(this, API.aiQuote(q.service, q.details || q.company), function (x) {
          function list(key, items) { return items.length ? [h("h4", {}, t(key)), h("ul", {}, items.map(function (i) { return h("li", {}, h("bdi", {}, i)); }))] : null; }
          put(target, h("div", { class: "sheet ai-draft" },
            h("b", {}, h("bdi", {}, q.company)), h("p", { class: "small muted" }, t("ai_quote_t") + " (" + t("ai_lang_note") + ": " + x.lang + ")"),
            h("h4", {}, t("ai_scope")), h("p", {}, h("bdi", {}, x.scope)),
            x.out_of_scope ? [h("h4", {}, t("ai_out")), h("p", {}, h("bdi", {}, x.out_of_scope))] : null,
            list("ai_assume", x.assumptions), list("ai_questions", x.questions),
            h("p", { class: "small" }, t("ai_catalog_price") + ": " + (x.catalog_price === null ? t("negotiable") : x.catalog_price + " " + t("sar")))));
        }); } }, t("ai_quote_btn"));
    }
  };
})();
