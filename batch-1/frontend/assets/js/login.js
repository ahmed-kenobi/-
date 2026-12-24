(function () {
  var making = false;
  function draw() {
    $("#title").textContent = t(making ? "register_title" : "login_title");
    $("#go").textContent = t(making ? "do_register" : "do_login");
    $("#swap").textContent = t(making ? "to_login" : "to_register");
  }
  $("#hint").hidden = !API.isMock;
  $("#swap").onclick = function () { making = !making; $("#nameBox").hidden = !making; $("#name").required = making; say(""); draw(); };
  $("#f").onsubmit = function (e) {
    e.preventDefault();
    var d = { email: $("#email").value.trim(), password: $("#password").value };
    if (making) d.name = $("#name").value.trim();
    API[making ? "register" : "login"](d).then(function (u) {
      location.href = u.role === "admin" ? "admin.html" : u.role === "staff" ? "staff.html" : "dashboard.html";
    }).catch(function (err) { say(err.message); });
  };
  draw(); onLang(draw);
})();
