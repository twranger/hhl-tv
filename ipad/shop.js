// 書寵的商店（測試版）：借一本得 1 枚書幣，買道具、配件、裝飾。花書幣不會扣進化的本數。只用 ES5。
(function () {
  "use strict";
  // 代號、名字、種類（toy 道具 head 戴頭上 neck 圍脖子 deco 小窩）、價錢、圖的寬高
  var S = [
    ["toyyarn", "毛|ㄇㄠˊ 線|ㄒㄧㄢˋ 球|ㄑㄧㄡˊ", "toy", 3, 300, 300], ["toybubble", "泡|ㄆㄠˋ 泡|ㄆㄠˋ", "toy", 2, 297, 300], ["toyleaf", "落|ㄌㄨㄛˋ 葉|ㄧㄝˋ 堆|ㄉㄨㄟ", "toy", 3, 300, 188],
    ["wearflower", "小|ㄒㄧㄠˇ 花|ㄏㄨㄚ 圈|ㄑㄩㄢ", "head", 5, 300, 163], ["wearscarf", "圍|ㄨㄟˊ 巾|ㄐㄧㄣ", "neck", 6, 228, 300], ["wearhat", "斗|ㄉㄡˇ 笠|ㄌㄧˋ", "head", 8, 300, 176],
    ["decoreed", "蘆|ㄌㄨˊ 葦|ㄨㄟˇ", "deco", 10, 275, 300], ["decolamp", "竹|ㄓㄨˊ 燈|ㄉㄥ 籠|ㄌㄨㄥˊ", "deco", 12, 293, 300], ["decoraft", "竹|ㄓㄨˊ 筏|ㄈㄚˊ", "deco", 15, 300, 134]
  ];
  // 戴的位置（480 座標）：頭頂 x, y, 頭寬, 角度，脖子 x, y, 寬, 角度。鯨魚沒有脖子，圍巾綁在尾巴上
  var A = {"shihu-0": [350, 165, 190, 3, 325, 362, 130, -4], "shihu-1": [338, 140, 100, 6, 337, 232, 84, 0], "shihu-2": [300, 168, 88, 0, 308, 252, 82, 0], "meng-0": [172, 97, 165, -20, 245, 238, 130, -18], "meng-1": [162, 28, 105, 6, 205, 140, 92, 8], "meng-2": [290, 162, 74, 3, 302, 225, 66, 8], "pilu-0": [322, 142, 110, 6, 312, 258, 120, 4], "pilu-1": [308, 145, 58, 8, 287, 212, 44, 18], "pilu-2": [125, 358, 55, -4, 160, 392, 52, -50], "caoxiao-0": [205, 76, 205, 0, 205, 262, 185, 0], "caoxiao-1": [155, 70, 145, -3, 160, 205, 150, -4], "caoxiao-2": [78, 290, 102, -3, 92, 386, 100, -10], "xiniu-0": [158, 178, 120, 0, 215, 365, 102, -25], "xiniu-1": [155, 150, 95, -3, 205, 325, 115, -28], "xiniu-2": [176, 248, 58, 0, 195, 378, 95, -28], "jing-0": [125, 186, 150, -6, 380, 335, 58, 42], "jing-1": [95, 345, 90, -35, 318, 165, 46, 14], "jing-2": [72, 352, 80, -38, 272, 205, 72, 35], "bibi-0": [262, 112, 150, -18, 268, 242, 150, 4], "bibi-1": [112, 102, 100, -25, 120, 215, 104, -5], "bibi-2": [113, 257, 64, -8, 115, 322, 68, -5], "shuizhi-0": [245, 26, 112, 0, 252, 128, 140, 0], "shuizhi-1": [230, 20, 72, 0, 228, 112, 58, 0], "shuizhi-2": [222, 126, 50, 0, 222, 182, 48, 0]};
  var FIT = { wearhat: [1.45, 0.5, 0.72], wearflower: [1.12, 0.5, 0.5], wearscarf: [1.22, 0.5, 0.24] };      // 圖要多寬、對準點
  var own, on, spent;
  function K() { return window.PET; }
  function reset() { own = { toyyarn: 1 }; on = { toy: "toyyarn" }; spent = 0; }      // 孵化就送毛線球
  function item(id) { return S.filter(function (x) { return x[0] === id; })[0]; }
  function pic(id, k, c, st) { return '<img src="p/' + id + "-" + k + ".png" + K().V + '" alt=""' + (c ? ' class="' + c + '"' : "") + (st || "") + ">"; }
  function one(id, form, k, back) {
    var it = item(id), f = FIT[id], a = A[form], h = it[2] === "head" ? 0 : 4, w = a[h + 2] * f[0], t = w * it[5] / it[4], r = a[h + 3] * Math.PI / 180, q = [], X = a[h], Y = a[h + 1];
    [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(function (p) { var x = (p[0] - f[1]) * w, y = (p[1] - f[2]) * t; q.push((X + x * Math.cos(r) - y * Math.sin(r)).toFixed(1), (Y + x * Math.sin(r) + y * Math.cos(r)).toFixed(1)); });
    var o = f[1] * 100 + "% " + f[2] * 100 + "%", tr = "rotate(" + a[h + 3] + "deg)";
    return pic(id, k, "wr" + (back ? " bk" : ""), ' data-k="' + (h ? (form.slice(0, 4) === "jing" ? 0 : 0.5) : 1) + '" data-q="' + q.join(",") + '" style="left:' + (X - f[1] * w) / 4.8 + "%;top:" + (Y - f[2] * t) / 4.8 + "%;width:" + w / 4.8 + "%;-webkit-transform-origin:" + o + ";transform-origin:" + o + ";-webkit-transform:" + tr + ";transform:" + tr + '"');
  }
  function worn(form) { var h = ""; if (!on) return h;
    ["neck", "head"].forEach(function (k) { var id = on[k]; if (!id) return; if (id === "wearhat") h += one(id, form, 0); else h += one(id, form, 0, true) + one(id, form, 1); }); return h; }
  function deco() { return S.filter(function (x) { return x[2] === "deco" && on[x[0]]; }).map(function (x) { return pic(x[0], 0, "dc " + x[0]); }).join(""); }
  function toy() { return on.toy ? '<span class="ty ' + on.toy + '">' + pic(on.toy, 0) + "</span>" : ""; }
  function play(root) { var t = root.querySelector(".ty"); if (!t) return; var n = t.cloneNode(true); n.className = n.className.replace(" go2", "") + " go2"; t.parentNode.replaceChild(n, t); }
  function using(x) { return x[2] === "deco" ? !!on[x[0]] : on[x[2]] === x[0]; }
  function wearIt(x) { if (x[2] === "deco") on[x[0]] = !on[x[0]]; else on[x[2]] = using(x) ? null : x[0]; }
  function price(n) { return '<span class="coin" aria-hidden="true"></span>' + n; }
  function open(view, back) {
    var P = K(), g = window.EGG, m = g.coins(), T = { toy: ["玩|ㄨㄢˊ", "收|ㄕㄡ 起|ㄑㄧˇ 來|ㄌㄞˊ"], head: ["戴|ㄉㄞˋ 上|ㄕㄤˋ", "拿|ㄋㄚˊ 下|ㄒㄧㄚˋ 來|ㄌㄞˊ"], neck: ["圍|ㄨㄟˊ 上|ㄕㄤˋ", "拿|ㄋㄚˊ 下|ㄒㄧㄚˋ 來|ㄌㄞˊ"], deco: ["擺|ㄅㄞˇ 出|ㄔㄨ 來|ㄌㄞˊ", "收|ㄕㄡ 起|ㄑㄧˇ 來|ㄌㄞˊ"] };
    P.show('<div class="top shoptop"><span class="boss">' + pic("boss", 0) + '</span><h1 tabindex="-1">' + P.Z("小|ㄒㄧㄠˇ 鼠|ㄕㄨˇ 商|ㄕㄤ 店|ㄉㄧㄢˋ") + '</h1><p class="purse" aria-label="有 ' + m + ' 枚書幣">' + price(m) + '</p><button class="sub">' + P.Z("回|ㄏㄨㄟˊ 去|ㄑㄩˋ") + '</button></div><div class="shop"><div class="try">' + view + '</div><div class="goods">' + S.map(function (x, i) {
      var h = own[x[0]], u = h && using(x), poor = !h && x[3] > m, n = P.plain(x[1]);
      return '<button data-g="' + i + '"' + (poor ? " disabled" : "") + ' class="' + (u ? "use" : h ? "own" : "") + '" aria-label="' + n + (h ? "，" + P.plain(T[x[2]][u ? 1 : 0]) : "，" + x[3] + " 枚書幣" + (poor ? "，還差 " + (x[3] - m) + " 枚" : "")) + '"><span class="gp">' + pic(x[0], 0) + "</span><b>" + P.Z(x[1]) + "</b><em>" + (h ? P.Z(T[x[2]][u ? 1 : 0]) : poor ? "還差 " + (x[3] - m) + " 枚" : price(x[3])) + "</em></button>"; }).join("") + "</div></div>");
    g.wake(); P.on(".sub", back);
    P.on("[data-g]", function (b) { var x = S[+b.getAttribute("data-g")]; if (!own[x[0]]) { if (x[3] > g.coins()) return; spent += x[3]; own[x[0]] = 1; if (!using(x)) wearIt(x); } else wearIt(x); var y = window.pageYOffset; g.shop(); window.scrollTo(0, y); var f = P.app.querySelector('[data-g="' + b.getAttribute("data-g") + '"]'); if (f) f.focus(); });
  }
  window.SHOP = { reset: reset, worn: worn, deco: deco, toy: toy, play: play, open: open, price: price, spent: function () { return spent; } };
  reset();
})();
