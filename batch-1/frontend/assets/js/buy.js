(function () {
  var list = [], user = null, picked = new URLSearchParams(location.search).get("service");
  function draw() {
    if (!list.length) return;
    put("#service", list.map(function (s) { return h("option", { value: s.id, selected: s.id === picked }, svcName(s.id)); }));
    var s = list.filter(function (x) { return x.id === $("#service").value; })[0];
    picked = s.id;
    $("#desc").textContent = t(s.id + "_d");
    $("#total").textContent = t("total") + ": " + s.price + " " + t("sar");
  }
  $("#service").onchange = function () { picked = this.value; draw(); };
  Promise.all([ready, catalog]).then(function (r) {
    user = r[0]; if (user) $("#bill").value = user.email;
    list = r[1].services.filter(function (s) { return s.price !== null; }); draw();
  }).catch(oops);
  $("#f").onsubmit = function (e) {
    e.preventDefault();
    if (!user) { say("login_first"); return; }
    API.order({ service: picked, company: $("#company").value.trim(), email: $("#bill").value.trim() })
      .then(function () { say("order_ok", true); }).catch(oops);
  };
  onLang(draw);
})();
