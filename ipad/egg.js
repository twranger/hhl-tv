// 書寵的成長（測試版）：蛋 → 孵化 → 長大選可愛或帥氣 → 轉職。每借一本就前進一點。
// 規則一句話：借的書決定屬性，學生自己選動物。屬性在孵化那一刻定下來，跟著牠一輩子；職業看後來借的書，隨時可以換。
// 屬性只是樣子不同，沒有強弱，也不比大小。
// 只用 ES5。這一頁用按鈕假裝借書，不連雲端、不記錄。
(function () {
  "use strict";
  var HATCH = 5, GROW = 10, JOB = 15, NEED = 3;       // 測試用的本數，正式的要看全校實際借書量再定
  // 四類書：名稱、屬性、職業、孵化時說的話
  var T = {
    s: { n: "故|ㄍㄨˋ 事|ㄕˋ", e: "星|ㄒㄧㄥ 光|ㄍㄨㄤ", j: "說|ㄕㄨㄛ 書|ㄕㄨ 人|ㄖㄣˊ" },
    n: { n: "自|ㄗˋ 然|ㄖㄢˊ", e: "草|ㄘㄠˇ 木|ㄇㄨˋ", j: "博|ㄅㄛˊ 物|ㄨˋ 學|ㄒㄩㄝˊ 家|ㄐㄧㄚ" },
    h: { n: "歷|ㄌㄧˋ 史|ㄕˇ 地|ㄉㄧˋ 理|ㄌㄧˇ", e: "大|ㄉㄚˋ 地|ㄉㄧˋ", j: "時|ㄕˊ 空|ㄎㄨㄥ 旅|ㄌㄩˇ 人|ㄖㄣˊ" },
    a: { n: "藝|ㄧˋ 術|ㄕㄨˋ 生|ㄕㄥ 活|ㄏㄨㄛˊ", e: "彩|ㄘㄞˇ 虹|ㄏㄨㄥˊ", j: "巧|ㄑㄧㄠˇ 手|ㄕㄡˇ 工|ㄍㄨㄥ 匠|ㄐㄧㄤˋ" }
  }, KEY = ["s", "n", "h", "a"], C, tot, pet, look, job, elem, last, lock = false;
  var CRACK = [[0, 47], [14.6, 48.3], [24.6, 52], [29.2, 46.3], [36.7, 53.3], [42.9, 47], [49.6, 54.6], [55.8, 47.5], [62.5, 53.8], [69.2, 47], [75.4, 52], [85.4, 47.5], [100, 47]];
  function K() { return window.PET; }
  function reset() { C = { s: 0, n: 0, h: 0, a: 0 }; tot = 0; pet = look = job = elem = last = null; lock = false; }
  // 全校借的書六成是故事書，只比本數的話七成多的蛋都會是星光（114 上學期試算）。所以少見的書力量比較大：
  // 故事 1、自然 3、藝術生活 4、史地 6，試算後星光約一半，其他三種各一到兩成。一樣大就看最近借的那一本
  var W = { s: 1, n: 3, a: 4, h: 6 };
  function top() { return KEY.slice().sort(function (x, y) { return C[y] * W[y] - C[x] * W[x] || (y === last) - (x === last); })[0]; }
  function egg() { return tot === 0 ? "egg-0" : "egg" + top() + "-" + (tot >= 3 ? 2 : 1); }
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
  // 誰在敲門：八隻都來，學生自己選，不抽籤
  function knock() {
    elem = top();
    K().show('<div class="top"><h1 tabindex="-1">' + K().Z("誰|ㄕㄟˊ 在|ㄗㄞˋ 敲|ㄑㄧㄠ 門|ㄇㄣˊ ？") + '</h1></div><p class="fact">蛋吸收了' + K().plain(T[elem].n) + '書的力量，牠會帶著<b class="el-' + elem + '">' + K().plain(T[elem].e) + '屬性</b>出生。選一隻，牠會跟著你。</p><div class="all knock">' + K().P.map(function (p) { return '<button data-i="' + p[0] + '" aria-label="' + K().plain(p[1]) + '">' + pic(p[0] + "-a", "dark") + "<b>" + K().Z(p[1]) + "</b></button>"; }).join("") + "</div>");
    K().on(".knock button", function (b) { pet = find(b.getAttribute("data-i")); hatch(); });
  }
  // 屬性的光點：幾個小圖案慢慢飄，只動 transform 和 opacity，飄三輪就停；摸一下再飄一次
  function fx() { var h = "", X = [6, 20, 33, 47, 58, 72, 84, 93, 13, 66], i; for (i = 0; i < 10; i++) h += '<i style="left:' + X[i] + "%;-webkit-animation-delay:" + (-i * 0.83) + "s;animation-delay:" + (-i * 0.83) + "s;width:" + (22 + i * 7 % 17) + "px;height:" + (22 + i * 7 % 17) + 'px"></i>'; return '<span class="fx fx-' + elem + '" aria-hidden="true">' + h + "</span>"; }
  function tag() { return '<p class="tag el-' + elem + '">' + K().Z(T[elem].e + " 屬|ㄕㄨˇ 性|ㄒㄧㄥˋ") + "</p>"; }
  function hatch() {
    lock = true; baby(false, true); var s = K().app.querySelector(".shell"); [["i.up", true], ["i.lo", false]].forEach(function (x) { var e = s.querySelector(x[0]); e.style.webkitClipPath = e.style.clipPath = poly(x[1]); });
    setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); lock = false; }, 1900);
  }
  function box(k, small) { return '<button class="stage" aria-label="摸摸' + K().plain(pet[1]) + '"><span class="floor"' + ((k === "a" ? pet[2] : pet[3]) ? " hidden" : "") + '></span><span class="ring ring-' + elem + '"></span>' + fx() + '<span class="in' + (small ? " small" : "") + '">' + K().rigged(pet, k) + "</span>" + (job ? '<img class="gem" src="p/job' + job + "-0.png" + K().V + '" alt="">' : ""); }
  function touch() { K().pets(pet); K().on(".stage", function () { RIG.poke(); var f = K().app.querySelector(".fx"), g = f.cloneNode(true); f.parentNode.replaceChild(g, f); }); }
  function baby(joy, born) {
    page(box("a", true) + (born ? '<span class="in"><span class="shell open"><i class="lo">' + pic(egg()) + '</i><i class="up">' + pic(egg()) + "</i></span></span>" : "") + "</button>", pet[1], '<p class="kind">' + K().Z("小|ㄒㄧㄠˇ 時|ㄕˊ 候|ㄏㄡˋ") + "</p>" + tag() + left(GROW - tot, "就|ㄐㄧㄡˋ 會|ㄏㄨㄟˋ 長|ㄓㄤˇ 大|ㄉㄚˋ") + books());
    touch(); if (joy) setTimeout(function () { RIG.poke(); }, 250);
  }
  function choose() {
    var p = pet; K().show('<div class="top"><h1 tabindex="-1">' + K().Z(p[1] + " 要|ㄧㄠˋ 長|ㄓㄤˇ 大|ㄉㄚˋ 了|ㄌㄜ˙") + '</h1></div><p class="fact">你來決定牠變成什麼樣子，以後也可以換。</p><div class="two">' + ["a", "b"].map(function (k) { return '<div class="pick">' + K().rigged(p, k) + "<h2>" + K().Z(p[k === "a" ? 6 : 7]) + '</h2><button class="go" data-k="' + k + '">' + K().Z("我|ㄨㄛˇ 要|ㄧㄠˋ " + (k === "a" ? "可|ㄎㄜˇ 愛|ㄞˋ" : "帥|ㄕㄨㄞˋ 氣|ㄑㄧˋ") + " 的|ㄉㄜ˙") + "</button></div>"; }).join("") + "</div>");
    K().pets(p); K().on(".go", function (b) { look = b.getAttribute("data-k"); adult(true); });
  }
  function adult(joy) {
    var can = tot >= JOB;
    page(box(look) + "</button>", pet[look === "a" ? 6 : 7], (job ? '<p class="job">' + K().Z(T[job].j) + "</p>" : "") + '<p class="kind">' + K().Z(pet[1]) + "</p>" + tag() + (can ? '<button class="go" id="job">' + K().Z(job ? "換|ㄏㄨㄢˋ 職|ㄓˊ 業|ㄧㄝˋ" : "可|ㄎㄜˇ 以|ㄧˇ 轉|ㄓㄨㄢˇ 職|ㄓˊ 了|ㄌㄜ˙") + "</button>" : left(JOB - tot, "可|ㄎㄜˇ 以|ㄧˇ 轉|ㄓㄨㄢˇ 職|ㄓˊ")) + books());
    touch(); if (joy) setTimeout(function () { RIG.poke(); }, 250); K().on("#job", jobs);
  }
  function jobs() {
    K().show('<div class="top"><h1 tabindex="-1">' + K().Z("牠|ㄊㄚ 想|ㄒㄧㄤˇ 當|ㄉㄤ 什|ㄕㄣˊ 麼|ㄇㄜ˙ ？") + '</h1><button class="sub">' + K().Z("先|ㄒㄧㄢ 不|ㄅㄨˊ 要|ㄧㄠˋ") + '</button></div><p class="fact">每一種職業，都要那一類的書借滿 ' + NEED + ' 本。</p><div class="jobs">' + KEY.map(function (k) {
      var n = NEED - C[k]; return "<button data-j=\"" + k + '"' + (n > 0 ? " disabled" : "") + ">" + pic("job" + k + "-0") + "<b>" + K().Z(T[k].j) + "</b><em>" + (n > 0 ? "再借 " + n + " 本" + K().plain(T[k].n) : job === k ? "現在的職業" : "可以轉職") + "</em></button>"; }).join("") + "</div>");
    K().on("[data-j]", function (b) { job = b.getAttribute("data-j"); adult(true); }); K().on(".sub", function () { adult(false); });
  }
  window.EGG = { start: start };
})();
