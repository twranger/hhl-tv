// 書寵的成長（測試版，老師 12-31 新規則）：借滿 5 本，窩裡出現三顆蛋，選一顆養；之後每多借 10 本多一顆新蛋。
// 蛋的花紋就是屬性，每種屬性兩種動物；借過的書影響抽到哪一種：最像的兩種各 25%，其他六種各約 8%，不會重複。
// 可以有很多隻，新借的書只算給「正在培養」的那一隻；另外選一隻「一起出門」，出現在櫃台和電視牆。
// 職業是學生自己的，不是書寵的。只用 ES5。這一頁用按鈕假裝借書，不連雲端、不記錄。正式版的抽蛋由雲端決定，重新整理不能重抽。
(function () {
  "use strict";
  var TVOK = true;
  var HATCH = 5, NEED = [0, 30, 50], EGGS = 3, EVERY = 10;      // 孵化、第二型態、第三型態；一開始幾顆蛋、之後每幾本多一顆
  var KIN = { s: ["shihu", "bibi"], n: ["lu", "caoxiao"], h: ["xiniu", "meng"], a: ["shuizhi", "pilu"] };      // 哪種花紋的蛋會是哪兩種動物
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
  var KEY = ["s", "n", "h", "a"], C, D, L, cur, out, spare, tot, at, pet, st, skip, job, elem, last, news, step = 1, lock = false;      // C 九類累計、D 上一顆蛋以後的九類、L 所有的蛋和書寵、cur 正在培養第幾隻、out 和第幾隻出門、spare 還沒分給誰的本數、at 畫面上是第幾隻
  var CRACK = [[0, 47], [14.6, 48.3], [24.6, 52], [29.2, 46.3], [36.7, 53.3], [42.9, 47], [49.6, 54.6], [55.8, 47.5], [62.5, 53.8], [69.2, 47], [75.4, 52], [85.4, 47.5], [100, 47]];
  function K() { return window.PET; }
  function reset() { C = [0, 0, 0, 0, 0, 0, 0, 0, 0]; D = C.slice(); tot = spare = 0; L = []; cur = out = at = -1; window.SHOP.reset(); pet = elem = last = null; st = 0; skip = news = false; job = -1; lock = false; }
  // 全校借的書六成是故事書，只比本數的話七成多的蛋都會是星光（114 上學期試算）。所以少見的書力量比較大：
  // 故事 1、自然 3、藝術生活 4、史地 6，試算後星光約一半，其他三種各一到兩成。一樣大就看最近借的那一本
  var W = { s: 1, n: 3, a: 4, h: 6 };
  function top() { return KEY.slice().sort(function (x, y) { return sum(y) * W[y] - sum(x) * W[x] || (y === last) - (x === last); })[0]; }
  // 下一顆蛋的機率：已經有的（養過的、窩裡的）不會再出現
  function odds() {
    var t = top(), o = [], all = 0; KEY.forEach(function (e) { KIN[e].forEach(function (id) { if (!L.some(function (x) { return x.p[0] === id; })) { var w = e === t ? 3 : 1; o.push([id, e, w]); all += w; } }); });
    return o.map(function (x) { return [x[0], x[1], x[2] / all]; });
  }
  // 第一次的三顆花紋都不一樣，才有得選
  function draw(differ) {
    var o = odds().filter(function (x) { return !differ || !L.some(function (y) { return y.e === x[1]; }); }), all = o.reduce(function (t, x) { return t + x[2]; }, 0), k = Math.random() * all, i;
    for (i = 0; i < o.length - 1 && k >= o[i][2]; i++) k -= o[i][2];
    if (o[i]) L.push({ p: find(o[i][0]), e: o[i][1], s: 0, n: 0, egg: true });
  }
  function due() { return tot < HATCH ? 0 : Math.min(K().P.length, EGGS + Math.floor((tot - HATCH) / EVERY)); }      // 到現在應該有幾顆蛋
  function lay() { var first = !L.length, k; if (L.length >= due()) return; while (L.length < due()) { draw(first && L.length < EGGS); } D = [0, 0, 0, 0, 0, 0, 0, 0, 0]; news = !first; }
  // 把還沒分出去的本數給正在培養的那隻，最多到完全體；多的留給下一隻
  function feed() { var x = L[cur]; if (!x) return; var g = Math.min(spare, NEED[2] - x.n); x.n += g; spare -= g; }
  function sum(e) { return B.reduce(function (t, b, i) { return t + (b.e === e ? D[i] : 0); }, 0); }
  function level(i) { if (i === 9) return Math.min.apply(null, C.map(function (c, k) { return level(k); })); var l = B[i].l; return C[i] >= l[2] ? 3 : C[i] >= l[1] ? 2 : C[i] >= l[0] ? 1 : 0; }
  function gem(i, lv, c) { var b = B[i]; return '<span class="g lv' + lv + (c ? " " + c : "") + '">' + (HAVE.indexOf(b.g) >= 0 ? '<img src="p/' + b.g + "-0.png" + K().V + '" alt="">' : "<u>" + b.d + "</u>") + "</span>"; }
  function egg(x) { x = x || L[at]; return "egg" + x.e + "-" + (x.n >= 3 ? 2 : 1); }
  function look(i) { at = i; var x = L[i]; if (x && !x.egg) { pet = x.p; st = x.s; elem = x.e; } else { pet = null; st = 0; elem = x ? x.e : null; } }
  function title(x) { return x.egg ? T[x.e].e + " 蛋|ㄉㄢˋ" : K().name(x.p, x.s); }
  function pic(n, c) { return '<img src="p/' + n + ".png" + K().V + '" alt=""' + (c ? ' class="' + c + '"' : "") + ">"; }
  function poly(up) { return "polygon(" + (up ? "0 0,100% 0," : "0 100%,100% 100%,") + CRACK.slice().reverse().map(function (p) { return p[0] + "% " + p[1] + "%"; }).join(",") + ")"; }
  function find(id) { return K().P.filter(function (p) { return p[0] === id; })[0]; }
  // 老師看的：假裝借書、櫃台會看到什麼、下一顆蛋的機率
  function books() {
    var x = L[out], y = L[cur], g = y && (y.egg ? HATCH - y.n : y.s < 2 ? NEED[y.s + 1] - y.n : 0), o = L.length < K().P.length ? odds().sort(function (a, b) { return b[2] - a[2]; }) : [];
    return '<div class="lab"><p class="ask">以下是老師測試用，學生看不到。已借 ' + tot + ' 本</p><div class="books">' + B.slice(0, 9).map(function (b, i) { return '<button data-b="' + i + '"><u>' + b.d + "</u><span>" + K().Z(b.n) + "</span></button>"; }).join("") + '</div><button class="txt" data-step="1" aria-pressed="' + (step === 5) + '">' + (step === 5 ? "現在每按一次算 5 本，改成 1 本" : "現在每按一次算 1 本，改成 5 本") + "</button>" +
      '<div class="seen">' + (x ? pic(x.p[0] + "-" + x.s) : L.length ? pic(egg(y || L[0])) : pic("egg-0")) + "<p>櫃台會看到：<b>" + (x ? K().plain(K().name(x.p, x.s)) : "書寵蛋") + "</b><br>" + (!L.length ? "再借 " + (HATCH - tot) + " 本有蛋" : !y ? "到 iPad 選一顆蛋" : (y !== x ? "正在培養" + K().plain(title(y)) + "，" : "") + (g > 0 ? "再借 " + g + " 本" + (y.egg ? "孵化" : "進化") : y.egg ? "可以孵化了" : y.s < 2 ? "可以進化了" : "長大了")) + "</p></div>" +
      (o.length ? '<p class="odds">下一顆蛋：' + o.map(function (q) { return K().plain(find(q[0])[1]) + " " + Math.round(q[2] * 100) + "%"; }).join("、") + "</p>" : "") + "</div>";
  }
  // 今天借的書要帶回家過一夜才算（老師 12-31）：先扣掉在等的本數，另外寫一行說明
  function wait() { return 0; }
  function slept() { return wait() ? '<p class="fact slept">今天借了 ' + wait() + " 本，帶回家睡一晚，明天就算進去。</p>" : ""; }
  function left(n, what, soon) { n -= wait(); return '<p class="left">' + K().Z(n > 0 ? "再|ㄗㄞˋ 借|ㄐㄧㄝˋ " + n + " 本|ㄅㄣˇ " + what : "明|ㄇㄧㄥˊ 天|ㄊㄧㄢ " + soon) + "</p>"; }
  function page(stage, h, body) {
    K().show('<div class="end">' + stage + '<div class="side"><h1 tabindex="-1">' + K().Z(h) + "</h1>" + body + '</div></div><p class="foot">測試版，不會記錄。<br><button class="txt" data-go="again">從頭再來一次</button></p>');
    K().on("[data-b]", function (b) { borrow(+b.getAttribute("data-b")); });
    K().on("[data-step]", function () { step = step === 5 ? 1 : 5; here(); });
    K().on("[data-go]", function (b) { var g = b.getAttribute("data-go"); if (g === "all") K().list(); else if (g === "job") jobs(); else start(); });
  }
  function start() { reset(); wait0(); }
  function here(joy) { if (!L.length) wait0(); else if (cur < 0) choose(); else { look(cur); if (pet) home(joy); else eggPage(joy ? "bump" : ""); } }
  function more() { var n = HATCH + EVERY * (L.length - EGGS + 1) - tot; return L.length >= K().P.length ? "" : '<p class="fact">' + (news ? "<b>窩裡多了一顆新蛋！</b>到「我的書寵」看看。" : "再借 " + n + " 本，會多一顆新蛋。") + "</p>"; }
  function mineBtn() { return '<button class="sub" id="mine">' + K().Z("我|ㄨㄛˇ 的|ㄉㄜ˙ 書|ㄕㄨ 寵|ㄔㄨㄥˇ") + (news ? '<span class="new">新蛋</span>' : "") + "</button>"; }
  // 還沒有蛋：窩裡三個影子
  function wait0() {
    page('<div class="stage"><span class="nest">' + pic("egg-0", "dark") + pic("egg-0", "dark") + pic("egg-0", "dark") + "</span></div>", "窩|ㄨㄛ 裡|ㄌㄧˇ 有|ㄧㄡˇ 動|ㄉㄨㄥˋ 靜|ㄐㄧㄥˋ", left(HATCH - tot, "就|ㄐㄧㄡˋ 有|ㄧㄡˇ 三|ㄙㄢ 顆|ㄎㄜ 蛋|ㄉㄢˋ", "就|ㄐㄧㄡˋ 有|ㄧㄡˇ 三|ㄙㄢ 顆|ㄎㄜ 蛋|ㄉㄢˋ") + '<p class="fact">你借什麼書，會影響來的是誰。</p>' + books());
  }
  // 三顆蛋選一顆：只看得到花紋，孵出來才知道是誰
  function choose() {
    K().show('<div class="top"><h1 tabindex="-1">' + K().Z("選|ㄒㄩㄢˇ 一|ㄧˋ 顆|ㄎㄜ 蛋|ㄉㄢˋ") + '</h1></div><p class="fact">先養這一顆，其他的會留在窩裡等你。孵出來才知道是誰。</p><div class="all pick">' + L.map(function (x, i) { return x.egg ? '<button data-k="' + i + '" aria-label="' + K().plain(title(x)) + '">' + pic(egg(x)) + "<b>" + K().Z(title(x)) + "</b></button>" : ""; }).join("") + "</div>");
    K().on("[data-k]", function (b) { raise(+b.getAttribute("data-k")); });
  }
  function raise(i) { cur = i; skip = false; feed(); here(); }
  function eggPage(cls) {
    var x = L[at], ready = x.n >= HATCH, c = pic(egg());
    page('<div class="stage"><span class="floor"></span><span class="in">' + (ready ? '<span class="shell shake"><i class="lo">' + c + '</i><i class="up">' + c + "</i></span>" : pic(egg(), "egg " + cls)) + "</span></div>",
      ready ? "蛋|ㄉㄢˋ 裂|ㄌㄧㄝˋ 開|ㄎㄞ 了|ㄌㄜ˙" : title(x),
      (ready ? '<p class="left">' + K().Z("好|ㄏㄠˇ 像|ㄒㄧㄤˋ 有|ㄧㄡˇ 人|ㄖㄣˊ 在|ㄗㄞˋ 敲|ㄑㄧㄠ 門|ㄇㄣˊ") + '</p><button class="go" id="who">' + K().Z("看|ㄎㄢˋ 看|ㄎㄢˋ 是|ㄕˋ 誰|ㄕㄟˊ") + "</button>" : left(HATCH - x.n, "就|ㄐㄧㄡˋ 會|ㄏㄨㄟˋ 孵|ㄈㄨ 出|ㄔㄨ 來|ㄌㄞˊ", "就|ㄐㄧㄡˋ 會|ㄏㄨㄟˋ 孵|ㄈㄨ 出|ㄔㄨ 來|ㄌㄞˊ") + slept() + more()) + '<div class="bar"><button class="sub" id="job">' + K().Z("主|ㄓㄨˇ 人|ㄖㄣˊ 職|ㄓˊ 業|ㄧㄝˋ") + "</button>" + mineBtn() + "</div>" + books());
    bars(); if (ready) { crack(); K().on("#who", function () { x.egg = false; if (out < 0) out = at; look(at); hatch(); }); }
  }
  function crack() { var s = K().app.querySelector(".shell"); [["i.up", true], ["i.lo", false]].forEach(function (x) { var e = s.querySelector(x[0]); e.style.webkitClipPath = e.style.clipPath = poly(x[1]); }); return s; }
  function borrow(k) {
    if (lock) return; C[k] += step; D[k] += step; tot += step; spare += step; last = B[k].e; lay(); feed();
    if (cur >= 0) { look(cur); if (pet && ready() && !skip) return evolve(); } here(true);
  }
  // 屬性的光點：幾個小圖案慢慢飄，只動 transform 和 opacity，飄三輪就停；摸一下再飄一次
  function fx() { var h = "", X = [6, 20, 33, 47, 58, 72, 84, 93, 13, 66], i; for (i = 0; i < 10; i++) h += '<i style="left:' + X[i] + "%;-webkit-animation-delay:" + (-i * 0.83) + "s;animation-delay:" + (-i * 0.83) + "s;width:" + (22 + i * 7 % 17) + "px;height:" + (22 + i * 7 % 17) + 'px"></i>'; return '<span class="fx fx-' + elem + '" aria-hidden="true">' + h + "</span>"; }
  function tag() { return '<p class="tag el-' + elem + '">' + K().Z(T[elem].e + " 屬|ㄕㄨˇ 性|ㄒㄧㄥˋ") + "</p>"; }
  function hatch() {
    lock = true; home(false, true); var s = crack();
    setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); lock = false; }, 1900);
  }
  function ready() { return at === cur && st < 2 && L[cur].n >= NEED[st + 1]; }
  function floor() { var d = window.SHOP.deco(); return '<span class="floor"' + (K().air(pet, st) && !d ? " hidden" : "") + "></span>" + d + window.SHOP.steps(elem) + '<span class="ring ring-' + elem + '"></span>'; }
  function box() { return '<button class="stage" aria-label="摸摸' + K().plain(pet[1]) + '">' + floor() + fx() + '<span class="in">' + K().rigged(pet, st) + "</span>" + window.SHOP.mates() + window.SHOP.toy(); }
  function touch() { K().pets(pet); K().on(".stage", function () { RIG.poke(); var f = K().app.querySelector(".fx"), g = f.cloneNode(true); f.parentNode.replaceChild(g, f); window.SHOP.play(K().app); }); }
  function home(joy, born) {
    var x = L[at], rest = L.some(function (y) { return y.n < NEED[2]; });
    var next = st === 2 ? (rest ? '<button class="go" id="swap">' + K().Z("換|ㄏㄨㄢˋ 一|ㄧˋ 隻|ㄓ 培|ㄆㄟˊ 養|ㄧㄤˇ") + "</button>" : '<p class="left">' + K().Z("長|ㄓㄤˇ 大|ㄉㄚˋ 了|ㄌㄜ˙") + "</p>") : ready() ? '<button class="go" id="evo">' + K().Z("進|ㄐㄧㄣˋ 化|ㄏㄨㄚˋ") + "</button>" : left(NEED[st + 1] - x.n, "可|ㄎㄜˇ 以|ㄧˇ 進|ㄐㄧㄣˋ 化|ㄏㄨㄚˋ", "可|ㄎㄜˇ 以|ㄧˇ 進|ㄐㄧㄣˋ 化|ㄏㄨㄚˋ");
    page(box() + (born ? '<span class="in"><span class="shell open"><i class="lo">' + pic(egg()) + '</i><i class="up">' + pic(egg()) + "</i></span></span>" : "") + "</button>", K().name(pet, st), '<p class="kind">' + (st ? K().Z(pet[1]) + "　" : "") + K().Z(K().AGE[st]) + "</p>" + tag() + next + slept() + (born ? "" : more()) + bar() + books());
    touch(); bars(); K().on("#swap", mine); K().on("#evo", evolve); if (joy) setTimeout(function () { RIG.poke(); }, 250);
  }
  // 上電視的是「一起出門」的那隻；跟畫面上不同隻時，按鈕寫牠的名字
  function bar() { var o = L[out]; return '<div class="bar"><button class="sub" id="shop">' + K().Z("商|ㄕㄤ 店|ㄉㄧㄢˋ") + '<span class="have">' + window.SHOP.price(coins()) + '</span></button><button class="sub" id="job">' + K().Z("主|ㄓㄨˇ 人|ㄖㄣˊ 職|ㄓˊ 業|ㄧㄝˋ") + '</button><button class="sub" id="tv">' + K().Z("讓|ㄖㄤˋ " + (out === at ? "書|ㄕㄨ 寵|ㄔㄨㄥˇ" : o.p[1]) + " 上|ㄕㄤˋ 電|ㄉㄧㄢˋ 視|ㄕˋ") + "</button>" + mineBtn() + "</div>"; }
  // 送牠去電視牆：只送動物、型態、屬性、夥伴、足跡
  function go(b) { if (b.disabled) return; b.disabled = true; b.innerHTML = "出發中"; var l = window.SHOP.look(); var fake = (Math.floor(Math.random() * 6) + 1) + "0" + (Math.floor(Math.random() * 9) + 1) + "9" + Math.floor(Math.random() * 10);      // 測試版只送假座號（90 以後），不讓學生輸入真的
    window.api({ op: "walk", i: fake, p: L[out].p[0], s: L[out].s, e: L[out].e, c: l.c, f: l.f }, function (r) { if (r.ok) { b.outerHTML = '<a class="sub" href="world" target="_blank" rel="noopener">' + K().Z("牠|ㄊㄚ 到|ㄉㄠˋ 了|ㄌㄜ˙") + "，去看</a>"; } else { b.disabled = false; b.innerHTML = "沒連上，再按一次"; } }); }
  function bars() { K().on("#tv", go); K().on("#shop", shop); K().on("#mine", mine); K().on("#job", jobs); }
  function coins() { return tot - window.SHOP.spent(); }
  function shop() { window.SHOP.open(box() + "</button>", function () { here(); }); }
  // 我的書寵：蛋和書寵都在這裡
  function mine() {
    news = false; var N = K().P.length, h = L.map(function (x, i) { return '<button data-v="' + i + '" class="' + (i === cur ? "cur" : "") + '">' + pic(x.egg ? egg(x) : x.p[0] + "-" + x.s) + "<b>" + K().Z(title(x)) + '</b><em>' + (x.egg ? x.n + "／" + HATCH + " 本" : x.s === 2 ? "完全體" : x.n + "／" + NEED[x.s + 1] + " 本") + '</em><span class="mk">' + (i === cur ? "<i>正在培養</i>" : "") + (i === out ? '<i class="o">一起出門</i>' : "") + "</span></button>"; }).join("");
    K().show('<div class="top"><h1 tabindex="-1">' + K().Z("我|ㄨㄛˇ 的|ㄉㄜ˙ 書|ㄕㄨ 寵|ㄔㄨㄥˇ") + '</h1><button class="sub">' + K().Z("回|ㄏㄨㄟˊ 上|ㄕㄤˋ 頁|ㄧㄝˋ") + '</button></div><p class="fact">新借的書，會算給「正在培養」的那一隻。點一隻，可以換。' + (L.length < N ? "再借 " + (HATCH + EVERY * (L.length - EGGS + 1) - tot) + " 本有新蛋。" : "八種都到齊了！") + '</p><div class="all mine' + (L.length <= 4 ? " few" : "") + '">' + h + "</div>");
    K().on("[data-v]", function (b) { visit(+b.getAttribute("data-v")); }); K().on(".sub", function () { here(); });
  }
  // 看其中一隻：換牠培養、帶牠出門
  function visit(i) {
    look(i); var x = L[i], p = x.egg ? '<div class="stage"><span class="floor"></span><span class="in">' + pic(egg(), "egg") + "</span></div>" : box() + "</button>";
    K().show('<div class="end">' + p + '<div class="side"><h1 tabindex="-1">' + K().Z(title(x)) + "</h1>" + (x.egg ? '<p class="left">' + K().Z("孵|ㄈㄨ 出|ㄔㄨ 來|ㄌㄞˊ 才|ㄘㄞˊ 知|ㄓ 道|ㄉㄠˋ") + "</p>" : '<p class="kind">' + (x.s ? K().Z(x.p[1]) + "　" : "") + K().Z(K().AGE[x.s]) + "</p>" + tag()) +
      (i === cur ? '<p class="onit">' + K().Z("正|ㄓㄥˋ 在|ㄗㄞˋ 培|ㄆㄟˊ 養|ㄧㄤˇ") + "</p>" : x.n < NEED[2] || x.s < 2 ? '<button class="go" id="up">' + K().Z("培|ㄆㄟˊ 養|ㄧㄤˇ 牠|ㄊㄚ") + "</button>" : "") +
      (x.egg ? "" : i === out ? '<p class="onit">' + K().Z("一|ㄧˋ 起|ㄑㄧˇ 出|ㄔㄨ 門|ㄇㄣˊ") + '</p><p class="fact">借書時，牠會出現在櫃台。</p>' : '<button class="sub" id="out">' + K().Z("帶|ㄉㄞˋ 牠|ㄊㄚ 出|ㄔㄨ 門|ㄇㄣˊ") + "</button>") + '<button class="sub" id="back">' + K().Z("回|ㄏㄨㄟˊ 上|ㄕㄤˋ 頁|ㄧㄝˋ") + "</button></div></div>");
    if (!x.egg) touch(); K().on("#back", mine); K().on("#up", function () { raise(i); }); K().on("#out", function () { out = i; visit(i); });
  }
  // 可以進化時問一次；說不要就留著現在的樣子，按鈕還在，想進化隨時可以
  function evolve() {
    K().show('<div class="end"><div class="stage">' + floor() + '<span class="in">' + K().rigged(pet, st) + '</span></div><div class="side"><h1 tabindex="-1">' + K().Z("要|ㄧㄠˋ 進|ㄐㄧㄣˋ 化|ㄏㄨㄚˋ 嗎|ㄇㄚ˙ ？") + '</h1><p class="fact">進化以後不會變回來。<br>想再等等也可以。</p><button class="go">' + K().Z("進|ㄐㄧㄣˋ 化|ㄏㄨㄚˋ") + '</button><button class="sub">' + K().Z("先|ㄒㄧㄢ 不|ㄅㄨˊ 要|ㄧㄠˋ") + "</button></div></div>");
    K().pets(pet); K().on(".sub", function () { skip = true; home(false); }); K().on(".go", change);
  }
  // 進化：舊的變成黑影，兩個影子輪流出現，越來越快，最後亮出新的樣子。只動 transform 和 opacity
  function change() {
    if (lock) return; lock = true; var old = pet[0] + "-" + st, a = st; st++; L[at].s = st; skip = false;
    K().show('<div class="end"><div class="stage evo">' + floor() + fx() + '<span class="in"><span class="pet z' + a + ' was">' + pic(old, "dark") + '</span></span><span class="in"><span class="pet z' + st + ' will">' + pic(pet[0] + "-" + st, "dark") + '</span></span></div><div class="side"><h1 tabindex="-1">' + K().Z(K().name(pet, a) + " 進|ㄐㄧㄣˋ 化|ㄏㄨㄚˋ 中|ㄓㄨㄥ") + "</h1></div></div>");
    setTimeout(function () { lock = false; home(true); }, 2900);
  }
  function jobs() {
    K().show('<div class="top"><h1 tabindex="-1">' + K().Z("主|ㄓㄨˇ 人|ㄖㄣˊ 職|ㄓˊ 業|ㄧㄝˋ") + '</h1><button class="sub">' + K().Z("回|ㄏㄨㄟˊ 上|ㄕㄤˋ 頁|ㄧㄝˋ") + '</button></div><p class="fact">書背開頭的號碼，就是職業的號碼。' + (level(9) ? "九種都收集到了，館長解鎖！" : "九種都收集到，會出現隱藏職業。") + '</p><div class="jobs">' + B.map(function (b, i) {
      var lv = level(i), c, t = i === 9; if (t) c = lv ? "九類都讀過的人" : "已收集 " + C.filter(function (x, k) { return level(k) > 0; }).length + "／9"; else c = lv === 3 ? "最高等級" : "再借 " + (b.l[lv] - C[i]) + " 本" + (lv ? "升" + K().plain(LV[lv + 1]) : "");
      return '<button data-j="' + i + '"' + (lv ? "" : " disabled") + (job === i ? ' class="now" aria-pressed="true"' : "") + ">" + (t ? "" : '<u class="no">' + b.d + "</u>") + gem(i, lv) + "<b>" + (t && !lv ? "？？？" : K().Z(b.j)) + "</b>" + (lv ? '<strong class="l' + lv + '">' + K().plain(LV[lv]) + "</strong>" : "") + "<em>" + (job === i ? "使用中" : c) + "</em></button>"; }).join("") + "</div>");
    K().on("[data-j]", function (b) { job = +b.getAttribute("data-j"); jobs(); }); K().on(".sub", function () { here(); });
  }
  window.EGG = { start: start, coins: coins, shop: shop, wake: touch };
})();
