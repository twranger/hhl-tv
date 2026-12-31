// 這個檔案由 ipad-lab/build-live.py 產生，不要直接改
// 書寵的成長（測試版）：蛋 → 幼年 → 成長 → 完全體。每借一本就前進一點，要不要進化由學生決定。
// 規則一句話：借的書決定屬性，學生自己選動物。屬性在孵化那一刻定下來，跟著牠一輩子；沒有強弱，也不比大小。
// 職業是學生自己的，不是書寵的：九類書各讀幾本，就有哪些職業可以選。
// 只用 ES5。這一頁用按鈕假裝借書，不連雲端、不記錄。
(function () {
  "use strict";
  var V = null, SHOW = 3;
  var HATCH = 5, NEED = [0, 30, 50];       // 測試用的本數：孵化、第二型態、第三型態。老師 12-29 提議正式用 5／30／50，跨學年累計；同意雲端多記動物、屬性、型態、職業、九類各幾本（不含姓名座號證號）
  // 四種屬性：名稱、孵化時說的話
  var T = {
    s: { n: "故事", e: "星|ㄒㄧㄥ 光|ㄍㄨㄤ" }, n: { n: "自然", e: "草|ㄘㄠˇ 木|ㄇㄨˋ" }, h: { n: "歷史地理", e: "大|ㄉㄚˋ 地|ㄉㄧˋ" }, a: { n: "藝術生活", e: "彩|ㄘㄞˇ 虹|ㄏㄨㄥˊ" }
  };
  // 中文圖書分類法十大類，6 和 7 合成史地，共九類，剛好九種職業。d 書背號碼、n 類名、j 職業、e 算哪種屬性、g 寶物圖、l 三級各要幾本
  // 門檻依每類的書多不多分三組（12-29 用 114 學年借閱紀錄試算）：語文三千種書、宗教只有二十一種，不能用同一個標準
  var B = [
    { d: "0", n: "總|ㄗㄨㄥˇ 類|ㄌㄟˋ", j: "萬|ㄨㄢˋ 鑰|ㄧㄠˋ 智|ㄓˋ 者|ㄓㄜˇ", e: "a", g: "jobz", l: [1, 3, 8] },
    { d: "1", n: "哲|ㄓㄜˊ 學|ㄒㄩㄝˊ", j: "提|ㄊㄧˊ 燈|ㄉㄥ 賢|ㄒㄧㄢˊ 者|ㄓㄜˇ", e: "a", g: "jobp", l: [1, 3, 8] },
    { d: "2", n: "宗|ㄗㄨㄥ 教|ㄐㄧㄠˋ", j: "雲|ㄩㄣˊ 鈴|ㄌㄧㄥˊ 使|ㄕˇ 者|ㄓㄜˇ", e: "a", g: "jobm", l: [1, 3, 8] },
    { d: "3", n: "科|ㄎㄜ 學|ㄒㄩㄝˊ", j: "秘|ㄇㄧˋ 境|ㄐㄧㄥˋ 博|ㄅㄛˊ 物|ㄨˋ 家|ㄐㄧㄚ", e: "n", g: "jobn", l: [3, 10, 30] },
    { d: "4", n: "應|ㄧㄥˋ 用|ㄩㄥˋ", j: "齒|ㄔˇ 輪|ㄌㄨㄣˊ 發|ㄈㄚ 明|ㄇㄧㄥˊ 家|ㄐㄧㄚ", e: "a", g: "jobe", l: [2, 6, 15] },
    { d: "5", n: "社|ㄕㄜˋ 會|ㄏㄨㄟˋ", j: "天|ㄊㄧㄢ 平|ㄆㄧㄥˊ 騎|ㄑㄧˊ 士|ㄕˋ", e: "a", g: "jobl", l: [2, 6, 15] },
    { d: "67", n: "史|ㄕˇ 地|ㄉㄧˋ", j: "時|ㄕˊ 空|ㄎㄨㄥ 旅|ㄌㄩˇ 人|ㄖㄣˊ", e: "h", g: "jobh", l: [2, 6, 15] },
    { d: "8", n: "語|ㄩˇ 文|ㄨㄣˊ", j: "星|ㄒㄧㄥ 羽|ㄩˇ 說|ㄕㄨㄛ 書|ㄕㄨ 人|ㄖㄣˊ", e: "s", g: "jobs", l: [5, 20, 50] },
    { d: "9", n: "藝|ㄧˋ 術|ㄕㄨˋ", j: "幻|ㄏㄨㄢˋ 彩|ㄘㄞˇ 工|ㄍㄨㄥ 匠|ㄐㄧㄤˋ", e: "a", g: "joba", l: [2, 6, 15] },
    { d: "★", n: "", j: "館|ㄍㄨㄢˇ 長|ㄓㄤˇ", e: "", g: "jobk", l: null }          // 隱藏職業：九種都有見習以上；九種都到大師，館長也是大師
  ], LV = ["", "見|ㄐㄧㄢˋ 習|ㄒㄧˊ", "高|ㄍㄠ 手|ㄕㄡˇ", "大|ㄉㄚˋ 師|ㄕ"], HAVE = "jobz jobp jobm jobn jobe jobl jobh jobs joba jobk";
  var KEY = ["s", "n", "h", "a"], C, D, base, M, tot, pet, st, skip, job, elem, last, lock = false;      // C 九類累計、D 這顆蛋以後的九類、base 前面幾隻用掉的本數、M 養大的書寵
  var CRACK = [[0, 47], [14.6, 48.3], [24.6, 52], [29.2, 46.3], [36.7, 53.3], [42.9, 47], [49.6, 54.6], [55.8, 47.5], [62.5, 53.8], [69.2, 47], [75.4, 52], [85.4, 47.5], [100, 47]];
  function K() { return window.PET; }
  function reset() { C = [0, 0, 0, 0, 0, 0, 0, 0, 0]; D = C.slice(); tot = base = 0; M = []; window.SHOP.reset(); pet = elem = last = null; st = 0; skip = false; job = -1; lock = false; }
  // 全校借的書六成是故事書，只比本數的話七成多的蛋都會是星光（114 上學期試算）。所以少見的書力量比較大：
  // 故事 1、自然 3、藝術生活 4、史地 6，試算後星光約一半，其他三種各一到兩成。一樣大就看最近借的那一本
  var W = { s: 1, n: 3, a: 4, h: 6 };
  function top() { return V ? V.e : KEY.slice().sort(function (x, y) { return sum(y) * W[y] - sum(x) * W[x] || (y === last) - (x === last); })[0]; }
  function sum(e) { return B.reduce(function (t, b, i) { return t + (b.e === e ? D[i] : 0); }, 0); }
  function level(i) { if (i === 9) return Math.min.apply(null, C.map(function (c, k) { return level(k); })); var l = B[i].l; return C[i] >= l[2] ? 3 : C[i] >= l[1] ? 2 : C[i] >= l[0] ? 1 : 0; }
  function gem(i, lv, c) { var b = B[i]; return '<span class="g lv' + lv + (c ? " " + c : "") + '">' + (HAVE.indexOf(b.g) >= 0 ? '<img src="p/' + b.g + "-0.png" + K().V + '" alt="">' : "<u>" + b.d + "</u>") + "</span>"; }
  function egg() { var n = tot - base; return n === 0 ? "egg-0" : "egg" + top() + "-" + (n >= 3 ? 2 : 1); }
  function pic(n, c) { return '<img src="p/' + n + ".png" + K().V + '" alt=""' + (c ? ' class="' + c + '"' : "") + ">"; }
  function poly(up) { return "polygon(" + (up ? "0 0,100% 0," : "0 100%,100% 100%,") + CRACK.slice().reverse().map(function (p) { return p[0] + "% " + p[1] + "%"; }).join(",") + ")"; }
  function find(id) { return K().P.filter(function (p) { return p[0] === id; })[0]; }
  function books() { return ""; }
  // 今天借的書要帶回家過一夜才算（老師 12-31）：先扣掉在等的本數，另外寫一行說明
  function wait() { return V && V.w || 0; }
  function slept() { return wait() ? '<p class="fact slept">今天借了 ' + wait() + " 本，帶回家睡一晚，明天就算進去。</p>" : ""; }
  function left(n, what, soon) { n -= wait(); return '<p class="left">' + K().Z(n > 0 ? "再|ㄗㄞˋ 借|ㄐㄧㄝˋ " + n + " 本|ㄅㄣˇ " + what : "明|ㄇㄧㄥˊ 天|ㄊㄧㄢ " + soon) + "</p>"; }
  function page(stage, h, body) {
    K().show('<div class="end">' + stage.replace(/<\/(button|div)>$/, purse() + "</$1>") + '<div class="side"><h1 tabindex="-1">' + K().Z(h) + "</h1>" + body + '<button class="sub bye" data-a="bye">' + K().Z("換|ㄏㄨㄢˋ 下|ㄒㄧㄚˋ 一|ㄧˊ 位|ㄨㄟˋ") + "</button></div></div>");
    K().on("#job", jobs);
  }
  // 我有幾枚：跟按鈕上「要花幾枚」分開寫（老師 12-31：學生看不出自己有多少）
  function purse() { var n = coins(); return tot ? '<span class="havec">' + K().Z("我|ㄨㄛˇ 有|ㄧㄡˇ") + window.SHOP.price(n) + K().Z("枚|ㄇㄟˊ 書|ㄕㄨ 幣|ㄅㄧˋ") + "</span>" : ""; }
  // 雲端給的樣子：本數、九類、動物、買過的東西
  function load(v) { V = v; C = v.c; tot = v.tot; base = v.tot - v.n; pet = v.p ? find(v.p) : null; st = v.s; elem = v.p ? v.e : null; M = v.m.map(function (o) { return { p: find(o.p), st: o.s, e: o.e }; }); job = v.job; window.SHOP.load(v.own, v.on, v.tot - v.coins); }
  function start(v) { reset(); load(v); if (!pet) eggPage(""); else if (ready()) evolve(); else home(true); }
  function eggPage(cls) {
    var ready = tot - base >= HATCH;
    page('<div class="stage"><span class="floor"></span><span class="in">' + (ready ? '<span class="shell shake"><i class="lo">' + pic(egg()) + '</i><i class="up">' + pic(egg()) + "</i></span>" : pic(egg(), "egg " + cls)) + "</span></div>",
      ready ? "蛋|ㄉㄢˋ 裂|ㄌㄧㄝˋ 開|ㄎㄞ 了|ㄌㄜ˙" : "你|ㄋㄧˇ 的|ㄉㄜ˙ 蛋|ㄉㄢˋ",
      ready ? '<p class="left">' + K().Z("好|ㄏㄠˇ 像|ㄒㄧㄤˋ 有|ㄧㄡˇ 人|ㄖㄣˊ 在|ㄗㄞˋ 敲|ㄑㄧㄠ 門|ㄇㄣˊ") + '</p><button class="go" id="who">' + K().Z("看|ㄎㄢˋ 看|ㄎㄢˋ 是|ㄕˋ 誰|ㄕㄟˊ") + "</button>" : left(HATCH + base - tot, "就|ㄐㄧㄡˋ 會|ㄏㄨㄟˋ 孵|ㄈㄨ 出|ㄔㄨ 來|ㄌㄞˊ", "就|ㄐㄧㄡˋ 會|ㄏㄨㄟˋ 孵|ㄈㄨ 出|ㄔㄨ 來|ㄌㄞˊ") + slept() + (tot ? '<div class="bar">' + '<button class="sub" id="job">' + K().Z("主|ㄓㄨˇ 人|ㄖㄣˊ 職|ㄓˊ 業|ㄧㄝˋ") + "</button>" + "</div>" : "") + (M.length ? '<div class="bar"><button class="sub" id="mine">' + K().Z("我|ㄨㄛˇ 的|ㄉㄜ˙ 書|ㄕㄨ 寵|ㄔㄨㄥˇ") + "</button></div>" : "") + books()); K().on("#mine", mine);
    if (ready) { var s = K().app.querySelector(".shell"); [["i.up", true], ["i.lo", false]].forEach(function (x) { var e = s.querySelector(x[0]); e.style.webkitClipPath = e.style.clipPath = poly(x[1]); }); K().on("#who", knock); }
  }
  function borrow(k) {
    if (lock) return; var n = 1; C[k] += n; D[k] += n; tot += n; last = B[k].e;
    if (!pet) eggPage("bump"); else if (ready() && !skip) evolve(); else home(true);
  }
  // 誰在敲門：全部都來，學生自己選，不抽籤
  function knock() {
    elem = top();
    K().show('<div class="top"><h1 tabindex="-1">' + K().Z("誰|ㄕㄟˊ 在|ㄗㄞˋ 敲|ㄑㄧㄠ 門|ㄇㄣˊ ？") + '</h1></div><p class="fact">蛋吸收了' + T[elem].n + '書的力量，牠會帶著<b class="el-' + elem + '">' + K().plain(T[elem].e) + '屬性</b>出生。選一隻，牠會跟著你。</p><div class="all knock">' + K().P.map(function (p) { var had = M.length < K().P.length && M.some(function (x) { return x.p === p; }); return '<button data-i="' + p[0] + '"' + (had ? " disabled" : "") + ' aria-label="' + K().plain(p[1]) + (had ? "，已經養過" : "") + '">' + pic(p[0] + "-0", had ? "had" : "dark") + "<b>" + K().Z(p[1]) + "</b>" + (had ? "<em>已經養過</em>" : "") + "</button>"; }).join("") + "</div>");
    K().on(".knock button", function (b) { window.PAD.act({ op: "hatch", p: b.getAttribute("data-i") }, hatch); });
  }
  // 屬性的光點：幾個小圖案慢慢飄，只動 transform 和 opacity，飄三輪就停；摸一下再飄一次
  function fx() { var h = "", X = [6, 20, 33, 47, 58, 72, 84, 93, 13, 66], i; for (i = 0; i < 10; i++) h += '<i style="left:' + X[i] + "%;-webkit-animation-delay:" + (-i * 0.83) + "s;animation-delay:" + (-i * 0.83) + "s;width:" + (22 + i * 7 % 17) + "px;height:" + (22 + i * 7 % 17) + 'px"></i>'; return '<span class="fx fx-' + elem + '" aria-hidden="true">' + h + "</span>"; }
  function tag() { return '<p class="tag el-' + elem + '">' + K().Z(T[elem].e + " 屬|ㄕㄨˇ 性|ㄒㄧㄥˋ") + "</p>"; }
  function hatch() {
    lock = true; home(false, true); var s = K().app.querySelector(".shell"); [["i.up", true], ["i.lo", false]].forEach(function (x) { var e = s.querySelector(x[0]); e.style.webkitClipPath = e.style.clipPath = poly(x[1]); });
    setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); lock = false; }, 1900);
  }
  function held() { return !!K().HOLD[pet[0]]; }
  function ready() { return st < 2 && !held() && tot - base >= NEED[st + 1]; }
  function floor() { var d = window.SHOP.deco(); return '<span class="floor"' + (K().air(pet, st) && !d ? " hidden" : "") + "></span>" + d + window.SHOP.steps(elem) + '<span class="ring ring-' + elem + '"></span>'; }
  function box() { return '<button class="stage" aria-label="摸摸' + K().plain(pet[1]) + '">' + floor() + fx() + '<span class="in">' + K().rigged(pet, st) + "</span>" + window.SHOP.mates() + window.SHOP.toy(); }
  function touch() { K().pets(pet); K().on(".stage", function () { RIG.poke(); var f = K().app.querySelector(".fx"), g = f.cloneNode(true); f.parentNode.replaceChild(g, f); window.SHOP.play(K().app); }); }
  function home(joy, born) {
    var next = held() ? '<p class="left">長大的樣子正在重畫，先陪你玩</p>' : st === 2 ? '<button class="go" id="egg2">' + K().Z("領|ㄌㄧㄥˇ 一|ㄧˋ 顆|ㄎㄜ 新|ㄒㄧㄣ 蛋|ㄉㄢˋ") + "</button>" : ready() ? '<button class="go" id="evo">' + K().Z("進|ㄐㄧㄣˋ 化|ㄏㄨㄚˋ") + "</button>" : left(NEED[st + 1] + base - tot, "可|ㄎㄜˇ 以|ㄧˇ 進|ㄐㄧㄣˋ 化|ㄏㄨㄚˋ", "可|ㄎㄜˇ 以|ㄧˇ 進|ㄐㄧㄣˋ 化|ㄏㄨㄚˋ");
    page(box() + (born ? '<span class="in"><span class="shell open"><i class="lo">' + pic(egg()) + '</i><i class="up">' + pic(egg()) + "</i></span></span>" : "") + "</button>", K().name(pet, st), '<p class="kind">' + (st ? K().Z(pet[1]) + "　" : "") + K().Z(K().AGE[st]) + "</p>" + tag() + next + slept() + bar() + books());
    touch(); bars(); K().on("#egg2", fresh); K().on("#evo", evolve); if (joy) setTimeout(function () { RIG.poke(); }, 250);
  }
  // 商店、換一隻：書寵出生以後才有
  function bar() { return '<div class="bar"><button class="sub" id="shop">' + K().Z("商|ㄕㄤ 店|ㄉㄧㄢˋ") + "</button>" + '<button class="sub" id="job">' + K().Z("主|ㄓㄨˇ 人|ㄖㄣˊ 職|ㄓˊ 業|ㄧㄝˋ") + "</button>" + walkBtn() + (M.length ? '<button class="sub" id="mine">' + K().Z("我|ㄨㄛˇ 的|ㄉㄜ˙ 書|ㄕㄨ 寵|ㄔㄨㄥˇ") + "</button>" : "") + "</div>"; }
  // 花書幣去電視牆：按一下就好，一天一次。排在最前面，牌子有金邊（老師 12-31）
  function go() { window.PAD.act({ op: "show" }, function () { home(false); }); }
  function walkBtn() { var a = K().Z("讓|ㄖㄤˋ 書|ㄕㄨ 寵|ㄔㄨㄥˇ 上|ㄕㄤˋ 電|ㄉㄧㄢˋ 視|ㄕˋ"), n = SHOW - coins(); return V.tv ? '<p class="onair">' + K().Z("牠|ㄊㄚ 上|ㄕㄤˋ 電|ㄉㄧㄢˋ 視|ㄕˋ 了|ㄌㄜ˙") + "</p>" : '<button class="sub" id="tv"' + (n > 0 ? ' disabled aria-label="讓書寵上電視，還差 ' + n + ' 枚書幣"' : "") + ">" + a + '<span class="have">' + (n > 0 ? "還差 " + n + " 枚" : window.SHOP.price(SHOW)) + "</span></button>"; }
  function bars() { K().on("#tv", go); K().on("#shop", shop); K().on("#mine", mine); }
  function coins() { return tot - window.SHOP.spent(); }
  function shop() { window.SHOP.open(box() + "</button>", function () { home(false); }); }
  // 養大一隻就領新蛋。本數接著算：上一隻用掉 NEED[2] 本，多借的算給新蛋
  function keep() { if (pet) M.push({ p: pet, st: st, e: elem }); }
  function fresh() { window.PAD.act({ op: "egg" }, function () { eggPage(""); }); }
  function fresh0() { keep(); base += NEED[2]; pet = null; st = 0; skip = false; elem = null; D = [0, 0, 0, 0, 0, 0, 0, 0, 0]; var n = tot - base, i; for (i = 0; i < 9 && n > 0; i++) if (B[i].e === last) { D[i] = n; n = 0; } eggPage(""); }
  function mine() {
    var L = M.concat(pet ? [{ p: pet, st: st, e: elem }] : []);
    K().show('<div class="top"><h1 tabindex="-1">' + K().Z("我|ㄨㄛˇ 的|ㄉㄜ˙ 書|ㄕㄨ 寵|ㄔㄨㄥˇ") + '</h1><button class="sub">' + K().Z("回|ㄏㄨㄟˊ 上|ㄕㄤˋ 頁|ㄧㄝˋ") + '</button></div><p class="fact">養過的每一隻都在這裡，點牠就能去看牠。</p><div class="all">' + L.map(function (x, i) { return '<button data-v="' + i + '">' + pic(x.p[0] + "-" + x.st) + "<b>" + K().Z(K().name(x.p, x.st)) + '</b><em class="el-' + x.e + '">' + K().plain(T[x.e].e) + "屬性</em></button>"; }).join("") + "</div>");
    K().on("[data-v]", function (b) { visit(L[+b.getAttribute("data-v")]); });
    K().on(".sub", function () { if (pet) home(false); else eggPage(""); });
  }
  // 去看養過的那一隻：暫時換牠上場，畫好就換回來
  function visit(x) {
    var a = [pet, st, elem]; pet = x.p; st = x.st; elem = x.e;
    K().show('<div class="end">' + box() + '</button><div class="side"><h1 tabindex="-1">' + K().Z(K().name(pet, st)) + '</h1><p class="kind">' + K().Z(pet[1]) + "　" + K().Z(K().AGE[st]) + "</p>" + tag() + '<p>' + K().Z("摸|ㄇㄛ 摸|ㄇㄛ 牠|ㄊㄚ") + '</p><button class="sub">' + K().Z("回|ㄏㄨㄟˊ 上|ㄕㄤˋ 頁|ㄧㄝˋ") + "</button></div></div>");
    touch(); K().on(".sub", mine); pet = a[0]; st = a[1]; elem = a[2];
  }
  // 可以進化時問一次；說不要就留著現在的樣子，按鈕還在，想進化隨時可以
  function evolve() {
    K().show('<div class="end"><div class="stage">' + floor() + '<span class="in">' + K().rigged(pet, st) + '</span></div><div class="side"><h1 tabindex="-1">' + K().Z("要|ㄧㄠˋ 進|ㄐㄧㄣˋ 化|ㄏㄨㄚˋ 嗎|ㄇㄚ˙ ？") + '</h1><p class="fact">進化以後不會變回來。<br>想再等等也可以。</p><button class="go">' + K().Z("進|ㄐㄧㄣˋ 化|ㄏㄨㄚˋ") + '</button><button class="sub">' + K().Z("先|ㄒㄧㄢ 不|ㄅㄨˊ 要|ㄧㄠˋ") + "</button></div></div>");
    K().pets(pet); K().on(".sub", function () { skip = true; home(false); }); K().on(".go", change);
  }
  // 進化：舊的變成黑影，兩個影子輪流出現，越來越快，最後亮出新的樣子。只動 transform 和 opacity
  function change() { if (!lock) window.PAD.act({ op: "evolve", s: st }, grow); }
  function grow() {
    if (lock) return; lock = true; var a = st - 1, old = pet[0] + "-" + a; skip = false;
    K().show('<div class="end"><div class="stage evo">' + floor() + fx() + '<span class="in"><span class="pet z' + a + ' was">' + pic(old, "dark") + '</span></span><span class="in"><span class="pet z' + st + ' will">' + pic(pet[0] + "-" + st, "dark") + '</span></span></div><div class="side"><h1 tabindex="-1">' + K().Z(K().name(pet, a) + " 進|ㄐㄧㄣˋ 化|ㄏㄨㄚˋ 中|ㄓㄨㄥ") + "</h1></div></div>");
    setTimeout(function () { lock = false; home(true); }, 2900);
  }
  function jobs() {
    K().show('<div class="top"><h1 tabindex="-1">' + K().Z("主|ㄓㄨˇ 人|ㄖㄣˊ 職|ㄓˊ 業|ㄧㄝˋ") + '</h1><button class="sub">' + K().Z("回|ㄏㄨㄟˊ 上|ㄕㄤˋ 頁|ㄧㄝˋ") + '</button></div><p class="fact">書背開頭的號碼，就是職業的號碼。' + (level(9) ? "九種都收集到了，館長解鎖！" : "九種都收集到，會出現隱藏職業。") + '</p><div class="jobs">' + B.map(function (b, i) {
      var lv = level(i), c, t = i === 9; if (t) c = lv ? "九類都讀過的人" : "已收集 " + C.filter(function (x, k) { return level(k) > 0; }).length + "／9"; else c = lv === 3 ? "最高等級" : "再借 " + (b.l[lv] - C[i]) + " 本" + (lv ? "升" + K().plain(LV[lv + 1]) : "");
      return '<button data-j="' + i + '"' + (lv ? "" : " disabled") + (job === i ? ' class="now" aria-pressed="true"' : "") + ">" + (t ? "" : '<u class="no">' + b.d + "</u>") + gem(i, lv) + "<b>" + (t && !lv ? "？？？" : K().Z(b.j)) + "</b>" + (lv ? '<strong class="l' + lv + '">' + K().plain(LV[lv]) + "</strong>" : "") + "<em>" + (job === i ? "使用中" : c) + "</em></button>"; }).join("") + "</div>");
    K().on("[data-j]", function (b) { window.PAD.act({ op: "job", j: +b.getAttribute("data-j") }, jobs); }); K().on(".sub", function () { if (pet) home(false); else eggPage(""); });
  }
  window.EGG = { start: start, load: load, look: function () { var l = window.SHOP.look(); return { p: V.p, s: V.s, e: V.e, c: l.c, f: l.f }; }, home: function () { if (pet) home(false); else eggPage(""); }, coins: coins, shop: shop, wake: touch };
})();
