(function () {
  "use strict";
  // 同一份程式、兩個網址（12-29 使用者：上線的只有換外框，其他先在測試站）
  //   /look 正式：只能選外框，連櫃台的正式雲端，不碰測試資料
  //   /pad  測試站：所有玩法，只用測試資料，不碰正式雲端
  var REAL = /^\/look\/?$/.test(location.pathname) && window.parent === window;
  // 12-29 使用者：外框先撤下當備案，之後由書寵取代。改成 true 就全部回來
  var LOOK_ON = window.LOOK_ON === true;
  if (REAL) document.title = "圖書室";
  var A = window.QA, app = document.getElementById("app"), me = null, st = null, idleT = null, stepT = null, cur = "", busy = false, words = "";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  // 注音：「字|音」用空白隔開，直排在字的右邊；二三四聲標在最後一個符號的右上，輕聲放最上面
  function zh(s) { var t = (s.match(/[ˊˇˋ]/) || [""])[0], l = /˙/.test(s) ? ["˙"] : []; s.replace(/[ˊˇˋ˙]/g, "").split("").forEach(function (c) { l.push(c === "ㄧ" ? "一" : c); });   // 直排的ㄧ是橫的一畫
    return '<i aria-hidden="true">' + l.map(function (c, i) { return "<s" + (c === "˙" ? ' class="d"' : "") + ">" + c + (t && i === l.length - 1 ? "<u>" + t + "</u>" : "") + "</s>"; }).join("") + "</i>"; }
  function Z(s) { return s.split(" ").map(function (w) { var a = w.split("|"); if (w === "/") return "<br>"; return a[1] ? a[0].slice(0, -1) + '<span class="zy">' + a[0].slice(-1) + zh(a[1]) + "</span>" : a[0]; }).join(""); }
  function plain(s) { return s.split(" ").map(function (w) { return w === "/" ? "" : w.split("|")[0]; }).join(""); }
  var T = {
    home: "把|ㄅㄚˇ 借|ㄐㄧㄝˋ 書|ㄕㄨ 證|ㄓㄥˋ / 放|ㄈㄤˋ 進|ㄐㄧㄣˋ 框|ㄎㄨㄤ 框|ㄎㄨㄤ",
    book: "選|ㄒㄩㄢˇ 一|ㄧˋ 本|ㄅㄣˇ 書|ㄕㄨ ，看|ㄎㄢˋ 看|ㄎㄢˋ 誰|ㄕㄟˊ 住|ㄓㄨˋ 在|ㄗㄞˋ 裡|ㄌㄧˇ 面|ㄇㄧㄢˋ",
    gift: "選|ㄒㄩㄢˇ 一|ㄧˊ 樣|ㄧㄤˋ 送|ㄙㄨㄥˋ 給|ㄍㄟˇ 牠|ㄊㄚ",
    menu: "還|ㄏㄞˊ 可|ㄎㄜˇ 以|ㄧˇ 玩|ㄨㄢˊ",
    look: "選|ㄒㄩㄢˇ 一|ㄧˊ 個|ㄍㄜˋ 喜|ㄒㄧˇ 歡|ㄏㄨㄢ 的|ㄉㄜ˙ 外|ㄨㄞˋ 框|ㄎㄨㄤ", looked: "換|ㄏㄨㄢˋ 好|ㄏㄠˇ 了|ㄌㄜ˙ ！",
    none: "先|ㄒㄧㄢ 去|ㄑㄩˋ 借|ㄐㄧㄝˋ 一|ㄧˋ 本|ㄅㄣˇ 書|ㄕㄨ 吧|ㄅㄚ",
    beast: "你|ㄋㄧˇ 要|ㄧㄠˋ 選|ㄒㄩㄢˇ 哪|ㄋㄚˇ 一|ㄧˋ 隻|ㄓ ？", egg: "選|ㄒㄩㄢˇ 一|ㄧˋ 顆|ㄎㄜ 蛋|ㄉㄢˋ ，幫|ㄅㄤ 牠|ㄊㄚ 加|ㄐㄧㄚ 溫|ㄨㄣ",
    comic: "接|ㄐㄧㄝ 下|ㄒㄧㄚˋ 來|ㄌㄞˊ 發|ㄈㄚ 生|ㄕㄥ 什|ㄕㄣˊ 麼|ㄇㄜ˙ 事|ㄕˋ ？", fly: "點|ㄉㄧㄢˇ 一|ㄧˊ 下|ㄒㄧㄚˋ ，放|ㄈㄤˋ 走|ㄗㄡˇ 蝴|ㄏㄨˊ 蝶|ㄉㄧㄝˊ",
    world: "送|ㄙㄨㄥˋ 一|ㄧˊ 樣|ㄧㄤˋ 東|ㄉㄨㄥ 西|ㄒㄧ 到|ㄉㄠˋ 地|ㄉㄧˋ 下|ㄒㄧㄚˋ 世|ㄕˋ 界|ㄐㄧㄝˋ", tv: "快|ㄎㄨㄞˋ 看|ㄎㄢˋ 電|ㄉㄧㄢˋ 視|ㄕˋ ！",
    done: "下|ㄒㄧㄚˋ 次|ㄘˋ 見|ㄐㄧㄢˋ ！", news: "你|ㄋㄧˇ 不|ㄅㄨˊ 在|ㄗㄞˋ 的|ㄉㄜ˙ 時|ㄕˊ 候|ㄏㄡˋ", woke: "牠|ㄊㄚ 醒|ㄒㄧㄥˇ 了|ㄌㄜ˙ ！", hatch: "孵|ㄈㄨ 出|ㄔㄨ 來|ㄌㄞˊ 了|ㄌㄜ˙ ！"
  };
  var N = { beast: "神|ㄕㄣˊ 獸|ㄕㄡˋ 投|ㄊㄡˊ 票|ㄆㄧㄠˋ", egg: "一|ㄧˋ 起|ㄑㄧˇ 孵|ㄈㄨ 蛋|ㄉㄢˋ", comic: "漫|ㄇㄢˋ 畫|ㄏㄨㄚˋ 接|ㄐㄧㄝ 龍|ㄌㄨㄥˊ", story: "故|ㄍㄨˋ 事|ㄕˋ 接|ㄐㄧㄝ 龍|ㄌㄨㄥˊ", fly: "放|ㄈㄤˋ 蝴|ㄏㄨˊ 蝶|ㄉㄧㄝˊ", world: "兩|ㄌㄧㄤˇ 個|ㄍㄜˋ 世|ㄕˋ 界|ㄐㄧㄝˋ" };
  var COL = { beast: "#6b4a86", egg: "#c9705a", comic: "#3f7fa0", story: "#7a6a3c", fly: "#4f8a62", world: "#8a6748" };

  function say(s) { try { var y = window.speechSynthesis; if (!y) return; y.cancel(); var u = new SpeechSynthesisUtterance(s); u.lang = "zh-TW"; u.rate = .95; y.speak(u); } catch (e) {} }
  var ac = null;
  function tone(list) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.resume) ac.resume(); list.forEach(function (f, i) { var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .11; o.type = "triangle"; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.16, t + .02); g.gain.linearRampToValueAtTime(.0001, t + .24); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .26); }); } catch (e) {} }
  var S = { pick: function () { tone([523, 784]); }, big: function () { tone([523, 659, 784, 1047]); }, soft: function () { tone([392]); } };

  function show(name, title, mid, foot, more) {
    cur = name; busy = false; clearTimeout(stepT); words = plain(title) + (more || "");
    app.className = name === "menu" || name === "done" ? "withrope" : "";
    app.innerHTML = '<div class="top"><h1>' + Z(title) + '</h1><button class="say" data-a="say">' + Z("唸|ㄋㄧㄢˋ 給|ㄍㄟˇ 我|ㄨㄛˇ 聽|ㄊㄧㄥ") + "</button></div>" + '<div class="mid">' + mid + "</div>" + (foot ? '<div class="foot">' + foot + "</div>" : "");
    idle();
  }
  function idle() { clearTimeout(idleT); if (cur !== "home") idleT = setTimeout(home, cur === "story" ? 60000 : 30000); }
  function later(f, ms) { clearTimeout(stepT); stepT = setTimeout(f, ms); }
  var NEXT = '<span></span><button class="go" data-a="next">' + Z("繼|ㄐㄧˋ 續|ㄒㄩˋ") + "</button>", LOOK = LOOK_ON ? '<button class="plain" data-a="look">' + Z("換|ㄏㄨㄢˋ 外|ㄨㄞˋ 框|ㄎㄨㄤ") + "</button>" : "<span></span>", BYE = '<button class="plain" data-a="bye">' + Z("下|ㄒㄧㄚˋ 次|ㄘˋ 再|ㄗㄞˋ 玩|ㄨㄢˊ") + "</button>" + LOOK, BACK = '<button class="plain" data-a="menu">' + Z("回|ㄏㄨㄟˊ 上|ㄕㄤˋ 一|ㄧˊ 頁|ㄧㄝˋ") + "</button><span></span>";

  // 正式頁沒有東西可玩的時候：不開相機，只放一句話
  function resting() {
    cur = "rest"; clearTimeout(idleT); clearTimeout(stepT); app.className = "";
    app.innerHTML = '<div class="mid"><div style="text-align:center"><div class="bob" style="width:320px;max-width:44vh;margin:0 auto 18px">' + A.creature(A.HERO, ["left2"]) + "</div><h1>" + Z("現|ㄒㄧㄢˋ 在|ㄗㄞˋ 休|ㄒㄧㄡ 息|ㄒㄧˊ 中|ㄓㄨㄥ") + '</h1><p class="name">選外框先收起來了。借書、還書請到櫃台。</p></div></div>';
  }
  // ---------- 掃借書證 ----------
  function home() {
    if (REAL && !LOOK_ON) return resting();
    me = null; st = null; hc = ""; cur = "home"; busy = false; clearTimeout(idleT); clearTimeout(stepT); words = plain(T.home); app.className = "";
    var d = Math.floor(Math.random() * 999), cr = [0, 1].map(function (i) { return A.creature({ b: (d + i * 2) % 6, p: (d + i * 5) % 15, e: (d >> i) % 6, r: (d + i * 3) % 8, t: d % 5, f: d % 3, m: (d + i) % 5, o: (d + i) % 5 }, i ? ["hat3"] : ["right1"]); });
    app.innerHTML = '<div class="mid home"><div id="cam"' + (Scan.back ? ' class="back"' : "") + '><video id="v" playsinline muted autoplay></video><i></i><div class="ph" id="ph"></div></div><div class="side"><div class="z"><span class="bob">' + (REAL ? face(4) : cr[0]) + '</span><span class="bob" style="animation-delay:-1.2s">' + (REAL ? face(5) : cr[1]) + "</span></div><h1>" + Z(T.home) + '</h1><p id="tip" role="status">' + (window.DEMO ? "試玩版：按下面的假借書證，代替掃描。" : (REAL ? "掃完就能選你的外框。條碼要橫著，放進黃色的框框裡。" : "條碼要橫著，放進黃色的框框裡。")) + "</p>" + (window.DEMO ? "" : !REAL ? '<p class="unp">測試站：這裡選的不會傳到櫃台。</p>' : wantPair ? '<p class="unp">老師：這台還沒跟櫃台配對，請掃櫃台電腦上的配對碼。</p>' : "") + "</div></div>";
    if (window.DEMO) document.getElementById("ph").innerHTML = "這裡是 iPad 的相機畫面"; else Scan.show();
  }
  var Scan = {
    back: false, n: 0, stream: null, reader: null, cv: document.createElement("canvas"), cq: document.createElement("canvas"), t: null, last: "", at: 0, wait: "",
    // 相機由程式自己顧：斷掉、畫面凍住、切走再回來，都自己重開；真的開不了才請老師按
    tries: 0, opening: false, retryT: null, err: "", seen: 0, seenAt: 0, waitLib: 0,
    alive: function () { var t = this.stream && this.stream.getVideoTracks()[0]; return !!t && t.readyState !== "ended"; },   // 不看 muted：iOS 12 剛開的時候會先回報 muted，誤判會一直重開（12-29 實機）
    drop: function () { clearTimeout(this.t); if (this.stream) this.stream.getTracks().forEach(function (t) { t.onended = null; t.stop(); }); this.stream = null; },
    show: function () {
      var v = document.getElementById("v"), ph = document.getElementById("ph"), auto = false;
      if (this.alive()) { ph.innerHTML = ""; v.srcObject = this.stream; var p = v.play(); if (p && p.catch) p.catch(function () {}); this.last = ""; this.seenAt = Date.now(); this.loop(); return; }
      if (this.opening) { ph.textContent = "正在開相機"; return; }
      try { auto = localStorage.getItem("lab.cam") === "1"; } catch (e) {}
      if (auto && this.tries < 4) this.open(true); else this.ask("first");
    },
    // 只有老師要處理的時候才出現：一顆大按鈕，加一句為什麼
    ask: function (why) {
      var ph = document.getElementById("ph"); if (cur !== "home" || !ph) return;
      var T1 = { first: ["按一下，再按「允許」，相機就會打開。", "cam"], deny: ["剛才沒有按到「允許」。按下面重新開始，再按「允許」。", "reload"], off: ["iPad 沒有詢問就擋掉相機。先看上面的網址有沒有寫「不安全」，有的話請改用 https 開頭的網址；沒有的話，把 iPad 重開機再試。", "reload"], none: ["這個瀏覽器不能用相機。請用 Safari 打開，不要從主畫面的圖示進來。", "reload"], net: ["網路沒有接上，掃描程式沒有載入。確認 WiFi 後再按。", "reload"], busy: ["相機沒有反應。按一下再試，還是不行就把 iPad 重開機。", "cam"] }[why];
      ph.innerHTML = '<div><button class="go teach" data-a="' + T1[1] + '">請老師按這裡</button><p class="why">' + T1[0] + "</p>" + (this.err ? '<p class="why" style="font-size:16px">代碼 ' + this.err + "</p>" : "") + "</div>";
    },
    again: function () {                                                      // 1、3、9、27 秒後各再試一次，還不行就請老師
      var self = this; this.drop(); clearTimeout(this.retryT); this.tries++;
      if (this.tries > 4) { this.ask("busy"); this.retryT = setTimeout(function () { if (cur === "home" && !self.alive()) self.open(); }, 60000); return; }
      if (cur === "home") { var ph = document.getElementById("ph"); if (ph) ph.textContent = "相機斷了，正在重開"; }
      this.retryT = setTimeout(function () { if (cur === "home" && !self.alive()) self.open(); }, 1000 * Math.pow(3, this.tries - 1));
    },
    open: function (auto) {
      var self = this, ph = document.getElementById("ph"), Zx = window.ZXing;
      if (this.opening) return;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { this.ask("none"); return; }
      if (!Zx) { if (++this.waitLib > 20) { this.ask("net"); return; } if (ph) ph.textContent = "正在載入"; clearTimeout(this.retryT); this.retryT = setTimeout(function () { self.open(true); }, 500); return; }
      if (!this.reader) { var F = Zx.BarcodeFormat, h = new Map(); h.set(Zx.DecodeHintType.POSSIBLE_FORMATS, [F.CODE_39, F.CODE_128, F.CODABAR]); h.set(Zx.DecodeHintType.TRY_HARDER, true); this.reader = new Zx.MultiFormatReader(); this.reader.setHints(h); }
      this.drop(); this.opening = true; var t0 = Date.now(); if (ph) ph.textContent = "正在開相機";
      navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: this.back ? "environment" : "user", width: { ideal: 1280 }, height: { ideal: 720 } } }).then(function (s) {
        self.opening = false; self.err = ""; self.stream = s; s.getVideoTracks()[0].onended = function () { if (self.stream === s) self.again(); };
        try { localStorage.setItem("lab.cam", "1"); } catch (e) {}
        if (cur === "home") self.show();
      }).catch(function (e) {
        self.opening = false; var n = e && e.name, ms = Date.now() - t0; self.err = (n || "未知") + " " + (ms / 1000).toFixed(1) + (auto ? " 自動" : "");
        if (n === "NotAllowedError" || n === "SecurityError") { try { localStorage.removeItem("lab.cam"); } catch (x) {} if (auto) self.err = ""; self.ask(auto ? "first" : ms < 500 ? "off" : "deny"); }
        else self.again();
      });
    },
    // 每 3 秒看一次：畫面有沒有在動。8 秒都是同一格就當作凍住，重開
    watch: function () {
      if (cur !== "home" || document.hidden || this.opening || !this.stream) return;
      var v = document.getElementById("v"); if (!v) return;
      if (!this.alive()) { this.again(); return; }
      if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      if (v.currentTime !== this.seen) { this.seen = v.currentTime; this.seenAt = Date.now(); this.tries = 0; }
      else if (Date.now() - this.seenAt > 8000) this.again();
    },
    loop: function () {
      var self = this; clearTimeout(this.t); if (cur !== "home") return;
      var v = document.getElementById("v"), r = null, W = v && v.videoWidth, H = v && v.videoHeight, Zx = window.ZXing;
      if (W) try {
        // 鏡頭拍到的都找：中間、下面、中間、上面輪流看一條，學生不用對準（12-31：以前只看框框裡，學生把證貼在螢幕上）
        var cw = Math.round(Math.min(W * .94, 960)), ch = Math.round(Math.min(H * .34, 260)), cy = (H - ch) / 2 + [0, 1, 0, -1][(this.n + (this.n / 12 | 0)) % 4] * Math.min(ch * .85, (H - ch) / 2), cx = this.cv.getContext("2d"), i, j;
        this.cv.width = cw; this.cv.height = ch; cx.drawImage(v, (W - cw) / 2, cy, cw, ch, 0, 0, cw, ch);
        var d = cx.getImageData(0, 0, cw, ch).data, g = new Uint8ClampedArray(cw * ch); for (i = 0, j = 0; j < g.length; i += 4, j++) g[j] = (d[i] * 77 + d[i + 1] * 151 + d[i + 2] * 28) >> 8;
        r = window.BCODE(g, cw, ch, this.n++);                                                     // 借書證用自己寫的讀法；讀不到才試現成的（別種條碼）
        if (!r && wantPair && this.n % 2 === 0) {                                                             // 還沒配對：順便找櫃台的方塊碼
          var qs = Math.min(W, H), qc = this.cq; qc.width = qc.height = 640; var qx = qc.getContext("2d"); qx.drawImage(v, (W - qs) / 2, (H - qs) / 2, qs, qs, 0, 0, 640, 640);
          var qd = qx.getImageData(0, 0, 640, 640).data, qg = new Uint8ClampedArray(409600); for (i = 0, j = 0; j < 409600; i += 4, j++) qg[j] = (qd[i] * 77 + qd[i + 1] * 151 + qd[i + 2] * 28) >> 8;
          try { var qr = new Zx.QRCodeReader().decode(new Zx.BinaryBitmap(new (this.n % 4 ? Zx.HybridBinarizer : Zx.GlobalHistogramBinarizer)(new Zx.RGBLuminanceSource(qg, 640, 640)))).getText(); if (qr.indexOf("QYPPAD1|") === 0) { pairing(qr); return; } } catch (e) {}
        }
        if (!r && this.n % 3 === 0) r = this.reader.decodeWithState(new Zx.BinaryBitmap(new Zx.GlobalHistogramBinarizer(new Zx.RGBLuminanceSource(g, cw, ch)))).getText();
      } catch (e) {}
      if (r && r === this.last) { this.last = ""; if (r === this.wait && Date.now() - this.at < 4000) r = null; else { this.wait = r; this.at = Date.now(); hashed(r); return; } } else if (r) this.last = r;
      this.t = setTimeout(function () { self.loop(); }, 60);
    }
  };
  // ---------- 跟櫃台配對：掃櫃台設定頁的方塊碼，拿到「換匿名代號用的亂數」和「iPad 專用代碼」 ----------
  var CLOUD = "https://qy-counter-sync.yhzkiki-2c6.workers.dev/api/look", PAIR = null;
  try { PAIR = JSON.parse(localStorage.getItem("pad.pair") || "null"); } catch (e) {}
  if (!REAL) PAIR = null;
  var wantPair = REAL && (!PAIR || /pair/.test(location.hash));
  function cloud(pair, body, cb) {
    var x = new XMLHttpRequest(), done = false; function end(o) { if (!done) { done = true; cb(o); } }
    x.open("POST", CLOUD); x.setRequestHeader("Content-Type", "application/json"); x.setRequestHeader("x-qyp-pad", pair.pad); x.timeout = 7000;
    x.onload = function () { var o = null; try { o = JSON.parse(x.responseText); } catch (e) {} o = o || { ok: false }; o.st = x.status; end(o); };
    x.onerror = x.ontimeout = function () { end({ ok: false, st: 0 }); }; x.send(JSON.stringify(body));
  }
  function pairing(txt) {
    var a = txt.split("|"), pair = { pad: a[1], salt: a.slice(2).join("|") }; if (a[0] !== "QYPPAD1" || !/^[0-9a-f]{24}$/.test(pair.pad) || !pair.salt) { Scan.loop(); return; }
    busy = true; cur = "pair"; clearTimeout(Scan.t);
    cloud(pair, { h: "0000000000000000" }, function (r) {
      var m = r.ok ? "" : r.st === 401 ? "這個配對碼不能用。請在櫃台重新按一次「顯示 iPad 配對碼」。" : "網路沒有接上。過一下再掃一次配對碼。";
      if (r.ok) { try { localStorage.setItem("pad.pair", JSON.stringify(pair)); PAIR = pair; wantPair = false; S.big(); } catch (e) { m = "這台 iPad 不能存設定。請關掉 Safari 的「私密瀏覽」再試一次。"; } }
      app.className = ""; app.innerHTML = '<div class="mid"><div style="text-align:center"><h1>' + (m ? "還沒配對好" : "跟櫃台配對好了") + '</h1><p class="name">' + (m || "學生掃證選好外框，下次到櫃台刷證就會看到。這台不用再配對。") + "</p></div></div>";
      later(home, m ? 7000 : 5000);
    });
  }
  // 證號只在這台 iPad 上換成匿名代號，不送出去
  function code16(salt, card, cb) {
    var b = unescape(encodeURIComponent(salt + "|" + String(card).trim().toUpperCase())), a = new Uint8Array(b.length), i; for (i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
    crypto.subtle.digest("SHA-256", a).then(function (h) { cb(Array.prototype.map.call(new Uint8Array(h).slice(0, 8), function (x) { return ("0" + x.toString(16)).slice(-2); }).join("")); });
  }
  // 正式用全校共用的代號（跟櫃台一樣）；測試站用這台自己的代號，兩邊對不起來
  function hashed(card) {
    // 測試版：每台 iPad 自己產生一組亂數，代號離開這台就對不回去。接上櫃台後改用全校共用的那一組
    var salt = ""; try { salt = localStorage.getItem("lab.salt") || ""; if (!salt) { salt = Math.random().toString(36).slice(2) + Date.now().toString(36) + Math.random().toString(36).slice(2); localStorage.setItem("lab.salt", salt); } } catch (e) { salt = this_salt = this_salt || String(Math.random()); }
    if (!REAL) { code16(salt || "lab", card, function (u) { enter(u); }); return; }
    if (!PAIR) { show("nopair", "", '<div style="text-align:center"><h1>這台還沒跟櫃台配對</h1><p class="name">請老師在櫃台電腦的設定頁，按「顯示 iPad 配對碼」，再用這台掃一下。</p></div>', ""); later(home, 6000); return; }
    code16(PAIR.salt, card, function (h) { real(h); });
  }
  var this_salt = "";
  // 正式：掃證 → 選外框 → 完成
  function real(h) {
    if (busy && cur === "home") return; busy = true; S.pick(); me = hc = h;
    cloud(PAIR, { h: h }, function (c) {
      if (me !== h) return; busy = false; st = { look: c.ok ? c.n : 0, lv: c.ok ? c.t : -1 }; look();
    });
  }
  window.onCard = function (u) { enter(u); };
  var hc = "";                                            // 目前這位的全校代號（只在記憶體）
  function enter(u) {
    if (busy && cur === "home") return; busy = true; S.pick(); me = u; hc = "";
    window.api({ op: "hello", u: u }, function (r) {
      if (me !== u) return; busy = false;
      if (!r.ok) { sorry(); return; }
      st = r;
      st.lv = 5; if (LOOK_ON && !r.look) look(); else enter2();                                                        // 測試站：五款都開
    });
  }
  function enter2() {
    if (REAL) return home();
    if (st.none) { show("none", T.none, '<div style="width:300px">' + A.creature(A.HERO, ["left2"]) + "</div>", "<span></span>" + LOOK); later(home, 6000); return; }
    if (st.notes.length && !st.told) { st.told = 1; news(); } else books();
  }
  // ---------- 自己選外框（不扣機會，隨時可換） ----------
  function face(n) { return '<span class="lk"><span class="in">' + A.creature(A.HERO, []) + "</span>" + window.LOOKS.svg(n, hc && st ? Math.max(0, st.lv - 1) : 2, 2) + "</span>"; }
  function look() {
    var L = window.LOOKS.LIST, R = ["", "見習讀者", "書頁旅人", "文字騎士", "閱讀聖騎士", "萬卷之主"];
    if (st.lv < 1) { show("nolook", T.look, '<div style="text-align:center"><div style="width:280px;margin:0 auto 14px">' + A.creature(A.HERO, ["left2"]) + '</div><p class="name">' + (st.lv < 0 ? "網路沒有接上，過一下再試。" : "先到櫃台刷一次借書證，累計借滿 10 本，就可以選外框。") + "</p></div>", '<button class="plain" data-a="enter2">' + Z("回|ㄏㄨㄟˊ 上|ㄕㄤˋ 一|ㄧˊ 頁|ㄧㄝˋ") + "</button><span></span>"); return; }
    show("look", T.look, '<div class="looks">' + [1, 2, 3, 4, 5].map(function (n) { var no = n > st.lv; return '<button data-a="wear" data-i="' + n + '"' + (no ? " disabled" : "") + (st.look === n ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + ">" + face(n) + '<b>' + L[n].name + "</b><em>" + (no ? R[n] + "才能選" : st.look === n ? "現在這一款" : "") + "</em></button>"; }).join("") + "</div>",
      '<button class="plain" data-a="enter2">' + (st.look ? Z("不|ㄅㄨˊ 換|ㄏㄨㄢˋ 了|ㄌㄜ˙") : Z("先|ㄒㄧㄢ 不|ㄅㄨˋ 選|ㄒㄩㄢˇ")) + "</button><span></span>", "。" + [1, 2, 3, 4, 5].slice(0, st.lv).map(function (n) { return L[n].name; }).join("、"));
  }
  function wear(n) {
    var u = me; busy = true; S.pick();
    (hc ? function (cb) { cloud(PAIR, { h: hc, n: n }, function (c) { cb({ ok: c.ok, look: c.n }); }); } : function (cb) { window.api({ op: "look", u: u, n: n }, cb); })(function (r) {
      if (me !== u) return; if (!r.ok) return sorry(); st.look = r.look; S.big();
      show("looked", T.looked, '<div style="text-align:center"><div class="pop big">' + face(n) + '</div><p class="name">你的外框是「' + window.LOOKS.LIST[n].name + "」</p>" + (hc ? "<p>下次到櫃台刷證，就會看到。</p>" : "") + "</div>", (REAL ? '<span></span><button class="go" data-a="next">' + Z("好|ㄏㄠˇ") + "</button>" : NEXT), "。你的外框是" + window.LOOKS.LIST[n].name + (hc ? "。下次到櫃台刷證，就會看到。" : "")); later(enter2, REAL ? 5000 : 3500);
    });
  }
  function sorry() { show("err", "等|ㄉㄥˇ 一|ㄧˊ 下|ㄒㄧㄚˋ 再|ㄗㄞˋ 試|ㄕˋ", '<p class="name">網路沒有接上。過一下再掃一次借書證。</p>', ""); later(home, 5000); }

  // ---------- 你不在的時候 ----------
  function news() {
    show("news", T.news, "<div style='width:100%;display:flex;flex-direction:column;align-items:center'>" + st.notes.map(function (n) {
      return '<div class="note pop">' + (n.kind === "gift" ? A.gift(n.gift) : n.kind === "world" ? A.world(n.t) : n.g ? A.creature(n.g, []) : A.butterfly(3)) + "<span>" + (n.title ? "《" + esc(n.title) + "》的" : "") + esc(n.text) + "</span></div>"; }).join("") + "</div>", NEXT, "。" + st.notes.map(function (n) { return (n.title || "") + n.text; }).join("。"));
  }
  // ---------- 書裡的生物 ----------
  function books() {
    var b = st.books; if (!b.length) return menu();
    if (b.length === 1) return gift(0);
    show("books", T.book, '<div class="cards b' + b.length + '" style="--n:' + b.length + '">' + b.map(function (x, i) { return '<button data-a="book" data-i="' + i + '">' + A.creature(x.g, x.gifts, { sleep: x.sleep }) + '<span class="t">' + esc(short(x.title, 16)) + "</span></button>"; }).join("") + "</div>", BYE);
  }
  function short(s, n) { s = String(s).split(/[:：(（=]/)[0].trim() || String(s); return s.length > n ? s.slice(0, n - 1) + "…" : s; }
  function gift(i) {
    var x = st.books[i]; st.i = i;
    var sub = x.sleep ? (x.days ? "牠睡了 " + x.days + " 天，等你叫醒牠" : "牠一直在睡，等你叫醒牠") : x.readers ? "前面有 " + x.readers + " 個人送過牠禮物" : "你是第一個送牠禮物的人";
    show("gift", T.gift, '<div class="gift"><div class="who"><div class="bob">' + A.creature(x.g, x.gifts, { sleep: x.sleep }) + '</div><p class="name">' + esc(short(x.title, 18)) + "</p><p>" + sub + '</p></div><div class="pick">' + x.offers.map(function (g) { return '<button data-a="give" data-g="' + g + '">' + A.gift(g) + A.GIFT[g][1] + "</button>"; }).join("") + "</div></div>", st.books.length > 1 ? '<button class="plain" data-a="books">' + Z("換|ㄏㄨㄢˋ 一|ㄧˋ 本|ㄅㄣˇ") + "</button><span></span>" : BYE, "。" + short(x.title, 18) + "。" + sub + "。" + x.offers.map(function (g) { return A.GIFT[g][1]; }).join("、"));
  }
  function give(g) {
    var x = st.books[st.i], u = me; busy = true;
    window.api({ op: "gift", u: u, code: x.code, g: g }, function (r) {
      if (me !== u) return; if (!r.ok) { if (r.why === "net") return sorry(); st.books.splice(st.i, 1); return books(); }
      st.books.splice(st.i, 1); S.big();
      show("gave", r.woke ? T.woke : T.tv, '<div style="text-align:center"><div class="up" style="width:44vh;margin:auto"><div class="pop">' + A.creature(r.book.g, r.book.gifts) + '</div></div><p class="name">' + "《" + esc(short(x.title, 18)) + "》的牠，帶著" + A.GIFT[g][1] + "走上電視了</p></div>", "");
      later(function () { if (st && st.books.length) books(); else menu(); }, 3200);
    });
  }
  // ---------- 選玩法 ----------
  function menu() {
    var g = st.games, c = st.chances;
    if (!c && !cur) return home();
    if (!c) { show("done", T.done, '<div style="width:340px" class="bob">' + A.creature(g.beast.now, ["left1"]) + "</div>", '<p class="name">借書就能再玩。</p><button class="go" data-a="bye">' + Z("好|ㄏㄠˇ") + "</button>", "借書就能再玩。"); rope(); later(home, 9000); return; }
    var im = { beast: A.creature(g.beast.now, []), egg: A.egg(g.egg.eggs[0]), comic: A.panel(g.comic.now[g.comic.now.length - 1]), story: A.panel(40 + g.story.ch), fly: '<span class="fly">' + A.butterfly(3) + "</span>", world: A.world(g.world.t[0]) };
    show("menu", T.menu + " " + c + " 次|ㄘˋ", '<div class="menu">' + ["beast", "egg", "comic", "story", "fly", "world"].map(function (k) { return '<button data-a="game" data-g="' + k + '" style="--c:' + COL[k] + '"><span class="im' + (k === "comic" || k === "story" || k === "world" ? " w" : "") + '">' + im[k] + "</span><b>" + Z(N[k]) + "</b></button>"; }).join("") + "</div>", BYE, "。" + ["beast", "egg", "comic", "story", "fly", "world"].map(function (k) { return plain(N[k]); }).join("、"));
    rope();
  }
  function rope() {
    var b = document.createElement("button"); b.id = "rope"; b.setAttribute("aria-label", "拉一下繩子，電視會有流星"); b.setAttribute("data-a", "rope");
    b.innerHTML = '<svg viewBox="0 0 74 188"><path d="M37 -160V120" stroke="#e8c98a" stroke-width="7" stroke-dasharray="12 5"/><path d="M37 108l10 21 23 3-17 16 4 23-20-11-20 11 4-23-17-16 23-3Z" fill="#ffd05a"/><path d="M37 108l10 21 23 3-17 16 4 23-20-11Z" fill="#eab032"/></svg>'; app.appendChild(b);
    var y0 = null, dy = 0; function mv(y) { dy = Math.max(0, Math.min(110, y - y0)); b.style.transform = "translateY(" + dy + "px)"; }
    b.addEventListener("touchstart", function (e) { y0 = e.touches[0].clientY; }); b.addEventListener("touchmove", function (e) { e.preventDefault(); mv(e.touches[0].clientY); }); b.addEventListener("touchend", function () { b.style.transform = ""; });
  }
  function pull() {
    var b = document.getElementById("rope"); if (!b || b.disabled) return; b.disabled = true; b.style.transition = "transform .25s"; b.style.transform = "translateY(70px)"; S.big(); idle();
    setTimeout(function () { b.style.transform = ""; }, 260); setTimeout(function () { b.disabled = false; }, 4000);
    window.api({ op: "rope", u: me }, function () {});
  }
  // ---------- 六種玩法 ----------
  function game(k) {
    var g = st.games, s;
    if (k === "beast") show(k, T.beast, '<div class="cards" style="--n:2;max-width:720px">' + g.beast.two.map(function (x, i) { return '<button data-a="play" data-i="' + i + '">' + A.creature(x, []) + "</button>"; }).join("") + "</div>", BACK, "。票比較多的那一隻，明天會繼續變。");
    if (k === "egg") show(k, T.egg, '<div class="cards" style="--n:3;max-width:820px">' + g.egg.eggs.map(function (x, i) { return '<button data-a="play" data-i="' + i + '">' + A.egg(x) + '<span class="t">還差 ' + (g.egg.full - x.n) + " 次</span></button>"; }).join("") + "</div>", BACK);
    if (k === "comic") { s = g.comic.now.slice(-3); show(k, T.comic, '<div style="width:100%"><div class="strip">' + s.map(A.panel).join("") + '</div><div class="cards" style="--n:3">' + g.comic.next.map(function (x, i) { return '<button data-a="play" data-i="' + i + '" style="padding:10px">' + A.panel(x) + "</button>"; }).join("") + "</div></div>", BACK); }
    if (k === "story") { s = g.story; show(k, N.story, '<div class="story"><p>' + esc(s.text) + '</p><p style="font-weight:700;margin-top:14px">' + esc(s.q) + '</p><div class="two">' + s.c.map(function (x, i) { return '<button data-a="play" data-i="' + i + '">' + esc(x) + "</button>"; }).join("") + "</div></div>", BACK, "。" + s.text + s.q + "。" + s.c.join("。還是。")); say(words); }
    if (k === "fly") show(k, T.fly, '<button data-a="play" data-i="0" class="fly" style="background:none;width:360px" aria-label="放走蝴蝶">' + A.butterfly(8) + "</button>", BACK);
    if (k === "world") show(k, T.world, '<div class="wds">' + g.world.t.map(function (t, w) { return "<div><h2>" + (w ? "右邊的世界" : "左邊的世界") + "</h2>" + A.world(t) + '<div class="r">' + [["seed", "種子"], ["water", "水"], ["stone", "石頭"]].map(function (x, i) { return '<button data-a="play" data-i="' + (w * 3 + i) + '">' + A.res(x[0]) + x[1] + "</button>"; }).join("") + "</div></div>"; }).join("") + "</div>", BACK);
  }
  function play(k, i) {
    var u = me; busy = true; S.pick(); if (window.speechSynthesis) speechSynthesis.cancel();
    window.api({ op: "play", u: u, game: k, pick: i }, function (r) {
      if (me !== u) return; if (!r.ok) { if (r.why === "net") return sorry(); st.chances = 0; return menu(); }
      var old = st.games; st.chances = r.chances; st.games = r.games; S.big(); after(k, i, r, old);
    });
  }
  function after(k, i, r, old) {
    var m = "", t = "", ti = T.tv;
    if (k === "beast") { m = A.creature(old.beast.two[i], []); t = "投好了。明天看看，是不是這一隻繼續變。"; }
    if (k === "egg") { if (r.hatched) { m = A.creature(r.hatched.g, []); ti = T.hatch; t = r.hatched.n + " 個人一起孵出來的。"; } else { m = A.egg(r.egg); t = "再 " + (r.games.egg.full - r.egg.n) + " 次就會孵出來。"; } }
    if (k === "comic") { m = A.panel(old.comic.next[i]); t = "這是今天的第 " + r.now.length + " 格。"; }
    if (k === "story") { m = A.creature(A.HERO, ["right1"]); t = "你選了「" + old.story.c[i] + "」。明天看看大家選了哪一個。"; }
    if (k === "fly") { m = '<div class="fly up">' + A.butterfly(8) + "</div>"; t = "過幾天再來，看看牠帶來了什麼。"; }
    if (k === "world") { m = A.world(r.t[r.side]); t = "明天這裡會長得不一樣。"; }
    show("after", ti, '<div style="text-align:center"><div class="pop" style="margin:0 auto 12px;width:' + (k === "world" || k === "comic" ? "min(560px,64vw)" : "min(300px,40vh)") + ";max-width:" + (k === "world" || k === "comic" ? 560 : 300) + 'px">' + m + '</div><p class="name">' + esc(t) + "</p></div>", NEXT, "。" + t);
    later(menu, 6000);
  }
  function next() { if (cur === "news") books(); else if (cur === "looked") enter2(); else if (cur === "after") menu(); }

  document.addEventListener("click", function (e) {
    var b = e.target; while (b && b !== document && !(b.getAttribute && b.getAttribute("data-a"))) b = b.parentNode;
    if (!b || b === document) return; var a = b.getAttribute("data-a"); idle();
    if (a === "say") return say(words); if (a === "cam") { Scan.tries = 0; Scan.waitLib = 0; return Scan.open(); } if (a === "reload") return location.reload(); if (a === "rope") return pull();
    if (busy) return;
    if (a === "bye") { show("done", T.done, '<div style="width:320px" class="bob">' + A.creature(st ? st.games.beast.now : A.HERO, ["left1"]) + "</div>", ""); later(home, 1800); return; }
    if (a === "next") return next(); if (a === "look") return look(); if (a === "enter2") return enter2(); if (a === "wear") return wear(Number(b.getAttribute("data-i"))); if (a === "menu") return menu(); if (a === "books") return books();
    if (a === "book") return gift(Number(b.getAttribute("data-i"))); if (a === "give") return give(b.getAttribute("data-g"));
    if (a === "game") return game(b.getAttribute("data-g")); if (a === "play") return play(cur, Number(b.getAttribute("data-i")));
  });
  document.addEventListener("visibilitychange", function () { if (window.DEMO) return; if (document.hidden) Scan.drop(); else { Scan.tries = 0; if (cur === "home") home(); } });
  if (!window.DEMO) setInterval(function () { Scan.watch(); }, 3000);
  Scan.back = /back/.test(location.hash); home();
})();
