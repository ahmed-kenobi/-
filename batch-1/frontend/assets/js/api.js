/* نقطة الربط الوحيدة مع الخادم.
   MOCK = true  : الموقع يشتغل لحاله ببيانات تجريبية داخل المتصفح.
   MOCK = false : كل الطلبات تروح لخادم البايثون حسب ملف API.md  */
(function () {
  "use strict";
  var MOCK = false;
  var BASE = "/api";

  function http(method, path, body) {
    return fetch(BASE + path, {
      method: method,
      credentials: "same-origin",
      headers: body ? { "Content-Type": "application/json" } : {},
      body: body ? JSON.stringify(body) : undefined
    }).catch(function () {
      // لا رد من الخادم: غير شغال، أو الصفحة مفتوحة من غير عنوان الخادم
      throw new Error("e_net");
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (res.ok) return data;
        var text = typeof data.detail === "string" ? data.detail : "e_generic";
        var err = new Error(text); err.status = res.status; throw err;
      });
    });
  }
  function call(method, path, body) {
    return MOCK ? window.mockServer(method, path, body) : http(method, path, body);
  }
  var id = encodeURIComponent;

  window.API = {
    isMock: MOCK,
    me:       function ()      { return call("GET",  "/me"); },
    login:    function (d)     { return call("POST", "/auth/login", d); },
    register: function (d)     { return call("POST", "/auth/register", d); },
    logout:   function ()      { return call("POST", "/auth/logout"); },
    adminLogin: function (d)   { return call("POST", "/admin/login", d); },
    catalog:  function ()      { return call("GET",  "/catalog"); },
    order:    function (d)     { return call("POST", "/orders", d); },
    quote:    function (d)     { return call("POST", "/quotes", d); },
    admin:    function ()      { return call("GET",  "/admin/overview"); },
    setService: function (sid, d) { return call("POST", "/admin/services/" + id(sid), d); },
    setSettings: function (d)  { return call("POST", "/admin/settings", d); },
    setQuote: function (qid, s){ return call("POST", "/admin/quotes/" + id(qid), { status: s }); },
    requests: function ()      { return call("GET",  "/requests"); },
    request:  function (rid)   { return call("GET",  "/requests/" + id(rid)); },
    create:   function (d)     { return call("POST", "/requests", d); },
    setState: function (rid, s){ return call("POST", "/requests/" + id(rid) + "/state", { state: s }); },
    review:   function (rid, fid, d) { return call("POST", "/requests/" + id(rid) + "/findings/" + id(fid), d); },
    addFinding: function (rid, d)    { return call("POST", "/requests/" + id(rid) + "/findings", d); },
    aiStatus:  function ()           { return call("GET",  "/ai/status"); },
    aiChat:    function (messages)   { return call("POST", "/ai/chat", { messages: messages, lang: lang() }); },
    aiExplain: function (fid)        { return call("POST", "/ai/findings/" + id(fid) + "/explain", { lang: lang() }); },
    aiSummary: function (rid)        { return call("POST", "/ai/requests/" + id(rid) + "/summary", { lang: lang() }); },
    aiPrioritize: function (rid)     { return call("POST", "/ai/requests/" + id(rid) + "/prioritize", { lang: lang() }); },
    aiQuote:   function (service, details) { return call("POST", "/ai/quote-draft", { service: service, details: details, lang: lang() }); },
    aiDrafts:  function (rid)        { return call("GET",  "/ai/requests/" + id(rid) + "/drafts"); },
    aiEdit:    function (did, d)     { return call("PUT",  "/ai/drafts/" + id(did), d); },
    aiPublished: function (rid)      { return call("GET",  "/ai/requests/" + id(rid) + "/published"); }
  };
})();
