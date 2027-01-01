// 這個檔案由 ipad-next/build-live.py 產生，不要直接改
// 書寵的光：花、蝴蝶、螢火蟲、蜻蜓、漣漪。全部用程式畫，電視牆和 iPad 共用同一套。只用 ES5。
(function () {
  "use strict";
  var Z = 128, seed = 7; function R() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function petal(g, len, wid, a, b, vein) {      // 從原點往上長的一片花瓣
    var q = g.createLinearGradient(0, 0, 0, -len); q.addColorStop(0, a); q.addColorStop(0.55, b); q.addColorStop(1, b);
    g.fillStyle = q; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-wid, -len * 0.3, -wid * 0.95, -len * 0.95, -wid * 0.12, -len); g.quadraticCurveTo(0, -len * 0.93, wid * 0.12, -len); g.bezierCurveTo(wid * 0.95, -len * 0.95, wid, -len * 0.3, 0, 0); g.fill();
    if (vein) { g.strokeStyle = vein; g.lineWidth = 1.1; for (var i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(0, -len * 0.12); g.quadraticCurveTo(i * wid * 0.2, -len * 0.5, i * wid * 0.24, -len * 0.86); g.stroke(); } }
  }
  function round(g, n, off, f) { for (var i = 0; i < n; i++) { g.save(); g.rotate(off + i * 2 * Math.PI / n); f(i); g.restore(); } }
  function leaves(g, c, k) { [-2.1, 2.2, 2.9].slice(0, 2 + k).forEach(function (a, i) { g.save(); g.rotate(a); petal(g, 54 - i * 6, 15, c[0], c[1], "rgba(235,240,190,.35)"); g.restore(); }); }
  function glow(g, r, c, a) { var q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, "rgba(" + c + "," + a + ")"); q.addColorStop(0.35, "rgba(" + c + "," + a * 0.36 + ")"); q.addColorStop(1, "rgba(" + c + ",0)"); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); }
  function dots(g, n, r, s, c) { g.fillStyle = c; round(g, n, 0.2, function () { g.beginPath(); g.arc(0, -r * (0.7 + R() * 0.4), s, 0, 7); g.fill(); }); }
  var D = {
    // 草木：海邊的馬鞍藤，五瓣連成一個喇叭
    n: function (g, k) { leaves(g, ["#5d6f2c", "#93a548"], 1); round(g, 5, k * 0.5, function () { petal(g, 42, 27, "#8e2a5b", k ? "#e58ab0" : "#d86a9b", "rgba(255,226,238,.5)"); }); round(g, 5, k * 0.5, function () { petal(g, 34, 5, "#7b1f4e", "#f7c3d8"); }); glow(g, 13, "255,236,200", 1); },
    // 大地：黃槿，黃花瓣、暗紅花心
    h: function (g, k) { leaves(g, ["#6a6a2a", "#a3994a"], k); round(g, 5, k * 0.6, function () { petal(g, 45, 25, "#c4531f", k ? "#ffd45c" : "#f6b93b", "rgba(190,96,20,.35)"); }); g.fillStyle = "#6d1c1a"; round(g, 5, k * 0.6, function () { petal(g, 17, 9, "#4f1214", "#8e2a20"); }); dots(g, 7, 9, 2.4, "#ffe9a8"); },
    // 星光：夜裡才開的花，一絲一絲的花蕊像煙火
    s: function (g, k) { leaves(g, ["#3f6660", "#74a096"], k); round(g, 4, 0.4 + k * 0.4, function () { petal(g, 26, 15, "#b9d6da", "#f2fbff"); }); g.lineCap = "round"; round(g, 30, 0, function (i) { var l = 34 + R() * 16; g.strokeStyle = i % 3 ? "rgba(236,250,255,.95)" : "rgba(168,214,240,.95)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -5); g.quadraticCurveTo(4, -l * 0.6, 0, -l); g.stroke(); g.fillStyle = "#ffe9a0"; g.beginPath(); g.arc(0, -l, 2.3, 0, 7); g.fill(); }); glow(g, 14, "255,248,214", 1); },
    // 彩虹：每一片花瓣顏色都不同
    a: function (g, k) { leaves(g, ["#55722f", "#8fae55"], 0); var c = ["#e65a45", "#f08a3a", "#f3bd3f", "#8dbb58", "#3fa3a0", "#4b86c4", "#c46a9d", "#ea7f78"]; round(g, 8, k * 0.4, function (i) { petal(g, 45, 14, "#fff2d2", c[(i + k * 3) % 8], "rgba(255,255,255,.3)"); }); g.fillStyle = "#f3c04a"; g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill(); dots(g, 9, 7, 1.8, "#a65f17"); },
    glow: function (g) { glow(g, 62, "255,255,255", 1); },
    ring: function (g) { for (var i = 0; i < 14; i++) { g.strokeStyle = "rgba(255,255,255," + Math.pow(1 - Math.abs(i - 9) / 9, 2) * 0.8 + ")"; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, 46 + i * 1.2, 0, 7); g.stroke(); } },
    wing: function (g) {        // 蝴蝶右半邊的翅膀，根部在左邊正中
      g.translate(-58, 0); g.save(); g.rotate(0.95); petal(g, 104, 44, "#ffdf8e", "#f39a3c", "rgba(95,42,14,.75)"); g.restore(); g.save(); g.rotate(2.2); petal(g, 72, 34, "#fff0bd", "#f5b85a", "rgba(95,42,14,.6)"); g.restore();
      g.fillStyle = "#5f2a0e"; [[78, -57, 7], [90, -44, 5], [66, -66, 5], [50, 41, 5], [57, 32, 4]].forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], p[2], 0, 7); g.fill(); }); g.fillStyle = "#fff6dc"; [[78, -57, 2.6], [90, -44, 2], [50, 41, 2]].forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], p[2], 0, 7); g.fill(); }); },
    body: function (g) { g.fillStyle = "#4a2614"; g.beginPath(); g.ellipse(0, 6, 5, 30, 0, 0, 7); g.fill(); g.beginPath(); g.arc(0, -26, 6, 0, 7); g.fill(); g.strokeStyle = "#4a2614"; g.lineWidth = 2; [-1, 1].forEach(function (s) { g.beginPath(); g.moveTo(0, -28); g.quadraticCurveTo(s * 6, -46, s * 16, -52); g.stroke(); }); },
    // 蜻蜓，頭朝右（老師 12-31：場景是草地，小魚在天上飛很怪）。代號還是叫 fish，雲端和買過的紀錄不用改
    fish: function (g) {
      function w(x, rot, len, wid) { g.save(); g.translate(x, -4); g.rotate(rot); var q = g.createLinearGradient(0, 0, 0, -len); q.addColorStop(0, "rgba(214,236,240,.95)"); q.addColorStop(1, "rgba(246,253,255,.8)"); g.fillStyle = q; g.strokeStyle = "#5c7f8c"; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-3, 0); g.bezierCurveTo(-wid, -len * 0.5, -wid * 0.9, -len, 0, -len); g.bezierCurveTo(wid * 0.8, -len, wid * 0.6, -len * 0.4, 3, 0); g.closePath(); g.fill(); g.stroke();
        g.lineWidth = 1.1; [0.3, 0.55, 0.78].forEach(function (k) { g.beginPath(); g.moveTo(-wid * 0.62, -len * k); g.lineTo(wid * 0.5, -len * (k + 0.05)); g.stroke(); }); g.beginPath(); g.moveTo(0, -4); g.lineTo(-1, -len * 0.92); g.stroke(); g.fillStyle = "#8a3a1c"; g.beginPath(); g.ellipse(wid * 0.25, -len * 0.86, 2.6, 5, 0.3, 0, 7); g.fill(); g.restore(); }
      w(14, 0.5, 52, 13); w(6, -0.62, 52, 14);
      g.lineCap = "round"; g.strokeStyle = "#6b1d12"; g.lineWidth = 11; g.beginPath(); g.moveTo(6, 2); g.quadraticCurveTo(-26, 0, -56, 9); g.stroke(); g.strokeStyle = "#d8432b"; g.lineWidth = 7.5; g.beginPath(); g.moveTo(6, 1.5); g.quadraticCurveTo(-26, -0.5, -56, 8.5); g.stroke(); g.strokeStyle = "rgba(107,29,18,.75)"; g.lineWidth = 1.8; [-12, -23, -34, -45].forEach(function (x) { g.beginPath(); g.moveTo(x, -3 + (x < -30 ? 2 : 0)); g.lineTo(x - 1, 6 + (x < -30 ? 2 : 0)); g.stroke(); });
      g.fillStyle = "#d8432b"; g.strokeStyle = "#6b1d12"; g.lineWidth = 2.2; g.beginPath(); g.ellipse(15, 2, 16, 10.5, -0.08, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#8f2a1a"; g.beginPath(); g.arc(37, 1, 9.5, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#3a1712"; g.beginPath(); g.arc(39, -1, 6, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(41, -3.4, 2, 0, 7); g.fill();
      g.strokeStyle = "#6b1d12"; g.lineWidth = 1.8; [[10, 5], [17, 7], [24, 6]].forEach(function (p) { g.beginPath(); g.moveTo(p[0], 10); g.lineTo(p[0] + 2, 10 + p[1]); g.lineTo(p[0] - 2, 13 + p[1]); g.stroke(); }); },
    petal: function (g) { g.translate(0, 34); petal(g, 68, 26, "#ffffff", "#ffffff", "rgba(0,0,0,.08)"); },
    star: function (g) { glow(g, 40, "255,255,255", 0.7); g.fillStyle = "#fff"; round(g, 4, 0, function () { g.beginPath(); g.moveTo(-5, 0); g.quadraticCurveTo(-1, -14, 0, -56); g.quadraticCurveTo(1, -14, 5, 0); g.fill(); }); },
    dash: function (g) { var q = g.createLinearGradient(-60, 0, 60, 0); q.addColorStop(0, "rgba(255,255,255,0)"); q.addColorStop(0.5, "rgba(255,255,255,.9)"); q.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = q; g.beginPath(); g.ellipse(0, 0, 60, 5, 0, 0, 7); g.fill(); }
  }, CELL = { n0: 0, n1: 1, h0: 2, h1: 3, s0: 4, s1: 5, a0: 6, a1: 7, glow: 8, ring: 9, wing: 10, body: 11, fish: 12, petal: 13, star: 14, dash: 15 };
  function cell(g, name) { var m = /^([nhsa])([01])$/.exec(name); seed = 7 + CELL[name] * 31; g.save(); D[m ? m[1] : name](g, m ? +m[2] : 0); g.restore(); }
  function atlas() { var c = document.createElement("canvas"); c.width = c.height = 512; var g = c.getContext("2d"), k; for (k in CELL) { var i = CELL[k]; g.save(); g.beginPath(); g.rect(i % 4 * Z, Math.floor(i / 4) * Z, Z, Z); g.clip(); g.translate(i % 4 * Z + 64, Math.floor(i / 4) * Z + 64); cell(g, k); g.restore(); } return c; }
  // 商店和小窩用的小圖：把同一批圖案拼成一張
  var ICON = {
    butterfly: [["wing", 95, 64, 0.54, 0, 1], ["wing", 33, 64, 0.54, 0, -1], ["body", 64, 64, 0.62, 0, 1]],
    firefly: [["glow", 38, 42, 0.55, 0, 1, "#f0aa1c"], ["glow", 88, 60, 0.75, 0, 1, "#f0aa1c"], ["glow", 52, 92, 0.6, 0, 1, "#f0aa1c"], ["star", 88, 60, 0.3, 0, 1], ["star", 38, 42, 0.22, 0, 1], ["star", 52, 92, 0.25, 0, 1]],
    fish: [["fish", 60, 48, 0.8, -0.2, 1], ["fish", 74, 98, 0.62, 0.05, -1]],
    ripple: [["ring", 64, 72, 1, 0, 1, "#2f8f9a", 0.45], ["ring", 64, 72, 0.62, 0, 1, "#2f8f9a", 0.45], ["ring", 64, 72, 0.3, 0, 1, "#2f8f9a", 0.45]],
    garden: [["n0", 34, 84, 0.5, 0, 1], ["h1", 66, 58, 0.56, 0, 1], ["a0", 96, 88, 0.52, 0, 1], ["s0", 98, 34, 0.42, 0, 1]],
    stardust: [["star", 44, 82, 0.62, 0.1, 1, "#e8a92e"], ["star", 86, 48, 0.82, 0, 1, "#e8a92e"], ["star", 34, 34, 0.38, 0, 1, "#e8a92e"], ["star", 98, 102, 0.36, 0, 1, "#e8a92e"]]
  };
  function one(name, s, col) { var c = document.createElement("canvas"); c.width = c.height = s || 128; var g = c.getContext("2d"); g.scale(c.width / 128, c.width / 128); g.translate(64, 64); cell(g, name); if (col) { g.globalCompositeOperation = "source-in"; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = col; g.fillRect(0, 0, c.width, c.width); } return c; }
  var keep = {};
  function url(name) { if (keep[name]) return keep[name]; var c, L = ICON[name]; if (!L) c = one(name.replace("one-", "")); else { c = document.createElement("canvas"); c.width = c.height = 256; var g = c.getContext("2d"); g.scale(2, 2); L.forEach(function (q) { g.save(); g.translate(q[1], q[2]); g.rotate(q[4]); g.scale(q[3] * q[5], q[3] * (q[7] || 1)); g.drawImage(one(q[0], 256, q[6]), -64, -64, 128, 128); g.restore(); }); } return (keep[name] = c.toDataURL()); }
  window.FX = { CELL: CELL, atlas: atlas, url: url };
})();
