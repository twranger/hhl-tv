// 水族館樣張：所有圖先畫成一張張小圖（只做一次），之後每一格只搬圖片，舊電視比較撐得住。只用 ES5。
(function () {
  "use strict";
  var A = window.QA, cv = document.getElementById("c"), g = cv.getContext("2d"), W = 1920, H = 1080, seed = 7, now = 0, T0 = Date.now();
  function R(a, b) { seed = (seed * 16807) % 2147483647; return a + (seed % 100000) / 100000 * (b - a); }
  function mk(w, h) { var c = document.createElement("canvas"); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }
  // 蠟筆的一筆：好幾條細線疊在一起，粗細和濃淡都不均勻
  function crayon(x, pts, w, col, a, solid) {
    var n = Math.max(3, Math.round(w / 1.6)), i, j; x.strokeStyle = col; x.lineCap = "round"; x.lineJoin = "round";
    if (solid) { x.globalAlpha = .82; x.lineWidth = w * .92; x.beginPath(); for (j = 0; j < pts.length; j++) { if (j) x.lineTo(pts[j][0], pts[j][1]); else x.moveTo(pts[j][0], pts[j][1]); } x.stroke(); }
    for (i = 0; i < n; i++) { var ox = R(-w / 2, w / 2), oy = R(-w / 2, w / 2); x.globalAlpha = a * R(.25, .8); x.lineWidth = R(.8, 2.8); x.beginPath(); for (j = 0; j < pts.length; j++) { var px = pts[j][0] + ox + R(-1.2, 1.2), py = pts[j][1] + oy + R(-1.2, 1.2); if (j) x.lineTo(px, py); else x.moveTo(px, py); } x.stroke(); }
    x.globalAlpha = 1;
  }
  // 蠟筆質感：斜斜的塗鴉筆觸，只畫在已經有顏色的地方，再刮掉一些露出底
  function rough(c, k) {
    var x = c.getContext("2d"), i, w = c.width, h = c.height, n = Math.round(w * h / 420 * k);
    x.lineCap = "round"; x.globalCompositeOperation = "source-atop";
    for (i = 0; i < n; i++) { var px = R(0, w), py = R(0, h), l = R(10, 46); x.strokeStyle = i % 5 < 3 ? "#fff" : "#1b2a55"; x.globalAlpha = i % 5 < 3 ? R(.08, .3) : R(.05, .17); x.lineWidth = R(.7, 2.4); x.beginPath(); x.moveTo(px, py); x.lineTo(px + l, py - l * R(.7, 1.1)); x.stroke(); }
    x.globalCompositeOperation = "destination-out"; for (i = 0; i < n * .5; i++) { px = R(0, w); py = R(0, h); l = R(3, 16); x.globalAlpha = R(.1, .45); x.lineWidth = R(.5, 1.3); x.beginPath(); x.moveTo(px, py); x.lineTo(px + l, py - l); x.stroke(); }
    x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; return c;
  }
  function tint(c, col, a) { var o = mk(c.width, c.height), x = o.getContext("2d"); x.drawImage(c, 0, 0); x.globalCompositeOperation = "source-atop"; x.globalAlpha = a; x.fillStyle = col; x.fillRect(0, 0, o.width, o.height); return o; }
  function load(svg, w, h, cb) {
    var vb = svg.match(/viewBox="([^"]+)"/)[1].split(" ").map(Number), pad = 14, inner = svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "").replace(/<ellipse cx="100" cy="202"[^>]*>/, "");
    var s = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="' + (vb[0] - pad) + " " + (vb[1] - pad) + " " + (vb[2] + pad * 2) + " " + (vb[3] + pad * 2) + '"><defs><filter id="k" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="' + Math.floor(R(1, 90)) + '" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G" result="d"/><feMorphology in="d" operator="dilate" radius="3" result="m"/><feColorMatrix in="m" values="0 0 0 0 1  0 0 0 0 .97  0 0 0 0 .88  0 0 0 .95 0" result="p"/><feMerge><feMergeNode in="p"/><feMergeNode in="d"/></feMerge></filter></defs><g filter="url(#k)">' + inner + "</g></svg>";
    var im = new Image(); im.onload = function () { var c = mk(w, h); c.getContext("2d").drawImage(im, 0, 0, w, h); cb(rough(c, 1)); }; im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
  }

  // ---------- 水底 ----------
  var BG = mk(W, H), PLANT = [], RAY = mk(500, 1000), GLOW = {};
  function glow(col) { if (GLOW[col]) return GLOW[col]; var c = mk(128, 128), x = c.getContext("2d"), q = x.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, col); q.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = q; x.fillRect(0, 0, 128, 128); return (GLOW[col] = c); }
  function paintBG() {
    var x = BG.getContext("2d"), q = x.createLinearGradient(0, 0, 0, H), i, j; q.addColorStop(0, "#2fb3c9"); q.addColorStop(.28, "#1583b0"); q.addColorStop(.62, "#0f4f93"); q.addColorStop(1, "#141f5c"); x.fillStyle = q; x.fillRect(0, 0, W, H);
    [["rgba(255,120,170,.34)", 180, 930, 620], ["rgba(120,90,255,.4)", 1740, 860, 720], ["rgba(90,255,210,.26)", 960, 120, 900], ["rgba(255,200,90,.2)", 1180, 1040, 560]].forEach(function (b) { var r = x.createRadialGradient(b[1], b[2], 0, b[1], b[2], b[3]); r.addColorStop(0, b[0]); r.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = r; x.fillRect(0, 0, W, H); });
    // 大片蠟筆塗色：海水是一筆一筆塗出來的
    for (i = 0; i < 520; i++) { var px = R(-80, W), py = R(-20, H), l = R(90, 320), p = [], c = py < 330 ? ["#8ff0ea", "#5fd6e6", "#bff7ee"] : py < 720 ? ["#3aa7dd", "#2b7fd0", "#5bc4e4"] : ["#5a55c9", "#3a4bb5", "#8a5fd0"]; for (j = 0; j < 5; j++) p.push([px + l * j / 4, py + Math.sin(px * .004 + j * .8) * 14 - l * .05 * j]); crayon(x, p, R(8, 26), c[Math.floor(R(0, 3))], .15); }
    // 遠處的書架礁石
    function reef(x0, w, h, cols, a) { var c = mk(w + 60, h + 60), y = c.getContext("2d"), px = 30, k; while (px < w) { var bw = R(16, 34), bh = h * (.35 + .65 * Math.sin(Math.PI * (px / w) * .92 + .12)) * R(.72, 1); y.fillStyle = cols[Math.floor(R(0, cols.length))]; y.fillRect(px, h + 40 - bh, bw, bh + 20); y.fillStyle = "rgba(255,255,255,.4)"; y.fillRect(px + 4, h + 40 - bh * .82, bw - 8, 4); y.fillRect(px + 4, h + 40 - bh * .7, bw - 8, 3); px += bw + R(0, 4); } rough(c, 1.1); x.globalAlpha = a; x.drawImage(c, x0, H - h - 20); x.globalAlpha = 1; }
    reef(-60, 640, 300, ["#3d6fc0", "#5a5fc4", "#3f8fc4", "#6a55b8"], .5); reef(1250, 760, 340, ["#3d6fc0", "#5a5fc4", "#3f8fc4", "#7a55b8"], .5); reef(620, 520, 170, ["#3f7fc4", "#5a6fc4", "#4a55b8"], .38);
    reef(-90, 430, 230, ["#ff7f8f", "#ffb35c", "#ffd86b", "#5fd6b8", "#b68af0"], .95); reef(1560, 450, 260, ["#ffb35c", "#ff8fb0", "#5fc4f0", "#ffd86b", "#7fdc8f"], .95);
    for (i = 0; i < 90; i++) { p = []; px = R(-40, W); py = R(1040, 1085); for (j = 0; j < 4; j++) p.push([px + j * 40, py + Math.sin(j) * 6]); crayon(x, p, R(14, 30), ["#f2c58a", "#e8a9b4", "#c79be0", "#ffe0a0"][i % 4], .34); }
    // 光柱
    x = RAY.getContext("2d"); q = x.createLinearGradient(0, 0, 0, 1000); q.addColorStop(0, "rgba(225,255,245,.5)"); q.addColorStop(1, "rgba(225,255,245,0)"); for (i = 0; i < 26; i++) { var a = 210 + i * 3, b = i * 10; x.globalAlpha = .1; x.fillStyle = q; x.beginPath(); x.moveTo(a, 0); x.lineTo(a + 60 - i, 0); x.lineTo(500 - b, 1000); x.lineTo(b, 1000); x.fill(); }
    // 會搖的海草、珊瑚
    var P = [[130, 420, "#5fe0a0", 0], [250, 300, "#ffd45e", 1], [330, 380, "#36c7a0", 0], [470, 210, "#ff8fa8", 1], [610, 250, "#5fe0a0", 0], [770, 170, "#c79bff", 1], [1010, 190, "#36c7a0", 0], [1190, 230, "#ff8fa8", 1], [1330, 330, "#5fe0a0", 0], [1470, 250, "#ffb35c", 1], [1590, 430, "#36c7a0", 0], [1720, 300, "#ff8fb0", 1], [1830, 460, "#7fe88f", 0]];
    P.forEach(function (d) {
      var c = mk(200, d[1]), y = c.getContext("2d"), h = d[1], k, s, pp;
      if (!d[3]) { for (k = -1; k < 2; k++) { pp = []; for (s = 0; s <= 10; s++) pp.push([100 + k * 26 + Math.sin(s * 1.1 + k) * 13, h - s / 10 * h * (.94 - Math.abs(k) * .22)]); crayon(y, pp, 15, d[2], .95, 1); for (s = 2; s < 10; s++) { var q0 = pp[s]; crayon(y, [q0, [q0[0] + (s % 2 ? 15 : -15), q0[1] - 16], [q0[0] + (s % 2 ? 24 : -24), q0[1] - 38]], 13, d[2], .8, 1); } } }
      else (function br(x0, y0, l, an, w) { var x1 = x0 + Math.cos(an) * l, y1 = y0 + Math.sin(an) * l; crayon(y, [[x0, y0], [(x0 + x1) / 2 + R(-4, 4), (y0 + y1) / 2], [x1, y1]], w, d[2], 1, 1); if (w < 9) { y.fillStyle = "#fff6d8"; y.globalAlpha = .9; y.beginPath(); y.arc(x1, y1, 4.5, 0, 7); y.fill(); y.globalAlpha = 1; return; } br(x1, y1, l * .72, an - R(.35, .6), w * .68); br(x1, y1, l * .72, an + R(.35, .6), w * .68); })(100, h, h * .34, -Math.PI / 2, 24);
      rough(c, 1); PLANT.push({ c: c, x: d[0], h: h, s: d[3] ? 6 : 22, p: R(0, 6) });
    });
  }

  // ---------- 書魚：翻開的書一開一合往前游 ----------
  var BOOK = [];
  function books() { [["#ff7f8f", "#d9566a"], ["#ffc24f", "#e0952a"], ["#5fd6b8", "#2fa58a"], ["#7fb4ff", "#4a82da"], ["#c79bff", "#9466d8"]].forEach(function (k) {
    var c = mk(90, 104), x = c.getContext("2d"); x.fillStyle = k[0]; x.beginPath(); x.moveTo(2, 14); x.quadraticCurveTo(46, -4, 86, 12); x.lineTo(86, 92); x.quadraticCurveTo(46, 76, 2, 94); x.fill(); x.fillStyle = "#fffaf0"; x.beginPath(); x.moveTo(2, 20); x.quadraticCurveTo(44, 4, 78, 18); x.lineTo(78, 84); x.quadraticCurveTo(44, 70, 2, 86); x.fill();
    x.strokeStyle = k[1]; x.globalAlpha = .55; x.lineWidth = 3.4; for (var i = 0; i < 4; i++) { x.beginPath(); x.moveTo(14, 32 + i * 12); x.quadraticCurveTo(42, 20 + i * 12, 68, 30 + i * 12); x.stroke(); } x.globalAlpha = 1; BOOK.push(rough(c, .8)); }); }
  var school = []; function initSchool() { for (var i = 0; i < 30; i++) school.push({ a: R(0, 6.28), r: R(.25, 1), y: R(-1, 1), k: i % 5, f: R(0, 6), s: R(.34, .62), v: R(6, 9) }); }
  function drawSchool() {
    var t = now * .055, cx = W * .5 + Math.sin(t * 2.1) * W * .4, cy = 330 + Math.sin(t * 3.3) * 150, dx = Math.cos(t * 2.1) * 2.1 * .4 * W, dir = dx > 0 ? 1 : -1, tilt = Math.cos(t * 3.3) * .3 * dir, i;
    for (i = 0; i < school.length; i++) { var b = school[i], an = b.a + now * .35, x = cx + Math.cos(an) * 260 * b.r - dir * b.r * 60, y = cy + b.y * 120 + Math.sin(an * 1.3) * 34, fl = .55 + .45 * Math.sin(now * b.v + b.f), c = BOOK[b.k], z = b.s * (.85 + .25 * Math.sin(an));
      g.save(); g.translate(x, y); g.rotate(tilt + Math.sin(now + b.f) * .08); g.scale(z, z); g.globalAlpha = .55 + .45 * b.s / .62; g.transform(1, 0, 0, 1, 0, 0); g.save(); g.transform(.35 + .6 * fl, (fl - .5) * .7, 0, 1, 0, 0); g.drawImage(c, 0, -52); g.restore(); g.save(); g.transform(-(.35 + .6 * fl), (fl - .5) * .7, 0, 1, 0, 0); g.drawImage(c, 0, -52); g.restore(); g.restore(); }
    g.globalAlpha = 1;
  }

  // ---------- 字泡泡 ----------
  var WORD = "書夢海星月雲花風笑你我光門橋字船貓魚火石".split(""), WS = [], bub = [];
  function words() { WORD.forEach(function (w, i) { var c = mk(110, 110), x = c.getContext("2d"), q = x.createRadialGradient(40, 36, 6, 55, 55, 50); q.addColorStop(0, "rgba(255,255,255,.75)"); q.addColorStop(.5, "rgba(210,250,255,.2)"); q.addColorStop(1, "rgba(230,255,255,.62)"); x.fillStyle = q; x.beginPath(); x.arc(55, 55, 48, 0, 7); x.fill(); x.font = '700 50px "LXGW WenKai TC","DFKai-SB","BiauKai","Noto Serif CJK TC",serif'; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#fffdf0"; x.shadowColor = "#0f4f93"; x.shadowBlur = 8; x.fillText(w, 55, 58); WS.push(c); }); }
  function burst(x, y, n) { for (var i = 0; i < n; i++) bub.push({ x: x + R(-60, 60), y: y + R(-30, 30), k: Math.floor(R(0, WS.length)), s: R(.3, .95), v: R(26, 74), p: R(0, 6), b: now }); if (bub.length > 70) bub = bub.slice(-70); }

  // ---------- 生物 ----------
  var LIST = [["小熊的雨天", 8, "hat3 right1 pal3"], ["海底為什麼是黑的", 3, "hat1 left1"], ["會走路的房子", 10, "back2"], ["恐龍的早餐", 11, "hat2 neck1"], ["奶奶的漢字盒", 13, "neck2 right2 hat2"], ["畫一隻不一樣的貓", 9, "hat3 left2"], ["螞蟻搬家記", 3, "back3 right3"], ["鬼屋裡的圖書館", 14, "back1 right1"], ["月亮不見了", 12, "back2 right2"], ["昆蟲旅館", 11, "neck3"], ["火車怎麼轉彎", 4, "left3"], ["不睡覺的書", 8, "hat1 neck1"], ["雲的名字", 12, "pal3"], ["為什麼要排隊", 5, "pal1 neck3"]];
  var fish = [], star = null, SW = 420, SH = 455, ready = 0;
  function gene(i, p) { return { b: [0, 1, 3, 4, 2, 5][i % 6], p: p, e: [0, 1, 4, 2, 5, 0, 4][i % 7], r: [6, 1, 3, 4, 2, 5, 7, 0][(i * 3) % 8], t: [2, 4, 1, 3][i % 4], f: i % 3, m: [1, 2, 3, 4, 0][i % 5], o: [1, 0, 2, 4, 3][i % 5] }; }
  function initFish() { LIST.forEach(function (l, i) {
    load(A.creature(gene(i, l[1]), l[2].split(" ")), SW, SH, function (c) { var z = .2 + .8 * ((i * 5 % 14) / 13); fish.push({ c: z < .5 ? tint(c, "#1f7fc0", .42 - z * .5) : c, t: l[0], z: z, x: R(100, W - 100), y: R(230, 800), vx: (i % 2 ? 1 : -1) * R(18, 46) * (.5 + z), p: R(0, 6), w: R(1.2, 2), flip: i % 2 ? 1 : -1, px: 0, py: 0 }); fish.sort(function (a, b) { return a.z - b.z; }); ready++; });
  }); }
  // 直條波浪：把圖切成細條上下錯開，看起來像在划水
  function wave(c, s, amp, ph) { var n = 21, w = c.width / n, i; for (i = 0; i < n; i++) { var d = Math.sin(ph - i * .3) * amp * (.25 + Math.abs(i / n - .5) * 1.7); g.drawImage(c, i * w, 0, w, c.height, (-c.width / 2 + i * w) * s, (-c.height / 2 + d) * s, w * s + .8, c.height * s); } }
  function drawFish(f, dt) {
    if (star && star.t === f.t) { f.x = f.vx > 0 ? -200 : W + 200; return; }                     // 正在前面當主角，後面就先不畫
    var s = (.2 + f.z * .5), i, tx = 0, ty = 0;
    for (i = bub.length - 1; i >= 0; i--) { var b = bub[i], dx = b.x - f.x, dy = b.y - f.y; if (b.food && dx * dx + dy * dy < 520 * 520) { tx = dx * .5; ty = dy * .5; if (dx * dx + dy * dy < 90 * 90) bub.splice(i, 1); break; } }
    f.px += (tx - f.px) * Math.min(1, dt * 1.4); f.py += (ty - f.py) * Math.min(1, dt * 1.4);
    f.x += (f.vx + f.px) * dt; f.y += (Math.sin(now * .4 + f.p) * 14 + f.py) * dt; f.y = Math.max(190, Math.min(850, f.y));
    var m = SW * s * .7; if (f.x > W + m) { f.x = -m; f.y = R(230, 800); } if (f.x < -m) { f.x = W + m; f.y = R(230, 800); }
    var go = f.vx + f.px > 0 ? 1 : -1; f.flip += (go - f.flip) * Math.min(1, dt * 3);
    g.save(); g.translate(f.x, f.y); g.rotate(Math.sin(now * f.w + f.p) * .07 + go * .07); g.scale(.86 + .14 * Math.abs(f.flip), 1); wave(f.c, s, 13, now * 3.1 + f.p); g.restore();
  }
  // ---------- 有人送禮物：大大一隻從前面游過 ----------
  var EV = [["月亮不見了", 12, "hat2 back2 right2", "小皇冠"], ["恐龍的早餐", 11, "hat1 neck1 left1", "氣球"], ["畫一隻不一樣的貓", 9, "hat3 left2 back1", "花圈"], ["小熊的雨天", 8, "left3 neck2 right1", "雨傘"]], en = 0;
  window.gift = function () { var e = EV[en++ % EV.length], i = 0; LIST.forEach(function (l, k) { if (l[0] === e[0]) i = k; }); load(A.creature(gene(i, e[1]), e[2].split(" ")), 640, 693, function (c) { star = { c: c, t: e[0], g: e[3], b: now }; burst(W * .5, 900, 16); }); };
  function drawStar() {
    var t = now - star.b, D = 9, k = t < 2.6 ? 1 - Math.pow(1 - t / 2.6, 3) : 1, out = t > D - 2 ? Math.pow((t - D + 2) / 2, 2) : 0, x = -420 + (W / 2 + 420) * k + out * 1500, y = 470 + Math.sin(now * 1.3) * 22 - out * 160;
    if (t > D) { star = null; return; }
    g.globalAlpha = .8 * Math.min(1, t); g.drawImage(glow("rgba(255,244,200,.75)"), x - 620, y - 560, 1240, 1120); g.globalAlpha = 1;
    g.save(); g.translate(x, y); g.rotate(Math.sin(now * 1.6) * .06 + (1 - k) * .25); wave(star.c, 1.02, 13, now * 3.2); g.restore();
    var a = Math.max(0, Math.min(1, (t - 1.8) * 1.6, (D - 1.6 - t) * 1.6)); if (a > 0) { g.globalAlpha = a; g.textAlign = "center"; g.lineJoin = "round"; [["《" + star.t + "》", 84, 905], ["牠收到一個新的" + star.g, 52, 985]].forEach(function (l) { g.font = "700 " + l[1] + 'px "LXGW WenKai TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif'; g.lineWidth = l[1] * .22; g.strokeStyle = "rgba(14,34,94,.82)"; g.strokeText(l[0], W / 2, l[2]); g.fillStyle = "#fffbe6"; g.fillText(l[0], W / 2, l[2]); }); g.globalAlpha = 1; }
  }
  window.feed = function (x, y) { for (var i = 0; i < 9; i++) bub.push({ x: x + R(-70, 70), y: y + R(-50, 50), k: Math.floor(R(0, WS.length)), s: R(.4, .8), v: R(6, 18), p: R(0, 6), b: now, food: 1 }); };

  var plank = [], last = 0, frames = 0, ft = 0;
  function frame() {
    var t = (Date.now() - T0) / 1000, dt = Math.min(.05, t - last), i; last = t; now = t; frames++; if (t - ft > 2) { window.fps = Math.round(frames / (t - ft)); frames = 0; ft = t; }
    g.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); g.drawImage(BG, 0, 0);
    g.globalCompositeOperation = "lighter"; for (i = 0; i < 6; i++) { g.save(); g.translate(150 + i * 340 + Math.sin(t * .13 + i * 2) * 90, -30); g.rotate(.16 + Math.sin(t * .11 + i) * .1); g.globalAlpha = .4 + .3 * Math.sin(t * .5 + i * 1.7); g.drawImage(RAY, -250, 0, 460, 1050); g.restore(); } g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    for (i = 0; i < fish.length; i++) if (fish[i].z < .5) drawFish(fish[i], dt);
    drawSchool();
    for (i = 0; i < PLANT.length; i++) { var p = PLANT[i], n = Math.round(PLANT[i].h / 9), sh = p.h / n, j; for (j = 0; j < n; j++) { var up = 1 - j / n; g.drawImage(p.c, 0, j * sh, 200, sh, p.x - 100 + Math.sin(t * .9 + p.p + up * 1.6) * p.s * up * up * 2, H - p.h + j * sh + 12, 200, sh + 1); } }
    for (i = 0; i < fish.length; i++) if (fish[i].z >= .5) drawFish(fish[i], dt);
    for (i = bub.length - 1; i >= 0; i--) { var b = bub[i]; b.y -= b.v * dt; b.x += Math.sin(t * 1.2 + b.p) * 16 * dt; if (b.y < -60 || (b.food && t - b.b > 14)) { bub.splice(i, 1); continue; } g.globalAlpha = Math.min(1, (t - b.b) * 2) * .92; g.drawImage(WS[b.k], b.x - 55 * b.s, b.y - 55 * b.s, 110 * b.s, 110 * b.s); } g.globalAlpha = 1;
    if (star) drawStar();
    g.globalCompositeOperation = "lighter"; for (i = 0; i < plank.length; i++) { var q = plank[i], y = (q.y - t * q.v) % H; if (y < 0) y += H; g.globalAlpha = .35 + .35 * Math.sin(t * q.w + q.p); g.drawImage(glow(q.c), q.x + Math.sin(t * .3 + q.p) * 40 - q.r, y - q.r, q.r * 2, q.r * 2); } g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    if (Math.random() < dt * .9 && WS.length) burst(R(80, W - 80), H + 30, 1);
    requestAnimationFrame(frame);
  }
  paintBG(); books(); words(); initSchool(); initFish(); for (var i = 0; i < 46; i++) plank.push({ x: R(0, W), y: R(0, H), r: R(5, 26), v: R(5, 18), w: R(.5, 1.6), p: R(0, 6), c: ["rgba(255,244,190,.9)", "rgba(150,255,235,.9)", "rgba(255,170,210,.8)"][i % 3] });
  for (i = 0; i < 9; i++) burst(R(100, W - 100), R(200, 900), 1);
  frame(); setTimeout(window.gift, 5000); setInterval(function () { if (!document.hidden && !star) window.gift(); }, 24000);
  cv.addEventListener("click", function (e) { var r = cv.getBoundingClientRect(); window.feed((e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H); });
})();
