// 挑一隻書寵（測試版）：挑動物 → 選可愛或帥氣 → 看牠動、看櫃台大小。只用 ES5（iOS 12）。不需要掃證，也不記錄任何資料。
(function () {
  "use strict";
  var app = document.getElementById("app"), V = "?v=10";
  // 名字（注音）、可愛版會不會浮著、帥氣版會不會浮著、帥氣版往哪邊衝、一句介紹（介紹裡的事實 12-29 查過）、長大後的稱號（可愛／帥氣）
  var P = [
    ["shihu", "石|ㄕˊ 虎|ㄏㄨˇ", 0, 0, -1, "額頭有兩條白線。曾文溪邊拍到過牠。",
      "斑|ㄅㄢ 斑|ㄅㄢ 小|ㄒㄧㄠˇ 隊|ㄉㄨㄟˋ 長|ㄓㄤˇ", "月|ㄩㄝˋ 影|ㄧㄥˇ 疾|ㄐㄧˊ 風|ㄈㄥ"],
    ["jing", "抹|ㄇㄛˇ 香|ㄒㄧㄤ 鯨|ㄐㄧㄥ", 1, 1, 1, "頭又大又方，住在很深的海裡。",
      "泡|ㄆㄠˋ 泡|ㄆㄠˋ 大|ㄉㄚˋ 頭|ㄊㄡˊ", "銀|ㄧㄣˊ 河|ㄏㄜˊ 巨|ㄐㄩˋ 鯨|ㄐㄧㄥ"],
    ["pilu", "黑|ㄏㄟ 面|ㄇㄧㄢˋ 琵|ㄆㄧˊ 鷺|ㄌㄨˋ", 0, 1, -1, "嘴巴像一支黑色的湯匙。",
      "湯|ㄊㄤ 匙|ㄔˊ 小|ㄒㄧㄠˇ 廚|ㄔㄨˊ 師|ㄕ", "黑|ㄏㄟ 面|ㄇㄧㄢˋ 金|ㄐㄧㄣ 羽|ㄩˇ 俠|ㄒㄧㄚˊ"],
    ["xiniu", "早|ㄗㄠˇ 坂|ㄅㄢˇ 犀|ㄒㄧ 牛|ㄋㄧㄡˊ", 0, 0, -1, "很久以前住在臺灣，現在只剩下化石。",
      "圓|ㄩㄢˊ 滾|ㄍㄨㄣˇ 小|ㄒㄧㄠˇ 坦|ㄊㄢˇ 克|ㄎㄜˋ", "遠|ㄩㄢˇ 古|ㄍㄨˇ 戰|ㄓㄢˋ 甲|ㄐㄧㄚˇ"],
    ["caoxiao", "草|ㄘㄠˇ 鴞|ㄒㄧㄠ", 0, 1, 1, "臉像一顆愛心，住在草地上。",
      "愛|ㄞˋ 心|ㄒㄧㄣ 瞌|ㄎㄜ 睡|ㄕㄨㄟˋ 蟲|ㄔㄨㄥˊ", "無|ㄨˊ 聲|ㄕㄥ 夜|ㄧㄝˋ 翼|ㄧˋ"],
    ["bibi", "白|ㄅㄞˊ 鼻|ㄅㄧˊ 心|ㄒㄧㄣ", 0, 0, -1, "臉上有一道白線。台江國家公園裡就有。",
      "果|ㄍㄨㄛˇ 果|ㄍㄨㄛˇ 大|ㄉㄚˋ 盜|ㄉㄠˋ", "白|ㄅㄞˊ 焰|ㄧㄢˋ 夜|ㄧㄝˋ 行|ㄒㄧㄥˊ 者|ㄓㄜˇ"],
    ["shuizhi", "水|ㄕㄨㄟˇ 雉|ㄓˋ", 0, 1, 1, "腳趾很長，可以走在水面的葉子上。",
      "葉|ㄧㄝˋ 上|ㄕㄤˋ 小|ㄒㄧㄠˇ 舞|ㄨˇ 者|ㄓㄜˇ", "凌|ㄌㄧㄥˊ 波|ㄅㄛ 飛|ㄈㄟ 羽|ㄩˇ"],
    ["meng", "食|ㄕˊ 蟹|ㄒㄧㄝˋ 獴|ㄇㄥˇ", 0, 0, -1, "愛吃螃蟹，鼻子紅紅的，毛像蓑衣。",
      "螃|ㄆㄤˊ 蟹|ㄒㄧㄝˋ 偵|ㄓㄣ 探|ㄊㄢˋ", "裂|ㄌㄧㄝˋ 甲|ㄐㄧㄚˇ 獵|ㄌㄧㄝˋ 人|ㄖㄣˊ"]
  ];
  function zh(s) { var t = (s.match(/[ˊˇˋ]/) || [""])[0], l = /˙/.test(s) ? ["˙"] : []; s.replace(/[ˊˇˋ˙]/g, "").split("").forEach(function (c) { l.push(c === "ㄧ" ? "一" : c); });
    return '<i aria-hidden="true">' + l.map(function (c, i) { return "<s" + (c === "˙" ? ' class="d"' : "") + ">" + c + (t && i === l.length - 1 ? "<u>" + t + "</u>" : "") + "</s>"; }).join("") + "</i>"; }
  function Z(s) { return s.split(" ").map(function (w) { var a = w.split("|"); return a[1] ? '<span class="zy">' + a[0] + zh(a[1]) + "</span>" : a[0]; }).join(""); }
  function plain(s) { return s.split(" ").map(function (w) { return w.split("|")[0]; }).join(""); }
  function img(p, k) { return '<img src="p/' + p[0] + "-" + k + ".png" + V + '" alt="">'; }
  function rigged(p, k) { return '<span class="pet" data-p="' + p[0] + "-" + k + '">' + img(p, k) + "</span>"; }
  function show(h) { RIG.clear(); app.innerHTML = h; window.scrollTo(0, 0); var t = app.querySelector("h1"); if (t) t.focus(); }
  function on(q, f) { Array.prototype.forEach.call(app.querySelectorAll(q), function (b) { b.onclick = function () { f(b); }; }); }
  var CUTE = "可|ㄎㄜˇ 愛|ㄞˋ", COOL = "帥|ㄕㄨㄞˋ 氣|ㄑㄧˋ", BACK = "重|ㄔㄨㄥˊ 挑|ㄊㄧㄠ 一|ㄧˋ 隻|ㄓ";
  function pets(p) { Array.prototype.forEach.call(app.querySelectorAll(".pet"), function (x) { var id = x.getAttribute("data-p"), cool = id.slice(-1) === "b"; RIG.add(x, id, cool ? p[3] : p[2], cool ? p[4] : 0); }); }
  function list() {
    show('<div class="top"><h1 tabindex="-1">' + Z("挑|ㄊㄧㄠ 一|ㄧˋ 隻|ㄓ 書|ㄕㄨ 寵|ㄔㄨㄥˇ") + '</h1></div><div class="all">' + P.map(function (p, i) { return '<button data-i="' + i + '" aria-label="' + plain(p[1]) + '">' + img(p, "a") + "<b>" + Z(p[1]) + "</b></button>"; }).join("") + '</div><p class="foot">測試版，不會記錄。<button class="txt">從一顆蛋開始</button></p>');
    on(".txt", function () { window.EGG.start(); }); on(".all button", function (b) { style(+b.getAttribute("data-i")); });
  }
  function style(i) {
    var p = P[i];
    show('<div class="top"><h1 tabindex="-1">' + Z(p[1] + " 長|ㄓㄤˇ 大|ㄉㄚˋ 要|ㄧㄠˋ 變|ㄅㄧㄢˋ 怎|ㄗㄣˇ 樣|ㄧㄤˋ") + '</h1><button class="sub">' + Z(BACK) + '</button></div><p class="fact">' + p[5] + '</p><div class="two">' +
      '<div class="pick">' + rigged(p, "a") + '<h2>' + Z(p[6]) + '</h2><button class="go" data-k="a">' + Z("我|ㄨㄛˇ 要|ㄧㄠˋ " + CUTE + " 的|ㄉㄜ˙") + "</button></div>" +
      '<div class="pick">' + rigged(p, "b") + '<h2>' + Z(p[7]) + '</h2><button class="go" data-k="b">' + Z("我|ㄨㄛˇ 要|ㄧㄠˋ " + COOL + " 的|ㄉㄜ˙") + "</button></div></div>");
    pets(p); on(".sub", list); on(".go", function (b) { done(i, b.getAttribute("data-k")); });
  }
  function done(i, k) {
    var p = P[i], air = k === "a" ? p[2] : p[3], n = plain(p[1]);
    show('<div class="end"><button class="stage" aria-label="摸摸' + n + '"><span class="floor"' + (air ? " hidden" : "") + '></span><span class="in">' + rigged(p, k) + '</span></button><div class="side"><h1 tabindex="-1">' + Z(k === "a" ? p[6] : p[7]) + '</h1><p class="kind">' + Z(p[1]) + "</p><p>" + Z("摸|ㄇㄛ 摸|ㄇㄛ 牠|ㄊㄚ 看|ㄎㄢˋ 看|ㄎㄢˋ") + '</p><button class="go">' + Z("換|ㄏㄨㄢˋ 成|ㄔㄥˊ " + (k === "a" ? COOL : CUTE) + " 的|ㄉㄜ˙") + '</button><button class="sub">' + Z(BACK) + '</button><div class="desk"><p>借書時，牠會這麼大，出現在櫃台的螢幕上。</p>' + rigged(p, k) + "</div></div></div>");
    pets(p); on(".stage", function () { RIG.poke(); });
    on(".go", function () { done(i, k === "a" ? "b" : "a"); }); on(".sub", list);
  }
  window.PET = { P: P, V: V, app: app, Z: Z, plain: plain, rigged: rigged, pets: pets, show: show, on: on, list: list };
  if (location.hash === "#all") list(); else window.EGG.start();      // 預設從一顆蛋開始；網址加 #all 直接看八隻
  // 帥氣版等第一頁畫好再先抓，點進去就不用等
  window.addEventListener("load", function () { setTimeout(function () { P.forEach(function (p) { new Image().src = "p/" + p[0] + "-b.png" + V; }); }, 300); });
})();
