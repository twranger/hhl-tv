(function () {
  "use strict";
  var A = window.QA, box = document.getElementById("s"), D = null, seen = 0, first = true, queue = [], at = -1, timer = null, live = null, STAY = 14000, hold = 0;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function short(s, n) { s = String(s).split(/[:：(（=]/)[0].trim() || String(s); return s.length > n ? s.slice(0, n - 1) + "…" : s; }
  function at_(l, t, w, s, c, st) { return '<div class="a" style="left:' + l + "vw;top:" + t + "vw;width:" + w + "vw;" + (st || "") + '"><div class="' + (c || "") + '">' + s + "</div></div>"; }
  var CAVE = '<div class="fill"><svg viewBox="0 0 1920 1080" preserveAspectRatio="none"><rect width="1920" height="1080" fill="#4a3558"/><path d="M0 0H1920V210L1800 330L1690 190L1540 300L1400 150L1180 250L1010 120L820 220L640 130L470 280L330 170L190 320L0 200Z" fill="#33243f"/><path d="M0 640C300 560 520 640 800 600S1500 540 1920 640V1080H0Z" fill="#5e4470"/><path d="M0 800C400 740 700 830 1100 780S1700 760 1920 800V1080H0Z" fill="#74527f"/><g fill="#8fe0e6"><path d="M90 700l24-90 30 90zM136 706l18-54 24 54z"/><path d="M1760 660l26-110 34 110zM1812 666l18-60 26 60z"/></g><g fill="#5fb2c4"><path d="M114 610l30 90h-22zM1786 550l34 110h-24z"/></g></svg></div>';
  // 每個畫面：h 是內容。只動 transform 和 opacity
  var SC = {
    cave: function (e) {
      var g = D.feed.filter(function (x) { return x.kind === "gift"; }), used = {}, list = [], i, s = CAVE + "<h1>書裡的生物，出來走走</h1>";
      for (i = g.length - 1; i >= 0 && list.length < 5; i--) if (!used[g[i].code] && !(e && g[i].code === e.code)) { used[g[i].code] = 1; list.push(g[i]); }
      if (e) {
        for (i = 0; i < Math.min(4, list.length); i++) s += at_([3, 19, 66, 82][i], [30, 33, 33, 30][i], 13, A.creature(list[i].g, list[i].gifts), "bob", "animation-delay:-" + i + "s");
        s += at_(35, 11, 30, A.creature(e.g, e.gifts), "in");
        s += '<p class="cap" style="text-align:center">《' + esc(short(e.title, 16)) + "》" + (e.woke ? "的牠被叫醒了，還收到" : "的牠收到") + A.GIFT[e.gift][1] + "</p>"; return s;
      }
      if (!list.length) return s + at_(38, 14, 24, A.creature(A.HERO, ["left2"]), "bob") + '<p class="cap" style="text-align:center">借完書，去 iPad 叫牠們出來</p>';
      for (i = list.length - 1; i >= 0; i--) s += '<div class="a" style="left:' + (5 + (i % 3) * 31 + (i > 2 ? 19.5 : 0)) + "vw;top:" + (i > 2 ? 19 : 26) + "vw;width:" + (i > 2 ? 12 : 19) + 'vw"><div class="walk" style="animation-delay:-' + i * 3 + 's">' + A.creature(list[i].g, list[i].gifts) + "</div>" + (i > 2 ? "" : '<div class="tag">' + esc(short(list[i].title, 9)) + "</div>") + "</div>";
      return s;
    },
    beast: function (e) {
      var b = D.beast, n = b.v[0] + b.v[1], s = CAVE + "<h1>明天要變成哪一隻？</h1>";
      s += at_(6, 14, 25, A.creature(b.two[0], []), "bob") + at_(69, 14, 25, A.creature(b.two[1], []), "bob") + at_(39, 9, 22, A.creature(b.now, []), "") + '<div class="a tag" style="left:38vw;width:24vw;top:33vw">今天的牠</div>';
      if (b.line.length > 1) s += '<div class="row" style="top:37vw;left:33vw;right:33vw">' + b.line.slice(-5).map(function (g) { return '<div style="width:5.6vw" class="b">' + A.creature(g, []) + "</div>"; }).join("") + "</div>";
      return s + '<p class="cap" style="text-align:center">' + (n ? "今天有 " + n + " 個人選過，明天揭曉" : "還沒有人選，去 iPad 選一隻") + "</p>";
    },
    egg: function (e) {
      var s = CAVE + "<h1>" + (e && e.kind === "hatch" ? "孵出來了！" : "一起孵蛋") + "</h1>";
      if (e && e.kind === "hatch") return s + at_(34, 9, 32, A.creature(e.g, []), "pop") + '<p class="cap" style="text-align:center">' + e.n + " 個人一起孵出來的</p>";
      s += '<div class="row" style="top:11vw">' + D.egg.eggs.map(function (x, i) { return '<div style="width:19vw" class="b"><div class="' + (e && e.i === i ? "shake" : "") + '">' + A.egg(x) + '</div><div class="bar"><b style="transform:scaleX(' + x.n / D.egg.full + ')"></b></div><div class="tag">再 ' + (D.egg.full - x.n) + " 次</div></div>"; }).join("") + "</div>";
      if (D.egg.born.length) s += '<div class="row" style="bottom:2vw;justify-content:center">' + D.egg.born.slice(0, 7).map(function (x) { return '<div style="width:9vw;margin:0 1vw" class="b">' + A.creature(x.g, []) + "</div>"; }).join("") + "</div>";
      return s;
    },
    comic: function (e) {
      var l = D.comic.now, w = 44.6 * l.length + 1.6, s = '<div class="fill"><svg viewBox="0 0 16 9" preserveAspectRatio="none"><rect width="16" height="9" fill="#2f6a86"/></svg></div><h1>今天的漫畫，大家一格一格接的</h1>';
      return s + '<div class="film" data-w="' + w + '">' + l.map(function (p, i) { return '<span class="' + (e && i === l.length - 1 ? "pop" : "") + '">' + A.panel(p) + "</span>"; }).join("") + '</div><p class="cap">已經 ' + l.length + " 格，下一格換你接</p>";
    },
    story: function () {
      var t = D.story;
      return '<div class="fill"><svg viewBox="0 0 16 9" preserveAspectRatio="none"><rect width="16" height="9" fill="#5a4a2c"/></svg></div>' + at_(2.5, 17, 24, A.creature(A.HERO, ["right1"]), "bob") + "<h1>" + esc(t.title) + '</h1><div class="a" style="left:30vw;top:11vw;width:64vw;font-size:3.1vw;line-height:1.65;font-weight:700">' + esc(t.text) + '<div style="margin-top:1.4vw;color:#ffd97a">' + esc(t.q) + '</div><div style="margin-top:1vw;font-size:2.7vw">' + esc(t.c[0]) + '<span style="font-weight:400">　還是　</span>' + esc(t.c[1]) + '？</div></div><p class="cap" style="left:30vw">' + (t.n ? "今天有 " + t.n + " 個人選過，明天繼續" : "去 iPad 選，明天繼續") + "</p>";
    },
    fly: function (e) {
      var f = D.fly, s = '<div class="fill">' + A.garden(f.on) + "</div><h1>蝴蝶飛過以後</h1>", i, l = f.list.slice(-6);
      for (i = 0; i < l.length; i++) s += '<div class="a" style="left:' + (6 + i * 11) + "vw;top:" + (11 + (i * 7) % 15) + 'vw;width:7vw"><div class="drift" style="animation-delay:-' + i * 4 + 's">' + A.butterfly(l[i]) + "</div></div>";
      if (e) s += at_(24, 30, 11, A.butterfly(e.cat), "gone");
      return s + '<p class="cap" style="text-shadow:0 .15vw .3vw #1d1622">' + (f.log.length ? esc(f.log[0].text) + "。接下來呢？" : "放走蝴蝶，看看會發生什麼") + "</p>";
    },
    world: function () {
      var w = D.world; return CAVE + "<h1>兩個世界，開始的時候一模一樣</h1>" + [0, 1].map(function (i) { return at_(4 + i * 47, 10, 45, A.world(w.t[i]), "") + '<div class="a tag" style="top:38vw;width:45vw;left:' + (4 + i * 47) + 'vw">' + (i ? "右邊" : "左邊") + "，大家送了 " + w.n[i] + " 樣東西</div>"; }).join("") + '<p class="cap" style="text-align:center">今天是第 ' + w.day + " 天</p>";
    }
  };
  var ORDER = ["cave", "beast", "cave", "egg", "comic", "cave", "story", "fly", "cave", "world"], MAP = { gift: "cave", beast: "beast", egg: "egg", hatch: "egg", comic: "comic", story: "story", fly: "fly", world: "world" };
  function draw(name, e) {
    var d = document.createElement("div"), old = live; d.className = "sc"; d.setAttribute("data-s", name); d.innerHTML = SC[name](e); box.appendChild(d); live = d; void d.offsetWidth; d.className = "sc on";
    if (old) { old.className = "sc"; setTimeout(function () { if (old.parentNode) old.parentNode.removeChild(old); }, 900); }   // 舊畫面整個拿掉，長時間開著不會越積越多
    var f = d.querySelector(".film"); if (f) { var w = Number(f.getAttribute("data-w")), far = Math.max(0, w - 98); if (e) f.style.transform = "translateX(-" + far + "vw)"; else if (far) { f.style.transition = "transform " + (STAY - 2500) / 1000 + "s linear 1.2s"; void f.offsetWidth; f.style.transform = "translateX(-" + far + "vw)"; } }
  }
  function step() {
    clearTimeout(timer); if (!D) { timer = setTimeout(step, 1000); return; }
    var e = queue.shift();
    if (e) { draw(MAP[e.kind], e); hold = Date.now() + 4200; timer = setTimeout(step, queue.length ? 4200 : 8000); }
    else { at = (at + 1) % ORDER.length; draw(ORDER[at]); hold = 0; timer = setTimeout(step, STAY); }
  }
  function meteors(cat) {
    var C = A.PAL[cat === 8 ? 10 : cat % A.PAL.length], r = document.createElement("div"), h = "", i; r.id = "rain";
    for (i = 0; i < 16; i++) h += '<i style="left:' + (8 + (i * 37) % 104) + "vw;animation-delay:" + (i * .13).toFixed(2) + "s;background:" + [C[0], C[1], C[3], "#fff"][i % 4] + '"></i>';
    r.innerHTML = h; box.appendChild(r); setTimeout(function () { if (r.parentNode) r.parentNode.removeChild(r); }, 4000);
  }
  var pt = null;
  function poll() {
    clearTimeout(pt); pt = setTimeout(poll, window.DEMO ? 60000 : 6000);
    window.api({ op: "tv", after: seen, day: D ? D.day : "" }, function (r) {
      if (!r || !r.ok) return; if (r.same) return; D = r;
      var fresh = r.feed.filter(function (x) { return x.id > seen; }); seen = r.seq;
      if (first) { first = false; step(); return; }
      fresh.forEach(function (x) { if (x.kind === "rope") meteors(x.cat); else queue.push(x); });
      if (queue.length > 5) queue = queue.slice(-5);                       // 塞車時只演最新的五件
      if (queue.length && Date.now() > hold) step();
    });
  }
  // 視窗不是 16:9（例如電腦瀏覽器）時整個縮小置中，不切掉上下
  function fit() { var k = Math.min(1, window.innerHeight / (window.innerWidth * .5625)); box.style.transform = k < 1 ? "scale(" + k + ")" : ""; }
  window.addEventListener("resize", fit); fit();
  window.onPoke = poll; poll();
})();
