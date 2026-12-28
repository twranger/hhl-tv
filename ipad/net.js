// 跟雲端說話。放在試玩頁裡時，改跟外層的模擬雲端說話
(function () {
  "use strict";
  var wait = {}, n = 0;
  window.DEMO = window.parent !== window;
  window.api = function (q, cb) {
    if (window.DEMO) { var id = ++n; wait[id] = cb; window.parent.postMessage({ lab: 1, id: id, q: q }, "*"); return; }
    var x = new XMLHttpRequest(), done = false;
    function end(r) { if (!done) { done = true; cb(r); } }
    x.open("POST", "/api"); x.setRequestHeader("Content-Type", "application/json"); x.timeout = 8000;
    x.onload = function () { var r = null; try { r = JSON.parse(x.responseText); } catch (e) {} end(r || { ok: false, why: "net" }); };
    x.onerror = x.ontimeout = function () { end({ ok: false, why: "net" }); };
    x.send(JSON.stringify(q));
  };
  window.addEventListener("message", function (e) {
    var d = e.data || {}; if (!window.DEMO || e.source !== window.parent) return;
    if (d.lab && wait[d.id]) { var f = wait[d.id]; delete wait[d.id]; f(d.r); }
    if (d.card && window.onCard) window.onCard(d.card);
    if (d.poke && window.onPoke) window.onPoke();
  });
})();
