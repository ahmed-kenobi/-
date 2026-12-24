/* مساعد الموقع (شات). يظهر فقط إذا كان الخادم مفعّلًا للذكاء الاصطناعي. */
(function () {
  var history = [], busy = false, box, log, input, btn, opener;
  function bubble(role, text) {
    var b = h("div", { class: "ai-msg " + role }, text);
    log.append(b); log.scrollTop = log.scrollHeight; return b;
  }
  function build() {
    log = h("div", { class: "ai-log", role: "log", "aria-live": "polite" });
    input = h("input", { id: "aiq_in", maxlength: "500", autocomplete: "off", placeholder: t("ai_chat_ph"), "aria-label": t("ai_chat_ph") });
    btn = h("button", { class: "btn sm", type: "submit" }, t("ai_send"));
    box = h("section", { class: "ai-box", hidden: true, "aria-label": t("ai_chat_title") },
      h("div", { class: "row between" }, h("b", {}, t("ai_chat_title")), h("button", { class: "icon", type: "button", "aria-label": t("close"), onclick: toggle }, "✕")),
      h("p", { class: "small muted" }, t("ai_chat_hint")), log,
      h("form", { class: "ai-form", onsubmit: send }, input, btn));
    opener = h("button", { class: "btn ai-open", type: "button", onclick: toggle }, t("ai_chat_open"));
    document.body.append(box, opener);
    bubble("assistant", t("ai_chat_hello"));
  }
  function toggle() {
    box.hidden = !box.hidden; opener.hidden = !box.hidden;
    if (!box.hidden) input.focus(); else opener.focus();
  }
  function send(e) {
    e.preventDefault();
    var text = input.value.trim();
    if (!text || busy) return;
    input.value = ""; busy = true; btn.disabled = true;
    history.push({ role: "user", text: text }); bubble("user", text);
    var wait = bubble("assistant", t("ai_working"));
    API.aiChat(history).then(function (r) {
      history.push({ role: "assistant", text: r.reply }); wait.textContent = r.reply;
    }).catch(function (err) {
      history.pop(); wait.textContent = t(err.message); wait.classList.add("bad");
    }).then(function () { busy = false; btn.disabled = false; input.focus(); });
  }
  API.aiStatus().then(function (s) { if (s && s.enabled) build(); }).catch(function () {});
  onLang(function () { if (box) { box.remove(); opener.remove(); var keep = history; build(); history = keep; } });
})();
