// 圖的畫法：iPad（iOS 12）和電視（Chromium 53）共用，只用 ES5。
// 每隻生物由 9 個數字決定，左右大致對稱、同一個光源（左上），怎麼組都不會散掉。
(function (R) {
  "use strict";
  var uid = 0;
  // 每個書類一組顏色：主色、亮面、暗面、點綴。語文類佔六成，所以給它六組
  var PAL = [
    ["#8f8fb8", "#c9c9e6", "#66668f", "#ffd76a"],  // 0 總類
    ["#5f7fa8", "#a9c5e0", "#3f5a80", "#f4a7b9"],  // 1 哲學
    ["#c98a4b", "#f2c98f", "#99612b", "#7fd0c2"],  // 2 宗教
    ["#3fa58a", "#9be0c6", "#28755f", "#ffcf5c"],  // 3 科學
    ["#d9734e", "#f9b797", "#a94d2d", "#8fd6e8"],  // 4 應用
    ["#4f9fc9", "#a8dcf2", "#2f7399", "#ffb15c"],  // 5 社會
    ["#a08463", "#dcc7a5", "#735b3f", "#7fc79a"],  // 6 史地
    ["#a08463", "#dcc7a5", "#735b3f", "#7fc79a"],  // 7 史地
    ["#e88fa0", "#ffd0d5", "#ba6074", "#7ccfc0"],  // 8 語文
    ["#a774c9", "#dcbdf0", "#7a4c9b", "#ffd45e"],  // 9 藝術
    ["#f0b04e", "#ffe1a0", "#c0812a", "#6cc0d6"], ["#7bbf6a", "#c8ecb4", "#548f46", "#ff9f8a"],
    ["#6fa8dc", "#c2e0fa", "#467bab", "#ffc46b"], ["#ef8a62", "#ffcdb0", "#b95f3b", "#9fdcc9"], ["#8c9be0", "#d0d8ff", "#5f6db3", "#ff9fb2"]
  ];
  // 身體：路徑、頭頂高度、手的位置（左右 x、y）、底部高度、臉的高度
  var BODY = [
    { d: "M100 52C142 52 160 86 160 124C160 162 134 182 100 182C66 182 40 162 40 124C40 86 58 52 100 52Z", top: 52, ax: 42, ay: 128, bot: 180, fy: 108 },
    { d: "M100 44C126 44 136 66 142 92C150 120 164 130 162 152C160 176 132 184 100 184C68 184 40 176 38 152C36 130 50 120 58 92C64 66 74 44 100 44Z", top: 44, ax: 46, ay: 136, bot: 182, fy: 98 },
    { d: "M100 36C134 36 146 74 146 112C146 156 130 184 100 184C70 184 54 156 54 112C54 74 66 36 100 36Z", top: 36, ax: 55, ay: 124, bot: 182, fy: 98 },
    { d: "M100 76C152 76 174 98 174 130C174 164 146 182 100 182C54 182 26 164 26 130C26 98 48 76 100 76Z", top: 76, ax: 30, ay: 138, bot: 180, fy: 120 },
    { d: "M100 46C138 46 152 78 152 112L156 176C150 188 138 188 132 178C126 190 112 190 106 180C102 190 90 190 84 180C78 190 66 190 62 178C56 188 46 186 44 176L48 112C48 78 62 46 100 46Z", top: 46, ax: 48, ay: 128, bot: 182, fy: 102 },
    { d: "M72 56L128 56C148 56 156 66 156 86L156 152C156 174 146 182 126 182L74 182C54 182 44 174 44 152L44 86C44 66 52 56 72 56Z", top: 56, ax: 45, ay: 130, bot: 180, fy: 108 }
  ];
  function p(d, f, x) { return '<path d="' + d + '" fill="' + f + '"' + (x || "") + "/>"; }
  function c(x, y, r, f, e) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (e || "") + "/>"; }
  function el(x, y, a, b, f, e) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="' + f + '"' + (e || "") + "/>"; }
  function ln(d, s, w, e) { return '<path d="' + d + '" fill="none" stroke="' + s + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (e || "") + "/>"; }
  function g(t, s) { return '<g transform="' + t + '">' + s + "</g>"; }
  function mir(s) { return s + g("translate(200 0) scale(-1 1)", s); }

  function ears(k, B, C) {
    var y = B.top, w = 0;
    switch (k) {
      case 1: return mir(c(66, y + 14, 19, C[0]) + c(66, y + 15, 10, C[1]));
      case 2: return mir(p("M56 " + (y + 34) + "C48 " + (y + 4) + " 50 " + (y - 16) + " 56 " + (y - 22) + "C72 " + (y - 14) + " 84 " + y + " 88 " + (y + 14) + "Z", C[0]) + p("M62 " + (y + 22) + "C58 " + (y + 4) + " 58 " + (y - 6) + " 60 " + (y - 10) + "C70 " + (y - 4) + " 76 " + (y + 4) + " 79 " + (y + 14) + "Z", C[1]));
      case 3: return mir(p("M70 " + (y + 24) + "C54 " + (y - 14) + " 58 " + (y - 48) + " 72 " + (y - 50) + "C88 " + (y - 50) + " 92 " + (y - 12) + " 90 " + (y + 12) + "Z", C[0]) + p("M75 " + (y + 8) + "C66 " + (y - 16) + " 68 " + (y - 38) + " 74 " + (y - 39) + "C82 " + (y - 38) + " 84 " + (y - 12) + " 84 " + (y + 6) + "Z", C[1]));
      case 4: return mir(ln("M84 " + (y + 8) + "C80 " + (y - 12) + " 72 " + (y - 22) + " 64 " + (y - 26), C[2], 5) + c(63, y - 28, 8, C[3]));
      case 5: return mir(p("M62 " + (y + 20) + "C46 " + (y + 6) + " 44 " + (y - 14) + " 50 " + (y - 26) + "C58 " + (y - 10) + " 70 " + (y - 4) + " 84 " + (y + 8) + "Z", "#fbf0d8") + ln("M52 " + (y - 6) + "L62 " + (y - 8), "#d9c39a", 3));
      case 6: return p("M100 " + (y + 10) + "C98 " + (y - 8) + " 100 " + (y - 16) + " 100 " + (y - 20) + "L104 " + (y - 20) + "L106 " + (y + 10) + "Z", "#5d8f4e") + p("M101 " + (y - 16) + "C84 " + (y - 40) + " 62 " + (y - 34) + " 58 " + (y - 26) + "C68 " + (y - 12) + " 88 " + (y - 8) + " 101 " + (y - 16) + "Z", "#7fbf62") + p("M102 " + (y - 16) + "C112 " + (y - 44) + " 136 " + (y - 42) + " 142 " + (y - 34) + "C136 " + (y - 16) + " 116 " + (y - 8) + " 102 " + (y - 16) + "Z", "#9bd47c");
      case 7: return p("M70 " + (y + 14) + "L78 " + (y - 14) + "L90 " + (y + 2) + "L100 " + (y - 24) + "L110 " + (y + 2) + "L122 " + (y - 14) + "L130 " + (y + 14) + "Z", C[3]);
    }
    return w || "";
  }
  function tail(k, B, C) {
    var y = B.bot - 22;
    switch (k) {
      case 1: return ln("M140 " + y + "C176 " + (y + 8) + " 192 " + (y - 22) + " 176 " + (y - 34) + "C164 " + (y - 40) + " 158 " + (y - 24) + " 170 " + (y - 22), C[0], 12);
      case 2: return p("M140 " + (y - 8) + "C164 " + (y - 10) + " 178 " + (y - 34) + " 194 " + (y - 36) + "C188 " + (y - 14) + " 190 " + (y + 4) + " 196 " + (y + 20) + "C176 " + (y + 18) + " 160 " + (y + 12) + " 138 " + (y + 12) + "Z", C[0]) + ln("M168 " + (y - 8) + "L186 " + (y - 20) + "M168 " + (y + 4) + "L186 " + (y + 8), C[1], 4);
      case 3: return ln("M144 " + y + "C162 " + (y + 2) + " 172 " + (y - 10) + " 176 " + (y - 26), C[2], 7) + p("M176 " + (y - 24) + "C160 " + (y - 40) + " 164 " + (y - 58) + " 180 " + (y - 66) + "C194 " + (y - 54) + " 194 " + (y - 36) + " 176 " + (y - 24) + "Z", C[3]);
      case 4: return c(160, y - 2, 20, C[1]) + c(154, y - 6, 14, "#fff", ' opacity=".5"');
    }
    return "";
  }
  function feet(k, B, C) {
    var y = B.bot;
    if (k === 1) return mir(ln("M80 " + (y - 6) + "L80 " + (y + 14) + "M80 " + (y + 14) + "L68 " + (y + 18) + "M80 " + (y + 14) + "L90 " + (y + 18), C[3], 6));
    if (k === 2) return mir(p("M56 " + (y - 10) + "C44 " + (y + 4) + " 40 " + (y + 16) + " 54 " + (y + 16) + "L86 " + (y + 16) + "C94 " + (y + 14) + " 92 " + (y - 4) + " 88 " + (y - 10) + "Z", C[2]));
    return mir(el(74, y + 6, 20, 11, C[2]));
  }
  function arms(B, C) { return mir(el(B.ax, B.ay, 11, 20, C[0], ' transform="rotate(22 ' + B.ax + " " + B.ay + ')"')); }
  function pattern(k, B, C) {
    var s = "", i;
    if (k === 1) for (i = 0; i < 7; i++) s += c([62, 142, 128, 74, 150, 52, 112][i], [80, 88, 66, 158, 134, 122, 172][i], [9, 11, 6, 10, 8, 6, 7][i], C[2], ' opacity=".5"');
    if (k === 2) for (i = 0; i < 4; i++) s += ln("M20 " + (70 + i * 32) + "C70 " + (84 + i * 32) + " 130 " + (84 + i * 32) + " 180 " + (70 + i * 32), C[2], 8, ' opacity=".34"');
    if (k === 3) for (i = 0; i < 9; i++) s += ln("M" + (44 + (i % 3) * 40) + " " + (134 + Math.floor(i / 3) * 18) + "a14 12 0 0 0 28 0", C[1], 4, ' opacity=".75"');
    if (k === 4) s = p("M0 0L200 0L200 " + (B.top + 26) + "C150 " + (B.top + 44) + " 50 " + (B.top + 44) + " 0 " + (B.top + 26) + "Z", C[3], ' opacity=".85"');
    return s;
  }
  function eyes(k, y, C) {
    var W = "#fff", K = "#2a2230";
    function eye(x, r) { return c(x, y, r, W) + c(x + 1, y + 1, r * .64, K) + c(x - r * .18, y - r * .26, r * .24, W); }
    switch (k) {
      case 1: return eye(100, 21);
      case 2: return eye(70, 11) + eye(100, 13) + eye(130, 11);
      case 3: return mir(ln("M68 " + y + "q9 9 18 0", K, 5));
      case 4: return mir(c(78, y, 7, K) + c(76, y - 2, 2.4, W));
      case 5: return mir(c(77, y, 14, W) + c(79, y + 2, 8, K) + c(76, y - 1, 3, W) + p("M61 " + (y - 2) + "a16 16 0 0 1 32 0Z", C[2]));
    }
    return mir(c(76, y, 14, W) + c(78, y + 1, 9, K) + c(74.5, y - 3, 3.4, W));
  }
  function mouth(k, y) {
    var K = "#2a2230";
    switch (k) {
      case 1: return p("M88 " + y + "h24c0 16 -24 16 -24 0Z", K) + p("M93 " + (y + 9) + "c3 -4 11 -4 14 0c-3 4 -11 4 -14 0Z", "#ef7f8a");
      case 2: return ln("M90 " + y + "q5 7 10 0q5 7 10 0", K, 4);
      case 3: return el(100, y + 4, 5, 6, K);
      case 4: return ln("M86 " + y + "q14 12 28 0", K, 4) + p("M93 " + (y + 4) + "l3 8l4 -6Z", "#fff");
    }
    return ln("M90 " + y + "q10 9 20 0", K, 4);
  }

  // ---------- 禮物：7 個位置各 3 種 ----------
  // 畫的時候以該位置的錨點為原點
  var GIFT = {
    hat1: ["head", "尖尖帽"], hat2: ["head", "小皇冠"], hat3: ["head", "花圈"],
    right1: ["right", "小燈籠"], right2: ["right", "魔法棒"], right3: ["right", "放大鏡"],
    left1: ["left", "氣球"], left2: ["left", "一本書"], left3: ["left", "雨傘"],
    neck1: ["neck", "圍巾"], neck2: ["neck", "蝴蝶結"], neck3: ["neck", "鈴鐺"],
    back1: ["back", "披風"], back2: ["back", "小翅膀"], back3: ["back", "背包"],
    foot1: ["foot", "蘑菇"], foot2: ["foot", "水晶"], foot3: ["foot", "小花"],
    pal1: ["pal", "小鳥"], pal2: ["pal", "蝸牛"], pal3: ["pal", "小雲"]
  };
  function gift(id) {
    var s = "", i;
    switch (id) {
      case "hat1": return p("M-26 4L2 -50L28 4Z", "#5b57a6") + p("M2 -50L28 4L8 4Z", "#454182") + el(1, 4, 34, 8, "#7470c4") + c(2, -50, 7, "#ffd45e") + c(-6, -14, 3.5, "#ffd45e") + c(9, -24, 2.6, "#ffd45e");
      case "hat2": return p("M-26 4L-30 -26L-13 -10L0 -34L13 -10L30 -26L26 4Z", "#f4bf3a") + p("M0 -34L13 -10L30 -26L26 4L0 4Z", "#d99f1e") + c(0, -4, 5, "#d8525e") + c(-15, -3, 3.4, "#fff3c9") + c(15, -3, 3.4, "#fff3c9");
      case "hat3": for (i = 0; i < 7; i++) { var x = -30 + i * 10, y = -2 - Math.sin(i / 6 * Math.PI) * 9, f = ["#ff9fb2", "#fff", "#ffd45e"][i % 3]; s += c(x - 3.6, y, 4, f) + c(x + 3.6, y, 4, f) + c(x, y - 3.8, 4, f) + c(x, y + 3.8, 4, f) + c(x, y, 2.6, f === "#ffd45e" ? "#d98b3a" : "#ffb640"); } return ln("M-34 2Q0 -24 34 2", "#6aa85a", 5) + s;
      case "right1": return ln("M0 0L0 -34L16 -40", "#7a5a3c", 5) + ln("M16 -40L16 -30", "#7a5a3c", 3) + '<circle cx="16" cy="-14" r="24" fill="#ffe28a" opacity=".3"/>' + p("M5 -28h22l4 14l-4 14h-22l-4 -14Z", "#ffcf5c") + p("M16 -28h11l4 14l-4 14h-11Z", "#f2a93a") + p("M4 -31h24v5h-24ZM6 -2h20v5h-20Z", "#8b4a3a");
      case "right2": return ln("M-4 10L18 -40", "#8a5fb0", 6) + p("M20 -66l6 13l14 2l-10 10l3 14l-13 -7l-13 7l3 -14l-10 -10l14 -2Z", "#ffd45e") + p("M20 -66l6 13l14 2l-10 10l3 14l-13 -7Z", "#f0b32e");
      case "right3": return ln("M0 6L10 -16", "#7a5a3c", 8) + c(18, -34, 20, "#d7a13c") + c(18, -34, 15, "#cdeef5") + p("M9 -40a12 12 0 0 1 12 -7l-4 6a8 8 0 0 0 -4 4Z", "#fff");
      case "left1": return ln("M0 4C-6 -20 4 -34 -8 -52", "#6d6476", 2.6) + el(-10, -80, 23, 28, "#ef6f6c") + el(-3, -78, 16, 26, "#d4524f", ' opacity=".55"') + el(-18, -90, 5, 8, "#fff", ' opacity=".7"') + p("M-14 -50l6 -5l5 5Z", "#d4524f");
      case "left2": return g("rotate(-14)", p("M-34 -26h34v36h-34Z", "#3f7fb0") + p("M-31 -23h31v30h-31Z", "#fff8e6") + p("M-36 -28h32v36h-32Z", "#4f97cb") + p("M-36 -28h6v36h-6Z", "#336a94") + p("M-24 -18h14v4h-14ZM-24 -10h10v4h-10Z", "#ffe08a"));
      case "left3": return ln("M0 8L-8 -52", "#7a5a3c", 4.5) + p("M-52 -46C-46 -84 24 -94 38 -58C28 -64 20 -60 14 -52C8 -60 -6 -58 -10 -49C-18 -56 -30 -54 -34 -45C-40 -50 -48 -50 -52 -46Z", "#58b7a4") + p("M-10 -49C-14 -70 -10 -80 -8 -83C16 -84 32 -74 38 -58C28 -64 20 -60 14 -52C8 -60 -6 -58 -10 -49Z", "#3f9685");
      case "neck1": return p("M-44 -4Q0 16 44 -4L42 10Q0 30 -42 10Z", "#e0564f") + p("M16 12L34 8L38 44L20 46Z", "#c8423c") + ln("M-26 4L-24 15M-6 8L-6 19M14 7L16 17", "#ffd9a8", 4);
      case "neck2": return p("M0 6L-28 -10V24Z", "#6a63c0") + p("M0 6L28 -10V24Z", "#544da6") + c(0, 6, 8, "#8d87de");
      case "neck3": return ln("M-38 -2Q0 18 38 -2", "#b0483e", 7) + p("M-12 24C-12 6 12 6 12 24L15 28H-15Z", "#f4bf3a") + p("M2 11C10 12 12 18 12 24L15 28H2Z", "#d99f1e") + c(0, 31, 4.4, "#8a5a1e");
      case "back1": return p("M-46 -34C-70 10 -84 50 -74 74C-40 84 40 84 74 74C84 50 70 10 46 -34Z", "#c2434e") + p("M0 -34H46C70 10 84 50 74 74C56 80 26 82 0 82Z", "#9d303c");
      case "back2": return mirX(p("M-34 -10C-64 -52 -92 -44 -98 -34C-94 -24 -98 -14 -90 -6C-94 4 -84 14 -76 14C-70 24 -46 22 -34 12Z", "#f3f7ff") + ln("M-90 -22C-76 -20 -62 -14 -50 -4M-84 0C-72 0 -62 2 -50 6", "#b9cbe8", 4));
      case "back3": return p("M-66 -20C-66 -40 66 -40 66 -20V44C66 60 -66 60 -66 44Z", "#5a8f5a") + p("M0 -35C36 -35 66 -32 66 -20V44C66 53 34 56 0 56Z", "#457245") + p("M-74 0h14v34h-14ZM60 0h14v34h-14Z", "#d7a13c");
      case "foot1": return p("M-7 0C-9 -14 -7 -20 -5 -24H8C10 -20 10 -14 9 0Z", "#fff1d6") + p("M-24 -20C-22 -46 26 -46 28 -20C20 -14 -16 -14 -24 -20Z", "#e0564f") + c(-8, -30, 4.6, "#fff") + c(8, -34, 5.4, "#fff") + c(17, -24, 3.6, "#fff");
      case "foot2": return p("M-22 0L-24 -20L-16 -30L-8 -20V0Z", "#7cc8e8") + p("M-10 0V-36L4 -52L16 -36V0Z", "#a6e2f7") + p("M4 -52L16 -36V0H4Z", "#5fb2d6") + p("M14 0V-18L22 -26L30 -16L27 0Z", "#86d2ee");
      case "foot3": for (i = 0; i < 5; i++) s += el(Math.cos(i * 1.2566) * 9, -34 + Math.sin(i * 1.2566) * 9, 7.5, 7.5, "#ff9fb2"); return ln("M0 0C-2 -10 2 -20 0 -30", "#5d9a50", 5) + p("M0 -8C-14 -18 -20 -10 -20 -6C-14 0 -6 0 0 -8Z", "#7fbf62") + s + c(0, -34, 6.5, "#ffd45e");
      case "pal1": return el(0, 0, 17, 14, "#5aa9dc") + p("M-14 4C-26 0 -30 6 -32 10C-24 14 -16 12 -10 8Z", "#3f87b6") + p("M15 -4l13 4l-13 5Z", "#f4a53a") + c(8, -4, 3, "#2a2230") + p("M-6 0C-2 -10 -16 -14 -20 -10C-18 0 -12 4 -6 0Z", "#8bc9ee");
      case "pal2": return p("M-26 14C-14 8 14 10 22 0C22 -10 30 -14 34 -8C38 6 26 18 8 18H-24Z", "#f0cf9b") + c(-2, 0, 17, "#b5714b") + ln("M-2 0a6 6 0 1 1 6 6a11 11 0 1 1 -14 -10", "#f3c79f", 3.6) + ln("M29 -10L27 -20M34 -9L37 -18", "#d9b47c", 3) + c(27, -21, 2.6, "#2a2230") + c(37, -19, 2.6, "#2a2230");
      case "pal3": return c(-14, 2, 13, "#fff") + c(4, -6, 17, "#fff") + c(20, 3, 11, "#fff") + p("M-24 4h54v8c0 3 -3 4 -6 4h-42c-3 0 -6 -1 -6 -4Z", "#fff") + ln("M-12 24v7M4 24v9M18 24v7", "#7fc3e6", 4) + c(-3, 0, 2, "#5f6f86") + c(9, 0, 2, "#5f6f86");
    }
    return s;
  }
  function mirX(s) { return s + g("scale(-1 1)", s); }

  // 生物本體。G：{b,p,e,r,t,f,m,o}；gifts：禮物代號陣列；o.sleep：睡著
  function creature(G, gifts, o) {
    o = o || {}; gifts = gifts || [];
    var B = BODY[G.b % 6], C = PAL[G.p % PAL.length], id = "q" + (++uid), at = {}, more = 0, i, sl;
    for (i = 0; i < gifts.length; i++) { sl = GIFT[gifts[i]]; if (sl && !at[sl[0]]) at[sl[0]] = gifts[i]; else more++; }
    var s = '<svg class="cr" viewBox="-20 -52 240 262" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><clipPath id="' + id + '"><path d="' + B.d + '"/></clipPath></defs>';
    s += el(100, 202, 62, 7, "#000", ' opacity=".22"');
    if (at.back) s += g("translate(100 " + (B.ay - 14) + ")", gift(at.back));
    s += tail(G.t, B, C) + feet(G.f, B, C) + (at.head === "hat1" || at.head === "hat2" ? "" : "") + ears(G.r, B, C) + p(B.d, C[0]);
    s += '<g clip-path="url(#' + id + ')">' + pattern(G.m, B, C) + p("M150 20C190 60 200 200 60 196L60 172C130 176 150 120 132 40Z", C[2], ' opacity=".28"') + el(98, B.bot - 14, 40, 34, C[1], ' opacity=".9"') + el(72, B.top + 20, 22, 10, "#fff", ' opacity=".28" transform="rotate(-24 72 ' + (B.top + 20) + ')"') + "</g>";
    var y = B.fy;
    s += eyes(o.sleep ? 3 : G.e, y, C) + (o.sleep ? el(100, y + 20, 4, 4.5, "#2a2230") : mouth(G.o, y + 19)) + mir(el(58, y + 15, 8, 5, C[3], ' opacity=".75"'));
    if (at.neck) s += g("translate(100 " + (y + 32) + ") scale(" + (B.ax < 40 ? 1.25 : B.ax > 50 ? .96 : 1.12) + " 1)", gift(at.neck));
    s += arms(B, C);
    if (at.left) s += g("translate(" + (B.ax - 6) + " " + (B.ay + 8) + ") scale(.86)", gift(at.left));
    if (at.right) s += g("translate(" + (206 - B.ax) + " " + (B.ay + 8) + ") scale(.86)", gift(at.right));
    if (at.head) s += g("translate(100 " + (B.top + 5) + ")", gift(at.head));
    if (at.foot) s += g("translate(28 204)", gift(at.foot));
    if (at.pal) s += g("translate(178 " + (at.pal === "pal2" ? 188 : 22) + ") scale(.92)", gift(at.pal));
    // 七個位置都滿了之後，每多一樣就多掛一盞小燈
    for (i = 0; i < Math.min(more, 9); i++) { var a = Math.PI * (1.06 + i * .11); s += c((100 + Math.cos(a) * 112).toFixed(1), (90 + Math.sin(a) * 118).toFixed(1), 6.5, ["#ffd45e", "#ff9fb2", "#8fd6e8"][i % 3]); }
    if (o.sleep) s += ln("M150 38h16l-16 18h16M176 8h12l-12 14h12", "#fff", 5);
    return s + "</svg>";
  }
  function giftIcon(id) {
    var V = { head: "-46 -66 92 84", right: "-30 -80 84 100", left: "-66 -116 112 136", neck: "-54 -24 108 84", back: "-104 -58 208 156", foot: "-40 -64 84 74", pal: "-42 -34 88 76" };
    V.left2 = "-52 -48 70 76";
    return '<svg viewBox="' + (V[id] || V[GIFT[id][0]]) + '" aria-hidden="true">' + gift(id) + "</svg>";
  }

  // ---------- 蛋：n 是集到幾份，滿 20 孵化 ----------
  function egg(e) {
    var C = PAL[e.p % PAL.length], id = "q" + (++uid), k = Math.min(3, Math.floor(e.n / 5)), s = '<svg viewBox="0 0 160 190" aria-hidden="true"><defs><clipPath id="' + id + '"><path d="M80 10C122 10 146 70 146 112C146 156 118 178 80 178C42 178 14 156 14 112C14 70 38 10 80 10Z"/></clipPath></defs>' + el(80, 180, 52, 7, "#000", ' opacity=".22"');
    s += '<g clip-path="url(#' + id + ')"><rect width="160" height="190" fill="' + C[1] + '"/>' + c(40, 60, 16, C[0]) + c(110, 50, 12, C[3]) + c(116, 118, 20, C[0]) + c(54, 132, 13, C[3]) + c(82, 90, 9, C[0]) + p("M112 0C160 60 170 190 60 190V172C130 170 132 90 100 0Z", C[2], ' opacity=".26"') + "</g>";
    var cr = ["", "M58 62l10 12l-8 10", "M58 62l10 12l-8 10l14 10l-6 12M112 82l-12 8l8 10", "M58 62l10 12l-8 10l14 10l-6 12l16 8M112 82l-12 8l8 10l-14 8l4 14M80 34l-8 12l12 8"][k];
    if (cr) s += ln(cr, "#3a2c3e", 5);
    return s + "</svg>";
  }

  // ---------- 無字漫畫：code = 背景 * 12 + 事件，主角固定是「小挖」 ----------
  var HERO = { b: 0, p: 10, e: 0, r: 6, t: 0, f: 0, m: 0, o: 0 };
  function inner(s, t) { return g(t, s.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "")); }
  function hero(t, G, gifts, o) { return inner(creature(G || HERO, gifts, o), t); }
  function panel(code) {
    var bg = Math.floor(code / 12) % 6, ev = code % 12, id = "q" + (++uid), s = "", i;
    var SKY = ["#4a3550", "#8fd3f0", "#1f3f66", "#e9c58f", "#241f3d", "#a9dcae"][bg], GR = ["#6d4a5c", "#8ccf7e", "#2f6f92", "#a9713f", "#8d88a8", "#4f9a62"][bg];
    s += '<rect width="300" height="220" fill="' + SKY + '"/>';
    if (bg === 0) s += p("M0 0h300v30l-26 26l-14 -24l-30 40l-22 -44l-40 20l-30 -26l-34 40l-30 -34l-34 24Z", "#352539") + c(250, 120, 8, "#8fe0e6") + c(262, 134, 5, "#8fe0e6");
    if (bg === 1) s += c(250, 44, 22, "#ffe08a") + el(70, 46, 34, 13, "#fff") + el(92, 38, 22, 14, "#fff");
    if (bg === 2) for (i = 0; i < 6; i++) s += c(30 + i * 50, 40 + (i * 37) % 90, 5 + i % 3 * 3, "#7fc3e6", ' opacity=".6"');
    if (bg === 3) for (i = 0; i < 22; i++) s += p("M" + (8 + i % 11 * 26) + " " + (14 + Math.floor(i / 11) * 66) + "h20v52h-20Z", ["#c65a4a", "#4f97cb", "#5a9a68", "#e0a53a", "#8a68b8"][(i * 3) % 5]) + (i % 11 ? "" : p("M0 " + (66 + Math.floor(i / 11) * 66) + "h300v8h-300Z", "#8a5a32"));
    if (bg === 4) { for (i = 0; i < 12; i++) s += c((i * 71) % 300, (i * 43) % 120, 2.4, "#fff"); s += c(246, 48, 26, "#6fa8dc") + p("M226 40c14 -12 26 4 40 -4c4 16 -10 14 -14 24c-12 4 -24 -8 -26 -20Z", "#8fd38a"); }
    if (bg === 5) for (i = 0; i < 6; i++) s += p("M" + (i * 56 - 10) + " 180L" + (i * 56 + 24) + " " + (50 + i % 2 * 26) + "L" + (i * 56 + 58) + " 180Z", i % 2 ? "#3f8a57" : "#5daa6f");
    s += p("M0 176Q80 162 150 174T300 170V220H0Z", GR);
    var N = "translate(96 78) scale(.52)", big = "#2a2230";
    switch (ev) {
      case 0: s += p("M196 118C150 60 60 70 40 124C22 104 14 104 8 98C10 122 10 138 8 156C20 150 28 144 40 138C70 184 160 186 196 118Z", "#e88a5a") + c(164, 110, 9, "#fff") + c(166, 111, 5, big) + p("M196 118c-14 4 -20 10 -30 14c8 6 16 4 22 -2Z", big) + hero("translate(204 96) scale(.36)"); break;
      case 1: s += p("M104 176h96l-12 44h-72Z", "#1d1622") + hero("translate(110 30) scale(.4) rotate(180 100 100)") + ln("M96 40v26M206 34v30M150 14v14", "#fff", 5); break;
      case 2: for (i = 0; i < 9; i++) s += g("translate(" + (24 + i * 32) + " " + (18 + (i * 47) % 96) + ") rotate(" + (i * 41 % 70 - 35) + ")", p("M-13 -9h26v18h-26Z", ["#c65a4a", "#4f97cb", "#e0a53a"][i % 3]) + p("M-13 -9h5v18h-5Z", "#fff")); s += hero(N, HERO, ["left3"]); break;
      case 3: s += hero("translate(126 152) scale(.16)") + p("M206 176C200 140 206 120 214 96C224 120 226 146 222 176Z", "#5daa6f") + p("M214 104C190 90 184 108 180 116C194 122 206 118 214 104Z", "#7fc98a") + ln("M150 140v-24M142 124l8 -9l8 9", "#fff", 5); break;
      case 4: s += hero("translate(16 -26) scale(1.32)") + p("M20 196h22v-26h-22ZM250 200h26v-34h-26Z", "#e0a53a") + p("M16 172l15 -14l15 14ZM246 168l17 -16l17 16Z", "#c65a4a"); break;
      case 5: s += hero("translate(66 88) scale(.5) rotate(-84 100 100)", HERO, [], { sleep: 1 }) + ln("M204 96h16l-16 18h16M232 60h22l-22 24h22", "#fff", 6); break;
      case 6: s += p("M118 62L80 184H220L182 62Z", "#fff3a8", ' opacity=".55"') + hero("translate(110 84) scale(.4) rotate(16 100 100)") + el(150, 50, 60, 15, "#aeb6c9") + p("M118 46c4 -34 60 -34 64 0Z", "#bfeaf2") + c(110, 52, 4, "#ffd45e") + c(150, 58, 4, "#ffd45e") + c(190, 52, 4, "#ffd45e"); break;
      case 7: s += hero("translate(160 88) scale(.46)", { b: 3, p: 11, e: 2, r: 7, t: 1, f: 2, m: 1, o: 1 }).replace("scale(.46)", "scale(.62)") + hero("translate(18 96) scale(.44) rotate(-12 100 100)") + ln("M10 126h-18M20 146h-26M128 112l-10 -8M132 132h-14", "#fff", 5); break;
      case 8: s += p("M150 176V132H262V176Z", "#f7d9a6") + p("M150 132q14 16 28 0q14 16 28 0q14 16 28 0q14 16 28 0v-14h-112Z", "#ff9fb2") + ln("M186 118v-18M206 118v-18M226 118v-18", "#fff", 5) + c(186, 95, 5, "#ffd45e") + c(206, 95, 5, "#ffd45e") + c(226, 95, 5, "#ffd45e") + hero("translate(24 84) scale(.5)", HERO, ["hat1"]); break;
      case 9: s += p("M186 176V96C186 60 266 60 266 96V176Z", "#8a5a32") + p("M196 176V100C196 74 256 74 256 100V176Z", "#ffe9a3") + p("M196 176L160 204H292L256 176Z", "#ffe9a3", ' opacity=".5"') + hero("translate(40 84) scale(.5)"); break;
      case 10: s += hero("translate(90 34) scale(.5)", HERO, ["left1"]) + ln("M126 158v18M150 164v14M174 158v18", "#fff", 5); break;
      case 11: s += p("M96 176l10 -30h90l10 30Z", "#8b4a3a") + p("M100 146h102v-14h-102Z", "#d7a13c") + p("M106 132l12 -40h66l12 40Z", "#fff3a8", ' opacity=".7"') + c(136, 126, 7, "#ffd45e") + c(152, 122, 8, "#ffd45e") + c(168, 126, 7, "#ffd45e") + hero("translate(196 88) scale(.46)"); break;
    }
    return '<svg class="pn" viewBox="0 0 300 220" aria-hidden="true"><defs><clipPath id="' + id + '"><rect width="300" height="220" rx="10"/></clipPath></defs><g clip-path="url(#' + id + ')">' + s + "</g></svg>";
  }

  // ---------- 蝴蝶 ----------
  function butterfly(k) {
    var C = PAL[k % PAL.length];
    return '<svg viewBox="-60 -50 120 100" aria-hidden="true"><g class="wl">' + p("M0 0C-14 -46 -56 -48 -54 -18C-52 2 -22 6 0 2Z", C[0]) + p("M0 2C-34 2 -46 22 -34 36C-18 46 -4 20 0 4Z", C[2]) + c(-34, -18, 8, C[1]) + c(-26, 22, 5, C[3]) + '</g><g class="wr">' + g("scale(-1 1)", p("M0 0C-14 -46 -56 -48 -54 -18C-52 2 -22 6 0 2Z", C[0]) + p("M0 2C-34 2 -46 22 -34 36C-18 46 -4 20 0 4Z", C[2]) + c(-34, -18, 8, C[1]) + c(-26, 22, 5, C[3])) + "</g>" + el(0, 4, 4.5, 20, "#3a2c3e") + ln("M-2 -14C-6 -26 -12 -30 -16 -30M2 -14C6 -26 12 -30 16 -30", "#3a2c3e", 2.6) + "</svg>";
  }
  // 花園：on 是已經發生的事件代號
  function garden(on) {
    var h = {}, i, s = ""; for (i = 0; i < on.length; i++) h[on[i]] = 1;
    s += '<rect width="960" height="420" fill="' + (h.dawn ? "#9fd8ea" : h.moon ? "#3a4d86" : "#54506f") + '"/>';
    if (h.moon) s += c(820, 80, 40, "#fff3c9") + c(806, 72, 34, h.dawn ? "#9fd8ea" : "#3a4d86");
    if (h.rainbow) for (i = 0; i < 5; i++) s += ln("M" + (150 + i * 14) + " 330C" + (220 + i * 10) + " " + (40 + i * 14) + " " + (680 - i * 10) + " " + (40 + i * 14) + " " + (760 - i * 14) + " 330", ["#ef6f6c", "#f4a53a", "#ffe08a", "#6cc08a", "#5aa9dc"][i], 14, ' opacity=".8"');
    s += p("M0 270C160 220 300 260 460 240S780 210 960 262V420H0Z", h.sprout ? "#4f8a62" : "#6d5a62") + p("M0 320C200 280 420 330 620 306S860 300 960 322V420H0Z", h.sprout ? "#6aae6e" : "#846b70");
    if (h.stream) s += p("M430 262C400 300 520 320 470 360C440 386 470 420 470 420H620C600 390 640 350 580 330C520 312 520 286 500 258Z", "#5fb6dc") + ln("M480 300q20 10 40 2M520 352q24 10 44 0M500 396q30 8 60 0", "#c6ecfa", 5);
    if (h.tree) s += p("M170 330C176 270 168 220 160 190H214C206 230 206 280 216 330Z", "#7a5a3c") + c(140, 160, 56, "#4f9a62") + c(230, 156, 60, "#5daa6f") + c(188, 108, 62, "#74bf80") + (h.blossom ? [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (k) { return c(110 + (k * 53) % 160, 86 + (k * 37) % 110, 11, "#ffb7c5") + c(110 + (k * 53) % 160, 86 + (k * 37) % 110, 4, "#fff"); }).join("") : "");
    if (h.sprout) for (i = 0; i < 9; i++) s += g("translate(" + (300 + (i * 97) % 640) + " " + (350 + (i * 29) % 52) + ")", ln("M0 0V-16", "#3f7a4e", 5) + p("M0 -12C-16 -24 -20 -12 -20 -10C-12 -4 -6 -6 0 -12ZM0 -14C14 -28 20 -16 20 -13C12 -6 6 -8 0 -14Z", "#a7dd8c"));
    if (h.flower) for (i = 0; i < 8; i++) s += '<g transform="translate(' + (60 + (i * 131) % 860) + " " + (404 - (i * 23) % 60) + ') scale(1.15)">' + gift("foot3").replace(/#ff9fb2/g, ["#ff9fb2", "#ffd45e", "#c9a4ee"][i % 3]) + "</g>";
    if (h.mushroom) s += g("translate(690 356) scale(1.5)", gift("foot1")) + g("translate(748 366)", gift("foot1"));
    if (h.fish) s += g("translate(520 372) scale(.9)", p("M30 0C14 -18 -14 -16 -24 0L-40 -12V12L-24 0C-14 16 14 18 30 0Z", "#f4a53a") + c(16, -3, 3.5, "#2a2230"));
    if (h.snail) s += g("translate(330 392) scale(1.3)", gift("pal2"));
    if (h.bee) for (i = 0; i < 4; i++) s += g("translate(" + (260 + i * 170) + " " + (250 + (i * 61) % 60) + ")", el(-6, -12, 9, 7, "#fff", ' opacity=".85"') + el(6, -12, 9, 7, "#fff", ' opacity=".85"') + el(0, 0, 15, 11, "#ffcf3f") + p("M-6 -10h5v20h-5ZM4 -10h5v19h-5Z", "#3a2c3e") + c(12, -2, 2, "#3a2c3e"));
    if (h.bird) s += g("translate(640 130) scale(1.6)", gift("pal1")) + g("translate(720 170) scale(1.2)", gift("pal1"));
    if (h.firefly) for (i = 0; i < 12; i++) s += c((i * 83) % 940 + 10, 200 + (i * 47) % 150, 12, "#fff3a8", ' opacity=".3"') + c((i * 83) % 940 + 10, 200 + (i * 47) % 150, 4.5, "#fff7c2");
    return '<svg class="gd" viewBox="0 0 960 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' + s + "</svg>";
  }

  // ---------- 兩個世界：t 是 60 個字元（10 × 6），每格 64 ----------
  function world(t) {
    var s = '<rect width="640" height="384" fill="#8a6748"/>', i, x, y, k;
    for (i = 0; i < 60; i++) {
      x = i % 10 * 64; y = Math.floor(i / 10) * 64; k = t.charAt(i);
      var b = k === "w" || k === "f" || k === "b" ? "#5fb6dc" : k === "." ? ((i + Math.floor(i / 10)) % 2 ? "#8a6748" : "#93704f") : k === "r" ? "#a59a90" : k === "c" ? "#c9a04f" : "#7fb865";
      var o = '<rect x="' + x + '" y="' + y + '" width="64.5" height="64.5" fill="' + b + '"/>', q = "";
      if (k === "w" || k === "f" || k === "b") q += ln("M10 22q8 7 16 0t16 0M20 46q8 7 16 0t16 0", "#a9e0f5", 4);
      if (k === "f") q += p("M46 34C36 24 24 26 18 34L10 28V42L18 36C24 44 36 44 46 34Z", "#f4a53a") + c(38, 32, 2.4, "#2a2230");
      if (k === "b") q += p("M0 20C20 8 44 8 64 20V34C44 22 20 22 0 34Z", "#a9713f") + ln("M8 20v-10M24 13v-10M40 13v-10M56 20v-10", "#7a4f2a", 4);
      if (k === "s") q += ln("M32 50V30", "#3f7a4e", 5) + p("M32 36C16 22 12 34 12 38C20 44 28 42 32 36ZM32 32C46 16 52 28 52 32C44 40 36 38 32 32Z", "#d3f0a8");
      if (k === "t") q += p("M28 58L30 38H36L38 58Z", "#7a5a3c") + c(32, 26, 21, "#3f8a57") + c(26, 20, 13, "#5daa6f");
      if (k === "r") q += p("M8 50L18 22L34 12L52 26L58 50Z", "#c9c1b8") + p("M34 12L52 26L58 50H36Z", "#8d847c");
      if (k === "h" || k === "k") q += p("M12 32h40v26h-40Z", "#fff1d6") + p("M6 34L32 10L58 34Z", "#d9594f") + p("M32 10L58 34H36Z", "#b5433b") + p("M27 42h11v16h-11Z", "#7a5a3c");
      if (k === "k") q += c(50, 50, 6, "#f0b04e") + p("M43 64c0 -10 14 -10 14 0Z", "#4f97cb");
      if (k === "c") q += ln("M10 16h44M10 32h44M10 48h44", "#8fbf5a", 8, ' stroke-dasharray="6 9"');
      if (k === "x") q += p("M20 60V16h24v44Z", "#cfc6e6") + p("M32 16h12v44H32Z", "#a59ac9") + p("M16 18L32 2L48 18Z", "#6a63c0") + c(32, 32, 5, "#ffd45e");
      s += o + (q ? g("translate(" + x + " " + y + ")", q) : "");
    }
    return '<svg class="wd" viewBox="0 0 640 384" aria-hidden="true">' + s + "</svg>";
  }
  function res(k) {
    var s = k === "seed" ? p("M0 26C-22 12 -20 -20 0 -30C20 -20 22 12 0 26Z", "#b5714b") + p("M0 26C22 12 20 -20 0 -30Z", "#8f5433") + ln("M0 -28C2 -42 12 -46 20 -44", "#7fbf62", 6) : k === "water" ? p("M0 -40C14 -16 26 -4 26 10C26 26 14 34 0 34C-14 34 -26 26 -26 10C-26 -4 -14 -16 0 -40Z", "#5fb6dc") + p("M0 -40C14 -16 26 -4 26 10C26 26 14 34 0 34Z", "#3f96c0") + el(-11, 10, 5, 9, "#d6f3fd") : p("M-34 28L-26 -8L-4 -28L20 -14L34 28Z", "#c9c1b8") + p("M-4 -28L20 -14L34 28H4Z", "#8d847c");
    return '<svg viewBox="-50 -50 100 90" aria-hidden="true">' + s + "</svg>";
  }
  R.QA = { creature: creature, gift: giftIcon, GIFT: GIFT, PAL: PAL, egg: egg, panel: panel, butterfly: butterfly, garden: garden, world: world, res: res, HERO: HERO };
})(typeof window !== "undefined" ? window : globalThis);

