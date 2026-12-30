// 電視牆「書寵相遇」：晴天早上的台江草地，走過的地方冒出小芽，自己會長大開花；兩隻遇見會打招呼、吹起一陣風，附近的花就長成一叢。
// 夜景版（黑水、月亮、白花、光點）老師說像告別式，不要改回去。
// 不打架、沒有輸贏。頭上的紙牌是班級＋座號（老師 12-30 要的），沒有姓名；測試版一律用假座號（90 以後）。只用 ES5＋WebGL，給 LG webOS 4（約 Chromium 53）長時間開著：所有東西都有數量上限，動物離開就把貼圖還掉。
(function () {
  "use strict";
  var V = "?v=21", cv = document.getElementById("c"), old = +((/Chrome\/(\d+)/.exec(navigator.userAgent) || [0, 99])[1]) < 80, wide = old ? 1280 : Math.min(1920, Math.round(window.innerWidth * (window.devicePixelRatio || 1))), W, H, gl = null;
  try { gl = cv.getContext("webgl", { alpha: false, antialias: false, depth: false }); } catch (e) {}
  if (!gl) { var no = document.getElementById("no"); no.hidden = false; no.textContent = "這台電視的瀏覽器畫不出書寵"; return; }
  function size() { var a = window.innerHeight / window.innerWidth; W = cv.width = wide; H = cv.height = Math.round(wide * a); gl.viewport(0, 0, W, H); }
  // ---- 畫圖的底層：所有小圖案排進同一批，一次送出去 ----
  function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }
  var P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, "attribute vec2 p,q;attribute vec4 c;uniform vec2 z;varying vec2 v;varying vec4 k;void main(){v=q;k=c;gl_Position=vec4(p.x*z.x-1.,1.-p.y*z.y,0.,1.);}")); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, "precision mediump float;varying vec2 v;varying vec4 k;uniform sampler2D t;uniform float m;void main(){vec4 x=texture2D(t,v);gl_FragColor=mix(x,vec4(x.a),m)*k;}")); gl.linkProgram(P); gl.useProgram(P);
  var uz = gl.getUniformLocation(P, "z"), um = gl.getUniformLocation(P, "m"), MAX = 1200, F = new Float32Array(MAX * 32), n = 0, vb = gl.createBuffer(), ib = gl.createBuffer(), mb = gl.createBuffer(), IX = new Uint16Array(MAX * 6), i;
  for (i = 0; i < MAX; i++) IX.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2], i * 6);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, IX, gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, F.byteLength, gl.DYNAMIC_DRAW);
  var lp = gl.getAttribLocation(P, "p"), lq = gl.getAttribLocation(P, "q"), lc = gl.getAttribLocation(P, "c"); [lp, lq, lc].forEach(function (l) { gl.enableVertexAttribArray(l); });
  function ptr() { gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(lq, 2, gl.FLOAT, false, 32, 8); gl.vertexAttribPointer(lc, 4, gl.FLOAT, false, 32, 16); }
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  function tex(c, mip) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); if (mip) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
  var AT = null, C = FX.CELL, now = null;
  function flush() { if (!n) return; gl.bindTexture(gl.TEXTURE_2D, now); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, F.subarray(0, n * 32)); ptr(); gl.drawElements(gl.TRIANGLES, n * 6, gl.UNSIGNED_SHORT, 0); n = 0; }
  // 一片小圖：中心、寬高、角度、顏色、透明度；add＝光（疊加，不會變灰）
  function spr(cell, x, y, w, h, rot, c, a, add) {
    if (a <= 0.004) return; if (n >= MAX) flush(); var s = Math.sin(rot) , k = Math.cos(rot), o = n++ * 32, big = cell > 99, q0 = big ? SLOT[cell - 100] : cell, z0 = big ? 0.25 : 0.125, u = q0 % 4 * z0 + 0.002, v = Math.floor(q0 / 4) * z0 + 0.002, e = z0 - 0.004, r = c[0] * a, g = c[1] * a, b = c[2] * a, A = add ? 0 : a, q, X, Y;
    for (q = 0; q < 4; q++) { X = (q % 2 - 0.5) * w; Y = ((q > 1 ? 1 : 0) - 0.5) * h; F[o++] = x + X * k - Y * s; F[o++] = y + X * s + Y * k; F[o++] = u + (q % 2) * e; F[o++] = v + (q > 1 ? e : 0); F[o++] = r; F[o++] = g; F[o++] = b; F[o++] = A; }
  }
  // ---- 背景是一張圖；植物十二張拼進同一張貼圖（前四格留給程式畫的小圖案） ----
  var BG = null, KEY = { n: 0, h: 1, s: 2, a: 3 }; (function () { var m = new Image(); m.onload = function () { var c = document.createElement("canvas"); c.width = old ? 1280 : 1920; c.height = c.width * 9 / 16; c.getContext("2d").drawImage(m, 0, 0, c.width, c.height); BG = tex(c, false); }; m.src = "day.jpg" + V; })();
  var SLOT = [2, 3, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], ready = false;
  (function () { var c = document.createElement("canvas"), g = c.getContext("2d"), left = 12; c.width = c.height = 1024; g.drawImage(FX.atlas(), 0, 0); ["n", "h", "s", "a"].forEach(function (e) { [0, 1, 2].forEach(function (k) { var m = new Image(); m.onload = function () { var q = SLOT[KEY[e] * 3 + k]; g.drawImage(m, q % 4 * 256, Math.floor(q / 4) * 256, 256, 256); if (!--left) { AT = now = tex(c, true); ready = true; } }; m.src = "p/plant" + e + "-" + k + ".png" + V; }); }); })();
  // ---- 大家 ----
  // 圖裡的動物本來面向哪邊（1 右、-1 左）、哪些型態浮著、每種的大小
  var FACE = { shihu: [1, 1, 1], meng: [1, 1, -1], pilu: [1, 1, -1], xiniu: [-1, -1, -1], caoxiao: [1, -1, -1], bibi: [1, -1, -1], shuizhi: [1, 1, 1], lu: [1, 1, 1] }, AIR = { pilu: [0, 1, 1], shuizhi: [0, 0, 1] }, BIG = { xiniu: 1.12, lu: 1.18, meng: 0.84, shuizhi: 0.94 }, TALL = [0.2, 0.28, 0.35];
  var COL = { n: [0.96, 0.6, 0.6], h: [0.95, 0.5, 0.2], s: [0.42, 0.62, 0.92], a: [0.97, 0.76, 0.26] }, WHITE = [1, 1, 1], WARM = [1, 0.78, 0.2], LEAF = [0.55, 0.72, 0.28];
  var pets = [], bloom = [], rings = [], motes = [], waves = [], T = 0, shapes = {}, LIMIT = 8;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function depth(y) { return 0.5 + (y - 0.5) * 1.55; }                          // 越靠近螢幕下緣越大
  function shape(id, ok) { var s = shapes[id]; if (s) { s.use++; if (s.ready) ok(s); else s.wait.push(ok); return; } s = shapes[id] = { use: 1, wait: [ok], ready: false }; var m = new Image(); m.onload = function () { if (shapes[id] !== s) return; s.k = RIG.skin(id, 20); s.c = crown(RIG.shut(m, "-"), id); s.r = bounds(RIG.shut(m, "-")); s.a = tex(RIG.shut(m, "-"), true); s.b = tex(RIG.shut(m, id), true); s.ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, s.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, s.k.ix, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); s.ready = true; s.wait.forEach(function (f) { f(s); }); s.wait = []; }; m.src = "p/" + id + ".png" + V; }
  // 從圖裡找出頭的正上方最高點，紙牌才會剛好在頭上（鹿角、月牙尾巴都不會被蓋住）
  function crown(c, id) { var hx = RIG.head(id), g = c.getContext("2d"), z = c.width / 480, x0 = Math.max(0, Math.round((hx - 55) * z)), w = Math.min(Math.round(110 * z), c.width - x0), d = g.getImageData(x0, 0, w, c.height).data, y, x; for (y = 0; y < c.height; y++) for (x = 3; x < w * 4; x += 4) if (d[y * w * 4 + x] > 120) return { x: hx, y: y / z }; return { x: hx, y: 0 }; }
  function bounds(c) { var z = c.width / 480, d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data, a = c.width, b = 0, t = c.height, x, y; for (y = 0; y < c.height; y += 3) for (x = 0; x < c.width; x += 3) if (d[(y * c.width + x) * 4 + 3] > 120) { if (x < a) a = x; if (x > b) b = x; if (y < t) t = y; } return { a: a / z, b: b / z, t: t / z }; }
  // 紙牌：米色紙、手繪感的細框、角落一朵屬性的花，班級和座號兩種顏色
  var INK = { n: "#3f6b2b", h: "#a8431c", s: "#2f5b9c", a: "#a8611a" }, TW = 512, TH = 256;
  function card(o) {
    var id = o.m.i; if (!/^[1-6]\d{4}$/.test(id || "")) return; var m = new Image(); m.onload = function () {
      if (pets.indexOf(o) < 0) return; var c = document.createElement("canvas"), g = c.getContext("2d"), a = id.slice(0, 3), b = id.slice(3); c.width = TW; c.height = TH; g.font = "600 112px tagnum, Georgia, serif";
      var wa = g.measureText(a).width, gap = 18, w = wa + g.measureText(b).width + gap + 104, x = (TW - w) / 2, y = 96, h = 132;
      g.beginPath(); g.moveTo(x + 12, y); g.quadraticCurveTo(x + w / 2, y - 4, x + w - 11, y + 2); g.quadraticCurveTo(x + w, y + 2, x + w, y + 13); g.quadraticCurveTo(x + w + 3, y + h / 2, x + w - 2, y + h - 12); g.quadraticCurveTo(x + w - 2, y + h, x + w - 13, y + h); g.quadraticCurveTo(x + w / 2, y + h + 4, x + 11, y + h - 2); g.quadraticCurveTo(x, y + h - 2, x, y + h - 13); g.quadraticCurveTo(x - 3, y + h / 2, x + 2, y + 12); g.quadraticCurveTo(x + 2, y, x + 12, y); g.closePath();
      g.fillStyle = "#fffaf0"; g.fill(); g.lineWidth = 5; g.lineJoin = "round"; g.strokeStyle = "#4a3222"; g.stroke(); g.drawImage(m, x - 40, y - 82, 132, 132);
      g.fillStyle = "#3a2a20"; g.fillText(a, x + 72, y + 106); g.fillStyle = INK[o.m.e]; g.fillText(b, x + 72 + wa + gap, y + 106); o.tag = tex(c, false);
    }; m.src = "p/plant" + o.m.e + "-1.png" + V;
  }
  function drop(id) { var s = shapes[id]; if (s && --s.use <= 0) { if (s.ready) { gl.deleteTexture(s.a); gl.deleteTexture(s.b); gl.deleteBuffer(s.ib); } delete shapes[id]; } }
  function join(m) {
    if (m.p === "jing") return; if (m.p === "shuizhi" || m.p === "xiniu") m.s = 0;      // 學生覺得怪的型態先不上場
    var id = m.p + "-" + m.s, air = !!(AIR[m.p] && AIR[m.p][m.s]), best = null, b = -1, k; for (k = 0; k < 14; k++) { var x = rnd(0.12, 0.88), y = air ? rnd(0.66, 0.78) : rnd(0.67, 0.93), d = 9; pets.forEach(function (o) { d = Math.min(d, Math.abs(o.x - x) + Math.abs(o.y - y)); }); if (d > b) { b = d; best = [x, y]; } }
    var o = { id: id, m: m, x: best[0], y: best[1], air: air, tall: TALL[m.s] * (BIG[m.p] || 1), face: FACE[m.p][m.s], dir: Math.random() < 0.5 ? 1 : -1, turn: 1, ph: rnd(0, 9), t: 0, st: "in", hop: 9, cool: rnd(2, 8), step: 0, leg: 1, gone: 0, blink: rnd(1, 4), z: air ? 0.13 : 0, s: null, age: 0, lx: 0 }; o.turn = o.dir; pets.push(o); aim(o); if (document.fonts && document.fonts.load) document.fonts.load("600 112px tagnum", "0").then(function () { card(o); }, function () { card(o); }); else card(o);
    shape(id, function (s) { o.s = s; o.t = 0; wave(o.x, o.y, COL[m.e], 0.4); ringOf(o.x, o.y, [m.e], 0.07 + o.tall * 0.15, 9); });
    while (pets.filter(function (p) { return p.st !== "out"; }).length > LIMIT) { var f = pets.filter(function (p) { return p.st !== "out" && p !== o; })[0]; f.st = "out"; f.t = 0; }
  }
  function aim(o, away) {                                                     // 多半去找另一隻，偶爾自己散步
    var l = pets.filter(function (p) { return p !== o && p.st === "walk" && p.cool <= 0 && p !== away; }), q = l[Math.floor(Math.random() * l.length)];
    if (q && !away && Math.random() < 0.34) { o.go = q; o.tx = q.x; o.ty = q.y; } else { o.go = null; o.tx = away ? (away.x < o.x ? rnd(Math.min(0.85, o.x + 0.1), 0.92) : rnd(0.08, Math.max(0.15, o.x - 0.1))) : rnd(0.08, 0.92); o.ty = o.air ? rnd(0.65, 0.82) : rnd(0.66, 0.94); if (!away) for (var bd = -1, tr = 0, X1 = o.tx, Y1 = o.ty; tr < 9; tr++) { var tx = rnd(0.08, 0.92), ty = o.air ? rnd(0.65, 0.78) : rnd(0.66, 0.94), dd = 9; pets.forEach(function (p) { if (p !== o) dd = Math.min(dd, Math.abs((p.st === "walk" && p.tx || p.x) - tx) + Math.abs(p.y - ty) * 0.8); }); if (dd > bd) { bd = dd; X1 = tx; Y1 = ty; } if (tr === 8) { o.tx = X1; o.ty = Y1; } } if (o.ty > 0.84) o.tx = Math.max(0.17, Math.min(0.83, o.tx)); }
  }
  function plant(x, y, e, big, late) { if (y < 0.635 || y > 0.985 || x < 0.01 || x > 0.99) return; if (bloom.length > 95) { bloom.sort(function (a, b) { return a.end - b.end; }); bloom[0].end = Math.min(bloom[0].end, T); if (bloom.length > 110) return; } bloom.push({ x: x, y: y, e: e, c: 100 + KEY[e] * 3, k: 0, k0: 0, z: rnd(0.05, 0.075) * (big || 1), r: rnd(-0.08, 0.08), t: T + (late || 0), end: T + rnd(20, 34), g: 0, ph: rnd(0, 6) }); }
  function ringOf(x, y, es, r, k) { for (var i = 0; i < k; i++) { var a = i / k * 6.283 + rnd(-0.15, 0.15), q = r * rnd(0.85, 1.2); plant(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.62, es[i % es.length], 1.1, i * 0.07 + 0.3); } }
  function wave(x, y, c, max) { if (waves.length < 6) waves.push({ x: x, y: y, c: c, r: 0, max: max }); }
  function ring(x, y, r, c, a) { if (rings.length < 90) rings.push({ x: x, y: y, r: r, c: c, a: a, t: 0 }); }
  function mote(x, y, c, cell, vy, z) { if (motes.length < 200) motes.push({ x: x, y: y, c: c, k: cell, vx: rnd(-0.012, 0.012), vy: vy, z: z, t: 0, life: rnd(1.8, 3.4), r: rnd(0, 6) }); }
  function meet(a, b) { a.st = b.st = "meet"; a.t = b.t = 0; a.pal = b; b.pal = a; a.lead = true; b.lead = false; a.dir = b.x >= a.x ? 1 : -1; b.dir = -a.dir; }
  function step(o, dt) {
    var e = o.m.e, s = depth(o.y), f = o.m.f; o.t += dt; o.age += dt; o.ph += dt * (o.st === "walk" ? 1.15 : 0.9) * (o.hop < 1.4 ? 2.2 : 1); o.hop += dt; o.cool -= dt; o.blink -= dt; if (o.blink < -0.14) o.blink = rnd(1.8, 4.6);
    o.turn += (o.dir - o.turn) * Math.min(1, dt * 14); if (!o.s) return;
    if (o.st === "in") { o.gone = 1 - Math.min(1, o.t / 1.6); if (o.t > 2) { o.st = "walk"; o.t = 0; } }
    else if (o.st === "out") { o.gone = Math.min(1, o.t / 1.8); if (Math.random() < dt * 26) mote(o.x + rnd(-0.5, 0.5) * o.tall * s * H / W, o.y - o.z * s - rnd(0, 0.8) * o.tall * s, COL[e], C.petal, rnd(-0.07, -0.03), rnd(0.008, 0.016)); }
    else if (o.st === "rest") { if (o.t > o.wait) { o.st = "walk"; o.t = 0; aim(o); } }
    else if (o.st === "walk") {
      if (o.go) { if (o.go.st !== "walk" && o.go.st !== "rest" || o.go.cool > 0) aim(o); else { o.tx = o.go.x; o.ty = o.go.y; } }
      var dx = o.tx - o.x, dy = o.ty - o.y, d = Math.sqrt(dx * dx + dy * dy) || 1, v = (o.air ? 0.05 : 0.034 + 0.006 * o.m.s) * s * dt; if (Math.abs(dx) > 0.01) o.dir = dx > 0 ? 1 : -1;
      o.x += dx / d * v; o.y += dy / d * v * 0.8; o.step += v;
      if (d < 0.02 || o.t > 26) { o.st = "rest"; o.t = 0; o.wait = rnd(1.2, 3.5); o.hop = Math.random() < 0.5 ? 0 : 9; }
      var gap = (o.air ? 0.03 : 0.021) * s; if (o.step > gap) { o.step = 0; o.leg = -o.leg; o.lx++;       // 每一步：水面一圈漣漪，花從腳印長出來
        if (f === "ripple") ring(o.x, o.y + 0.004, 0.045 * s, [0.3, 0.66, 0.86], 0.85);
        var bx = o.x - o.dir * o.tall * s * 0.16; if (f === "garden") { plant(bx, o.y + o.leg * 0.016, e, 1.15); if (o.lx % 2) plant(bx - o.dir * 0.012, o.y - o.leg * rnd(0.02, 0.035), "nhsa"[Math.floor(rnd(0, 4))], 0.85, 0.2); } else if (o.lx % 5 === 0) plant(bx, o.y + o.leg * 0.012, e, 0.85);
        if (f === "stardust") for (var i = 0; i < 4; i++) mote(bx + rnd(-0.02, 0.02), o.y - rnd(0, 0.03), WARM, C.star, rnd(-0.05, -0.02), rnd(0.008, 0.02)); }
      if (o.air && Math.random() < dt * 4) mote(o.x - o.dir * o.tall * s * 0.2, o.y - o.z * s - o.tall * s * rnd(0.2, 0.6), COL[e], C.petal, rnd(0.02, 0.05), rnd(0.007, 0.012));
      if (o.cool <= 0 && o.age > 3) for (var k = 0; k < pets.length; k++) { var q = pets[k]; if (q === o || !q.s || q.cool > 0 || q.st !== "walk" && q.st !== "rest" || q.age < 3) continue; var reach = (o.tall * s + q.tall * depth(q.y)) * 0.5 * H / W; if (Math.abs(q.x - o.x) < reach && Math.abs(q.y - o.y) < 0.07) { meet(o, q); break; } }
    } else if (o.st === "meet") {
      var p = o.pal; if (!p || p.pal !== o || p.st !== "meet") { o.st = "walk"; o.t = 0; o.cool = rnd(12, 20); o.pal = null; aim(o); return; }      // 對方先走了
      var need = (o.tall * s + p.tall * depth(p.y)) * 0.47 * H / W, far = Math.abs(p.x - o.x); if (far < need) o.x = Math.max(0.05, Math.min(0.95, o.x - o.dir * (need - far) * Math.min(1, dt * 2.5) * 0.5)); o.y += ((o.y + p.y) / 2 - o.y) * Math.min(1, dt * 1.5);
      var h = o.lead ? 0.9 : 1.7, was = o.t - dt; if (was < h && o.t >= h || was < 3 && o.t >= 3) o.hop = 0;       // 一個先打招呼，另一個回，再一起跳
      if (o.lead && was < 3.25 && o.t >= 3.25) { var mx = (o.x + p.x) / 2, my = (o.y + p.y) / 2 + 0.01, c1 = COL[e], c2 = COL[p.m.e]; wave(mx, my, [(c1[0] + c2[0]) / 2, (c1[1] + c2[1]) / 2, (c1[2] + c2[2]) / 2], 1.3); ringOf(mx, my, [e, p.m.e], 0.11, 10); for (i = 0; i < 16; i++) mote(mx + rnd(-0.09, 0.09), my - rnd(0, 0.05), [c1, c2, LEAF][i % 3], C.petal, rnd(-0.09, -0.02), rnd(0.009, 0.02)); }
      if (o.t > 6.2) { o.st = "walk"; o.t = 0; o.cool = rnd(16, 28); aim(o, p); o.pal = null; }
    }
  }
  // 蝴蝶、螢火蟲、小魚：繞著主人飛，後半圈在身後、前半圈在身前
  function mates(o, front, X, Y, S) { var c = o.m.c, k, m = c === "fish" ? 6 : c === "firefly" ? 7 : 3; if (!c) return;
    for (k = 0; k < m; k++) { var a = o.ph * (c === "fish" ? 0.8 : 0.62) * (k % 2 && c !== "fish" ? -1 : 1) + k * 6.283 / m, si = Math.sin(a); if (si > 0 !== front) continue; var x = X + Math.cos(a) * S * (0.62 + 0.1 * Math.sin(k * 5 + T)), y = Y - S * (0.52 + 0.24 * Math.sin(k * 2.3 + T * 0.8)) + si * S * 0.13, al = 1 - o.gone;
      if (c === "firefly") { var tw = 0.55 + 0.45 * Math.sin(T * 2.6 + k * 2); spr(C.glow, x, y, S * 0.24, S * 0.24, 0, WARM, al * tw, false); spr(C.glow, x, y, S * 0.1, S * 0.1, 0, [1, 0.97, 0.75], al, false); }
      else if (c === "butterfly") { var fl = 0.25 + 0.75 * Math.abs(Math.sin(T * 7 + k * 1.7)), z = S * 0.17, tl = Math.sin(a) * 0.25; spr(C.wing, x + Math.cos(tl) * z * 0.45 * fl, y + Math.sin(tl) * z * 0.45 * fl, z * fl, z, tl, WHITE, al, false); spr(C.wing, x - Math.cos(tl) * z * 0.45 * fl, y - Math.sin(tl) * z * 0.45 * fl, -z * fl, z, tl, WHITE, al, false); spr(C.body, x, y, z * 0.75, z * 0.75, tl, WHITE, al, false); }
      else { var way = -si > 0 ? 1 : -1; spr(C.fish, x, y, S * 0.17 * way * (k % 2 && 0 ? -1 : 1), S * 0.17 * (0.94 + 0.06 * Math.sin(T * 9 + k)), 0.1 * Math.sin(T * 5 + k) * way, WHITE, al, false); } } }
  var MB = new Float32Array(21 * 21 * 8);
  function mesh(o, X, Y, S, rot, flip, col, a, solid, add) {
    var k = o.s.k, p = k.pos, u = k.uv, s = Math.sin(rot), c = Math.cos(rot), z = S / 480, w = (o.turn < 0 ? -1 : 1) * Math.max(0.6, Math.abs(o.turn)) * o.face * z, j, q = 0, A = add ? 0 : a; for (j = 0; j < k.K; j++) { var x = (p[j * 2] - 240) * w, y = (p[j * 2 + 1] - 468) * z, yy = x * s + y * c; MB[q++] = X + x * c - y * s; MB[q++] = Y + (flip ? -yy * 0.82 : yy); MB[q++] = u[j * 2]; MB[q++] = u[j * 2 + 1]; MB[q++] = col[0] * a; MB[q++] = col[1] * a; MB[q++] = col[2] * a; MB[q++] = A; }
    gl.bindTexture(gl.TEXTURE_2D, o.blink < 0 ? o.s.b : o.s.a); gl.uniform1f(um, solid ? 1 : 0); gl.bindBuffer(gl.ARRAY_BUFFER, mb); gl.bufferData(gl.ARRAY_BUFFER, MB, gl.STREAM_DRAW); ptr(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, o.s.ib); gl.drawElements(gl.TRIANGLES, k.ix.length, gl.UNSIGNED_SHORT, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.uniform1f(um, 0); }
  function place(o) {
    var s = depth(o.y), S = o.tall * s * H, h = o.hop < 0.62 ? Math.sin(Math.PI * o.hop / 0.62) * 0.13 : 0, w = o.st === "walk" && !o.air ? 1 : 0, g = o.step / (0.021 * s) * Math.PI; o.X = o.x * W; o.G = o.y * H; o.S = S; o.Y = o.G - (o.air ? (o.z * s + 0.012 * Math.sin(o.ph * 1.4)) * H : 0) - h * S - w * Math.abs(Math.sin(g)) * 0.028 * S; o.R = w * o.leg * Math.sin(g) * 0.035 + (o.air && o.st === "walk" ? 0.05 * o.dir * Math.sin(o.ph) : 0);
    o.s.k.pose(o.ph, 1 + (o.hop < 1.4 ? 0.6 : 0)); }
  // 紙牌不可以擋到別隻：先試頭上，會擋到就改插在自己腳邊；腳邊剛好有別隻，就畫在牠後面
  function body(p) { var f = p.dir * p.face, l = (f > 0 ? p.s.r.a - 240 : 240 - p.s.r.b) / 480 * p.S, r = (f > 0 ? p.s.r.b - 240 : 240 - p.s.r.a) / 480 * p.S; return [p.X + l, Math.min(p.Y, p.G) - (468 - p.s.r.t) / 480 * p.S, p.X + r, p.air ? p.Y : p.G]; }
  function hit(a, b) { return a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]; }
  function paper(o) { var w = o.tq * 1.08, h = o.tq * 0.44; return [o.tgx - w, o.tgy - h * 1.25, o.tgx + w, o.tgy + h]; }      // 上緣多留一點給那朵花
  function tags(dt) {
    var L = pets.filter(function (p) { return p.s && p.tag; }).sort(function (a, b) { return b.y - a.y; }), done = [];
    L.forEach(function (o) {
      var q = o.tq = H * 0.061 * (0.84 + 0.24 * depth(o.y)), side = function (x) { return Math.max(q * 1.2, Math.min(W - q * 1.2, x)); }, X = side(o.X + (o.s.c.x - 240) / 480 * o.S * o.dir * o.face), Y = Math.max(q * 0.7, o.G - (o.air ? o.z * depth(o.y) * H : 0) - (468 - o.s.c.y) / 480 * o.S - q * 0.66);
      if (o.up === undefined) { o.up = true; o.vis = 0; o.hx = X; o.hy = Y; o.free = 0; } o.hx += (X - o.hx) * Math.min(1, dt * 7); o.hy += (Y - o.hy) * Math.min(1, dt * 5);
      function busy(x, y) { o.tgx = x; o.tgy = y; var p = paper(o); return pets.some(function (b) { return b !== o && b.s && b.gone < 0.9 && hit(p, body(b)); }) || done.some(function (t) { return hit(p, t); }); }
      var bad = busy(o.hx, o.hy); o.free = bad ? 0 : o.free + dt; var want = o.up ? !bad : o.free > 1.2; o.vis = Math.max(0, Math.min(1, o.vis + (want === o.up ? dt * 4 : -dt * 9))); if (o.up && bad) o.vis = 0; if (o.vis === 0 && want !== o.up) o.up = want;
      if (o.up) { o.tgx = o.hx; o.tgy = o.hy; o.late = true; } else { o.late = !busy(side(o.X), Math.min(H - q * 0.5, o.G + q * 0.62)); }
      if (o.up && o.vis > 0 || !o.up) done.push(paper(o));
    });
  }
  function stick(o) { var hw = o.tq * 1.36, hh = o.tq * 0.68, v = o.vis * (1 - o.gone); if (!o.tag || v <= 0) return; flush(); for (var j = 0; j < 4; j++) { F[j * 8] = o.tgx + (j % 2 ? hw : -hw); F[j * 8 + 1] = o.tgy + (j > 1 ? hh : -hh) - o.tq * 0.09; F[j * 8 + 2] = j % 2; F[j * 8 + 3] = j > 1 ? 1 : 0; F[j * 8 + 4] = F[j * 8 + 5] = F[j * 8 + 6] = F[j * 8 + 7] = v; } n = 1; now = o.tag; flush(); now = AT; }
  function glowAt(x, y) { var q = 0; for (var k = 0; k < waves.length; k++) { var w = waves[k], dx = x - w.x, dy = (y - w.y) * 1.25, d = (Math.sqrt(dx * dx + dy * dy) - w.r) / 0.06; if (d > -3 && d < 2) q = Math.max(q, Math.exp(-d * d) * (1 - w.r / w.max)); } return q; }
  function frame(dt) {
    T += dt; var k, o, L = []; for (k = 0; k < pets.length; k++) step(pets[k], dt); for (k = pets.length - 1; k >= 0; k--) if (pets[k].st === "out" && (pets[k].t > 1.8 || !pets[k].s)) { drop(pets[k].id); if (pets[k].tag) gl.deleteTexture(pets[k].tag); pets.splice(k, 1); }
    // 太近但不是在打招呼的，慢慢讓開，不要疊在一起
    for (k = 0; k < pets.length; k++) for (var j = k + 1; j < pets.length; j++) { var a = pets[k], b = pets[j]; if (a.pal === b && a.st === "meet") continue; var dx = b.x - a.x, near = (a.tall + b.tall) * 0.52 * H / W; if (a.go === b || b.go === a || Math.abs(dx) > near || Math.abs(b.y - a.y) > 0.2) continue; var f0 = dt * 0.045 * (1 - Math.abs(dx) / near), sx = dx >= 0 ? 1 : -1, pu = (b.y >= a.y ? 1 : -1) * f0 * 0.5; if (a.st !== "meet") { a.x = Math.max(0.06, a.x - sx * f0); a.y = Math.max(0.65, a.y - pu); } if (b.st !== "meet") { b.x = Math.min(0.94, b.x + sx * f0); b.y = Math.min(0.94, b.y + pu); } }
    for (k = waves.length - 1; k >= 0; k--) { waves[k].r += dt * 0.26; if (waves[k].r > waves[k].max) waves.splice(k, 1); }
    gl.uniform2f(uz, 2 / W, 2 / H); n = 0; gl.clearColor(0.8, 0.9, 0.95, 1); gl.clear(gl.COLOR_BUFFER_BIT); if (!BG || !ready) return; now = BG; F.set([0, 0, 0, 0, 1, 1, 1, 1, W, 0, 1, 0, 1, 1, 1, 1, 0, H, 0, 1, 1, 1, 1, 1, W, H, 1, 1, 1, 1, 1, 1]); n = 1; flush(); now = AT;
    for (k = 0; k < 16; k++) { var yy = 0.465 + (k * 0.618 % 1) * 0.11, tw2 = Math.sin(T * 0.9 + k * 2.4); spr(C.dash, (0.34 + (k * 0.377 % 1) * 0.34) * W, yy * H, 0.035 * W, 0.006 * H, 0, WHITE, 0.55 * Math.max(0, tw2), false); }      // 遠處水面一閃一閃
    var f, e;
    for (k = rings.length - 1; k >= 0; k--) { o = rings[k]; o.t += dt; if (o.t > 1.9) { rings.splice(k, 1); continue; } e = 1 - Math.pow(1 - o.t / 1.9, 2); spr(C.ring, o.x * W, o.y * H, (0.3 + e) * o.r * 2 * W, (0.3 + e) * o.r * 0.95 * W, 0, o.c, o.a * (1 - o.t / 1.9), false); }
    for (k = 0; k < pets.length; k++) { o = pets[k]; if (!o.s) continue; place(o); L.push(o); spr(C.glow, o.X, o.G - o.S * 0.01, o.S * (o.air ? 0.9 : 1.25), o.S * 0.24, 0, [0.16, 0.24, 0.1], (o.air ? 0.4 : 0.75) * (1 - o.gone), false); }      // 腳下的影子，站得穩
    for (k = bloom.length - 1; k >= 0; k--) { o = bloom[k]; if (T > o.end + 1.5) { for (j = 0; j < 2; j++) mote(o.x, o.y - o.z * 0.4, COL[o.e], C.petal, rnd(-0.05, -0.025), rnd(0.008, 0.013)); bloom.splice(k, 1); } else if (T > o.t) L.push(o); }
    tags(dt); L.sort(function (a, b) { return a.y - b.y; });
    for (k = 0; k < L.length; k++) { o = L[k];
      if (o.m) { if (o.tag && !o.late) stick(o); var al = 1 - o.gone; mates(o, false, o.X, o.Y, o.S); flush();
        mesh(o, o.X, o.Y, o.S, o.R, false, WHITE, al, false, false); mates(o, true, o.X, o.Y, o.S);
      } else {                    // 芽 → 花 → 一叢：等一下就開花；風吹過來再長一級
        var dn = Math.max(0, Math.min(1, (T - o.end) / 1.5)), g = glowAt(o.x, o.y); if (g > 0.45 && o.k === 1 && o.ph > 2.4 && T - o.k0 > 1) { o.k = 2; o.k0 = T; o.end += 6; } if (o.k === 0 && T - o.t > 3 + o.ph * 0.5) { o.k = 1; o.k0 = T; } o.g += (g - o.g) * Math.min(1, dt * (g > o.g ? 9 : 1.8));
        var up = Math.min(1, (T - (o.k ? o.k0 : o.t)) / 0.7); up = 1 - Math.pow(1 - up, 3); var zz = o.z * depth(o.y) * H * [1, 1.35, 1.55][o.k] * (o.k ? 0.62 + 0.38 * up : up) * (1 - dn), ro = o.r + 0.05 * Math.sin(T * 1.3 + o.x * 9 + o.ph * 0.3) + o.g * 0.34 * Math.sin(T * 7 - o.x * 14);
        spr(o.c + o.k, o.x * W + Math.sin(ro) * zz * 0.48, o.y * H - Math.cos(ro) * zz * 0.48, zz, zz, ro, WHITE, 1, false); } }
    for (k = 0; k < pets.length; k++) if (pets[k].s && pets[k].tag && pets[k].late) stick(pets[k]);
    if (motes.length < 14 && Math.random() < dt * 2) { mote(rnd(-0.05, 0.6), rnd(0.35, 0.85), k = Math.random() < 0.6 ? LEAF : COL.h, C.petal, rnd(-0.01, 0.03), rnd(0.005, 0.009)); motes[motes.length - 1].vx = rnd(0.05, 0.1); motes[motes.length - 1].life = 5; }      // 風帶著幾片葉子
    for (k = motes.length - 1; k >= 0; k--) { o = motes[k]; o.t += dt; if (o.t > o.life) { motes.splice(k, 1); continue; } o.x += (o.vx + 0.006 * Math.sin(T + o.r)) * dt; o.y += o.vy * dt; f = o.t / o.life; spr(o.k, o.x * W, o.y * H, o.z * W * 0.85, o.z * W * 0.85, o.r + (o.k === C.glow ? 0 : o.t * 0.9), o.c, Math.min(1, 3 * (1 - f), 6 * f + 0.2), false); }
    flush();
  }
  // ---- 開場、從 iPad 送來的、畫面太慢就自動降低解析度 ----
  size(); window.addEventListener("resize", size);
  // 沒有人來的時候，先由這幾隻陪大家
