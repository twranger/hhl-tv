// 書寵（測試版）：八隻動物、三個型態、看牠動、看櫃台大小。只用 ES5（iOS 12）。不需要掃證，也不記錄任何資料。
(function () {
  "use strict";
  var app = document.getElementById("app"), V = "?v=30";
  // 12-30 學生覺得抹香鯨、水雉的蝴蝶翅膀、食蟹獴的蟹螯很怪：抹香鯨換成梅花鹿、食蟹獴重畫好了（牠吃螃蟹，不能畫成跟螃蟹做朋友），水雉 12-31 重畫好了，照真的繁殖羽畫。HOLD＝長大的樣子還沒好（現在沒有）
  // 名字（注音）、三個型態會不會浮著（幼年 成長 完全體）、完全體往哪邊衝、一句介紹（介紹裡的事實 12-29 查過）、成長與完全體的名字
  var P = [
    ["shihu", "石|ㄕˊ 虎|ㄏㄨˇ", "000", 1, "額頭有兩條白線。曾文溪邊拍到過牠。",
      "彎|ㄨㄢ 月|ㄩㄝˋ 行|ㄒㄧㄥˊ 者|ㄓㄜˇ", "月|ㄩㄝˋ 影|ㄧㄥˇ 疾|ㄐㄧˊ 風|ㄈㄥ"],
    ["lu", "梅|ㄇㄟˊ 花|ㄏㄨㄚ 鹿|ㄌㄨˋ", "000", 1, "以前臺灣的平原到處都有牠。公鹿會長角，越大分叉越多。",
      "追|ㄓㄨㄟ 風|ㄈㄥ 小|ㄒㄧㄠˇ 鹿|ㄌㄨˋ", "千|ㄑㄧㄢ 枝|ㄓ 鹿|ㄌㄨˋ 王|ㄨㄤˊ"],
    ["pilu", "黑|ㄏㄟ 面|ㄇㄧㄢˋ 琵|ㄆㄧˊ 鷺|ㄌㄨˋ", "011", -1, "嘴巴像一支黑色的湯匙。",
      "乘|ㄔㄥˊ 風|ㄈㄥ 旅|ㄌㄩˇ 者|ㄓㄜˇ", "遠|ㄩㄢˇ 洋|ㄧㄤˊ 風|ㄈㄥ 帆|ㄈㄢˊ"],
    ["xiniu", "早|ㄗㄠˇ 坂|ㄅㄢˇ 犀|ㄒㄧ 牛|ㄋㄧㄡˊ", "000", 1, "很久以前住在臺灣，現在只剩下化石。",
      "小|ㄒㄧㄠˇ 角|ㄐㄧㄠˇ 勇|ㄩㄥˇ 士|ㄕˋ", "遠|ㄩㄢˇ 古|ㄍㄨˇ 守|ㄕㄡˇ 護|ㄏㄨˋ 者|ㄓㄜˇ"],
    ["caoxiao", "草|ㄘㄠˇ 鴞|ㄒㄧㄠ", "000", -1, "臉像一顆愛心，住在草地上。",
      "小|ㄒㄧㄠˇ 浪|ㄌㄤˋ 飛|ㄈㄟ 羽|ㄩˇ", "草|ㄘㄠˇ 海|ㄏㄞˇ 怒|ㄋㄨˋ 濤|ㄊㄠˊ"],
    ["bibi", "白|ㄅㄞˊ 鼻|ㄅㄧˊ 心|ㄒㄧㄣ", "000", -1, "臉上有一道白線。台江國家公園裡就有。",
      "追|ㄓㄨㄟ 風|ㄈㄥ 絨|ㄖㄨㄥˊ 球|ㄑㄧㄡˊ", "漫|ㄇㄢˋ 天|ㄊㄧㄢ 飛|ㄈㄟ 絮|ㄒㄩˋ"],
    ["shuizhi", "水|ㄕㄨㄟˇ 雉|ㄓˋ", "000", 1, "臺南的市鳥。腳趾很長，可以走在水面的葉子上。",
      "踏|ㄊㄚˋ 葉|ㄧㄝˋ 少|ㄕㄠˋ 年|ㄋㄧㄢˊ", "凌|ㄌㄧㄥˊ 波|ㄅㄛ 仙|ㄒㄧㄢ 子|ㄗˇ"],
    ["meng", "食|ㄕˊ 蟹|ㄒㄧㄝˋ 獴|ㄇㄥˇ", "000", 0, "愛吃螃蟹，鼻子紅紅的，毛像蓑衣。",
      "溪|ㄒㄧ 邊|ㄅㄧㄢ 獵|ㄌㄧㄝˋ 手|ㄕㄡˇ", "蓑|ㄙㄨㄛ 衣|ㄧ 俠|ㄒㄧㄚˊ 客|ㄎㄜˋ"]
  ], HOLD = {}, AGE = ["幼|ㄧㄡˋ 年|ㄋㄧㄢˊ", "成|ㄔㄥˊ 長|ㄓㄤˇ", "完|ㄨㄢˊ 全|ㄑㄩㄢˊ 體|ㄊㄧˇ"];
  function zh(s) { var t = (s.match(/[ˊˇˋ]/) || [""])[0], l = /˙/.test(s) ? ["˙"] : []; s.replace(/[ˊˇˋ˙]/g, "").split("").forEach(function (c) { l.push(c === "ㄧ" ? "一" : c); });
    return '<i aria-hidden="true">' + l.map(function (c, i) { return "<s" + (c === "˙" ? ' class="d"' : "") + ">" + c + (t && i === l.length - 1 ? "<u>" + t + "</u>" : "") + "</s>"; }).join("") + "</i>"; }
  function Z(s) { return s.split(" ").map(function (w) { var a = w.split("|"); return a[1] ? '<span class="zy">' + a[0] + zh(a[1]) + "</span>" : a[0]; }).join(""); }
  function plain(s) { return s.split(" ").map(function (w) { return w.split("|")[0]; }).join(""); }
  function img(p, k) { return '<img src="p/' + p[0] + "-" + k + ".png" + V + '" alt="">'; }
  // 三個型態用同一把尺：幼年小、完全體大
  function rigged(p, k) { return '<span class="pet z' + k + '" data-p="' + p[0] + "-" + k + '">' + img(p, k) + "</span>"; }
  function name(p, k) { return k ? p[4 + k] : p[1]; }
  function air(p, k) { return p[2].charAt(k) === "1"; }
  function show(h) { RIG.clear(); app.innerHTML = h; window.scrollTo(0, 0); var t = app.querySelector("h1"); if (t) t.focus(); }
  function on(q, f) { Array.prototype.forEach.call(app.querySelectorAll(q), function (b) { b.onclick = function () { f(b); }; }); }
  function pets(p) { Array.prototype.forEach.call(app.querySelectorAll(".pet"), function (x) { var id = x.getAttribute("data-p"), k = +id.slice(-1); RIG.add(x, id, air(p, k) ? 1 : 0, k === 2 ? p[3] : 0); }); }
  function list() {
    show('<div class="top"><h1 tabindex="-1">' + Z("認|ㄖㄣˋ 識|ㄕˋ 書|ㄕㄨ 寵|ㄔㄨㄥˇ") + '</h1></div><div class="all">' + P.map(function (p, i) { return '<button data-i="' + i + '" aria-label="' + plain(p[1]) + '">' + img(p, 0) + "<b>" + Z(p[1]) + "</b></button>"; }).join("") + '</div><p class="foot">測試版，不會記錄。<button class="txt">從一顆蛋開始</button></p>');
    on(".txt", function () { window.EGG.start(); }); on(".all button", function (b) { line(+b.getAttribute("data-i")); });
  }
  // 一隻動物的三個型態排在一起，摸哪一隻哪一隻動
  function line(i) {
    var p = P[i];
    show('<div class="top"><h1 tabindex="-1">' + Z(p[1]) + '</h1><button class="sub">' + Z("看|ㄎㄢˋ 別|ㄅㄧㄝˊ 隻|ㄓ") + '</button></div><p class="fact">' + p[4] + (HOLD[p[0]] ? " 長大的樣子正在重畫。" : "") + '</p><div class="line">' + (HOLD[p[0]] ? [0] : [0, 1, 2]).map(function (k) {
      return '<button data-k="' + k + '" aria-label="摸摸' + plain(name(p, k)) + '"><span class="slot">' + rigged(p, k) + "</span><b>" + Z(name(p, k)) + "</b><em>" + Z(AGE[k]) + "</em></button>"; }).join("") + '</div><div class="desk"><p>借書時，牠會這麼大，出現在櫃台的螢幕上。</p><span class="mini">' + rigged(p, HOLD[p[0]] ? 0 : 2) + "</span></div>");
    pets(p); on(".sub", list); on(".line button", function (b) { RIG.poke(b.querySelector(".pet")); });
  }
  window.PET = { P: P, HOLD: HOLD, V: V, AGE: AGE, name: name, air: air, app: app, Z: Z, plain: plain, rigged: rigged, pets: pets, show: show, on: on, list: list };
  if (location.hash === "#all") list(); else window.EGG.start();      // 預設從一顆蛋開始；網址加 #all 直接看八隻
  // 後面的型態等第一頁畫好再先抓，進化時就不用等
  window.addEventListener("load", function () { setTimeout(function () { P.forEach(function (p) { (HOLD[p[0]] ? [0] : [0, 1, 2]).forEach(function (k) { new Image().src = "p/" + p[0] + "-" + k + ".png" + V; }); }); }, 300); });
})();
