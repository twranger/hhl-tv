// 書寵的成長（測試版）：蛋 → 孵化 → 長大選可愛或帥氣 → 轉職。每借一本就前進一點，借的書決定蛋的花紋、誰來敲門、能轉什麼職。
// 只用 ES5。這一頁用按鈕假裝借書，不連雲端、不記錄。
(function () {
  "use strict";
  var HATCH = 5, GROW = 10, JOB = 15, NEED = 3;       // 測試用的本數，正式的要看全校實際借書量再定
  // 四類書：名稱、蛋的代號、會吸引誰、職業
  var T = {
    s: { n: "故|ㄍㄨˋ 事|ㄕˋ", p: ["caoxiao", "bibi"], j: "說|ㄕㄨㄛ 書|ㄕㄨ 人|ㄖㄣˊ" },
    n: { n: "自|ㄗˋ 然|ㄖㄢˊ", p: ["shuizhi", "meng"], j: "博|ㄅㄛˊ 物|ㄨˋ 學|ㄒㄩㄝˊ 家|ㄐㄧㄚ" },
    h: { n: "歷|ㄌㄧˋ 史|ㄕˇ 地|ㄉㄧˋ 理|ㄌㄧˇ", p: ["xiniu", "jing"], j: "時|ㄕˊ 空|ㄎㄨㄥ 旅|ㄌㄩˇ 人|ㄖㄣˊ" },
    a: { n: "藝|ㄧˋ 術|ㄕㄨˋ 生|ㄕㄥ 活|ㄏㄨㄛˊ", p: ["pilu", "shihu"], j: "巧|ㄑㄧㄠˇ 手|ㄕㄡˇ 工|ㄍㄨㄥ 匠|ㄐㄧㄤˋ" }
  }, KEY = ["s", "n", "h", "a"], C, tot, pet, look, job, guest, last, lock = false;
  var CRACK = [[0, 47], [14.6, 48.3], [24.6, 52], [29.2, 46.3], [36.7, 53.3], [42.9, 47], [49.6, 54.6], [55.8, 47.5], [62.5, 53.8], [69.2, 47], [75.4, 52], [85.4, 47.5], [100, 47]];
  function K() { return window.PET; }
  function reset() { C = { s: 0, n: 0, h: 0, a: 0 }; tot = 0; pet = look = job = last = null; guest = Math.floor(Math.random() * 8); lock = false; }
  // 借最多的一類；一樣多就看最近借的那一本
  function top() { return KEY.slice().sort(function (x, y) { return C[y] - C[x] || (y === last) - (x === last); })[0]; }
  function egg() { return tot === 0 ? "egg-0" : "egg" + top() + "-" + (C[top()] >= 3 ? 2 : 1); }
  function pic(n, c) { return '<img src="p/' + n + ".png" + K().V + '" alt=""' + (c ? ' class="' + c + '"' : "") + ">"; }
  function poly(up) { return "polygon(" + (up ? "0 0,100% 0," : "0 100%,100% 100%,") + CRACK.slice().reverse().map(function (p) { return p[0] + "% " + p[1] + "%"; }).join(",") + ")"; }
  function find(id) { return K().P.filter(function (p) { return p[0] === id; })[0]; }
  function books() {
    return '<p class="ask">測試：假裝借一本</p><div class="books">' + KEY.map(function (k) { return '<button data-b="' + k + '">' + pic("egg" + k + "-2") + "<span>" + K().Z(T[k].n) + "</span></button>"; }).join("") + "</div>";
  }
  function left(n, what) { return '<p class="left">' + K().Z("再|ㄗㄞˋ 借|ㄐㄧㄝˋ " + n + " 本|ㄅㄣˇ " + what) + "</p>"; }
  function page(stage, h, body) {
    K().show('<div class="end">' + stage + '<div class="side"><h1 tabindex="-1">' + K().Z(h) + "</h1>" + body + '</div></div><p class="foot">測試版，不會記錄。<br><button class="txt" data-go="again">從頭再來一次</button><button class="txt" data-go="all">直接看八隻</button></p>');
    K().on("[data-b]", function (b) { borrow(b.getAttribute("data-b")); });
    K().on("[data-go]", function (b) { if (b.getAttribute("data-go") === "all") K().list(); else start(); });
  }
  function start() { reset(); eggPage(""); }
  function eggPage(cls) {
    var ready = tot >= HATCH;
    page('<div class="stage"><span class="floor"></span><span class="in">' + (ready ? '<span class="shell shake"><i class="lo">' + pic(egg()) + '</i><i class="up">' + pic(egg()) + "</i></span>" : pic(egg(), "egg " + cls)) + "</span></div>",
      ready ? "蛋|ㄉㄢˋ 裂|ㄌㄧㄝˋ 開|ㄎㄞ 了|ㄌㄜ˙" : "你|ㄋㄧˇ 的|ㄉㄜ˙ 蛋|ㄉㄢˋ",
      ready ? '<p class="left">' + K().Z("好|ㄏㄠˇ 像|ㄒㄧㄤˋ 有|ㄧㄡˇ 人|ㄖㄣˊ 在|ㄗㄞˋ 敲|ㄑㄧㄠ 門|ㄇㄣˊ") + '</p><button class="go" id="who">' + K().Z("看|ㄎㄢˋ 看|ㄎㄢˋ 是|ㄕˋ 誰|ㄕㄟˊ") + "</button>" : left(HATCH - tot, "就|ㄐㄧㄡˋ 會|ㄏㄨㄟˋ 孵|ㄈㄨ 出|ㄔㄨ 來|ㄌㄞˊ") + books());
    if (ready) { var s = K().app.querySelector(".shell"); [["i.up", true], ["i.lo", false]].forEach(function (x) { var e = s.querySelector(x[0]); e.style.webkitClipPath = e.style.clipPath = poly(x[1]); }); K().on("#who", knock); }
  }
  function borrow(k) {
    if (lock) return; C[k]++; tot++; last = k;
    if (!pet) eggPage("bump"); else if (!look) { if (tot >= GROW) choose(); else baby(true); } else adult(true);
  }
  // 誰在敲門：借最多的那一類兩隻，加一位別類的客人。不抽籤，三隻自己選一隻
  function knock() {
    var l = T[top()].p.slice(), all = K().P.map(function (p) { return p[0]; }), g = guest; while (l.indexOf(all[g]) >= 0) g = (g + 1) % 8; l.push(all[g]);
    K().show('<div class="top"><h1 tabindex="-1">' + K().Z("誰|ㄕㄟˊ 在|ㄗㄞˋ 敲|ㄑㄧㄠ 門|ㄇㄣˊ ？") + '</h1></div><p class="fact">你最常借' + K().plain(T[top()].n) + '書，牠們聽見就來了。選一隻，牠會跟著你。</p><div class="three">' + l.map(function (id) { return '<button data-i="' + id + '" aria-label="' + K().plain(find(id)[1]) + '">' + pic(id + "-a", "dark") + "<b>" + K().Z(find(id)[1]) + "</b></button>"; }).join("") + "</div>");
    K().on(".three button", function (b) { pet = find(b.getAttribute("data-i")); hatch(); });
  }
  function hatch() {
    lock = true; baby(false, true); var s = K().app.querySelector(".shell"); [["i.up", true], ["i.lo", false]].forEach(function (x) { var e = s.querySelector(x[0]); e.style.webkitClipPath = e.style.clipPath = poly(x[1]); });
    setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); lock = false; }, 1900);
  }
  function box(k, small) { return '<button class="stage" aria-label="摸摸' + K().plain(pet[1]) + '"><span class="floor"' + ((k === "a" ? pet[2] : pet[3]) ? " hidden" : "") + '></span><span class="in' + (small ? " small" : "") + '">' + K().rigged(pet, k) + "</span>"; }
  function touch() { K().pets(pet); K().on(".stage", function () { RIG.poke(); }); }
  function baby(joy, born) {
    page(box("a", true) + (born ? '<span class="in"><span class="shell open"><i class="lo">' + pic(egg()) + '</i><i class="up">' + pic(egg()) + "</i></span></span>" : "") + "</button>", pet[1], '<p class="kind">' + K().Z("小|ㄒㄧㄠˇ 時|ㄕˊ 候|ㄏㄡˋ") + "</p>" + left(GROW - tot, "就|ㄐㄧㄡˋ 會|ㄏㄨㄟˋ 長|ㄓㄤˇ 大|ㄉㄚˋ") + books());
    touch(); if (joy) setTimeout(function () { RIG.poke(); }, 250);
  }
  function choose() {
    var p = pet; K().show('<div class="top"><h1 tabindex="-1">' + K().Z(p[1] + " 要|ㄧㄠˋ 長|ㄓㄤˇ 大|ㄉㄚˋ 了|ㄌㄜ˙") + '</h1></div><p class="fact">你來決定牠變成什麼樣子，以後也可以換。</p><div class="two">' + ["a", "b"].map(function (k) { return '<div class="pick">' + K().rigged(p, k) + "<h2>" + K().Z(p[k === "a" ? 6 : 7]) + '</h2><button class="go" data-k="' + k + '">' + K().Z("我|ㄨㄛˇ 要|ㄧㄠˋ " + (k === "a" ? "可|ㄎㄜˇ 愛|ㄞˋ" : "帥|ㄕㄨㄞˋ 氣|ㄑㄧˋ") + " 的|ㄉㄜ˙") + "</button></div>"; }).join("") + "</div>");
    K().pets(p); K().on(".go", function (b) { look = b.getAttribute("data-k"); adult(true); });
  }
  function adult(joy) {
    var can = tot >= JOB;
    page(box(look) + "</button>", pet[look === "a" ? 6 : 7], (job ? '<p class="job">' + K().Z(T[job].j) + "</p>" : "") + '<p class="kind">' + K().Z(pet[1]) + "</p>" + (can ? '<button class="go" id="job">' + K().Z(job ? "換|ㄏㄨㄢˋ 職|ㄓˊ 業|ㄧㄝˋ" : "可|ㄎㄜˇ 以|ㄧˇ 轉|ㄓㄨㄢˇ 職|ㄓˊ 了|ㄌㄜ˙") + "</button>" : left(JOB - tot, "可|ㄎㄜˇ 以|ㄧˇ 轉|ㄓㄨㄢˇ 職|ㄓˊ")) + books());
    touch(); if (joy) setTimeout(function () { RIG.poke(); }, 250); K().on("#job", jobs);
  }
  function jobs() {
    K().show('<div class="top"><h1 tabindex="-1">' + K().Z("牠|ㄊㄚ 想|ㄒㄧㄤˇ 當|ㄉㄤ 什|ㄕㄣˊ 麼|ㄇㄜ˙ ？") + '</h1><button class="sub">' + K().Z("先|ㄒㄧㄢ 不|ㄅㄨˊ 要|ㄧㄠˋ") + '</button></div><p class="fact">每一種職業，都要那一類的書借滿 ' + NEED + ' 本。</p><div class="jobs">' + KEY.map(function (k) {
      var n = NEED - C[k]; return "<button data-j=\"" + k + '"' + (n > 0 ? " disabled" : "") + ">" + pic("egg" + k + "-2") + "<b>" + K().Z(T[k].j) + "</b><em>" + (n > 0 ? "再借 " + n + " 本" + K().plain(T[k].n) : job === k ? "現在的職業" : "可以轉職") + "</em></button>"; }).join("") + "</div>");
    K().on("[data-j]", function (b) { job = b.getAttribute("data-j"); adult(true); }); K().on(".sub", function () { adult(false); });
  }
  window.EGG = { start: start };
})();
