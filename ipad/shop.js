// 這個檔案由 ipad-lab/build-live.py 產生，不要直接改
// 書寵的商店（測試版）：借一本得 1 枚書幣，買道具、夥伴、足跡、裝飾。夥伴和足跡會跟著牠上電視牆，不用「戴」，所以不會有合不合頭的問題。花書幣不會扣進化的本數。只用 ES5。
(function () {
  "use strict";
  // 代號、名字、種類（toy 道具 mate 夥伴 step 足跡 deco 小窩）、價錢、圖的寬高
  var S = [
    ["toyyarn", "毛|ㄇㄠˊ 線|ㄒㄧㄢˋ 球|ㄑㄧㄡˊ", "toy", 3, 300, 300], ["toybubble", "泡|ㄆㄠˋ 泡|ㄆㄠˋ", "toy", 2, 297, 300], ["toyleaf", "落|ㄌㄨㄛˋ 葉|ㄧㄝˋ 堆|ㄉㄨㄟ", "toy", 3, 300, 188],
    ["butterfly", "黃|ㄏㄨㄤˊ 蝶|ㄉㄧㄝˊ", "mate", 5], ["firefly", "台|ㄊㄞˊ 灣|ㄨㄢ 暗|ㄢˋ 蟬|ㄔㄢˊ", "mate", 8], ["fish", "蜻|ㄑㄧㄥ 蜓|ㄊㄧㄥˊ", "mate", 10],
    ["ripple", "蒲|ㄆㄨˊ 公|ㄍㄨㄥ 英|ㄧㄥ", "step", 4], ["garden", "開|ㄎㄞ 花|ㄏㄨㄚ 路|ㄌㄨˋ", "step", 8], ["stardust", "星|ㄒㄧㄥ 星|ㄒㄧㄥ 花|ㄏㄨㄚ", "step", 12],
    ["decoreed", "蘆|ㄌㄨˊ 葦|ㄨㄟˇ", "deco", 10, 275, 300], ["decolamp", "野|ㄧㄝˇ 餐|ㄘㄢ 墊|ㄉㄧㄢˋ", "deco", 12, 480, 255], ["decoraft", "小|ㄒㄧㄠˇ 書|ㄕㄨ 櫃|ㄍㄨㄟˋ", "deco", 15, 267, 420]
  ];
  var own, on, spent;
  function K() { return window.PET; }
  function reset() { own = { toyyarn: 1 }; on = { toy: "toyyarn" }; spent = 0; }      // 孵化就送毛線球
  // 代號沿用舊的，雲端和買過的紀錄不用改；圖換成老師 12-31 請 NEON 重畫、草地上會有的東西
  var ART = { butterfly: "yellow", firefly: "cicada", fish: "dragonfly", ripple: "dandelion", stardust: "starflower", decolamp: "decopicnic", decoraft: "decobook" };
  function pic(id, k, c, st) { id = ART[id] || id; if (id === "garden") id = "planta", k = 2; return '<img src="p/' + id + "-" + k + ".png" + K().V + '" alt=""' + (c ? ' class="' + c + '"' : "") + (st || "") + ">"; }
  // 夥伴：繞著牠飛；足跡：腳邊長出來的東西，花的種類跟著屬性。都只播三輪就停，摸一下再播
  var ONE = { butterfly: 3, firefly: 3, fish: 3 }, FOOT = { ripple: ["ripple", 7], garden: ["", 7], stardust: ["stardust", 7] };
  function many(id, n, c, e) { var h = "", i; for (i = 0; i < n; i++) h += "<i>" + (id ? pic(id, 0) : pic("plant" + e, i % 3)) + "</i>"; return '<span class="' + c + '" aria-hidden="true">' + h + "</span>"; }
  // 黃蝶、台灣暗蟬（代號 firefly）、蜻蜓（代號 fish）各有兩張，翅膀一上一下輪流出現，就是在拍翅膀
  function mates() { var n = ONE[on.mate], h = "", i; if (!n) return ""; for (i = 0; i < n; i++) h += '<i class="fl">' + pic(on.mate, 0) + pic(on.mate, 1) + "</i>"; return '<span class="mt mt-' + on.mate + '" aria-hidden="true">' + h + "</span>"; }
  function steps(e) { var m = FOOT[on.step]; return m ? many(m[0], m[1], "sp sp-" + on.step, e) : ""; }
  function deco() { return S.filter(function (x) { return x[2] === "deco" && on[x[0]]; }).map(function (x) { return pic(x[0], 0, "dc " + x[0]); }).join(""); }
  function toy() { return on.toy ? '<span class="ty ' + on.toy + '">' + pic(on.toy, 0) + "</span>" : ""; }
  function play(root) { Array.prototype.forEach.call(root.querySelectorAll(".mt,.sp"), function (x) { x.parentNode.replaceChild(x.cloneNode(true), x); }); var t = root.querySelector(".ty"); if (!t) return; var n = t.cloneNode(true); n.className = n.className.replace(" go2", "") + " go2"; t.parentNode.replaceChild(n, t); }
  function using(x) { return x[2] === "deco" ? !!on[x[0]] : on[x[2]] === x[0]; }
  function wearIt(x) { if (x[2] === "deco") on[x[0]] = !on[x[0]]; else on[x[2]] = using(x) ? null : x[0]; }
  function price(n) { return '<span class="coin" aria-hidden="true"></span>' + n; }
  function open(view, back) {
    var P = K(), g = window.EGG, m = g.coins(), T = { toy: ["玩|ㄨㄢˊ", "收|ㄕㄡ 起|ㄑㄧˇ 來|ㄌㄞˊ"], mate: ["一|ㄧˋ 起|ㄑㄧˇ 走|ㄗㄡˇ", "先|ㄒㄧㄢ 休|ㄒㄧㄡ 息|ㄒㄧˊ"], step: ["用|ㄩㄥˋ 這|ㄓㄜˋ 個|ㄍㄜ˙", "收|ㄕㄡ 起|ㄑㄧˇ 來|ㄌㄞˊ"], deco: ["擺|ㄅㄞˇ 出|ㄔㄨ 來|ㄌㄞˊ", "收|ㄕㄡ 起|ㄑㄧˇ 來|ㄌㄞˊ"] };
    P.show('<div class="top shoptop"><span class="boss">' + pic("boss", 0) + '</span><h1 tabindex="-1">' + P.Z("小|ㄒㄧㄠˇ 鼠|ㄕㄨˇ 商|ㄕㄤ 店|ㄉㄧㄢˋ") + '</h1><p class="purse" aria-label="有 ' + m + ' 枚書幣">' + price(m) + '</p><button class="sub">' + P.Z("回|ㄏㄨㄟˊ 上|ㄕㄤˋ 頁|ㄧㄝˋ") + '</button></div><p class="fact how">借一本沒借過的書，得 1 枚書幣，明天拿到。</p><div class="shop"><div class="try">' + view + '</div><div class="goods">' + S.map(function (x, i) {
      var h = own[x[0]], u = h && using(x), poor = !h && x[3] > m, n = P.plain(x[1]);
      return '<button data-g="' + i + '"' + (poor ? " disabled" : "") + ' class="' + (u ? "use" : h ? "own" : "") + '" aria-label="' + n + (h ? "，" + P.plain(T[x[2]][u ? 1 : 0]) : "，" + x[3] + " 枚書幣" + (poor ? "，還差 " + (x[3] - m) + " 枚" : "")) + '"><span class="gp">' + pic(x[0], 0) + "</span><b>" + P.Z(x[1]) + "</b><em>" + (h ? P.Z(T[x[2]][u ? 1 : 0]) : poor ? "還差 " + (x[3] - m) + " 枚" : price(x[3])) + "</em></button>"; }).join("") + "</div></div>");
    g.wake(); P.on(".sub", back);
    P.on("[data-g]", function (b) { var x = S[+b.getAttribute("data-g")], y = window.pageYOffset; window.PAD.act(own[x[0]] ? { op: "wear", g: x[0], on: !using(x) } : { op: "buy", g: x[0] }, function () { g.shop(); window.scrollTo(0, y); var f = P.app.querySelector('[data-g="' + b.getAttribute("data-g") + '"]'); if (f) f.focus(); }); });
  }
  window.SHOP = { reset: reset, load: function (o, w, s) { own = o; on = w; spent = s; }, mates: mates, steps: steps, look: function () { return { c: on.mate || "", f: on.step || "" }; }, deco: deco, toy: toy, play: play, open: open, price: price, spent: function () { return spent; } };
  reset();
})();
