// 這個檔案由 ipad-lab/build-live.py 產生，不要直接改
// 電視牆「書寵相遇」：晴天早上的台江草地，走過的地方冒出小芽，自己會長大開花；兩隻遇見會打招呼、吹起一陣風，附近的花就長成一叢。
// 夜景版（黑水、月亮、白花、光點）老師說像告別式，不要改回去。
// 不打架、沒有輸贏。頭上的紙牌是班級＋座號（老師 12-30 要的），沒有姓名；測試版一律用假座號（90 以後）。只用 ES5＋WebGL，給 LG webOS 4（約 Chromium 53）長時間開著：所有東西都有數量上限，動物離開就把貼圖還掉。
(function () {
  "use strict";
  var V = "?v=8", cv = document.getElementById("c"), old = +((/Chrome\/(\d+)/.exec(navigator.userAgent) || [0, 99])[1]) < 80, wide = old ? 1280 : Math.min(1920, Math.round(window.innerWidth * (window.devicePixelRatio || 1))), W, H, gl = null;
  try { gl = cv.getContext("webgl", { alpha: false, antialias: false, depth: false }); } catch (e) {}
  if (!gl) { var no = document.getElementById("no"); no.hidden = false; no.textContent = "這台電視的瀏覽器畫不出書寵"; fail("webgl"); return; }
  function fail(why) { try { if (window.parent !== window && window.parent.petsFail) window.parent.petsFail(why); } catch (e) {} }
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
  var BG = null, KEY = { n: 0, h: 1, s: 2, a: 3 }; (function () { var m = new Image(); m.onload = function () { var c = document.createElement("canvas"); c.width = old ? 1280 : 1920; c.height = c.width * 9 / 16; c.getContext("2d").drawImage(m, 0, 0, c.width, c.height); BG = tex(c, false); }; pic(m, "day.jpg" + V); })();
  var SLOT = [2, 3, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], ready = false;
  // 昆蟲和足跡的花（NEON 畫的），放進小圖案那一區原本沒在用的八格
  var BUG = { butterfly: 0, dragonfly: 2, firefly: 4, dandelion: 5, starflower: 6 };
  (function () { var c = document.createElement("canvas"), g = c.getContext("2d"), left = 19; c.width = c.height = 1024; g.drawImage(FX.atlas(), 0, 0); g.clearRect(0, 0, 512, 256);
    function done() { if (!--left) { AT = now = tex(c, true); ready = true; } }
    ["butterfly-0", "butterfly-1", "dragonfly-0", "dragonfly-1", "firefly-0", "dandelion-0", "starflower-0"].forEach(function (f) { var m = new Image(), q = BUG[f.slice(0, -2)] + +f.slice(-1); m.onload = function () { g.drawImage(m, q % 4 * 128 + 2, Math.floor(q / 4) * 128 + 2, 124, 124); done(); }; pic(m, "p/" + f + ".png" + V); }); ["n", "h", "s", "a"].forEach(function (e) { [0, 1, 2].forEach(function (k) { var m = new Image(); m.onload = function () { var q = SLOT[KEY[e] * 3 + k]; g.drawImage(m, q % 4 * 256, Math.floor(q / 4) * 256, 256, 256); done(); }; pic(m, "p/plant" + e + "-" + k + ".png" + V); }); }); })();
  // ---- 大家 ----
  // 圖裡的動物本來面向哪邊（1 右、-1 左）、哪些型態浮著、每種的大小
  var FACE = { shihu: [1, 1, 1], meng: [1, 1, -1], pilu: [1, 1, -1], xiniu: [1, 1, 1], caoxiao: [1, -1, -1], bibi: [1, -1, -1], shuizhi: [1, 1, 1], lu: [1, 1, 1] }, AIR = {}, BIG = { xiniu: 1.12, lu: 1.18, meng: 0.84, shuizhi: 0.94 }, TALL = [0.2, 0.28, 0.35];
  var COL = { n: [0.96, 0.6, 0.6], h: [0.95, 0.5, 0.2], s: [0.42, 0.62, 0.92], a: [0.97, 0.76, 0.26] }, WHITE = [1, 1, 1], WARM = [1, 0.78, 0.2], LEAF = [0.55, 0.72, 0.28];
  // 走路方式：leg 四隻腳交替、hop 一跳一跳、roll 打滾、fly 在天上飛。大食蟹獴平常挺挺坐著，要走就換成走路的樣子
  var WAY = { "meng-0": "roll", "caoxiao-0": "hop", "caoxiao-2": "fly", "bibi-0": "hop", "pilu-1": "fly", "pilu-2": "fly" }, GO = { "meng-2": ["meng-1", 1.22] };
  // 有走路影片的，走路時改放影片拆出來的 24 格。box：在 480 座標裡的位置大小；cell：每格像素；go：走一輪前進幾個身長；sec：走一輪幾秒（照影片，腳才不會滑）
  var REEL = {
    "lu-2": { file: "luwalk-2", box: [45.6, 2.4, 371.2, 468.8], cell: [256, 323], go: 0.451, sec: 1.5 },
    "shihu-0": { file: "shihuw-0", box: [-47.2, 5.6, 523.2, 468.8], cell: [256, 229], go: 0.463, sec: 1.042 },
    "shihu-1": { file: "shihuw-1", box: [-53.6, -2.4, 485.6, 473.6], cell: [256, 250], go: 0.398, sec: 1.25 },
    "shihu-2": { file: "shihuw-2", box: [34.4, -8.8, 398.4, 478.4], cell: [256, 307], go: 0.462, sec: 1.292 },
    "lu-0": { file: "luw-0", box: [34.4, -0.8, 392, 472], cell: [256, 308], go: 0.52, sec: 1.208 },
    "lu-1": { file: "luw-1", box: [34.4, -7.2, 406.4, 480], cell: [256, 302], go: 0.85, sec: 1.5 },
    "xiniu-0": { file: "xiniuw-0", box: [-8.8, 68, 483.2, 406.4], cell: [256, 215], go: 0.78, sec: 1.667 },
    "xiniu-1": { file: "xiniuw-1", box: [-4, 108, 480, 364.8], cell: [256, 195], go: 0.343, sec: 1.333 },
    "xiniu-2": { file: "xiniuw-2", box: [-18.4, 79.2, 500.8, 395.2], cell: [256, 202], go: 0.419, sec: 1.708 },
    "meng-0": { file: "mengw-0", box: [-79.2, 8, 553.6, 477.6], cell: [256, 221], go: 1.0, sec: 2.083 },
    "pilu-0": { file: "piluw-0", box: [4, 18.4, 468.8, 465.6], cell: [256, 254], go: 0.72, sec: 1.167 },
    "bibi-0": { file: "bibiw-0", box: [-39.2, 20.8, 535.2, 448.8], cell: [256, 215], go: 0.3, sec: 0.667 },
    "caoxiao-0": { file: "caoxiaow-0", box: [16.8, -20, 403.2, 491.2], cell: [256, 312], go: 0.75, sec: 1.333 },
    "shuizhi-0": { file: "shuizhiw-0", box: [37.6, 7.2, 406.4, 486.4], cell: [256, 306], go: 0.72, sec: 1.375 },
    "caoxiao-1": { file: "caoxiaow-1", box: [31.2, 15.8, 384, 465.6], cell: [256, 310], go: 1.009, sec: 2.042 },
    "caoxiao-2": { file: "caoxiaow-2", box: [4, -15.2, 494.4, 524.8], cell: [256, 272], go: 1, sec: 1.167 },
    "bibi-1": { file: "bibiw-1", box: [29.6, -5.4, 468.8, 481.6], cell: [256, 263], go: 0.485, sec: 1.208 },
    "bibi-2": { file: "bibiw-2", box: [-4, 20.2, 476.8, 456], cell: [256, 245], go: 0.362, sec: 1.083 },
    "pilu-1": { file: "piluw-1", box: [2.4, -48.8, 491.2, 489.6], cell: [256, 255], go: 1, sec: 1.292 },
    "pilu-2": { file: "piluw-2", box: [-34.4, -7.2, 510.4, 519.2], cell: [256, 260], go: 1, sec: 1.583 },
    "meng-1": { file: "mengw-1", box: [-47.3, 191, 574.5, 286], cell: [256, 127], go: 0.958, sec: 2.0 },
    "shuizhi-1": { file: "shuizhiw-1", box: [2.4, -4.4, 476.8, 483.2], cell: [256, 259], go: 0.705, sec: 1.667 },
    "shuizhi-2": { file: "shuizhiw-2", box: [-4, 27, 487.8, 450.4], cell: [256, 236], go: 0.686, sec: 1.833 }
  };
  function cur(o) { return o.s2 && o.s === o.s2 ? GO[o.id][0] : o.id; }
  var pets = [], bloom = [], rings = [], motes = [], waves = [], T = 0, shapes = {}, LIMIT = old ? 6 : 8;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function depth(y) { return 0.5 + (y - 0.5) * 1.55; }                          // 越靠近螢幕下緣越大
  // 載圖：沒抓到就隔幾秒再抓，最多五次（電視整天開著，網路偶爾會閃一下）
  function pic(m, u) { var k = 0; m.onerror = function () { if (++k <= 5) setTimeout(function () { m.src = u + "&r=" + k; }, k * 3000); }; m.src = u; }
  function shape(id, ok) { var s = shapes[id]; if (s) { s.use++; if (s.ready) ok(s); else s.wait.push(ok); return; } s = shapes[id] = { use: 1, wait: [ok], ready: false }; if (REEL[id]) { var rm = new Image(); rm.onload = function () { if (shapes[id] === s) s.reel = tex(rm, true); }; pic(rm, "p/" + REEL[id].file + ".png" + V); } var m = new Image(); m.onload = function () { if (shapes[id] !== s) return; s.k = RIG.skin(id, 22, FACE[id.split("-")[0]][+id.slice(-1)]); s.c = crown(RIG.shut(m, "-"), id); s.r = bounds(RIG.shut(m, "-")); var A0 = RIG.shut(m, "-"), B0 = RIG.shut(m, id), LL = RIG.cut([A0, B0], s.k.legs), at = document.createElement("canvas"), ag = at.getContext("2d"); at.width = at.height = 1024; ag.drawImage(A0, 0, 0); ag.drawImage(B0, 512, 0);
      s.parts = s.k.legs ? s.k.legs.L.map(function (l, i) { var b = l.box, z = LL[i].width / 480, sc = Math.min(252 / b[2], 508 / b[3], z), w = b[2] * sc, h = b[3] * sc; ag.drawImage(LL[i], b[0] * z, b[1] * z, b[2] * z, b[3] * z, i * 256 + 2, 514, w, h); var x = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, x); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(l.ix), gl.STATIC_DRAW); return { l: l, ib: x, u: (i * 256 + 2) / 1024, v: 514 / 1024, w: w / 1024, h: h / 1024, B: new Float32Array(l.K * 8) }; }) : [];
      s.a = tex(at, true); s.ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, s.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, s.k.ix, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); s.ready = true; s.wait.forEach(function (f) { f(s); }); s.wait = []; }; pic(m, "p/" + id + ".png" + V); }
  // 從圖裡找出頭的正上方最高點，紙牌才會剛好在頭上（鹿角、月牙尾巴都不會被蓋住）
  function crown(c, id) { var hx = RIG.head(id), g = c.getContext("2d"), z = c.width / 480, x0 = Math.max(0, Math.round((hx - 55) * z)), w = Math.min(Math.round(110 * z), c.width - x0), d = g.getImageData(x0, 0, w, c.height).data, y, x; for (y = 0; y < c.height; y++) for (x = 3; x < w * 4; x += 4) if (d[y * w * 4 + x] > 120) return { x: hx, y: y / z }; return { x: hx, y: 0 }; }
  function bounds(c) { var z = c.width / 480, d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data, a = c.width, b = 0, t = c.height, x, y; for (y = 0; y < c.height; y += 3) for (x = 0; x < c.width; x += 3) if (d[(y * c.width + x) * 4 + 3] > 120) { if (x < a) a = x; if (x > b) b = x; if (y < t) t = y; } return { a: a / z, b: b / z, t: t / z }; }
  // 紙牌：米色紙、手繪感的細框、角落一朵屬性的花，班級和座號兩種顏色
  var INK = { n: "#3f6b2b", h: "#a8431c", s: "#2f5b9c", a: "#a8611a" }, TW = 512, TH = 256;
  function card(o) {
    // 剛在 iPad 孵化、進化的：還不知道是哪一位，牌子先寫「剛孵化」（老師 12-31）
    var id = o.m.i || "", W0 = { hatch: ["剛", "孵化"], evolve: ["剛", "進化"] }[o.m.w], ab = /^[1-6]\d{4}$/.test(id) ? [id.slice(0, 3), id.slice(3)] : W0; if (!ab) return; var m = new Image(); m.onload = function () {
      if (pets.indexOf(o) < 0) return; var c = document.createElement("canvas"), g = c.getContext("2d"), a = ab[0], b = ab[1]; c.width = TW; c.height = TH; g.font = ab === W0 ? "700 88px 'Noto Sans TC','LG Smart UI TC','Microsoft JhengHei',sans-serif" : "600 112px tagnum, Georgia, serif";
      var wa = g.measureText(a).width, gap = ab === W0 ? 0 : 18, w = wa + g.measureText(b).width + gap + 104, x = (TW - w) / 2, y = 96, h = 132;
      g.beginPath(); g.moveTo(x + 12, y); g.quadraticCurveTo(x + w / 2, y - 4, x + w - 11, y + 2); g.quadraticCurveTo(x + w, y + 2, x + w, y + 13); g.quadraticCurveTo(x + w + 3, y + h / 2, x + w - 2, y + h - 12); g.quadraticCurveTo(x + w - 2, y + h, x + w - 13, y + h); g.quadraticCurveTo(x + w / 2, y + h + 4, x + 11, y + h - 2); g.quadraticCurveTo(x, y + h - 2, x, y + h - 13); g.quadraticCurveTo(x - 3, y + h / 2, x + 2, y + 12); g.quadraticCurveTo(x + 2, y, x + 12, y); g.closePath();
      g.fillStyle = "#fffaf0"; g.fill(); g.lineJoin = "round"; if (o.m.g) { g.lineWidth = 20; g.strokeStyle = "#7a4a08"; g.stroke(); g.lineWidth = 13; g.strokeStyle = "#f2b632"; g.stroke(); } else { g.lineWidth = 5; g.strokeStyle = "#4a3222"; g.stroke(); }      // 花書幣上來的：金邊
      g.drawImage(m, x - 40, y - 82, 132, 132);
      g.fillStyle = "#3a2a20"; g.fillText(a, x + 72, y + (ab === W0 ? 98 : 106)); g.fillStyle = INK[o.m.e]; g.fillText(b, x + 72 + wa + gap, y + (ab === W0 ? 98 : 106)); o.tag = tex(c, false);
    }; pic(m, "p/plant" + o.m.e + "-1.png" + V);
  }
  function drop(id) { var s = shapes[id]; if (s && --s.use <= 0) { if (s.ready) { gl.deleteTexture(s.a); if (s.reel) gl.deleteTexture(s.reel); gl.deleteBuffer(s.ib); s.parts.forEach(function (p) { gl.deleteBuffer(p.ib); }); } delete shapes[id]; } }
  function join(m) {
    if (m.p === "jing") return;
    var id = m.p + "-" + m.s, air = !!(AIR[m.p] && AIR[m.p][m.s]), best = null, b = -1, k; for (k = 0; k < 14; k++) { var x = rnd(0.12, 0.88), y = air ? rnd(0.66, 0.78) : rnd(0.67, 0.93), d = 9; pets.forEach(function (o) { d = Math.min(d, Math.abs(o.x - x) + Math.abs(o.y - y)); }); if (d > b) { b = d; best = [x, y]; } }
    var o = { id: id, m: m, x: best[0], y: best[1], air: air, tall: TALL[m.s] * (BIG[m.p] || 1), face: FACE[m.p][m.s], dir: Math.random() < 0.5 ? 1 : -1, turn: 1, ph: rnd(0, 9), t: 0, st: "in", nod: 9, joy: 0, cool: rnd(2, 8), step: 0, leg: 1, gone: 0, way: REEL[id] && WAY[id] !== "fly" ? "leg" : WAY[id] || "leg", cyc: 0, wk: 0, roll: 0, blink: rnd(1, 4), z: air ? 0.13 : 0, s: null, age: 0, lx: 0 }; o.turn = o.dir; if (o.way === "fly") { o.fy = rnd(0.2, 0.36); o.fs = rnd(0.62, 0.85); o.x = o.dir > 0 ? -0.06 : 1.06; o.vy = 0; o.y = 0.64; o.gl = 0; } pets.push(o); aim(o); if (document.fonts && document.fonts.load) document.fonts.load("600 112px tagnum", "0").then(function () { card(o); }, function () { card(o); }); else card(o);
    if (GO[id]) shape(GO[id][0], function (s) { o.s2 = s; });
    shape(id, function (s) { o.s = o.s1 = s; o.t = 0; if (o.way === "fly") return; wave(o.x, o.y, COL[m.e], 0.4); ringOf(o.x, o.y, [m.e], 0.07 + o.tall * 0.15, 9); });
    while (pets.filter(function (p) { return p.st !== "out"; }).length > LIMIT) { var f = pets.filter(function (p) { return p.st !== "out" && p !== o; })[0]; f.st = "out"; f.t = 0; }
  }
  function aim(o, away) {                                                     // 多半去找另一隻，偶爾自己散步
    var l = pets.filter(function (p) { return p !== o && p.way !== "fly" && p.st === "walk" && p.cool <= 0 && p !== away; }), q = l[Math.floor(Math.random() * l.length)];
    if (q && !away && Math.random() < 0.34) { o.go = q; o.tx = q.x; o.ty = q.y; } else { o.go = null; o.tx = away ? (away.x < o.x ? rnd(Math.min(0.85, o.x + 0.1), 0.92) : rnd(0.08, Math.max(0.15, o.x - 0.1))) : rnd(0.08, 0.92); o.ty = o.air ? rnd(0.65, 0.82) : rnd(0.66, 0.94); if (!away) for (var bd = -1, tr = 0, X1 = o.tx, Y1 = o.ty; tr < 9; tr++) { var tx = rnd(0.08, 0.92), ty = o.air ? rnd(0.65, 0.78) : rnd(0.66, 0.94), dd = 9; pets.forEach(function (p) { if (p !== o) dd = Math.min(dd, Math.abs((p.st === "walk" && p.tx || p.x) - tx) + Math.abs(p.y - ty) * 0.8); }); if (dd > bd) { bd = dd; X1 = tx; Y1 = ty; } if (tr === 8) { o.tx = X1; o.ty = Y1; } } if (o.ty > 0.84) o.tx = Math.max(0.17, Math.min(0.83, o.tx)); }
  }
  function plant(x, y, e, big, late, one) { if (y < 0.635 || y > 0.985 || x < 0.01 || x > 0.99) return; if (bloom.length > 95) { bloom.sort(function (a, b) { return a.end - b.end; }); bloom[0].end = Math.min(bloom[0].end, T); if (bloom.length > 110) return; } bloom.push({ x: x, y: y, e: e, c: 100 + KEY[e] * 3, one: one, k: 0, k0: 0, z: rnd(0.05, 0.075) * (big || 1), r: rnd(-0.08, 0.08), t: T + (late || 0), end: T + rnd(20, 34), g: 0, ph: rnd(0, 6) }); }
  function ringOf(x, y, es, r, k) { for (var i = 0; i < k; i++) { var a = i / k * 6.283 + rnd(-0.15, 0.15), q = r * rnd(0.85, 1.2); plant(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.62, es[i % es.length], 1.1, i * 0.07 + 0.3); } }
  function wave(x, y, c, max) { if (waves.length < 6) waves.push({ x: x, y: y, c: c, r: 0, max: max }); }
  function ring(x, y, r, c, a) { if (rings.length < 90) rings.push({ x: x, y: y, r: r, c: c, a: a, t: 0 }); }
  function mote(x, y, c, cell, vy, z) { if (motes.length < 200) motes.push({ x: x, y: y, c: c, k: cell, vx: rnd(-0.012, 0.012), vy: vy, z: z, t: 0, life: rnd(1.8, 3.4), r: rnd(0, 6) }); }
  function meet(a, b) { a.st = b.st = "meet"; a.t = b.t = 0; a.pal = b; b.pal = a; a.lead = true; b.lead = false; a.dir = b.x >= a.x ? 1 : -1; b.dir = -a.dir; }
  function step(o, dt) {
    var e = o.m.e, s = depth(o.y), f = o.m.f; o.t += dt; o.age += dt; o.joy += ((o.nod < 1.8 ? 1 : 0) - o.joy) * Math.min(1, dt * 3); o.ph += dt * (o.st === "walk" ? 1.15 : 0.9) * (1 + 0.5 * o.joy); o.nod += dt; o.cool -= dt; o.blink -= dt; if (o.blink < -0.14) o.blink = rnd(1.8, 4.6);
    o.turn += (o.dir - o.turn) * Math.min(1, dt * 14); if (!o.s) return;
    if (o.way === "fly") { fly(o, dt); if (o.st === "out") o.gone = Math.min(1, o.t / 1.8); else if (o.st === "in") o.st = "walk"; return; }
    o.wk += ((o.st === "walk" || o.push > 0 ? 1 : 0) - o.wk) * Math.min(1, dt * 6); o.push = Math.max(0, (o.push || 0) - dt); var ox = o.x, oy = o.y; move(o, dt, e, s, f);
    o.y = Math.max(0.66, Math.min(0.945, o.y)); o.x = Math.max(0.05, Math.min(0.95, o.x)); go(o, (o.x - ox) * W, (o.y - oy) * H, dt, s);
  }
  // 走了多遠，腳就跨多少步：腳踩在地上時不會滑
  function go(o, dx, dy, dt, s) {
    var D = Math.sqrt(dx * dx + dy * dy * 0.4), S = o.tall * s * H, L = o.s.k.legs; if (o.way === "leg" && (L || o.s.reel)) { if (o.s.reel) o.cyc += D / (REEL[cur(o)].go * S); else { var k = S / 480 * (o.s === o.s2 ? GO[o.id][1] : 1); o.cyc += D / (2 * L.A * k / 0.6); } }
    else if (o.way === "hop") o.cyc += dt * (o.wk > 0.3 || o.cyc % 1 > 0.05 ? 1.5 : 0); else if (o.way === "roll") { if (D > 0.2 * dt * 60 * 0.1) o.roll += D / (S * 0.4) * o.dir; else { var full = Math.round(o.roll / 6.2832) * 6.2832; o.roll += (full - o.roll) * Math.min(1, dt * 4); } }
    if (o.s2) { o.s = o.wk > 0.45 ? o.s2 : o.s1; var fid = o.s === o.s2 ? GO[o.id][0] : o.id; o.face = FACE[fid.split("-")[0]][+fid.slice(-1)]; }      // 換一張圖，面向也要跟著換，不然會倒退走
  }
  // 飛：橫越天空，拍幾下、滑一段，高低起伏；飛出畫面再換一個高度回來
  function fly(o, dt) {
    var sp = 0.075 * o.fs; if (REEL[o.id]) { var fz = o.cyc - Math.floor(o.cyc); if (!(o.gl > 0 && fz < 0.05)) o.cyc += dt / REEL[o.id].sec; }      // 滑翔時停在翅膀張開那一格
     o.gl -= dt; if (o.gl < -rnd(2.2, 3.4)) o.gl = rnd(1.6, 2.8); var tv = (o.gl > 0 ? 0.012 : -0.011) + 0.012 * Math.sin(o.age * 0.7 + o.ph * 0.1); pets.forEach(function (p) { if (p === o || p.way !== "fly" || !p.s) return; var dx = p.x - o.x, dy = o.fy - p.fy; if (Math.abs(dx) > 0.24 || Math.abs(dy) > 0.24) return; if (p.dir === o.dir && dx * o.dir > 0) sp *= 0.35; tv += (dy > 0 || dy === 0 && o.ph > p.ph ? 1 : -1) * 0.035; });      // 兩隻飛的不要疊在一起：後面的慢一點，上下錯開
    if (o.fy < 0.16) tv = 0.02; if (o.fy > 0.42) tv = -0.024; o.vy += (tv - o.vy) * Math.min(1, dt * 1.4); o.fy += o.vy * dt; o.x += o.dir * sp * dt * (o.gl > 0 ? 1.15 : 1); o.flap = (o.flap || 0) + dt * (o.gl > 0 ? 0 : 6.4); o.fk = (o.fk === undefined ? 1 : o.fk); var want = o.gl > 0 ? 0.86 + 0.03 * Math.sin(o.age * 3) : 0.42 + 0.6 * Math.cos(o.flap); o.fk += (want - o.fk) * Math.min(1, dt * 12);
    if (o.x > 1.12 || o.x < -0.12) { if (o.st === "out") return; o.dir = o.x > 0.5 ? -1 : 1; o.turn = o.dir; o.fy = pets.some(function (p) { return p !== o && p.way === "fly" && p.fy < 0.29; }) ? rnd(0.36, 0.41) : rnd(0.17, 0.24); o.fs = rnd(0.55, 0.95); }
  }
  function move(o, dt, e, s, f) {
    if (o.st === "in") { o.gone = 1 - Math.min(1, o.t / 1.6); if (o.t > 2) { o.st = "walk"; o.t = 0; } }
    else if (o.st === "out") { o.gone = Math.min(1, o.t / 1.8); if (Math.random() < dt * 26) mote(o.x + rnd(-0.5, 0.5) * o.tall * s * H / W, o.y - o.z * s - rnd(0, 0.8) * o.tall * s, COL[e], C.petal, rnd(-0.07, -0.03), rnd(0.008, 0.016)); }
    else if (o.st === "rest") { if (o.t > o.wait) { o.st = "walk"; o.t = 0; aim(o); } }
    else if (o.st === "walk") {
      if (o.go) { if (o.go.st !== "walk" && o.go.st !== "rest" || o.go.cool > 0) aim(o); else { o.tx = o.go.x; o.ty = o.go.y; } }
      var dx = o.tx - o.x, dy = o.ty - o.y, d = Math.sqrt(dx * dx + dy * dy) || 1, v = (0.046 + 0.009 * o.m.s) * s * dt * (o.way === "hop" ? (o.cyc % 1 < 0.6 ? 1.5 : 0.05) : o.way === "roll" ? 1.3 : 1) * Math.min(1, o.wk * 1.5 + 0.05); if (o.s.reel) { var rl = REEL[cur(o)]; v = rl.go * o.tall * s * H / W / rl.sec * 0.92 * dt * Math.min(1, o.wk * 1.5 + 0.05); } if (Math.abs(dx) > 0.01) o.dir = dx > 0 ? 1 : -1; else dx = 0;      // 目標幾乎在正前後方就只往前後走，不橫著滑
      o.x += dx / d * v; o.y += dy / d * v * 0.8; o.step += v;
      if (d < 0.02 || o.t > 26) { o.st = "rest"; o.t = 0; o.wait = rnd(1.2, 3.5); }
      var gap = (o.air ? 0.03 : 0.021) * s; if (o.step > gap) { o.step = 0; o.leg = -o.leg; o.lx++;       // 每一步：水面一圈漣漪，花從腳印長出來
        if (f === "ripple" || f === "stardust") { if (o.lx % 2) plant(o.x - o.dir * o.tall * s * 0.16, o.y + o.leg * 0.016, e, f === "ripple" ? 1.25 : 1.1, 0, BUG[f === "ripple" ? "dandelion" : "starflower"]); if (f === "ripple") mote(o.x + rnd(-0.03, 0.03), o.y - rnd(0.02, 0.06), WHITE, C.petal, rnd(-0.05, -0.02), rnd(0.004, 0.007)); }
        var bx = o.x - o.dir * o.tall * s * 0.16; if (f === "garden") { plant(bx, o.y + o.leg * 0.016, e, 1.15); if (o.lx % 2) plant(bx - o.dir * 0.012, o.y - o.leg * rnd(0.02, 0.035), "nhsa"[Math.floor(rnd(0, 4))], 0.85, 0.2); } else if (o.lx % 5 === 0) plant(bx, o.y + o.leg * 0.012, e, 0.85);
        if (f === "stardust") for (var i = 0; i < 2; i++) mote(bx + rnd(-0.02, 0.02), o.y - rnd(0, 0.03), WARM, C.star, rnd(-0.05, -0.02), rnd(0.008, 0.02)); }
      if (o.air && Math.random() < dt * 4) mote(o.x - o.dir * o.tall * s * 0.2, o.y - o.z * s - o.tall * s * rnd(0.2, 0.6), COL[e], C.petal, rnd(0.02, 0.05), rnd(0.007, 0.012));
      if (o.cool <= 0 && o.age > 3) for (var k = 0; k < pets.length; k++) { var q = pets[k]; if (q === o || !q.s || q.way === "fly" || q.cool > 0 || q.st !== "walk" && q.st !== "rest" || q.age < 3) continue; var reach = (o.tall * s + q.tall * depth(q.y)) * 0.5 * H / W; if (Math.abs(q.x - o.x) < reach && Math.abs(q.x - o.x) > reach * 0.7 && Math.abs(q.y - o.y) < 0.07) { meet(o, q); break; } }
    } else if (o.st === "meet") {
      var p = o.pal; if (!p || p.pal !== o || p.st !== "meet") { o.st = "walk"; o.t = 0; o.cool = rnd(12, 20); o.pal = null; aim(o); return; }      // 對方先走了
      o.y += ((o.y + p.y) / 2 - o.y) * Math.min(1, dt * 1.5);
      var h = o.lead ? 0.9 : 1.7, was = o.t - dt; if (was < h && o.t >= h || was < 3.1 && o.t >= 3.1) o.nod = 0;       // 一個先點頭，另一個回，再一起點一次。腳一直踩在地上（老師 12-31：整隻跳起來很假，不要改回去）
      if (o.lead && was < 3.25 && o.t >= 3.25) { var mx = (o.x + p.x) / 2, my = (o.y + p.y) / 2 + 0.01, c1 = COL[e], c2 = COL[p.m.e]; wave(mx, my, [(c1[0] + c2[0]) / 2, (c1[1] + c2[1]) / 2, (c1[2] + c2[2]) / 2], 1.3); ringOf(mx, my, [e, p.m.e], 0.11, 10); for (i = 0; i < 16; i++) mote(mx + rnd(-0.09, 0.09), my - rnd(0, 0.05), [c1, c2, LEAF][i % 3], C.petal, rnd(-0.09, -0.02), rnd(0.009, 0.02)); }
      if (o.t > 6.2) { o.st = "walk"; o.t = 0; o.cool = rnd(16, 28); aim(o, p); o.pal = null; }
    }
  }
  // 蝴蝶、螢火蟲、蜻蜓（代號 fish）：繞著主人飛，後半圈在身後、前半圈在身前
  function mates(o, front, X, Y, S) { var c = o.m.c, k, m = c === "butterfly" ? 3 : 4; if (!c) return;
    for (k = 0; k < m; k++) { var a = o.ph * (c === "fish" ? 0.8 : 0.62) * (k % 2 && c !== "fish" ? -1 : 1) + k * 6.283 / m, si = Math.sin(a); if (si > 0 !== front) continue; var x = X + Math.cos(a) * S * (0.62 + 0.1 * Math.sin(k * 5 + T)), y = Y - S * (0.52 + 0.24 * Math.sin(k * 2.3 + T * 0.8)) + si * S * 0.13, al = 1 - o.gone;
      // 圖裡的昆蟲頭朝右；兩張輪流畫就是拍翅膀
      var way = si < 0 === (k % 2 && c !== "fish" ? false : true) ? 1 : -1, z = H * depth(o.y) * (c === "fish" ? 0.052 : c === "firefly" ? 0.024 : 0.044), up = Math.floor(T * (c === "fish" ? 11 : 6) + k * 0.4) % 2, tl = 0.1 * Math.sin(T * 1.6 + k) * way;
      if (c === "firefly") { var tw = 0.45 + 0.55 * Math.max(0, Math.sin(T * 2.6 + k * 2)); spr(C.glow, x - way * z * 0.34, y + z * 0.16, z * 3, z * 3, 0, [0.86, 0.96, 0.3], al * tw, false); }
      spr(c === "butterfly" ? BUG.butterfly + up : c === "fish" ? BUG.dragonfly + up : BUG.firefly, x, y, z * way, z, tl, WHITE, al, false); } }
  var MB = new Float32Array(23 * 23 * 8);
  function reel(o, X, Y, S, al) {
    var q = REEL[cur(o)], b = q.box, c = q.cell, f = Math.floor((o.cyc - Math.floor(o.cyc)) * 24) % 24, z = S / 480, w = (o.turn < 0 ? -1 : 1) * Math.max(0.6, Math.abs(o.turn)) * z, x0 = X + (b[0] - 240) * w, x1 = x0 + b[2] * w, y0 = Y + (b[1] - 468) * z, y1 = y0 + b[3] * z, u0 = (f % 8 * 256 + 1.5) / 2048, v0 = (Math.floor(f / 8) * 341 + 1.5) / 1024, u1 = u0 + (c[0] - 3) / 2048, v1 = v0 + (c[1] - 3) / 1024;
    flush(); F.set([x0, y0, u0, v0, al, al, al, al, x1, y0, u1, v0, al, al, al, al, x0, y1, u0, v1, al, al, al, al, x1, y1, u1, v1, al, al, al, al]); n = 1; now = o.s.reel; flush(); now = AT; }
  function mesh(o, X, Y, S, rot, al) {
    if (o.s.reel && (o.way === "fly" || o.wk > 0.35 && o.st === "walk")) { reel(o, X, Y, S, al); return; }
    var k = o.s.k, sn = Math.sin(rot), cs = Math.cos(rot), z = S / 480, w = (o.turn < 0 ? -1 : 1) * Math.max(0.6, Math.abs(o.turn)) * o.face * z, eye = o.blink < 0 ? 0.5 : 0, lean = (o.bow || 0) * 0.075 * (o.turn < 0 ? -1 : 1) / S;
    function put(B, p, u, K, u0, v0, uw, vh) { for (var j = 0, q = 0; j < K; j++) { var x = (p[j * 2] - 240) * w, y = (p[j * 2 + 1] - 468) * z; if (y < 0) x += lean * y * y; B[q++] = X + x * cs - y * sn; B[q++] = Y + x * sn + y * cs; B[q++] = u0 + u[j * 2] * uw; B[q++] = v0 + u[j * 2 + 1] * vh; B[q++] = al; B[q++] = al; B[q++] = al; B[q++] = al; } }
    function out(B, ib2, n2) { gl.bufferData(gl.ARRAY_BUFFER, B, gl.STREAM_DRAW); ptr(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib2); gl.drawElements(gl.TRIANGLES, n2, gl.UNSIGNED_SHORT, 0); }
    function legs(back) { o.s.parts.forEach(function (p) { if (p.l.back !== back) return; put(p.B, p.l.pos, p.l.uv, p.l.K, p.u, p.v, p.w, p.h); out(p.B, p.ib, p.l.ix.length); }); }
    gl.bindTexture(gl.TEXTURE_2D, o.s.a); gl.bindBuffer(gl.ARRAY_BUFFER, mb); legs(true); put(MB, k.pos, k.uv, k.K, eye, 0, 0.5, 0.5); out(MB, o.s.ib, k.ix.length); legs(false); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); }
  // 點頭：0.5 秒慢慢低下去、停一下、0.7 秒抬起來
  function bow(t) { var a = t < 0.5 ? t / 0.5 : t < 0.75 ? 1 : t < 1.45 ? (1.45 - t) / 0.7 : 0; return a * a * (3 - 2 * a); }
  function place(o) {
    var s = o.way === "fly" ? o.fs : depth(o.y), S = o.tall * s * H * (o.s2 && o.s === o.s2 ? GO[o.id][1] : 1), h = 0, amp = 1 + 0.35 * o.joy; o.bow = bow(o.nod); o.X = o.x * W; o.S = S; o.R = 0; o.px = 0;
    if (o.way === "fly") { o.G = o.Y = o.fy * H + S * 0.5; o.R = Math.max(-0.3, Math.min(0.3, o.vy * 9)) * o.dir; o.Y -= (0.42 - o.fk) * -0.05 * S; o.s.k.pose(o.ph, 0.7, 0, 0, o.fk); return; }
    o.G = o.y * H; var c = o.cyc % 1, up = 0; if (o.way === "leg" && !(o.s.reel && o.wk > 0.35)) { up = o.wk * (0.5 - 0.5 * Math.cos(o.cyc * 12.566)) * 0.018; o.R = o.wk * 0.018 * Math.sin(o.cyc * 12.566 + 0.8); }
    else if (o.way === "hop") { up = c < 0.6 && c > 0 ? Math.sin(Math.PI * c / 0.6) * 0.13 : 0; o.R = c < 0.6 ? 0.07 * Math.sin(Math.PI * 2 * c / 0.6) * -o.dir : 0; } else if (o.way === "roll") o.R = o.roll;
    if (o.way === "roll") { var q = S * 0.42; o.px = q * Math.sin(o.R); o.X += o.px; h += -(1 - Math.cos(o.R)) * 0.42; }
    o.Y = o.G - (h + up) * S; o.s.k.pose(o.ph, amp, o.cyc, o.way === "leg" ? Math.min(1, o.wk * 1.2) : 0, undefined, o.bow); }
  // 紙牌不可以擋到別隻：先試頭上，會擋到就改插在自己腳邊；腳邊剛好有別隻，就畫在牠後面
  function body(p) { var f = p.dir * p.face, l = (f > 0 ? p.s.r.a - 240 : 240 - p.s.r.b) / 480 * p.S, r = (f > 0 ? p.s.r.b - 240 : 240 - p.s.r.a) / 480 * p.S; if (p.way === "roll") { l = -0.42 * p.S; r = 0.42 * p.S; } var X = p.X - p.px; return [X + l, Math.min(p.Y, p.G) - (468 - p.s.r.t) / 480 * p.S, X + r, p.air ? p.Y : p.G]; }
  function hit(a, b) { return a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]; }
  function paper(o) { var w = o.tq * 1.08, h = o.tq * 0.44; return [o.tgx - w, o.tgy - h * 1.25, o.tgx + w, o.tgy + h]; }      // 上緣多留一點給那朵花
  function tags(dt) {
    var L = pets.filter(function (p) { return p.s && p.tag; }).sort(function (a, b) { return b.y - a.y; }), done = [];
    L.forEach(function (o) {
      var q = o.tq = H * 0.061 * (o.way === "fly" ? 0.92 : 0.84 + 0.24 * depth(o.y)), side = function (x) { return Math.max(q * 1.2, Math.min(W - q * 1.2, x)); }, X = side(o.X - o.px + (o.way === "roll" || o.way === "fly" ? 0 : (o.s.c.x - 240) / 480 * o.S * o.dir * o.face)), Y = Math.max(q * 0.7, o.G - (468 - (o.way === "fly" ? o.s.r.t : o.way === "roll" ? 0 : o.s.c.y)) / 480 * o.S - q * 0.66);
      if (o.up === undefined) { o.up = true; o.vis = 0; o.hx = X; o.hy = Y; o.free = 0; } o.hx += (X - o.hx) * Math.min(1, dt * 7); o.hy += (Y - o.hy) * Math.min(1, dt * 5);
      function busy(x, y) { o.tgx = x; o.tgy = y; var p = paper(o); return pets.some(function (b) { return b !== o && b.s && b.gone < 0.9 && hit(p, body(b)); }) || done.some(function (t) { return hit(p, t); }); }
      var off = o.way === "fly" && (o.X < q * 1.3 || o.X > W - q * 1.3), bad = off || busy(o.hx, o.hy); if (o.way === "fly") { o.hx = X; o.hy = Y; if (bad) { o.vis = 0; o.late = true; return; } o.up = true; } o.free = bad ? 0 : o.free + dt; var want = o.up ? !bad : o.free > 1.2; o.vis = Math.max(0, Math.min(1, o.vis + (want === o.up ? dt * 4 : -dt * 9))); if (o.up && bad) o.vis = 0; if (o.vis === 0 && want !== o.up) o.up = want;
      if (o.up) { o.tgx = o.hx; o.tgy = o.hy; o.late = true; } else { o.late = !busy(side(o.X), Math.min(H - q * 0.78, o.G + q * 0.62)); }
      if (o.up && o.vis > 0 || !o.up) done.push(paper(o));
    });
  }
  function stick(o) { var hw = o.tq * 1.36, hh = o.tq * 0.68, v = o.vis * (1 - o.gone); if (!o.tag || v <= 0) return; flush(); for (var j = 0; j < 4; j++) { F[j * 8] = o.tgx + (j % 2 ? hw : -hw); F[j * 8 + 1] = o.tgy + (j > 1 ? hh : -hh) - o.tq * 0.09; F[j * 8 + 2] = j % 2; F[j * 8 + 3] = j > 1 ? 1 : 0; F[j * 8 + 4] = F[j * 8 + 5] = F[j * 8 + 6] = F[j * 8 + 7] = v; } n = 1; now = o.tag; flush(); now = AT; }
  function glowAt(x, y) { var q = 0; for (var k = 0; k < waves.length; k++) { var w = waves[k], dx = x - w.x, dy = (y - w.y) * 1.25, d = (Math.sqrt(dx * dx + dy * dy) - w.r) / 0.06; if (d > -3 && d < 2) q = Math.max(q, Math.exp(-d * d) * (1 - w.r / w.max)); } return q; }
  function frame(dt) {
    T += dt; var k, o, L = []; for (k = 0; k < pets.length; k++) step(pets[k], dt); for (k = pets.length - 1; k >= 0; k--) if (pets[k].st === "out" && (pets[k].t > 1.8 || !pets[k].s)) { drop(pets[k].id); if (GO[pets[k].id]) drop(GO[pets[k].id][0]); if (pets[k].tag) gl.deleteTexture(pets[k].tag); pets.splice(k, 1); }
    // 太近但不是在打招呼的，慢慢讓開，不要疊在一起
    for (k = 0; k < pets.length; k++) for (var j = k + 1; j < pets.length; j++) { var a = pets[k], b = pets[j]; if (a.pal === b && a.st === "meet") continue; var dx = b.x - a.x, near = (a.tall + b.tall) * 0.52 * H / W; if (a.way === "fly" || b.way === "fly" || a.go === b || b.go === a || Math.abs(dx) > near || Math.abs(b.y - a.y) > 0.2) continue; var f0 = dt * 0.045 * (1 - Math.abs(dx) / near), sx = dx >= 0 ? 1 : -1, pu = (b.y >= a.y ? 1 : -1) * f0 * 0.5; if (a.st === "walk") { if (a.dir === -sx) a.x = Math.max(0.06, a.x - sx * f0); a.y = Math.max(0.66, a.y - pu); } if (b.st === "walk") { if (b.dir === sx) b.x = Math.min(0.94, b.x + sx * f0); b.y = Math.min(0.94, b.y + pu); } }      // 只往自己臉的方向讓，不倒退
    for (k = waves.length - 1; k >= 0; k--) { waves[k].r += dt * 0.26; if (waves[k].r > waves[k].max) waves.splice(k, 1); }
    gl.uniform2f(uz, 2 / W, 2 / H); n = 0; gl.clearColor(0.8, 0.9, 0.95, 1); gl.clear(gl.COLOR_BUFFER_BIT); if (!BG || !ready) return; now = BG; for (var gy = 0; gy < 24; gy++) for (var gx = 0; gx < 40; gx++) { for (var c4 = 0; c4 < 4; c4++) { var U = (gx + c4 % 2) / 40, V2 = (gy + (c4 > 1 ? 1 : 0)) / 24, i0 = n * 32 + c4 * 8, r0 = V2 > 0.7 ? Math.max(0, 1 - Math.min(U, 1 - U) / 0.17) * (1 - Math.min(1, (V2 - 0.7) / 0.3)) : 0, w0 = r0 > 0 ? Math.min(1, r0 * 2.4) * (0.007 * Math.sin(T * 1.25 + U * 9) + 0.003 * Math.sin(T * 2.9 + U * 21)) : 0, sk = V2 < 0.36 ? (1 - V2 / 0.36) : 0, su = U + Math.min(1, sk * 1.8) * 0.03 * Math.sin(T * 0.045) * Math.min(1, U * 8, (1 - U) * 8), wv = V2 > 0.46 && V2 < 0.57 ? 0.0012 * Math.sin(T * 1.6 + U * 60) : 0; F[i0] = U * W; F[i0 + 1] = V2 * H; F[i0 + 2] = Math.max(0, Math.min(1, su + w0)); F[i0 + 3] = V2 + wv; F[i0 + 4] = F[i0 + 5] = F[i0 + 6] = F[i0 + 7] = 1; } n++; } flush(); now = AT;
    for (k = 0; k < 16; k++) { var yy = 0.465 + (k * 0.618 % 1) * 0.11, tw2 = Math.sin(T * 0.9 + k * 2.4); spr(C.dash, (0.34 + (k * 0.377 % 1) * 0.34) * W, yy * H, 0.035 * W, 0.006 * H, 0, WHITE, 0.55 * Math.max(0, tw2), false); }      // 遠處水面一閃一閃
    var f, e;
    for (k = rings.length - 1; k >= 0; k--) { o = rings[k]; o.t += dt; if (o.t > 1.9) { rings.splice(k, 1); continue; } e = 1 - Math.pow(1 - o.t / 1.9, 2); spr(C.ring, o.x * W, o.y * H, (0.3 + e) * o.r * 2 * W, (0.3 + e) * o.r * 0.95 * W, 0, o.c, o.a * (1 - o.t / 1.9), false); }
    for (k = 0; k < pets.length; k++) { o = pets[k]; if (!o.s) continue; place(o); L.push(o); if (o.way !== "fly") spr(C.glow, o.X - o.px, o.G - o.S * 0.01, o.S * (o.air ? 0.9 : 1.25), o.S * 0.24, 0, [0.16, 0.24, 0.1], (o.air ? 0.4 : 0.75) * (1 - o.gone), false); }      // 腳下的影子，站得穩
    for (k = bloom.length - 1; k >= 0; k--) { o = bloom[k]; if (T > o.end + 1.5) { for (j = 0; j < 2; j++) mote(o.x, o.y - o.z * 0.4, COL[o.e], C.petal, rnd(-0.05, -0.025), rnd(0.008, 0.013)); bloom.splice(k, 1); } else if (T > o.t) L.push(o); }
    tags(dt); L.sort(function (a, b) { return (a.way === "fly" ? 0 : a.y) - (b.way === "fly" ? 0 : b.y); });
    for (k = 0; k < L.length; k++) { o = L[k];
      if (o.m) { if (o.tag && !o.late) stick(o); var al = 1 - o.gone; mates(o, false, o.X, o.Y, o.S); flush();
        mesh(o, o.X, o.Y, o.S, o.R, al); mates(o, true, o.X, o.Y, o.S);
      } else {                    // 芽 → 花 → 一叢：等一下就開花；風吹過來再長一級
        var dn = Math.max(0, Math.min(1, (T - o.end) / 1.5)), g = glowAt(o.x, o.y); if (g > 0.45 && o.k === 1 && o.ph > 2.4 && T - o.k0 > 1) { o.k = 2; o.k0 = T; o.end += 6; } if (o.k === 0 && T - o.t > 3 + o.ph * 0.5) { o.k = 1; o.k0 = T; } o.g += (g - o.g) * Math.min(1, dt * (g > o.g ? 9 : 1.8));
        var up = Math.min(1, (T - (o.k ? o.k0 : o.t)) / 0.7); up = 1 - Math.pow(1 - up, 3); var zz = o.z * depth(o.y) * H * [1, 1.35, 1.55][o.k] * (o.k ? 0.62 + 0.38 * up : up) * (1 - dn), ro = o.r + 0.05 * Math.sin(T * 1.3 + o.x * 9 + o.ph * 0.3) + o.g * 0.34 * Math.sin(T * 7 - o.x * 14);
        spr(o.one === undefined ? o.c + o.k : o.one, o.x * W + Math.sin(ro) * zz * 0.48, o.y * H - Math.cos(ro) * zz * 0.48, zz, zz, ro, WHITE, 1, false); } }
    for (k = 0; k < pets.length; k++) if (pets[k].s && pets[k].tag && pets[k].late) stick(pets[k]);
    if (motes.length < 14 && Math.random() < dt * 2) { mote(rnd(-0.05, 0.6), rnd(0.35, 0.85), k = Math.random() < 0.6 ? LEAF : COL.h, C.petal, rnd(-0.01, 0.03), rnd(0.005, 0.009)); motes[motes.length - 1].vx = rnd(0.05, 0.1); motes[motes.length - 1].life = 5; }      // 風帶著幾片葉子
    for (k = motes.length - 1; k >= 0; k--) { o = motes[k]; o.t += dt; if (o.t > o.life) { motes.splice(k, 1); continue; } o.x += (o.vx + 0.006 * Math.sin(T + o.r)) * dt; o.y += o.vy * dt; f = o.t / o.life; spr(o.k, o.x * W, o.y * H, o.z * W * 0.85, o.z * W * 0.85, o.r + (o.k === C.glow ? 0 : o.t * 0.9), o.c, Math.min(1, 3 * (1 - f), 6 * f + 0.2), false); }
    flush();
  }
  // ---- 開場、從 iPad 送來的、畫面太慢就自動降低解析度 ----
  size(); window.addEventListener("resize", size);
  // 沒有人來的時候，先由這幾隻陪大家
  // 正式版：外層的電視牆把今天的名單放在 HHLPETS
  var CAST = [["lu", 2, "n", "", "garden"], ["shihu", 0, "n", "butterfly", ""], ["caoxiao", 0, "s", "", "garden"], ["meng", 2, "h", "", "ripple"], ["xiniu", 1, "a", "", ""], ["pilu", 2, "s", "", ""], ["lu", 0, "a", "butterfly", "stardust"], ["shihu", 1, "h", "", ""]], out = null; try { out = window.parent !== window ? window.parent : null; } catch (e) {}
  var q = ((out && out.HHLPETS) || []).slice(0, LIMIT), wait = 0.4; var real = q.map(function (o) { return o.p + o.s; });
  // 今天來的還不多：真的書寵先上，再由沒有牌子的動物補滿，草地才不會空空的（老師 12-31：只有一隻）
  q = q.concat(CAST.filter(function (c) { return real.indexOf(c[0] + c[1]) < 0; }).map(function (c) { return { p: c[0], s: c[1], e: c[2], c: c[3], f: c[4], i: "" }; })).slice(0, LIMIT);
  var prev = 0, sum = 0, cnt = 0, warm = 0, still = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
  function tick(t) { var raw = (t - prev) / 1000, dt = Math.min(0.05, raw || 0.016); prev = t; wait -= dt; if (wait <= 0 && q.length) { join(q.shift()); wait = 1.1; }
    frame(dt); warm += dt; if (warm > 12 && raw < 0.5) { sum += raw; if (++cnt >= 90) { if (sum / cnt > 1 / 23 && wide > 800) { wide = Math.round(wide * 0.78); size(); } window.WORLD.fps = Math.round(cnt / sum); if (window.WORLD.fps < 9 && wide <= 800) fail("fps" + window.WORLD.fps); sum = cnt = 0; } }
    if (!still) requestAnimationFrame(tick); }
  window.WORLD = { fps: 0, cover: function () { var c = 0, t = 0; pets.forEach(function (o) { if (!o.s || !o.tag || o.vis <= 0) return; t++; if (o.late && pets.some(function (b) { return b !== o && b.s && b.gone < 0.9 && hit(paper(o), body(b)); })) c++; }); return [c, t, pets.filter(function (o) { return o.tag && !o.up; }).length]; }, pets: pets, join: join, count: function () { return { pets: pets.length, flowers: bloom.length, motes: motes.length, rings: rings.length, shapes: Object.keys(shapes).length, wide: wide }; }, run: function (s) { for (var i = 0; i < s * 30; i++) { wait -= 1 / 30; if (wait <= 0 && q.length) { join(q.shift()); wait = 1.1; } frame(1 / 30); } } };
  if (still) { window.setTimeout(function () { window.WORLD.run(3); window.setTimeout(function () { window.WORLD.run(25); }, 1500); }, 1200); } else requestAnimationFrame(tick);
  cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); fail("lost"); });
})();