var CAST = [["lu", 2, "n", "", "garden"], ["shihu", 0, "n", "butterfly", ""], ["caoxiao", 0, "s", "", "garden"], ["meng", 2, "h", "", "ripple"], ["bibi", 0, "a", "", ""], ["pilu", 2, "s", "", ""], ["lu", 0, "a", "butterfly", "stardust"]], q = CAST.map(function (c, k) { return { p: c[0], s: c[1], e: c[2], c: c[3], f: c[4], i: ["61191", "10394", "20597", "50892", "30695", "40293", "11096"][k] }; });
  var seen = 0, wait = 0.4, ask = 0; function poll() { if (window.api) window.api({ op: "world", after: seen }, function (r) { if (r && r.ok) { if (seen === 0 && r.l.length) q = q.slice(0, Math.max(0, LIMIT - r.l.length)); seen = Math.max(seen, r.n); q = q.concat(r.l); } }); }
  poll();
  var prev = 0, sum = 0, cnt = 0, warm = 0, still = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
  function tick(t) { var raw = (t - prev) / 1000, dt = Math.min(0.05, raw || 0.016); prev = t; wait -= dt; ask += dt; if (wait <= 0 && q.length) { join(q.shift()); wait = 1.1; } if (ask > 5) { ask = 0; poll(); }
    frame(dt); warm += dt; if (warm > 12 && raw < 0.5) { sum += raw; if (++cnt >= 90) { if (sum / cnt > 1 / 23 && wide > 800) { wide = Math.round(wide * 0.78); size(); } window.WORLD.fps = Math.round(cnt / sum); sum = cnt = 0; } }
    if (!still) requestAnimationFrame(tick); }
  window.WORLD = { fps: 0, cover: function () { var c = 0, t = 0; pets.forEach(function (o) { if (!o.s || !o.tag || o.vis <= 0) return; t++; if (o.late && pets.some(function (b) { return b !== o && b.s && b.gone < 0.9 && hit(paper(o), body(b)); })) c++; }); return [c, t, pets.filter(function (o) { return o.tag && !o.up; }).length]; }, pets: pets, join: join, count: function () { return { pets: pets.length, flowers: bloom.length, motes: motes.length, rings: rings.length, shapes: Object.keys(shapes).length, wide: wide }; }, run: function (s) { for (var i = 0; i < s * 30; i++) { wait -= 1 / 30; if (wait <= 0 && q.length) { join(q.shift()); wait = 1.1; } frame(1 / 30); } } };
  if (still) { window.setTimeout(function () { window.WORLD.run(3); window.setTimeout(function () { window.WORLD.run(25); }, 1500); }, 1200); } else requestAnimationFrame(tick);
  cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); location.reload(); });
})();
