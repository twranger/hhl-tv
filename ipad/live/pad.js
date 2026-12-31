// iPad 正式頁：掃借書證 → 看自己的書寵 → 換下一位。掃證和書寵在同一頁，相機整天開著，不用每次按同意（老師 12-30）。只用 ES5（iOS 12）。
// 證號只在這台 iPad 上換成匿名代號，不送出去。畫面上不會出現姓名、班級、座號。
(function () {
  "use strict";
  var K = window.PET, app = K.app, Z = K.Z, CLOUD = "https://qy-counter-sync.yhzkiki-2c6.workers.dev/api/pet", cur = "", busy = false, PAIR = null, wantPair, me = "", idleT = null, homeT = null, IDLE = 60000, seat = "";
  try { PAIR = JSON.parse(localStorage.getItem("pad.pair") || "null"); } catch (e) {}
  wantPair = !PAIR || /pair/.test(location.hash);
  function post(pair, body, cb) {
    var x = new XMLHttpRequest(), done = false; function end(o) { if (!done) { done = true; cb(o); } }
    x.open("POST", CLOUD); x.setRequestHeader("Content-Type", "application/json"); x.setRequestHeader("x-qyp-pad", pair.pad); x.timeout = 8000;
    x.onload = function () { var o = null; try { o = JSON.parse(x.responseText); } catch (e) {} o = o || { ok: false }; o.st = x.status; end(o); };
    x.onerror = x.ontimeout = function () { end({ ok: false, st: 0 }); }; x.send(JSON.stringify(body));
  }
  function note(h, p, ms) { cur = "note"; clearTimeout(idleT); clearTimeout(homeT); K.show('<div class="end mid"><div class="note" role="alert"><h1 tabindex="-1">' + h + "</h1><p>" + p + "</p></div></div>"); homeT = setTimeout(home, ms); }
  // ---------- 掃證 ----------
  function home() {
    clearTimeout(idleT); clearTimeout(homeT); cur = "home"; busy = false; me = ""; seat = "";
    K.show('<div class="end scan"><div class="stage cam' + (Scan.back ? " back" : "") + '"><video id="v" playsinline muted autoplay></video><i></i><div class="ph" id="ph"></div></div><div class="side"><h1 tabindex="-1">' + Z("把|ㄅㄚˇ 借|ㄐㄧㄝˋ 書|ㄕㄨ 證|ㄓㄥˋ") + "<br>" + Z("放|ㄈㄤˋ 進|ㄐㄧㄣˋ 框|ㄎㄨㄤ 框|ㄎㄨㄤ") + '</h1><p class="fact">條碼橫著，對準黃色框框。</p>' + (wantPair ? '<p class="unp">老師：這台還沒配對。請用這台 iPad 掃櫃台電腦設定頁上的配對碼。</p>' : "") + "</div></div>");
    Scan.show();
  }
  //SCAN//
  // ---------- 跟櫃台配對：掃櫃台設定頁的方塊碼 ----------
  function pairing(txt) {
    var a = txt.split("|"), pair = { pad: a[1], salt: a.slice(2).join("|") }; if (a[0] !== "QYPPAD1" || !/^[0-9a-f]{24}$/.test(pair.pad) || !pair.salt) { Scan.loop(); return; }
    busy = true; cur = "pair"; clearTimeout(Scan.t);
    post(pair, { op: "ping" }, function (r) {
      if (!r.ok) return note("還沒配對好", r.st === 401 ? "這個配對碼不能用。請在櫃台重新按一次「顯示 iPad 配對碼」。" : "網路沒有接上。過一下再掃一次配對碼。", 7000);
      try { localStorage.setItem("pad.pair", JSON.stringify(pair)); } catch (e) { return note("還沒配對好", "這台 iPad 不能存設定。請關掉 Safari 的「私密瀏覽」再試一次。", 8000); }
      PAIR = pair; wantPair = false; note("配對好了", "這台不用再配對。學生掃借書證就能看到書寵。", 5000);
    });
  }
  function code16(salt, card, cb) {
    var b = unescape(encodeURIComponent(salt + "|" + String(card).trim().toUpperCase())), a = new Uint8Array(b.length), i; for (i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
    crypto.subtle.digest("SHA-256", a).then(function (h) { cb(Array.prototype.map.call(new Uint8Array(h).slice(0, 8), function (x) { return ("0" + x.toString(16)).slice(-2); }).join("")); });
  }
  // 座號：櫃台借書時加密放在雲端，要有這台的配對碼和這張證才解得開。學生不用自己填（老師 12-31）；只留在記憶體，換下一位就清掉
  function utf(s) { var b = unescape(encodeURIComponent(s)), a = new Uint8Array(b.length), i; for (i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
  function bytes(h) { var a = new Uint8Array(h.length / 2), i; for (i = 0; i < a.length; i++) a[i] = parseInt(h.substr(i * 2, 2), 16); return a; }
  function hex(b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); }
  function unlock(card, cb) {
    var base = PAIR.pad + "|" + PAIR.salt + "|" + String(card).trim().toUpperCase(), S = crypto.subtle, no = function () { cb(""); };
    S.digest({ name: "SHA-256" }, utf("id|" + base)).then(function (t) {
      post(PAIR, { op: "seat", t: hex(t).slice(0, 32) }, function (r) {
        if (!r.ok || !/^[0-9a-f]{66}$/.test(r.x || "")) return no();
        S.digest({ name: "SHA-256" }, utf("seat|" + base)).then(function (k) { return S.importKey("raw", k, { name: "AES-GCM" }, false, ["decrypt"]); }).then(function (k) { return S.decrypt({ name: "AES-GCM", iv: bytes(r.x.slice(0, 24)) }, k, bytes(r.x.slice(24))); }).then(function (b) { var i = String.fromCharCode.apply(null, new Uint8Array(b)); cb(/^[1-6]\d{4}$/.test(i) ? i : ""); }).then(null, no);
      });
    }).then(null, no);
  }
  // 上電視牆：只送座號和書寵的樣子，不帶匿名代號，雲端對不起來
  function tv(w) { var v = window.EGG.look(), b = { op: "tv", p: v.p, s: v.s, e: v.e, c: v.c, f: v.f }; if (seat) b.i = seat; else b.w = w; if (w === "show") b.g = 1; post(PAIR, b, function () {}); }
  function hashed(card) {
    if (!PAIR) return note("這台還沒配對", "請老師在櫃台電腦的設定頁按「顯示 iPad 配對碼」，再用這台掃一下。", 6000);
    if (busy) return; busy = true; cur = "load"; clearTimeout(Scan.t); var ph = document.getElementById("ph"); if (ph) { ph.innerHTML = "<p>找到了，書寵走過來了</p>"; }
    code16(PAIR.salt, card, function (h) {
      me = h; unlock(card, function (i) { if (me === h) seat = i; }); post(PAIR, { op: "get", h: h }, function (r) {
        if (me !== h) return; busy = false;
        if (!r.ok) return note(r.st === 401 ? "這台要重新配對" : "沒有連上", r.st === 401 ? "請老師用這台再掃一次櫃台的配對碼。" : "網路斷了一下。等畫面回去，再掃一次借書證。", 5000);
        cur = "pet"; idle(); window.EGG.start(r.pet);
      });
    });
  }
  // 學生按了孵化、進化、買東西：雲端答應了才換畫面，連按兩下也只算一次
  function act(body, cb) {
    if (busy || !me) return; busy = true; document.body.className = "wait"; var h = me; body.h = h;
    post(PAIR, body, function (r) {
      busy = false; document.body.className = ""; if (me !== h) return;
      if (r.pet) window.EGG.load(r.pet);
      if (r.ok) { if (body.op === "hatch" || body.op === "evolve" || body.op === "show") tv(body.op); return cb(); } if (r.pet) return window.EGG.home();
      var o = document.getElementById("oops"); if (!o) { o = document.createElement("p"); o.id = "oops"; o.setAttribute("role", "alert"); document.body.appendChild(o); } o.textContent = "沒有連上，再按一次"; o.hidden = false; clearTimeout(o.t); o.t = setTimeout(function () { o.hidden = true; }, 3500);
    });
  }
  // 一分鐘沒有人碰，就回到掃證，下一位不會看到上一位的
  function idle() { clearTimeout(idleT); if (cur === "pet") idleT = setTimeout(home, IDLE); }
  document.addEventListener("click", function (e) {
    var b = e.target; while (b && b !== document && !(b.getAttribute && b.getAttribute("data-a"))) b = b.parentNode; idle();
    if (!b || b === document) return; var a = b.getAttribute("data-a");
    if (a === "cam") { Scan.tries = 0; Scan.open(); } else if (a === "reload") location.reload(); else if (a === "bye") home();
  });
  document.addEventListener("touchstart", idle, false);
  document.addEventListener("visibilitychange", function () { if (document.hidden) Scan.drop(); else { Scan.tries = 0; if (cur === "home") home(); } });
  setInterval(function () { Scan.watch(); }, 3000);
  Scan.back = /back/.test(location.hash);
  window.PAD = { act: act, home: home, card: hashed };
  home();
})();
