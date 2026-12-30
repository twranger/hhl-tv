// 電視牆「書寵相遇」：牠們在黃昏的台江水面散步，走過的地方開花；兩隻遇見會打招呼，光圈推出去，整片花跟著亮。
// 不打架、沒有輸贏，也不顯示是誰的。只用 ES5＋WebGL，給 LG webOS 4（約 Chromium 53）長時間開著：所有東西都有數量上限，動物離開就把貼圖還掉。
(function () {
  "use strict";
  var V = "?v=16", cv = document.getElementById("c"), old = +((/Chrome\/(\d+)/.exec(navigator.userAgent) || [0, 99])[1]) < 80, wide = old ? 1280 : Math.min(1920, Math.round(window.innerWidth * (window.devicePixelRatio || 1))), W, H, gl = null;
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
  var AT = tex(FX.atlas(), true), C = FX.CELL, now = AT;
  function flush() { if (!n) return; gl.bindTexture(gl.TEXTURE_2D, now); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, F.subarray(0, n * 32)); ptr(); gl.drawElements(gl.TRIANGLES, n * 6, gl.UNSIGNED_SHORT, 0); n = 0; }
  // 一片小圖：中心、寬高、角度、顏色、透明度；add＝光（疊加，不會變灰）
  function spr(cell, x, y, w, h, rot, c, a, add) {
    if (a <= 0.004) return; if (n >= MAX) flush(); var s = Math.sin(rot) , k = Math.cos(rot), o = n++ * 32, u = cell % 4 / 4 + 0.002, v = Math.floor(cell / 4) / 4 + 0.002, e = 0.246, r = c[0] * a, g = c[1] * a, b = c[2] * a, A = add ? 0 : a, q, X, Y;
    for (q = 0; q < 4; q++) { X = (q % 2 - 0.5) * w; Y = ((q > 1 ? 1 : 0) - 0.5) * h; F[o++] = x + X * k - Y * s; F[o++] = y + X * s + Y * k; F[o++] = u + (q % 2) * e; F[o++] = v + (q > 1 ? e : 0); F[o++] = r; F[o++] = g; F[o++] = b; F[o++] = A; }
  }
  // ---- 背景：畫一次就好 ----
  function backdrop() {
    var c = document.createElement("canvas"); c.width = 1280; c.height = 720; var g = c.getContext("2d"), hz = 300, q = g.createLinearGradient(0, 0, 0, hz), i, x;
    q.addColorStop(0, "#123545"); q.addColorStop(0.55, "#2f6a74"); q.addColorStop(0.86, "#8fa898"); q.addColorStop(1, "#e6b98a"); g.fillStyle = q; g.fillRect(0, 0, 1280, hz);
    q = g.createLinearGradient(0, hz, 0, 720); q.addColorStop(0, "#c9a583"); q.addColorStop(0.1, "#6f9490"); q.addColorStop(0.38, "#2a616b"); q.addColorStop(1, "#0f2f3a"); g.fillStyle = q; g.fillRect(0, hz, 1280, 420);
    // 一層一層的筆觸，讓天空和水面有手繪感
    for (i = 0; i < 520; i++) { x = Math.random() * 1280; var y = Math.random() * 720, w = 60 + Math.random() * 240, d = Math.abs(y - hz) / 420; g.fillStyle = Math.random() < 0.5 ? "rgba(255,232,196," + (0.012 + 0.03 * (1 - d)) + ")" : "rgba(8,34,46,.035)"; g.beginPath(); g.ellipse(x, y, w, 1.5 + d * 9, 0, 0, 7); g.fill(); }
    // 月亮和水上的倒影
    var m = g.createRadialGradient(985, 118, 0, 985, 118, 175); m.addColorStop(0, "rgba(255,243,214,.36)"); m.addColorStop(0.4, "rgba(255,243,214,.1)"); m.addColorStop(1, "rgba(255,243,214,0)"); g.fillStyle = m; g.fillRect(780, 0, 420, 320); g.fillStyle = "#fff1d0"; g.beginPath(); g.arc(985, 118, 44, 0, 7); g.fill(); g.fillStyle = "rgba(214,178,132,.28)"; [[970, 104, 12], [1000, 130, 9], [992, 98, 6]].forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], p[2], 0, 7); g.fill(); });
    for (i = 0; i < 46; i++) { var yy = hz + 6 + i * 8.6; g.fillStyle = "rgba(255,238,204," + 0.3 * Math.pow(1 - i / 46, 1.2) + ")"; g.beginPath(); g.ellipse(985 + (Math.random() - 0.5) * (14 + i * 2), yy, (16 + i * 1.7) * (0.5 + Math.random() * 0.7), 1.6 + i * 0.06, 0, 0, 7); g.fill(); }
    // 遠處的蚵架與紅樹林
    g.strokeStyle = "rgba(38,62,62,.55)"; g.lineWidth = 2; for (i = 0; i < 34; i++) { x = 560 + i * 9 + (i % 5) * 2; g.beginPath(); g.moveTo(x, hz + 8); g.lineTo(x + 1, hz - 7 - (i * 7 % 5)); g.stroke(); } g.beginPath(); g.moveTo(556, hz - 3); g.lineTo(872, hz - 5); g.stroke();
    [[-40, 420, 1], [1090, 1330, 1.25]].forEach(function (r) { for (i = 0; i < 90; i++) { x = r[0] + (r[1] - r[0]) * Math.random(); var e = Math.sin(Math.PI * Math.max(0.05, Math.min(1, (x - r[0]) / (r[1] - r[0])))), z = (12 + 34 * e * Math.random()) * r[2]; g.fillStyle = ["rgba(27,58,55,.75)", "rgba(36,74,66,.7)", "rgba(20,46,48,.75)"][i % 3]; g.beginPath(); g.ellipse(x, hz - z * 0.6, 20 + z * 0.5, z * 0.75, 0, 0, 7); g.fill(); g.fillStyle = "rgba(18,46,50,.10)"; g.beginPath(); g.ellipse(x, hz + z * 0.7 + 6, 22 + z * 0.5, z * 0.7, 0, 0, 7); g.fill(); } });
    return c;
  }
  var BG = tex(backdrop(), false);
  // ---- 大家 ----
  // 圖裡的動物本來面向哪邊（1 右、-1 左）、哪些型態浮著、每種的大小
  var FACE = { shihu: [1, 1, 1], meng: [1, -1, -1], pilu: [1, 1, -1], xiniu: [-1, -1, -1], caoxiao: [1, -1, -1], bibi: [1, -1, -1], shuizhi: [1, 1, 1], jing: [-1, -1, -1] }, AIR = { jing: [1, 1, 1], pilu: [0, 1, 1], shuizhi: [0, 0, 1] }, BIG = { jing: 1.3, xiniu: 1.12, shuizhi: 0.94 }, TALL = [0.21, 0.31, 0.40];
  var COL = { n: [0.98, 0.66, 0.8], h: [1, 0.8, 0.42], s: [0.72, 0.92, 1], a: [1, 0.72, 0.52] }, WHITE = [1, 1, 1], WARM = [1, 0.88, 0.5], MIX = [[0.93, 0.42, 0.34], [0.96, 0.74, 0.3], [0.5, 0.76, 0.42], [0.36, 0.7, 0.76]];
  var pets = [], bloom = [], rings = [], motes = [], waves = [], T = 0, shapes = {}, LIMIT = 8;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function depth(y) { return 0.5 + (y - 0.5) * 1.55; }                          // 越靠近螢幕下緣越大
  function shape(id, ok) { var s = shapes[id]; if (s) { s.use++; if (s.ready) ok(s); else s.wait.push(ok); return; } s = shapes[id] = { use: 1, wait: [ok], ready: false }; var m = new Image(); m.onload = function () { if (shapes[id] !== s) return; s.k = RIG.skin(id, 20); s.a = tex(RIG.shut(m, "-"), true); s.b = tex(RIG.shut(m, id), true); s.ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, s.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, s.k.ix, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); s.ready = true; s.wait.forEach(function (f) { f(s); }); s.wait = []; }; m.src = "p/" + id + ".png" + V; }
  function drop(id) { var s = shapes[id]; if (s && --s.use <= 0) { if (s.ready) { gl.deleteTexture(s.a); gl.deleteTexture(s.b); gl.deleteBuffer(s.ib); } delete shapes[id]; } }
  function join(m) {
    if (m.p === "jing") return; if (m.p === "meng" || m.p === "shuizhi") m.s = 0;      // 學生覺得怪的型態先不上場
    var id = m.p + "-" + m.s, air = !!(AIR[m.p] && AIR[m.p][m.s]), best = null, b = -1, k; for (k = 0; k < 14; k++) { var x = rnd(0.12, 0.88), y = air ? rnd(0.6, 0.74) : rnd(0.6, 0.93), d = 9; pets.forEach(function (o) { d = Math.min(d, Math.abs(o.x - x) + Math.abs(o.y - y)); }); if (d > b) { b = d; best = [x, y]; } }
    var o = { id: id, m: m, x: best[0], y: best[1], air: air, tall: TALL[m.s] * (BIG[m.p] || 1), face: FACE[m.p][m.s], dir: Math.random() < 0.5 ? 1 : -1, turn: 1, ph: rnd(0, 9), t: 0, st: "in", hop: 9, cool: rnd(2, 8), step: 0, leg: 1, gone: 0, blink: rnd(1, 4), z: air ? 0.13 : 0, s: null, age: 0, lx: 0 }; o.turn = o.dir; pets.push(o); aim(o);
    shape(id, function (s) { o.s = s; o.t = 0; wave(o.x, o.y, COL[m.e], 0.4); ringOf(o.x, o.y, [m.e], 0.07 + o.tall * 0.15, 9); });
    while (pets.filter(function (p) { return p.st !== "out"; }).length > LIMIT) { var f = pets.filter(function (p) { return p.st !== "out" && p !== o; })[0]; f.st = "out"; f.t = 0; }
  }
  function aim(o, away) {                                                     // 多半去找另一隻，偶爾自己散步
    var l = pets.filter(function (p) { return p !== o && p.st === "walk" && p.cool <= 0 && p !== away; }), q = l[Math.floor(Math.random() * l.length)];
    if (q && !away && Math.random() < 0.42) { o.go = q; o.tx = q.x; o.ty = q.y; } else { o.go = null; o.tx = away ? (away.x < o.x ? rnd(Math.min(0.85, o.x + 0.1), 0.92) : rnd(0.08, Math.max(0.15, o.x - 0.1))) : rnd(0.08, 0.92); o.ty = o.air ? rnd(0.58, 0.8) : rnd(0.58, 0.94); }
  }
  function plant(x, y, e, big, late) { if (y < 0.55 || y > 0.985 || x < 0.01 || x > 0.99) return; if (bloom.length > 190) { bloom.sort(function (a, b) { return a.end - b.end; }); bloom[0].end = Math.min(bloom[0].end, T); if (bloom.length > 215) return; } bloom.push({ x: x, y: y, e: e, c: C[e + (Math.random() < 0.5 ? 0 : 1)], z: rnd(0.028, 0.047) * (big || 1), r: rnd(-0.35, 0.35), t: T + (late || 0), end: T + rnd(16, 27), g: 0, ph: rnd(0, 6) }); }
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
        ring(o.x, o.y + 0.004, (f === "ripple" ? 0.05 : 0.02) * s, f === "ripple" ? [0.7, 1, 0.98] : WHITE, f === "ripple" ? 0.75 : 0.3);
        var bx = o.x - o.dir * o.tall * s * 0.16; if (f === "garden") { plant(bx, o.y + o.leg * 0.016, e, 1.15); plant(bx - o.dir * 0.012, o.y - o.leg * rnd(0.02, 0.035), e, 0.85, 0.2); } else if (o.lx % 4 === 0) plant(bx, o.y + o.leg * 0.012, e, 0.85);
        if (f === "stardust") for (var i = 0; i < 4; i++) mote(bx + rnd(-0.02, 0.02), o.y - rnd(0, 0.03), WARM, C.star, rnd(-0.05, -0.02), rnd(0.008, 0.02)); }
      if (o.air && Math.random() < dt * 9) mote(o.x - o.dir * o.tall * s * 0.2, o.y - o.z * s - o.tall * s * rnd(0.2, 0.6), COL[e], C.glow, rnd(-0.01, 0.02), rnd(0.008, 0.02));
      if (o.cool <= 0 && o.age > 3) for (var k = 0; k < pets.length; k++) { var q = pets[k]; if (q === o || !q.s || q.cool > 0 || q.st !== "walk" && q.st !== "rest" || q.age < 3) continue; var reach = (o.tall * s + q.tall * depth(q.y)) * 0.5 * H / W; if (Math.abs(q.x - o.x) < reach && Math.abs(q.y - o.y) < 0.07) { meet(o, q); break; } }
    } else if (o.st === "meet") {
      var p = o.pal; if (!p || p.pal !== o || p.st !== "meet") { o.st = "walk"; o.t = 0; o.cool = rnd(12, 20); o.pal = null; aim(o); return; }      // 對方先走了
      var need = (o.tall * s + p.tall * depth(p.y)) * 0.47 * H / W, far = Math.abs(p.x - o.x); if (far < need) o.x = Math.max(0.05, Math.min(0.95, o.x - o.dir * (need - far) * Math.min(1, dt * 2.5) * 0.5)); o.y += ((o.y + p.y) / 2 - o.y) * Math.min(1, dt * 1.5);
      var h = o.lead ? 0.9 : 1.7, was = o.t - dt; if (was < h && o.t >= h || was < 3 && o.t >= 3) o.hop = 0;       // 一個先打招呼，另一個回，再一起跳
      if (o.lead && was < 3.25 && o.t >= 3.25) { var mx = (o.x + p.x) / 2, my = (o.y + p.y) / 2 + 0.01, c1 = COL[e], c2 = COL[p.m.e]; wave(mx, my, [(c1[0] + c2[0]) / 2, (c1[1] + c2[1]) / 2, (c1[2] + c2[2]) / 2], 1.3); ringOf(mx, my, [e, p.m.e], 0.1, 14); ringOf(mx, my, [p.m.e, e], 0.045, 7); for (i = 0; i < 26; i++) mote(mx + rnd(-0.05, 0.05), my - rnd(0, 0.16), i % 2 ? c1 : c2, i % 3 ? C.petal : C.star, rnd(-0.09, -0.02), rnd(0.009, 0.02)); }
      if (o.t > 6.2) { o.st = "walk"; o.t = 0; o.cool = rnd(16, 28); aim(o, p); o.pal = null; }
    }
  }
  // 蝴蝶、螢火蟲、小魚：繞著主人飛，後半圈在身後、前半圈在身前
  function mates(o, front, X, Y, S) { var c = o.m.c, k, m = c === "fish" ? 6 : c === "firefly" ? 7 : 3; if (!c) return;
    for (k = 0; k < m; k++) { var a = o.ph * (c === "fish" ? 0.8 : 0.62) * (k % 2 && c !== "fish" ? -1 : 1) + k * 6.283 / m, si = Math.sin(a); if (si > 0 !== front) continue; var x = X + Math.cos(a) * S * (0.62 + 0.1 * Math.sin(k * 5 + T)), y = Y - S * (0.52 + 0.24 * Math.sin(k * 2.3 + T * 0.8)) + si * S * 0.13, al = 1 - o.gone;
      if (c === "firefly") { var tw = 0.55 + 0.45 * Math.sin(T * 2.6 + k * 2); spr(C.glow, x, y, S * 0.3, S * 0.3, 0, WARM, al * tw * 0.9, true); spr(C.glow, x, y, S * 0.09, S * 0.09, 0, WHITE, al * tw, true); }
      else if (c === "butterfly") { var fl = 0.25 + 0.75 * Math.abs(Math.sin(T * 7 + k * 1.7)), z = S * 0.17, tl = Math.sin(a) * 0.25; spr(C.glow, x, y, z * 2.2, z * 2.2, 0, WARM, al * 0.35, true); spr(C.wing, x + Math.cos(tl) * z * 0.45 * fl, y + Math.sin(tl) * z * 0.45 * fl, z * fl, z, tl, WHITE, al, false); spr(C.wing, x - Math.cos(tl) * z * 0.45 * fl, y - Math.sin(tl) * z * 0.45 * fl, -z * fl, z, tl, WHITE, al, false); spr(C.body, x, y, z * 0.75, z * 0.75, tl, WHITE, al, false); }
      else { var way = -si > 0 ? 1 : -1; spr(C.glow, x, y, S * 0.24, S * 0.24, 0, [0.6, 1, 0.95], al * 0.35, true); spr(C.fish, x, y, S * 0.17 * way * (k % 2 && 0 ? -1 : 1), S * 0.17 * (0.94 + 0.06 * Math.sin(T * 9 + k)), 0.1 * Math.sin(T * 5 + k) * way, WHITE, al, false); } } }
  var MB = new Float32Array(21 * 21 * 8);
  function mesh(o, X, Y, S, rot, flip, col, a, solid, add) {
    var k = o.s.k, p = k.pos, u = k.uv, s = Math.sin(rot), c = Math.cos(rot), z = S / 480, w = (o.turn < 0 ? -1 : 1) * Math.max(0.6, Math.abs(o.turn)) * o.face * z, j, q = 0, A = add ? 0 : a; for (j = 0; j < k.K; j++) { var x = (p[j * 2] - 240) * w, y = (p[j * 2 + 1] - 468) * z, yy = x * s + y * c; MB[q++] = X + x * c - y * s; MB[q++] = Y + (flip ? -yy * 0.82 : yy); MB[q++] = u[j * 2]; MB[q++] = u[j * 2 + 1]; MB[q++] = col[0] * a; MB[q++] = col[1] * a; MB[q++] = col[2] * a; MB[q++] = A; }
    gl.bindTexture(gl.TEXTURE_2D, o.blink < 0 ? o.s.b : o.s.a); gl.uniform1f(um, solid ? 1 : 0); gl.bindBuffer(gl.ARRAY_BUFFER, mb); gl.bufferData(gl.ARRAY_BUFFER, MB, gl.STREAM_DRAW); ptr(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, o.s.ib); gl.drawElements(gl.TRIANGLES, k.ix.length, gl.UNSIGNED_SHORT, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.uniform1f(um, 0); }
  function place(o) {
    var s = depth(o.y), S = o.tall * s * H, h = o.hop < 0.62 ? Math.sin(Math.PI * o.hop / 0.62) * 0.13 : 0, w = o.st === "walk" && !o.air ? 1 : 0, g = o.step / (0.021 * s) * Math.PI; o.X = o.x * W; o.G = o.y * H; o.S = S; o.Y = o.G - (o.air ? (o.z * s + 0.012 * Math.sin(o.ph * 1.4)) * H : 0) - h * S - w * Math.abs(Math.sin(g)) * 0.028 * S; o.R = w * o.leg * Math.sin(g) * 0.035 + (o.air && o.st === "walk" ? 0.05 * o.dir * Math.sin(o.ph) : 0);
    o.s.k.pose(o.ph, 1 + (o.hop < 1.4 ? 0.6 : 0)); }
  function glowAt(x, y) { var q = 0; for (var k = 0; k < waves.length; k++) { var w = waves[k], dx = x - w.x, dy = (y - w.y) * 1.25, d = (Math.sqrt(dx * dx + dy * dy) - w.r) / 0.06; if (d > -3 && d < 2) q = Math.max(q, Math.exp(-d * d) * (1 - w.r / w.max)); } return q; }
  function frame(dt) {
    T += dt; var k, o, L = []; for (k = 0; k < pets.length; k++) step(pets[k], dt); for (k = pets.length - 1; k >= 0; k--) if (pets[k].st === "out" && (pets[k].t > 1.8 || !pets[k].s)) { drop(pets[k].id); pets.splice(k, 1); }
    // 太近但不是在打招呼的，慢慢讓開，不要疊在一起
    for (k = 0; k < pets.length; k++) for (var j = k + 1; j < pets.length; j++) { var a = pets[k], b = pets[j]; if (a.pal === b && a.st === "meet") continue; var dx = b.x - a.x, near = (a.tall + b.tall) * 0.3 * H / W; if (Math.abs(dx) < near && Math.abs(b.y - a.y) < 0.05) { var pu = (b.y >= a.y ? 1 : -1) * dt * 0.02; if (a.st !== "meet") a.y = Math.max(0.58, a.y - pu); if (b.st !== "meet") b.y = Math.min(0.94, b.y + pu); } }
    for (k = waves.length - 1; k >= 0; k--) { waves[k].r += dt * 0.26; if (waves[k].r > waves[k].max) waves.splice(k, 1); }
    gl.uniform2f(uz, 2 / W, 2 / H); n = 0; now = BG; F.set([0, 0, 0, 0, 1, 1, 1, 1, W, 0, 1, 0, 1, 1, 1, 1, 0, H, 0, 1, 1, 1, 1, 1, W, H, 1, 1, 1, 1, 1, 1]); n = 1; flush(); now = AT;
    for (k = 0; k < 26; k++) { var yy = 0.45 + (k * 0.618 % 1) * 0.52, sh2 = Math.sin(T * 0.5 + k * 2.4); spr(C.dash, ((k * 0.377 + T * 0.004) % 1.1 - 0.05) * W, yy * H, (0.05 + yy * 0.09) * W, 0.018 * H * yy, 0, [1, 0.93, 0.8], 0.16 * Math.max(0, sh2), true); }
    flush(); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, W, Math.round(H * 0.575));      // 光圈只在水面上，不漫到天空
    for (k = 0; k < waves.length; k++) { o = waves[k]; var f = 1 - o.r / o.max; for (j = 0; j < 3; j++) { var r = o.r - j * 0.035; if (r > 0) spr(C.ring, o.x * W, o.y * H, r * 2.35 * W, r * 1.9 * H, 0, o.c, f * (0.42 - j * 0.12), true); } }
    flush(); gl.disable(gl.SCISSOR_TEST);
    for (k = rings.length - 1; k >= 0; k--) { o = rings[k]; o.t += dt; if (o.t > 1.9) { rings.splice(k, 1); continue; } var e = 1 - Math.pow(1 - o.t / 1.9, 2); spr(C.ring, o.x * W, o.y * H, (0.3 + e) * o.r * 2 * W, (0.3 + e) * o.r * 0.95 * W, 0, o.c, o.a * (1 - o.t / 1.9), true); }
    for (k = 0; k < pets.length; k++) { o = pets[k]; if (!o.s) continue; place(o); L.push(o); spr(C.glow, o.X, o.G, o.S * (o.air ? 1.1 : 1.5), o.S * 0.42, 0, COL[o.m.e], 0.26 * (1 - o.gone), true); }
    flush(); for (k = 0; k < L.length; k++) { o = L[k]; mesh(o, o.X, o.G + (o.G - o.Y) * 0.9, o.S, -o.R, true, [0.6, 0.8, 0.84], 0.24 * (1 - o.gone), false, false); }
    for (k = bloom.length - 1; k >= 0; k--) { o = bloom[k]; if (T > o.end + 1.5) { for (j = 0; j < 2; j++) mote(o.x, o.y - o.z * 0.4, COL[o.e], C.petal, rnd(-0.05, -0.025), rnd(0.008, 0.013)); bloom.splice(k, 1); } else if (T > o.t) L.push(o); }
    L.sort(function (a, b) { return a.y - b.y; });
    for (k = 0; k < L.length; k++) { o = L[k];
      if (o.m) { var al = 1 - o.gone, c = COL[o.m.e], q = Math.max(2, o.S * 0.0085); spr(C.glow, o.X, o.Y - o.S * 0.45, o.S * 1.55, o.S * 1.4, 0, c, 0.13 * al, true); mates(o, false, o.X, o.Y, o.S); flush();
        for (j = 0; j < 4; j++) mesh(o, o.X + [q, -q, 0, 0][j], o.Y + [0, 0, q, -q][j], o.S, o.R, false, [0.55 + c[0] * 0.45, 0.55 + c[1] * 0.45, 0.55 + c[2] * 0.45], 0.42 * al, true, false);      // 一圈光邊，深色的動物才不會跟夜色混在一起
        mesh(o, o.X, o.Y, o.S, o.R, false, [1, 0.985, 0.95], al, false, false); mates(o, true, o.X, o.Y, o.S);
      } else { var up = Math.min(1, (T - o.t) / 1.3), dn = Math.max(0, Math.min(1, (T - o.end) / 1.5)), g = glowAt(o.x, o.y); up = 1 - Math.pow(1 - up, 3); o.g += (g - o.g) * Math.min(1, dt * (g > o.g ? 14 : 1.6)); var zz = o.z * depth(o.y) * H * 1.9 * up * (1 - dn * 0.7) * (1 + o.g * 0.28), fx = o.x * W, fy = o.y * H - zz * 0.3; spr(C.glow, fx, fy, zz * (1.7 + o.g * 0.5), zz * (1.4 + o.g * 0.4), 0, COL[o.e], (0.05 + o.g * 0.2) * (o.e === "s" ? 0.5 : 1) * (1 - dn), true); spr(o.c, fx, fy, zz, zz * 0.86, o.r + 0.06 * Math.sin(T * 0.9 + o.ph) + (1 - up) * 1.2, WHITE, 1 - dn, false); if (o.g > 0.08) spr(o.c, fx, fy, zz, zz * 0.86, o.r + 0.06 * Math.sin(T * 0.9 + o.ph), WHITE, o.g * (o.e === "s" ? 0.14 : 0.32) * (1 - dn), true); } }
    if (motes.length < 26 && Math.random() < dt * 5) mote(rnd(0, 1), rnd(0.45, 0.98), WARM, C.glow, rnd(-0.02, -0.006), rnd(0.005, 0.011));
    for (k = motes.length - 1; k >= 0; k--) { o = motes[k]; o.t += dt; if (o.t > o.life) { motes.splice(k, 1); continue; } o.x += (o.vx + 0.006 * Math.sin(T + o.r)) * dt; o.y += o.vy * dt; f = o.t / o.life; spr(o.k, o.x * W, o.y * H, o.z * W * 1.3, o.z * W * 1.3, o.r + (o.k === C.glow ? 0 : o.t * 0.9), o.c, Math.sin(Math.PI * Math.min(1, f + 0.12)), o.k !== C.petal); }
    flush();
  }
  // ---- 開場、從 iPad 送來的、畫面太慢就自動降低解析度 ----
  size(); window.addEventListener("resize", size);
  // 沒有人來的時候，先由這幾隻陪大家
  var CAST = [["pilu", 2, "a", "", ""], ["shihu", 0, "n", "butterfly", "garden"], ["caoxiao", 0, "h", "", ""], ["meng", 0, "h", "", "stardust"], ["xiniu", 0, "h", "", "ripple"], ["shihu", 2, "s", "firefly", "garden"], ["bibi", 0, "a", "fish", ""]], q = CAST.map(function (c) { return { p: c[0], s: c[1], e: c[2], c: c[3], f: c[4] }; });
  var seen = 0, wait = 0.4, ask = 0; function poll() { if (window.api) window.api({ op: "world", after: seen }, function (r) { if (r && r.ok) { if (seen === 0 && r.l.length) q = q.slice(0, Math.max(0, LIMIT - r.l.length)); seen = Math.max(seen, r.n); q = q.concat(r.l); } }); }
  poll();
  var prev = 0, sum = 0, cnt = 0, warm = 0, still = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
  function tick(t) { var raw = (t - prev) / 1000, dt = Math.min(0.05, raw || 0.016); prev = t; wait -= dt; ask += dt; if (wait <= 0 && q.length) { join(q.shift()); wait = 1.1; } if (ask > 5) { ask = 0; poll(); }
    frame(dt); warm += dt; if (warm > 12 && raw < 0.5) { sum += raw; if (++cnt >= 90) { if (sum / cnt > 1 / 23 && wide > 800) { wide = Math.round(wide * 0.78); size(); } window.WORLD.fps = Math.round(cnt / sum); sum = cnt = 0; } }
    if (!still) requestAnimationFrame(tick); }
  window.WORLD = { fps: 0, pets: pets, join: join, count: function () { return { pets: pets.length, flowers: bloom.length, motes: motes.length, rings: rings.length, shapes: Object.keys(shapes).length, wide: wide }; }, run: function (s) { for (var i = 0; i < s * 30; i++) { wait -= 1 / 30; if (wait <= 0 && q.length) { join(q.shift()); wait = 1.1; } frame(1 / 30); } } };
  if (still) { window.setTimeout(function () { window.WORLD.run(3); window.setTimeout(function () { window.WORLD.run(25); }, 1500); }, 1200); } else requestAnimationFrame(tick);
  cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); location.reload(); });
})();
