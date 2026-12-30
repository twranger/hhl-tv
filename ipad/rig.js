// 書寵的骨架動畫：一張圖就能讓尾巴、翅膀、頭各自動，身體不變形。只用 ES5＋WebGL（iOS 12 可用；不能用時退回一般圖片）
// 做法：把圖切成細網格，靠近骨頭的格點跟著骨頭彎；眨眼是另一張蓋上眼皮的貼圖。12 秒沒人摸就停下來，不再耗電。
(function () {
  "use strict";
  // 座標以 480×480 的圖為準。骨頭：p 從根部到末端的點、r 影響半徑、a 擺動角度、k 種類（t 尾巴／w 翅膀／f 鰭、手或腳／e 耳朵或冠羽，長在頭上）、o 相位
  // h 頭：轉動角度、轉軸 x, y、外圍漸層寬度，再接幾個圓（x, y, 半徑）圈住整顆頭。圓裡面是硬的，只會整顆轉；翅膀、手、尾巴都拉不到它
  // 眼睛：中心 x, y, 半寬, 半高；c：眼皮顏色（不寫就取眼睛周圍的毛色）
  var B = {
    "lu-2": { h: [2.5, 320, 235, 28, 330, 160, 52, 250, 60, 62, 310, 110, 42, 385, 60, 64], b: [["t", 14, 12, [98, 242, 88, 268, 84, 292]]], e: [[323, 161, 8, 6], [365, 160, 4, 6]] },
    "lu-1": { h: [3, 325, 205, 28, 345, 130, 62, 290, 90, 38, 410, 80, 35, 310, 45, 48, 385, 45, 48], b: [["t", 20, 16, [120, 202, 105, 175, 108, 146]], ["f", 20, 7, [350, 300, 365, 335, 335, 405]]], e: [[340, 137, 12, 12], [399, 136, 5, 11]] },
    "lu-0": { h: [3, 320, 195, 30, 335, 110, 78, 250, 60, 45, 410, 50, 42], b: [["t", 22, 16, [118, 168, 110, 135, 115, 98]], ["e", 24, 10, [272, 88, 245, 55, 228, 22]], ["e", 20, -9, [392, 80, 412, 50, 428, 18], 1]], e: [[320, 121, 16, 16], [387, 118, 7, 13]] },
    "shihu-0": { h: [4, 235, 270, 35, 345, 255, 95, 270, 170, 45, 440, 180, 40, 430, 290, 30], b: [["t", 26, 16, [92, 182, 65, 140, 60, 90, 85, 55, 130, 60]]], e: [[330, 272, 24, 23], [409, 274, 17, 22]] },
    "shihu-1": { h: [4, 330, 225, 25, 330, 170, 52, 305, 130, 25, 385, 140, 28], b: [["t", 26, 13, [145, 250, 100, 200, 90, 140, 105, 80, 150, 40, 210, 30, 262, 55]]], e: [[295, 172, 8, 11], [335, 177, 12, 11]] },
    "shihu-2": { h: [3, 320, 260, 22, 300, 200, 45, 265, 165, 22, 335, 165, 25], b: [["t", 36, 7, [115, 300, 85, 230, 82, 150, 115, 80, 180, 40, 255, 30, 330, 50, 385, 105]]], e: [[270, 212, 8, 5], [310, 213, 9, 6]], c: "#2b2f4a" },
    "meng-0": { h: [3, 200, 250, 30, 200, 150, 75, 160, 165, 70], b: [["f", 38, 12, [280, 218, 320, 170, 355, 145]], ["f", 28, 10, [375, 252, 400, 220, 415, 200], 1], ["t", 30, 12, [340, 420, 400, 395, 440, 350, 455, 320]]], e: [[158, 167, 15, 15], [233, 139, 10, 14]] },
    "meng-1": { h: [4, 300, 335, 28, 370, 262, 88], b: [["t", 26, 12, [130, 385, 70, 405, 12, 385]], ["f", 24, 8, [370, 372, 405, 375, 432, 402]]], e: [[363, 288, 13, 15], [428, 287, 8, 13]], c: "#6b5440" },
    "meng-2": { h: [3.5, 165, 150, 30, 165, 82, 88], b: [["t", 46, 8, [322, 402, 395, 385, 422, 300, 392, 215, 412, 150]]], e: [[117, 81, 10, 13], [186, 87, 12, 13]], c: "#6b5440" },
    "pilu-0": { h: [4, 310, 245, 28, 320, 190, 62, 420, 225, 50, 370, 210, 45], b: [["w", 62, -14, [195, 228, 130, 140, 65, 45]], ["w", 34, 12, [235, 192, 240, 100, 228, 28]], ["f", 30, 8, [90, 375, 70, 430, 80, 455]], ["f", 28, -8, [270, 395, 310, 425, 350, 405]]], e: [[337, 196, 14, 14]], c: "#e9e6dc" },
    "pilu-1": { h: [4, 275, 215, 22, 308, 160, 32, 370, 185, 40, 345, 170, 30], b: [["w", 70, -13, [215, 232, 165, 140, 75, 20]], ["w", 36, 11, [235, 217, 240, 120, 222, 28]], ["f", 22, 7, [165, 300, 140, 350, 155, 420, 175, 455]], ["f", 22, -7, [200, 300, 180, 345, 200, 400, 225, 440]]], e: [[320, 161, 5, 5]], c: "#2b2b2f" },
    "pilu-2": { h: [4, 150, 400, 20, 110, 365, 28, 50, 375, 35, 80, 370, 25, 150, 370, 22], b: [["w", 230, 5, [250, 395, 350, 60]], ["t", 24, 8, [370, 395, 420, 375, 462, 355]]], e: [[115, 368, 6, 5]], c: "#2b2b2f" },
    "caoxiao-0": { h: [5, 200, 235, 40, 205, 145, 105, 170, 50, 40], b: [["e", 26, 10, [165, 72, 155, 45, 175, 25, 205, 30]], ["f", 40, 4, [340, 290, 400, 370]]], e: [[260, 186, 22, 10]], c: "#f7ecd2" },
    "caoxiao-1": { h: [4, 170, 235, 28, 155, 135, 78], b: [["t", 48, 9, [270, 145, 320, 110, 310, 45, 250, 40]], ["w", 34, -9, [100, 215, 60, 280, 45, 390]], ["f", 30, 6, [300, 175, 370, 200, 455, 280]]], e: [[133, 139, 13, 14], [196, 128, 13, 14]], c: "#f3e6cf" },
    "caoxiao-2": { h: [3, 130, 335, 22, 78, 330, 55], b: [["t", 85, 5, [330, 330, 400, 230, 380, 110, 290, 45, 180, 45, 90, 110]], ["w", 45, 4, [180, 360, 280, 400, 400, 430]]], e: [[95, 337, 9, 10], [52, 336, 7, 9]] },
    "xiniu-0": { h: [3, 240, 290, 40, 120, 300, 100, 50, 330, 50, 45, 250, 45, 90, 165, 35, 210, 165, 40], b: [["e", 24, 12, [105, 180, 85, 145], 2], ["e", 28, -12, [205, 185, 220, 145], 2.6], ["t", 16, 20, [425, 295, 445, 308, 465, 295]]], e: [[142, 301, 14, 18]], c: "#7d8b9b" },
    "xiniu-1": { h: [3, 215, 235, 32, 110, 225, 78, 65, 270, 48, 50, 150, 50, 90, 80, 45, 135, 60, 35, 195, 150, 35], b: [["e", 22, -12, [185, 170, 208, 130]], ["t", 16, 20, [445, 290, 463, 345]]], e: [[133, 237, 9, 8]] },
    "xiniu-2": { h: [1.8, 215, 310, 28, 130, 300, 60, 100, 335, 45, 60, 240, 60, 60, 150, 65, 110, 70, 65, 200, 50, 70, 260, 110, 60, 200, 160, 65], b: [["e", 14, -12, [195, 255, 208, 232]], ["t", 15, 20, [432, 330, 452, 375]]], e: [[156, 309, 7, 6]] },
    "jing-0": { h: [0, 0, 0, 30, 100, 300, 100], b: [["w", 50, 13, [350, 345, 385, 315, 415, 285]], ["f", 15, 12, [225, 385, 260, 420, 282, 432]], ["f", 24, 8, [115, 405, 115, 460], 1]], e: [] },
    "jing-1": { h: [0, 0, 0, 30, 90, 410, 90], b: [["w", 90, 14, [262, 232, 310, 160, 330, 110, 375, 55]], ["f", 26, 14, [225, 380, 270, 372, 325, 372]]], e: [[175, 386, 9, 10]], c: "#4b4782" },
    "jing-2": { h: [0, 0, 0, 30, 70, 410, 80], b: [["w", 95, 13, [215, 245, 290, 170, 360, 100, 440, 50]], ["f", 22, 14, [180, 385, 215, 375, 250, 380]]], e: [[139, 393, 8, 5]], c: "#454178" },
    "bibi-0": { h: [4, 280, 235, 22, 270, 180, 85, 200, 155, 35, 315, 110, 35, 340, 195, 40], b: [["t", 48, 10, [135, 415, 90, 410, 65, 370, 60, 330]], ["f", 30, 10, [330, 290, 375, 265, 410, 245]], ["f", 45, 8, [440, 200, 430, 110], 1]], e: [[285, 182, 14, 15], [342, 160, 9, 12]], c: "#30261f" },
    "bibi-1": { h: [2, 120, 230, 14, 120, 145, 60, 190, 145, 40, 75, 125, 28, 145, 90, 22], b: [["t", 66, 4, [372, 252, 420, 200, 415, 130, 375, 85, 330, 85, 280, 80]]], e: [] },
    "bibi-2": { h: [4, 125, 330, 18, 115, 285, 40, 85, 265, 18, 150, 290, 22], b: [["t", 126, 5, [300, 338, 350, 320, 370, 270, 340, 210, 280, 158]]], e: [[127, 285, 6, 6]], c: "#30261f" },
    "shuizhi-0": { h: [5, 240, 125, 30, 245, 65, 60, 310, 95, 35, 250, 30, 45], b: [["f", 38, 6, [190, 160, 130, 200]], ["f", 26, 10, [325, 165, 350, 200]], ["f", 45, 8, [250, 312, 320, 330, 400, 330], 1]], e: [[259, 80, 14, 14]], c: "#f0dfb4" },
    "shuizhi-1": { h: [4, 225, 110, 40, 225, 50, 42, 190, 45, 28], b: [["f", 30, 3, [275, 160, 300, 250, 270, 350]]], e: [] },
    "shuizhi-2": { h: [3, 225, 190, 18, 225, 145, 32, 200, 150, 22], b: [["w", 95, -9, [195, 195, 110, 130, 20, 70]], ["w", 72, -7, [192, 235, 120, 290, 85, 410]], ["w", 95, 9, [265, 195, 350, 130, 455, 70]], ["w", 72, 7, [270, 235, 360, 290, 400, 410]]], e: [[225, 133, 6, 6]], c: "#f3ecdc" }
  };
  var N = 60, M = 0.16, T = 512, live = [], raf = 0, last = 0;
  var still = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
  // 骨頭平均切成 16 段，記下每個格點離骨頭最近的位置
  function headW(h, x, y) { var m = 0, i, d, w; for (i = 4; i < h.length; i += 3) { d = Math.sqrt(Math.pow(x - h[i], 2) + Math.pow(y - h[i + 1], 2)); w = Math.max(0, Math.min(1, 1 - (d - h[i + 2]) / h[3])); m = Math.max(m, w * w * (3 - 2 * w)); } return m; }
  function bone(d, h, G) {
    var N = G || 60;      // 網格要切多細：iPad 一隻用 60，電視牆同時很多隻用 20
    var q = d[3], pts = [], L = [0], i, k, n = 16; for (i = 0; i < q.length; i += 2) pts.push([q[i], q[i + 1]]);
    for (i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.sqrt(Math.pow(pts[i][0] - pts[i - 1][0], 2) + Math.pow(pts[i][1] - pts[i - 1][1], 2)));
    var J = []; for (k = 0; k <= n; k++) { var s = L[L.length - 1] * k / n; for (i = 1; i < pts.length - 1 && L[i] < s; i++); var u = (s - L[i - 1]) / (L[i] - L[i - 1]); J.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u]); }
    var V = []; for (var y = 0; y <= N; y++) for (var x = 0; x <= N; x++) {
      var px = x * 480 / N, py = y * 480 / N, best = 1e9, bs = 0;
      for (k = 0; k < n; k++) { var ax = J[k][0], ay = J[k][1], dx = J[k + 1][0] - ax, dy = J[k + 1][1] - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))), e = Math.pow(px - ax - dx * t, 2) + Math.pow(py - ay - dy * t, 2); if (e < best) { best = e; bs = k + t; } }
      var w = Math.max(0, Math.min(1, 1 - (Math.sqrt(best) - d[1]) / (d[1] * (d[1] >= 60 ? 0.22 : 0.45)))); w = w * w * (3 - 2 * w); if (d[0] !== "e") w *= 1 - headW(h, px, py); if (w > 0 && bs > 0) V.push([y * (N + 1) + x, bs, w]);
    }
    return { k: d[0], a: d[2] * Math.PI / 180, J: J, V: V, o: d[4] || 0 };
  }
  function angle(b, s, ph, amp) {      // s：0 根部 → 1 末端
    if (b.k === "t") return b.a * amp * s * Math.sin(ph * 2.1 - s * 2.4 + b.o);
    if (b.k === "w") return b.a * amp * Math.min(1, 0.25 + s * 1.3) * Math.min(1, s * 6) * Math.sin(ph * 3 - s * 0.9);
    return b.a * amp * Math.min(1, s * 2) * Math.sin(ph * 2.4 + b.o);
  }
  // 給電視牆用：只算形狀，不管畫布。pose 把動作算進 pos（480 座標）
  function skin(id, G) {
    var R = B[id], K = (G + 1) * (G + 1), base = new Float32Array(K * 2), pos = new Float32Array(K * 2), uv = new Float32Array(K * 2), ix = [], x, y, i, n = 16;
    for (y = 0; y <= G; y++) for (x = 0; x <= G; x++) { i = (y * (G + 1) + x) * 2; base[i] = x * 480 / G; base[i + 1] = y * 480 / G; uv[i] = x / G; uv[i + 1] = y / G; if (x < G && y < G) { var a = y * (G + 1) + x; ix.push(a, a + 1, a + G + 1, a + 1, a + G + 2, a + G + 1); } }
    var S = R.b.map(function (d) { return bone(d, R.h, G); }), hw = new Float32Array(K); if (R.h[0]) for (i = 0; i < K; i++) hw[i] = headW(R.h, base[i * 2], base[i * 2 + 1]);
    var dx = new Float32Array(n + 1), dy = new Float32Array(n + 1), th = new Float32Array(n + 1);
    return { K: K, pos: pos, uv: uv, ix: new Uint16Array(ix), pose: function (ph, amp) {
      pos.set(base); for (var q = 0; q < S.length; q++) { var b = S[q], J = b.J, j; dx[0] = J[0][0]; dy[0] = J[0][1]; th[0] = 0;
        for (j = 1; j <= n; j++) { var a = angle(b, (j - 0.5) / n, ph, amp), c = Math.cos(a), s = Math.sin(a), ex = J[j][0] - J[j - 1][0], ey = J[j][1] - J[j - 1][1]; dx[j] = dx[j - 1] + ex * c - ey * s; dy[j] = dy[j - 1] + ex * s + ey * c; th[j] = angle(b, j / n, ph, amp); }
        for (var m = 0; m < b.V.length; m++) { var v = b.V[m], k = Math.min(n - 1, Math.floor(v[1])), u = v[1] - k, i = v[0] * 2, X = J[k][0] + (J[k + 1][0] - J[k][0]) * u, Y = J[k][1] + (J[k + 1][1] - J[k][1]) * u, A = th[k] + (th[k + 1] - th[k]) * u, C = Math.cos(A), D = Math.sin(A), qx = base[i] - X, qy = base[i + 1] - Y; pos[i] += (dx[k] + (dx[k + 1] - dx[k]) * u + qx * C - qy * D - base[i]) * v[2]; pos[i + 1] += (dy[k] + (dy[k + 1] - dy[k]) * u + qx * D + qy * C - base[i + 1]) * v[2]; } }
      var ha = R.h[0] * Math.PI / 180 * amp * (Math.sin(ph * 1.1) + 0.35 * Math.sin(ph * 2.7)), hc = Math.cos(ha) - 1, hs = Math.sin(ha);
      if (ha) for (j = 0; j < K; j++) if (hw[j]) { var hx = base[j * 2] - R.h[1], hy = base[j * 2 + 1] - R.h[2]; pos[j * 2] += (hx * hc - hy * hs) * hw[j]; pos[j * 2 + 1] += (hx * hs + hy * hc) * hw[j]; } } };
  }
  function shut(img, eyes, col) {           // 蓋上眼皮的那一張：顏色取自眼睛上緣外面一圈的毛色
    var c = document.createElement("canvas"); c.width = c.height = T; var g = c.getContext("2d"), z = T / 480; g.drawImage(img, 0, 0, T, T); if (!eyes) return c;
    eyes.forEach(function (e) {
      var r = 0, gg = 0, b = 0, n = 0; for (var i = -5; i <= 5; i++) { var a = -Math.PI / 2 + i * 0.16, d = g.getImageData(Math.round((e[0] + Math.cos(a) * (e[2] + 7)) * z), Math.round((e[1] + Math.sin(a) * (e[3] + 7)) * z), 1, 1).data; if (d[3] > 200) { r += d[0]; gg += d[1]; b += d[2]; n++; } } n = n || 1;
      g.save(); g.translate(e[0] * z, e[1] * z); g.scale(1, e[3] / e[2]); g.fillStyle = col || "rgb(" + Math.round(r / n) + "," + Math.round(gg / n) + "," + Math.round(b / n) + ")"; g.beginPath(); g.arc(0, 0, (e[2] + 2.5) * z, 0, 7); g.fill(); g.restore();
      var dark = col ? parseInt(col.slice(1, 3), 16) < 90 : (r + gg + b) / n < 210; g.strokeStyle = dark ? "#d9c7ae" : "#2b1b18"; g.lineWidth = Math.max(2.2, e[2] * 0.2) * z; g.lineCap = "round"; g.beginPath(); g.moveTo((e[0] - e[2]) * z, (e[1] + e[3] * 0.1) * z); g.quadraticCurveTo(e[0] * z, (e[1] + e[3] * 1.15) * z, (e[0] + e[2]) * z, (e[1] + e[3] * 0.1) * z); g.stroke();
    }); return c;
  }
  function start(box, id, air, dir, img) {
    var cv = document.createElement("canvas"), gl = null, o = { preserveDrawingBuffer: false, premultipliedAlpha: true, antialias: true };
    try { gl = cv.getContext("webgl", o) || cv.getContext("experimental-webgl", o); } catch (e) {} if (!gl) return null;
    var px = Math.round(box.clientWidth * (1 + 2 * M) * Math.min(2, window.devicePixelRatio || 1)); cv.width = cv.height = Math.max(64, px); cv.setAttribute("aria-hidden", "true");
    function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }
    var P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, "attribute vec2 p,q;varying vec2 v;void main(){v=q;gl_Position=vec4(p,0.,1.);}")); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, "precision mediump float;varying vec2 v;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,v);}")); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) return null; gl.useProgram(P);
    var R = B[id], K = (N + 1) * (N + 1), base = new Float32Array(K * 2), pos = new Float32Array(K * 2), uv = new Float32Array(K * 2), ix = [], x, y, i;
    for (y = 0; y <= N; y++) for (x = 0; x <= N; x++) { i = (y * (N + 1) + x) * 2; base[i] = x * 480 / N; base[i + 1] = y * 480 / N; uv[i] = x / N; uv[i + 1] = y / N; if (x < N && y < N) { var a = y * (N + 1) + x; ix.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); } }
    function buf(n, d, u) { var b = gl.createBuffer(), l = gl.getAttribLocation(P, n); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, u); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); return b; }
    buf("q", uv, gl.STATIC_DRAW); var pb = buf("p", pos, gl.DYNAMIC_DRAW), eb = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, pb);
    function tex(c) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
    var open = tex(shut(img)), closed = tex(shut(img, R.e, R.c)), S = R.b.map(function (d) { return bone(d, R.h); }), hw = []; for (i = 0; i < K; i++) hw.push(R.h[0] ? headW(R.h, base[i * 2], base[i * 2 + 1]) : 0);
    // 配件：每一片是四個點的小貼圖，跟著頭轉（圍巾只跟一半）。後面那一片先畫，動物蓋上去，再畫前面那一片
    var W = Array.prototype.map.call(box.querySelectorAll(".wr"), function (m) { var c = document.createElement("canvas"); c.width = c.height = 256; c.getContext("2d").drawImage(m, 0, 0, 256, 256); return { t: tex(c), q: m.getAttribute("data-q").split(",").map(Number), k: +m.getAttribute("data-k"), back: m.className.indexOf("bk") >= 0 }; });
    var wv = gl.createBuffer(), pl = gl.getAttribLocation(P, "p"), ql = gl.getAttribLocation(P, "q"), qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, pb);
    function worn(back, ha, ox, oy) { W.forEach(function (w) { if (w.back !== back) return;
      var a = ha * w.k, c = Math.cos(a), s = Math.sin(a), z = 2 / (480 * (1 + 2 * M)), m = 480 * M, d = [], i; for (i = 0; i < 4; i++) { var x = w.q[i * 2] - R.h[1], y = w.q[i * 2 + 1] - R.h[2]; d.push((R.h[1] + x * c - y * s + ox + m) * z - 1, 1 - (R.h[2] + x * s + y * c + oy + m) * z, i % 2, i > 1 ? 1 : 0); }
      gl.bindTexture(gl.TEXTURE_2D, w.t); gl.bindBuffer(gl.ARRAY_BUFFER, wv); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.DYNAMIC_DRAW); gl.vertexAttribPointer(pl, 2, gl.FLOAT, false, 16, 0); gl.vertexAttribPointer(ql, 2, gl.FLOAT, false, 16, 8); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); });
      gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.vertexAttribPointer(ql, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.vertexAttribPointer(pl, 2, gl.FLOAT, false, 0, 0); }
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    var o2 = { t: 0, ph: 0, hit: -9, blink: 1.1, box: box, cv: cv, on: true };
    o2.draw = function (dt) {
      o2.t += dt; var since = o2.t - o2.hit, E = since < 1.7 ? Math.pow(1 - since / 1.7, 1.2) : 0, rest = Math.max(0, Math.min(1, (13 - Math.min(o2.t, since < 0 ? 99 : since)) / 1.5));
      o2.ph += dt * (1 + E * 1.9); var amp = rest * Math.min(1, o2.t * 1.6) + E * 0.55, ox = 0, oy = 0, j, n = 16;
      if (air) oy = Math.sin(o2.ph * 1.5) * 7 * rest - E * 16 * Math.min(1, since * 5);
      else if (since < 0.62 && dir === 0) oy = -Math.sin(Math.PI * since / 0.62) * 34;                                  // 可愛的：整隻跳一下，不壓扁
      if (dir && since < 0.9) ox = dir * 30 * Math.sin(Math.PI * Math.min(1, since / 0.9));                                // 帥氣的：往前撲
      pos.set(base);
      S.forEach(function (b) {
        var D = [b.J[0]], th = [0]; for (j = 1; j <= n; j++) { var a = angle(b, (j - 0.5) / n, o2.ph, amp), c = Math.cos(a), s = Math.sin(a), dx = b.J[j][0] - b.J[j - 1][0], dy = b.J[j][1] - b.J[j - 1][1]; D.push([D[j - 1][0] + dx * c - dy * s, D[j - 1][1] + dx * s + dy * c]); th.push(angle(b, j / n, o2.ph, amp)); }
        b.V.forEach(function (v) { var k = Math.min(n - 1, Math.floor(v[1])), u = v[1] - k, i = v[0] * 2, X = b.J[k][0] + (b.J[k + 1][0] - b.J[k][0]) * u, Y = b.J[k][1] + (b.J[k + 1][1] - b.J[k][1]) * u, A = th[k] + (th[k + 1] - th[k]) * u, c = Math.cos(A), s = Math.sin(A), qx = base[i] - X, qy = base[i + 1] - Y;
          pos[i] += (D[k][0] + (D[k + 1][0] - D[k][0]) * u + qx * c - qy * s - base[i]) * v[2]; pos[i + 1] += (D[k][1] + (D[k + 1][1] - D[k][1]) * u + qx * s + qy * c - base[i + 1]) * v[2]; });
      });
      var ha = R.h[0] * Math.PI / 180 * amp * (Math.sin(o2.ph * 1.1) + 0.35 * Math.sin(o2.ph * 2.7)), hc = Math.cos(ha) - 1, hs = Math.sin(ha);
      if (ha) for (j = 0; j < K; j++) if (hw[j]) { var hx = base[j * 2] - R.h[1], hy = base[j * 2 + 1] - R.h[2]; pos[j * 2] += (hx * hc - hy * hs) * hw[j]; pos[j * 2 + 1] += (hx * hs + hy * hc) * hw[j]; }
      var z = 2 / (480 * (1 + 2 * M)), m = 480 * M; for (j = 0; j < K; j++) { pos[j * 2] = (pos[j * 2] + ox + m) * z - 1; pos[j * 2 + 1] = 1 - (pos[j * 2 + 1] + oy + m) * z; }
      if (o2.t > o2.blink + 0.15) o2.blink = o2.t + 1.6 + Math.random() * 2.6;
      gl.clear(gl.COLOR_BUFFER_BIT); if (W.length) worn(true, ha, ox, oy); gl.bindTexture(gl.TEXTURE_2D, rest > 0 && o2.t >= o2.blink ? closed : open); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0); if (W.length) worn(false, ha, ox, oy);
      return rest > 0 || E > 0;
    };
    o2.end = function () { var x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); };
    box.appendChild(cv); return o2;
  }
  function loop(now) { raf = 0; var dt = Math.min(0.05, (now - last) / 1000 || 0.016), go = false; last = now; live.forEach(function (o) { if (o.on) { o.on = o.draw(dt); go = go || o.on; } }); if (go) raf = requestAnimationFrame(loop); }
  function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  window.RIG = {
    clear: function () { live.forEach(function (o) { o.end(); }); live = []; if (raf) cancelAnimationFrame(raf); raf = 0; },
    // box 裡先放好一般圖片；骨架準備好才蓋上去，不行就維持一般圖片
    add: function (box, id, air, dir) { var img = box.querySelector("img:not(.wr)"), all = box.querySelectorAll("img"), wait = 0; if (still || !img || !B[id]) return; function go() { if (!document.body.contains(box)) return; var o = null; try { o = start(box, id, air, dir, img); } catch (e) { o = null; } if (!o) return; o.draw(0); Array.prototype.forEach.call(all, function (m) { m.style.visibility = "hidden"; }); live.push(o); wake(); } Array.prototype.forEach.call(all, function (m) { if (!(m.complete && m.naturalWidth)) { wait++; m.addEventListener("load", function () { if (!--wait) go(); }); } }); if (!wait) go(); },
    poke: function (box) { live.forEach(function (o) { if (!box || o.box === box) { if (o.t - o.hit < 0.9) return; o.hit = o.t; o.on = true; } }); wake(); },
    skin: skin, head: function (id) { return B[id].h[4]; }, shut: function (img, id) { var b = B[id]; return b ? shut(img, b.e, b.c) : shut(img); }, live: function () { return live; }
  };
})();
