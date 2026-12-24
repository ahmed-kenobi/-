(function () {
  var at = 0, side = "def", data = null, chosen = "biz_full";
  var lens = $("#lens"), dlg = $("#quote");
  function drawLens() {
    lens.dataset.v = side;
    $("#say").textContent = t((side === "def" ? "d" : "a") + (at + 1));
    put("#parts", [1, 2, 3, 4].map(function (n, i) {
      return h("button", { type: "button", class: "part", "aria-pressed": String(i === at), onclick: function () { at = i; drawLens(); $("#parts").children[i].focus(); } }, t("p" + n));
    }));
    lens.querySelectorAll(".lens-tabs button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.v === side)); });
  }
  lens.querySelectorAll(".lens-tabs button").forEach(function (b) { b.onclick = function () { side = b.dataset.v; drawLens(); }; });

  function card(s) {
    return h("article", { class: "sheet card" + (s.star ? " star" : "") },
      s.star ? h("span", { class: "badge" }, t("recommended")) : null,
      h("h3", {}, svcName(s.id)), h("p", { class: "muted" }, t(s.id + "_d")),
      h("ul", {}, t(s.id + "_f").split(";").map(function (f) { return h("li", {}, f); })),
      s.price === null
        ? [h("b", {}, t("negotiable")), h("div", { class: "row" },
            h("button", { class: "btn sm", type: "button", "data-quote": s.id, onclick: function () { chosen = s.id; drawQuote(); $("#qmsg").textContent = ""; dlg.showModal(); } }, t("quote")),
            h("a", { href: "mailto:" + encodeURIComponent(data.settings.contact).replace("%40", "@") + "?subject=" + encodeURIComponent(svcName(s.id)) }, t("contact")))]
        : [h("p", {}, h("span", { class: "price" }, String(s.price)), " " + t("sar") + " ", h("span", { class: "muted small" }, t("once"))),
           h("a", { class: "btn sm", href: "buy.html?service=" + s.id }, t("order"))]);
  }
  function drawCards() {
    if (!data) return;
    ["dev", "biz"].forEach(function (g) {
      var list = data.services.filter(function (s) { return s.group === g; }).sort(function (a, b) { return b.star - a.star; });
      put("#cards_" + g, list.map(card));
    });
  }
  function drawQuote() { $("#qservice").textContent = svcName(chosen); }
  $("#qclose").onclick = function () { dlg.close(); };
  $("#qform").onsubmit = function (e) {
    e.preventDefault();
    var form = e.target;
    API.quote({ service: chosen, company: $("#qcompany").value.trim(), email: $("#qemail").value.trim(), details: $("#qdetails").value.trim() })
      .then(function () { form.reset(); dlg.close(); say("q_ok", true); }).catch(function (err) { $("#qmsg").textContent = t(err.message); });
  };
  drawLens();
  catalog.then(function (c) { data = c; drawCards(); if (location.hash) { var el = $(location.hash); if (el) el.scrollIntoView(); } });
  onLang(function () { drawLens(); drawCards(); drawQuote(); $("#qmsg").textContent = ""; });
})();
