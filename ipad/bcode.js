// 這個檔案由 ipad-next/build-live.py 產生，不要直接改
// 前鏡頭專用：讀借書證上的 CODE 128 條碼。前鏡頭不能對焦，條碼又小又糊，所以
// 1. 把上下很多列平均成一條，雜訊會抵銷  2. 用旁邊的亮度決定黑白，不受書架、頭髮影響  3. 從任何位置都可以開始找；檢查碼不對就不收
(function (root) {
  "use strict";
  var P = "212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112".split(" "), MAP = {}, i;
  for (i = 0; i < 106; i++) MAP[P[i]] = i;
  // 六條寬度（共 11 格）最像哪一個字；差太多就不算
  function near(w, k) {
    var s = 0, j, n, best = -1, bd = 9, sd = 9; for (j = 0; j < 6; j++) s += w[k + j]; if (!(s > 0)) return null;
    for (n = 0; n < 106; n++) {
      var p = P[n], d = 0; for (j = 0; j < 6 && d < sd; j++) d += Math.abs(w[k + j] * 11 / s - p.charCodeAt(j) + 48);
      for (j = 0; j < 5 && d < sd; j++) d += Math.abs((w[k + j] + w[k + j + 1]) * 11 / s - p.charCodeAt(j) - p.charCodeAt(j + 1) + 96);   // 看「一黑一白合起來」的寬度，糊掉時比較準
      if (d < bd) { sd = bd; bd = d; best = n; } else if (d < sd) sd = d;
    }
    return bd < 4.6 ? { n: best, s: s } : null;
  }
  function text(c) {
    var set = c[0], out = "", k;
    for (k = 1; k < c.length - 1; k++) { var v = c[k];
      if (set === 105) { if (v < 100) out += (v < 10 ? "0" : "") + v; else if (v === 100) set = 104; else if (v === 101) set = 103; else return null; }
      else if (v < 96) out += String.fromCharCode(set === 103 && v > 63 ? v - 64 : v + 32); else if (v === 99) set = 105; else if (v === 100) set = 104; else if (v === 101) set = 103; else return null; }
    return out;
  }
  function read(w) {                                             // w：黑、白、黑、白……的寬度，w[偶數] 是黑
    for (var a = 0; a + 18 < w.length; a += 2) {
      var f = near(w, a); if (!f || f.n < 103 || (a && w[a - 1] < f.s / 11 * 3)) continue;
      var c = [f.n], k = a + 6, sum = f.n, ok = false, r;
      while (k + 6 < w.length) {
        var u = f.s / 11, e = (w[k] + w[k + 1] + w[k + 2] + w[k + 3] + w[k + 4] + w[k + 5] + w[k + 6]) / 13;
        if (c.length > 2 && Math.abs(e / u - 1) < .16 && Math.abs(w[k] / e - 2) + Math.abs(w[k + 1] / e - 3) + Math.abs(w[k + 2] / e - 3) + Math.abs(w[k + 3] / e - 1) + Math.abs(w[k + 4] / e - 1) + Math.abs(w[k + 5] / e - 1) + Math.abs(w[k + 6] / e - 2) < 3.2) { ok = true; break; }
        r = near(w, k); if (!r || r.n > 102 || Math.abs(r.s / f.s - 1) > .2) break; c.push(r.n); k += 6;
      }
      if (!ok || c.length < 4) continue;
      for (r = 1; r < c.length - 1; r++) sum += r * c[r];
      if (sum % 103 === c[c.length - 1]) { r = text(c); if (r && r.length >= 4) return r; }
    }
    return null;
  }
  function runs(q, R, sharp) {                                   // 依旁邊的亮度切成黑白，邊界算到小數點
    var W = q.length, z = q, x, j, e = sharp;
    if (e) { z = new Float32Array(W); for (x = 0; x < W; x++) z[x] = q[x] * 3 - (q[Math.max(0, x - e)] + q[Math.min(W - 1, x + e)]); }
    var B = 4, nb = Math.ceil(W / B), lo = new Float32Array(nb), hi = new Float32Array(nb), th = new Float32Array(nb), out = [], r = Math.ceil(R / B), last = 0, black = false, started = false, pv = 1;
    for (j = 0; j < nb; j++) { lo[j] = 1e9; hi[j] = -1e9; for (x = j * B; x < Math.min(W, j * B + B); x++) { if (z[x] < lo[j]) lo[j] = z[x]; if (z[x] > hi[j]) hi[j] = z[x]; } }
    for (j = 0; j < nb; j++) { var l = 1e9, h = -1e9; for (x = Math.max(0, j - r); x <= Math.min(nb - 1, j + r); x++) { if (lo[x] < l) l = lo[x]; if (hi[x] > h) h = hi[x]; } th[j] = h - l > 18 ? (l + h) / 2 : -1e6; }
    for (x = 0; x < W; x++) {
      var v = z[x] - th[x >> 2], b = v < 0;
      if (b !== black) { var at = x - (Math.abs(v) + Math.abs(pv) < 500 && x ? Math.abs(v) / (Math.abs(v) + Math.abs(pv) + 1e-6) : 0); if (started) out.push(at - last); else if (b) started = true; last = at; black = b; }
      pv = v;
    }
    if (started) out.push(W - last); return out;
  }
  // g：灰階；turn：第幾次看（每次換一組傾斜角度，免得一次算太久）
  root.BCODE = function (g, w, h, turn) {
    var SL = [0, .06, -.06, .13, -.13, .2, -.2], pass, k, x, y, t, r;
    for (pass = 0; pass < 2; pass++) for (k = 1; k < 10; k++) {
      var slope = pass ? SL[1 + (turn + k) % 6] : 0, half = k % 2 ? 4 : 8, cy = h * k / 10, p = new Float32Array(w), q = new Float32Array(w * 2);
      for (y = -half; y <= half; y += 1) for (x = 0; x < w; x++) { var row = Math.round(cy + (x - w / 2) * slope + y), xx = x - Math.round(y * slope); if (row < 0) row = 0; if (row >= h) row = h - 1; if (xx < 0) xx = 0; if (xx >= w) xx = w - 1; p[x] += g[row * w + xx]; }
      for (x = 0; x < w; x++) { p[x] /= 2 * half + 1; }
      for (x = 0; x < w; x++) { var a = p[Math.max(0, x - 1)], b = p[x], c = p[Math.min(w - 1, x + 1)], d = p[Math.min(w - 1, x + 2)]; q[2 * x] = b; q[2 * x + 1] = (9 * (b + c) - a - d) / 16; }
      for (t = 0; t < 4; t++) {
        var s = runs(q, [12, 22, 9, 40][t] * 2, [4, 5, 3, 0][t]);
        r = read(s); if (!r) { s.reverse(); if (s.length % 2 === 0) s.shift(); r = read(s); }
        if (r) return r;
      }
    }
    return null;
  };
})(window);