"use strict";
// 外框款式：跟櫃台擴充功能 src/features/looks.js 同一份畫法，改一邊要改兩邊
window.LOOKS = (function () {
    "use strict";
    var L = [null,
        { name: "霧銀", m: ["#8f98a6", "#d5dce5", "#c3ccd8", "#a3adbc", "#dde3ea", "#8f98a6"], f: "#9aa5b6", ff: "#e4e9f0", tx: "#ffffff", sh: "#2b3342" },
        { name: "玫瑰金", m: ["#b9877b", "#ecc6b9", "#e2b3a5", "#cf9d90", "#f0cfc4", "#b9877b"], f: "#c4948a", ff: "#f6e2da", tx: "#fff6f1", sh: "#4a2c2b" },
        { name: "星夜", m: ["#161a2b", "#3a4266", "#c9b27a", "#20263f", "#4a527a", "#161a2b"], f: "#3d466b", ff: "#c7cde2", tx: "#f0e2b8", sh: "#0b0e1c", star: "#d9bb72" },
        { name: "流光", m: ["#f3a9d0", "#b9a5f5", "#8fd0f5", "#a5f0dc", "#f7e3a5", "#f3a9d0"], f: "#a08fe0", ff: "#e6e2fb", tx: "#ffffff", sh: "#3b3266" },
        { name: "香檳金", m: ["#a8854a", "#ecd6a2", "#d9b870", "#c09a58", "#f0dfb4", "#a8854a"], f: "#b8965a", ff: "#f7edd3", tx: "#fff3d2", sh: "#3a2c18", star: "#c9a257" }];
    var id = 0;
    var hex = function (c) { return [1, 3, 5].map(function (i) { return parseInt(c.slice(i, i + 2), 16); }); };
    var mix = function (a, b, t) { a = hex(a); b = hex(b); return "#" + a.map(function (v, i) { return ("0" + Math.round(v + (b[i] - v) * t).toString(16)).slice(-2); }).join(""); };
    var at = function (r, a) { return (Math.cos(a) * r).toFixed(2) + " " + (Math.sin(a) * r).toFixed(2); };
    function ring(m, r, w) {
        var s = "";
        var N = 72;
        for (var i = 0; i < N; i++) {
            var a = i / N * 2 * Math.PI - 2.2, b = a + 2 * Math.PI / N + 0.02, t = i / N * (m.length - 1), k = Math.floor(t);
            s += '<path d="M' + at(r, a) + "A" + r + " " + r + " 0 0 1 " + at(r, b) + '" stroke="' + mix(m[k], m[k + 1], t - k) + '" stroke-width="' + w + '" fill="none"/>';
        }
        return s;
    }
    function wing(F, lv) {
        var s = "";
        var N = 8, rad = Math.PI / 180;
        var _loop_1 = function (i) {
            var q = i / (N - 1), a = (66 - q * 62) * rad, x = Math.cos(a) * 105, y = Math.sin(a) * 105, len = 20 + q * 50, d = a - (52 + q * 30) * rad, c = Math.cos(d), z = Math.sin(d);
            var p = function (u, v) { return (x + c * len * u - z * len * v).toFixed(1) + " " + (y + z * len * u + c * len * v).toFixed(1); };
            s += '<path d="M' + p(0, 0) + "Q" + p(0.35, 0.2) + " " + p(1, 0) + "Q" + p(0.5, -0.05) + " " + p(0, 0) + 'Z" fill="' + F.ff + '" fill-opacity=".75" stroke="' + F.f + '" stroke-width="1.1" stroke-linejoin="round"/>';
        };
        for (var i = 0; i < [0, 3, 5, 8][Math.min(3, lv)]; i++) {
            _loop_1(i);
        }
        return s ? s + '<g transform="scale(-1 1)">' + s + "</g>" : "";
    }
    var star = function (r, deg, z, col) { var a = deg * Math.PI / 180, x = Math.sin(a) * r, y = -Math.cos(a) * r, P = function (u, v) { return (x + u).toFixed(1) + " " + (y + v).toFixed(1); }; return '<path d="M' + P(0, -z) + "Q" + P(0, 0) + " " + P(z, 0) + "Q" + P(0, 0) + " " + P(0, z) + "Q" + P(0, 0) + " " + P(-z, 0) + "Q" + P(0, 0) + " " + P(0, -z) + 'Z" fill="' + col + '"/>'; };
    // 畫布跟原本的翅膀同一個（±140，外框外緣半徑 100），對位和縮放沿用同一套
    function svg(n, tier, wings) {
        var F = L[n];
        if (!F)
            return "";
        var u = "qypl" + (++id), sc = F.star || F.f;
        var s = '<defs><clipPath id="' + u + '"><circle r="94"/></clipPath><linearGradient id="' + u + 's" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + F.sh + '" stop-opacity="0"/><stop offset=".5" stop-color="' + F.sh + '" stop-opacity=".66"/><stop offset="1" stop-color="' + F.sh + '" stop-opacity=".9"/></linearGradient></defs>';
        s += wing(F, wings || 0) + '<rect class="qyp-look-shade" x="-100" y="16" width="200" height="84" clip-path="url(#' + u + ')" fill="url(#' + u + 's)"/>';
        s += '<circle r="94.6" fill="none" stroke="#fff" stroke-width="4"/>' + ring(F.m, 99, 5);
        if (tier >= 1)
            s += '<circle r="104.5" fill="none" stroke="' + F.f + '" stroke-width="1"/>'; // 書頁旅人：多一圈細線
        if (tier >= 2)
            s += star(104.5, 0, 9, sc); // 文字騎士：頂上一顆星
        if (tier >= 3)
            s += star(104.5, 20, 5, sc) + star(104.5, -20, 5, sc); // 閱讀聖騎士：三顆
        if (tier >= 4)
            s += star(104.5, 36, 3.6, sc) + star(104.5, -36, 3.6, sc) + '<circle r="109" fill="none" stroke="' + F.f + '" stroke-width=".8" stroke-dasharray="1.5 5"/>'; // 萬卷之主：五顆＋點線
        return '<svg class="qyp-wings qyp-look-svg" viewBox="-140 -140 280 280" aria-hidden="true">' + s + "</svg>";
    }
    return { LIST: L, svg: svg };
})();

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
