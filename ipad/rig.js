// 書寵的骨架動畫：一張圖就能讓尾巴、翅膀、頭各自動，身體不變形。只用 ES5＋WebGL（iOS 12 可用；不能用時退回一般圖片）
// 做法：把圖切成細網格，靠近骨頭的格點跟著骨頭彎；眨眼是另一張蓋上眼皮的貼圖。12 秒沒人摸就停下來，不再耗電。
(function () {
  "use strict";
  // 座標以 480×480 的圖為準。骨頭：p 從根部到末端的點、r 影響半徑、a 擺動角度、k 種類（t 尾巴／h 頭／w 翅膀／f 鰭或腳）、o 相位
  // 眼睛：中心 x, y, 半寬, 半高；c：眼皮顏色（不寫就取眼睛周圍的毛色）
  var B = {
    "shihu-a": { b: [["t", 24, 13, [95, 385, 62, 405, 75, 440, 110, 455, 160, 458, 245, 455]], ["h", 100, 4, [320, 185, 330, 100, 335, 20]]], e: [[276, 110, 16, 17], [347, 111, 17, 17]], c: "#dc9748" },
    "shihu-b": { b: [["t", 26, 14, [400, 285, 440, 255, 460, 210, 445, 160, 400, 140, 350, 145, 300, 185, 255, 195, 215, 165, 215, 115, 240, 85, 280, 82]], ["h", 48, 5, [160, 350, 100, 355, 40, 385]]], e: [[69, 381, 11, 8]], c: "#a5622f" },
    "bibi-a": { b: [["t", 24, 14, [165, 372, 100, 380, 78, 415, 100, 440, 160, 447, 245, 455]], ["h", 60, 4, [250, 155, 250, 90, 262, 15]], ["f", 24, 11, [300, 185, 335, 110, 352, 55]], ["f", 22, -11, [345, 190, 375, 120, 392, 75], 1.2]], e: [[237, 90, 12, 12], [285, 65, 10, 11]], c: "#30251f" },
    "bibi-b": { b: [["t", 30, 18, [395, 225, 450, 180, 460, 130, 430, 85, 380, 65, 305, 80]], ["h", 75, 4, [180, 300, 110, 310, 50, 340]]], e: [[54, 312, 7, 7], [105, 316, 11, 9]], c: "#2b221f" },
    "meng-a": { b: [["t", 38, 20, [395, 205, 435, 160, 440, 110, 415, 60, 378, 25]], ["h", 70, 5, [195, 325, 120, 320, 50, 338]]], e: [[57, 317, 8, 12], [115, 325, 13, 13]] },
    "meng-b": { b: [["t", 38, 18, [405, 200, 440, 130, 440, 80, 460, 30]], ["h", 72, 4, [190, 275, 110, 280, 60, 330]]], e: [[56, 278, 7, 8], [115, 281, 11, 8]] },
    "xiniu-a": { b: [["t", 22, 24, [425, 262, 440, 300, 462, 345]], ["h", 100, 3, [225, 190, 120, 200, 20, 200]], ["f", 20, 14, [130, 125, 128, 72], 2], ["f", 26, -14, [200, 138, 242, 88], 2.6], ["f", 38, 9, [140, 335, 85, 370, 75, 430]]], e: [[133, 194, 11, 13]] },
    "xiniu-b": { b: [["t", 18, 22, [445, 250, 472, 325]], ["h", 110, 3, [225, 230, 120, 240, 40, 310]], ["f", 22, 13, [87, 157, 55, 103], 2], ["f", 25, -13, [173, 157, 202, 98], 2.6]], e: [[130, 241, 9, 6]] },
    "jing-a": { b: [["w", 71, 15, [385, 295, 407, 215, 400, 135]], ["f", 30, 16, [238, 382, 280, 430, 312, 462]], ["f", 26, 12, [140, 412, 158, 468], 1]], e: [[163, 323, 14, 17]] },
    "jing-b": { b: [["w", 86, 15, [112, 285, 85, 360, 72, 445]], ["f", 36, 14, [237, 268, 200, 310, 170, 352]], ["f", 24, 11, [320, 285, 312, 342], 1]], e: [[273, 199, 11, 7]] },
    "pilu-a": { b: [["w", 88, 12, [215, 225, 300, 195, 420, 120]], ["f", 40, 5, [237, 42, 305, 60], 1], ["h", 40, 4, [200, 62, 120, 90, 40, 145]]], e: [[199, 56, 12, 14]], c: "#2f2b2b" },
    "pilu-b": { b: [["w", 95, 17, [285, 255, 330, 180, 400, 90, 460, 50]], ["w", 62, -17, [195, 328, 120, 345, 20, 368]], ["f", 50, 7, [325, 365, 365, 430, 385, 470], 1], ["f", 34, 8, [198, 150, 262, 165], 1]], e: [[168, 164, 7, 6]], c: "#23232b" },
    "shuizhi-a": { b: [["t", 95, 7, [175, 225, 165, 140, 120, 80, 40, 110]], ["h", 128, 5, [320, 195, 332, 110, 345, 68]], ["w", 34, 14, [388, 238, 462, 182]], ["f", 42, 10, [322, 350, 400, 360, 455, 362], 1]], e: [[344, 111, 14, 15]] },
    "shuizhi-b": { b: [["w", 86, -17, [290, 280, 200, 150, 110, 40]], ["w", 62, 17, [325, 235, 360, 130, 395, 60]], ["t", 26, 10, [160, 310, 80, 295, 10, 372]], ["f", 32, 12, [190, 368, 130, 410, 80, 468]], ["f", 32, -12, [293, 383, 330, 420, 430, 452]]], e: [[412, 254, 8, 8]], c: "#dcd9d6" },
    "caoxiao-a": { b: [["h", 112, 8, [215, 160, 235, 90, 245, 10]], ["f", 46, -4, [265, 178, 330, 345]]], e: [[208, 67, 13, 15], [265, 98, 13, 14]] },
    "caoxiao-b": { b: [["w", 72, 14, [262, 152, 340, 100, 460, 20]], ["w", 120, 9, [238, 215, 260, 320, 345, 465]], ["t", 60, 7, [165, 200, 40, 212]]], e: [[303, 191, 9, 8], [345, 193, 8, 8]] }
  };
  var N = 60, M = 0.16, T = 512, live = [], raf = 0, last = 0;
  var still = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
  // 骨頭平均切成 16 段，記下每個格點離骨頭最近的位置
  function bone(d) {
    var q = d[3], pts = [], L = [0], i, k, n = 16; for (i = 0; i < q.length; i += 2) pts.push([q[i], q[i + 1]]);
    for (i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.sqrt(Math.pow(pts[i][0] - pts[i - 1][0], 2) + Math.pow(pts[i][1] - pts[i - 1][1], 2)));
    var J = []; for (k = 0; k <= n; k++) { var s = L[L.length - 1] * k / n; for (i = 1; i < pts.length - 1 && L[i] < s; i++); var u = (s - L[i - 1]) / (L[i] - L[i - 1]); J.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u]); }
    var V = []; for (var y = 0; y <= N; y++) for (var x = 0; x <= N; x++) {
      var px = x * 480 / N, py = y * 480 / N, best = 1e9, bs = 0;
      for (k = 0; k < n; k++) { var ax = J[k][0], ay = J[k][1], dx = J[k + 1][0] - ax, dy = J[k + 1][1] - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))), e = Math.pow(px - ax - dx * t, 2) + Math.pow(py - ay - dy * t, 2); if (e < best) { best = e; bs = k + t; } }
      var w = Math.max(0, Math.min(1, 1 - (Math.sqrt(best) - d[1]) / (d[1] * (d[0] === "h" || d[1] >= 60 ? 0.22 : 0.45)))); w = w * w * (3 - 2 * w); if (w > 0 && bs > 0) V.push([y * (N + 1) + x, bs, w]);
    }
    return { k: d[0], a: d[2] * Math.PI / 180, J: J, V: V, o: d[4] || 0 };
  }
  function angle(b, s, ph, amp) {      // s：0 根部 → 1 末端
    if (b.k === "t") return b.a * amp * s * Math.sin(ph * 2.1 - s * 2.4 + b.o);
    if (b.k === "h") return b.a * amp * Math.min(1, s * 2.2) * (Math.sin(ph * 1.1) + 0.35 * Math.sin(ph * 2.7));
    if (b.k === "w") return b.a * amp * Math.min(1, 0.25 + s * 1.3) * Math.min(1, s * 6) * Math.sin(ph * 3 - s * 0.9);
    return b.a * amp * Math.min(1, s * 2) * Math.sin(ph * 2.4 + b.o);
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
    var open = tex(shut(img)), closed = tex(shut(img, R.e, R.c)), S = R.b.map(bone);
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
      var z = 2 / (480 * (1 + 2 * M)), m = 480 * M; for (j = 0; j < K; j++) { pos[j * 2] = (pos[j * 2] + ox + m) * z - 1; pos[j * 2 + 1] = 1 - (pos[j * 2 + 1] + oy + m) * z; }
      if (o2.t > o2.blink + 0.15) o2.blink = o2.t + 1.6 + Math.random() * 2.6;
      gl.bindTexture(gl.TEXTURE_2D, rest > 0 && o2.t >= o2.blink ? closed : open); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0);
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
    add: function (box, id, air, dir) { var img = box.querySelector("img"); if (still || !img || !B[id]) return; function go() { if (!document.body.contains(box)) return; var o = null; try { o = start(box, id, air, dir, img); } catch (e) { o = null; } if (!o) return; o.draw(0); img.style.visibility = "hidden"; live.push(o); wake(); } if (img.complete && img.naturalWidth) go(); else img.addEventListener("load", go); },
    poke: function (box) { live.forEach(function (o) { if (!box || o.box === box) { if (o.t - o.hit < 0.9) return; o.hit = o.t; o.on = true; } }); wake(); },
live: function () { return live; }
  };
})();
