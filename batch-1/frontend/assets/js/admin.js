(function () {
  var data = null, tab = "overview", TABS = ["overview", "requests", "quotes", "orders", "services", "settings"];
  function load() { return API.admin().then(function (d) { data = d; draw(); }); }
  function act(p) { p.then(load).then(function () { say("saved", true); }).catch(oops); }
  function table(heads, rows) {
    if (!rows.length) return h("p", { class: "muted" }, t("empty"));
    return h("div", { class: "scroll" }, h("table", {}, h("tr", {}, heads.map(function (k) { return h("th", {}, t(k)); })),
      rows.map(function (r) { return h("tr", {}, r.map(function (c) { return h("td", {}, c); })); })));
  }
  function bdi(v) { return h("bdi", {}, v); }
  var views = {
    overview: function () {
      return h("div", { class: "grid3" }, [[data.requests.length, "requests"], [data.quotes.filter(function (q) { return q.status === "new"; }).length, "quotes"], [data.orders.length, "orders"]]
        .map(function (s) { return h("div", { class: "sheet stat" }, h("b", {}, String(s[0])), t(s[1])); }));
    },
    requests: function () {
      return table(["q_company", "service", "status", "manage"], data.requests.map(function (r) {
        return [bdi(L(r.company)), svcName(r.service), t(r.state), h("a", { href: "staff.html?id=" + encodeURIComponent(r.id) }, t("manage"))];
      }));
    },
    quotes: function () {
      return h("div", {}, table(["q_company", "email", "service", "q_details", "status"], data.quotes.map(function (q) {
        return [bdi(q.company), bdi(q.email), svcName(q.service), bdi(q.details || "-"),
          h("div", {}, h("select", { "aria-label": t("status"), onchange: function () { act(API.setQuote(q.id, this.value)); } }, ["new", "contacted", "closed"].map(function (s) { return h("option", { value: s, selected: s === q.status }, t("q_" + s)); })),
            AIStaff.enabled ? h("div", { style: "margin-top:8px" }, AIStaff.quote(q, "#aiq")) : null)];
      })), h("div", { id: "aiq", style: "margin-top:16px" }));
    },
    orders: function () {
      return table(["q_company", "email", "service", "price", "created"], data.orders.map(function (o) { return [bdi(o.company), bdi(o.email), svcName(o.service), String(o.price), bdi(o.created)]; }));
    },
    services: function () {
      return h("div", {}, data.services.map(function (s) {
        var price = s.price === null ? null : h("input", { type: "number", min: "0", required: true, value: s.price, id: "pr_" + s.id });
        var vis = h("input", { type: "checkbox", checked: s.visible, id: "vis_" + s.id });
        return h("form", { class: "item", onsubmit: function (e) { e.preventDefault(); var d = { visible: vis.checked }; if (price) d.price = Number(price.value); act(API.setService(s.id, d)); } },
          h("h3", {}, svcName(s.id)),
          price ? [h("label", { for: price.id }, t("price") + " (" + t("sar") + ")"), price] : h("p", { class: "muted" }, t("negotiable")),
          h("label", { class: "check" }, vis, h("span", {}, t("visible"))), h("button", { class: "btn sm", id: "save_" + s.id }, t("save")));
      }));
    },
    settings: function () {
      var inputs = data.settings.announce.slice(0, 2).map(function (v, i) { return h("input", { id: "an_" + i, value: v, dir: i ? "ltr" : "rtl" }); });
      var mail = h("input", { type: "email", id: "contactMail", required: true, value: data.settings.contact, dir: "ltr" });
      return h("form", { onsubmit: function (e) { e.preventDefault(); act(API.setSettings({ announce: inputs.map(function (x) { return x.value.trim(); }).concat(""), contact: mail.value.trim() })); } },
        inputs.map(function (el, i) { return [h("label", { for: el.id }, t("announce") + " - " + ["العربية", "English"][i]), el]; }),
        h("label", { for: mail.id }, t("contact_email")), mail, h("p", { style: "margin-top:14px" }, h("button", { class: "btn", id: "saveSettings" }, t("save"))));
    }
  };
  function draw() {
    if (!data) return;
    put("#tabs", TABS.map(function (k) { return h("button", { class: "btn sm" + (k === tab ? "" : " line"), id: "tab_" + k, "aria-pressed": String(k === tab), onclick: function () { tab = k; say(""); draw(); $("#tab_" + k).focus(); } }, t(k)); }));
    put("#view", h("h2", {}, t(tab)), views[tab]());
  }
  function enter(u) {
    var ok = u && u.role === "admin";
    $("#gate").hidden = ok; $("#panel").hidden = !ok;
    if (ok) AIStaff.init().then(load).catch(oops);
  }
  ready.then(enter);
  $("#af").onsubmit = function (e) {
    e.preventDefault();
    API.adminLogin({ email: $("#email").value.trim(), password: $("#password").value }).then(function (u) { e.target.reset(); say(""); setUser(u); enter(u); })
      .catch(function (err) { say(err.message); });
  };
  onLang(draw);
})();
