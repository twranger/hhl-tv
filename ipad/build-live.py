#!/usr/bin/env python3
"""由測試站的原始檔產生正式頁：hhl-tv/ipad/（iPad 書寵＋電視牆書寵相遇）。用法：python3 build-live.py 目的資料夾 版本號
產生出來的檔案不要手動改；要改就改這裡或原始檔，再重新產生。"""
import os, re, shutil, sys
L = os.path.dirname(os.path.abspath(__file__)); O, VER = sys.argv[1], sys.argv[2]
rd = lambda p: open(os.path.join(L, p), encoding='utf-8').read()
HEAD = "// 這個檔案由 ipad-lab/build-live.py 產生，不要直接改\n"
def wr(p, s): open(os.path.join(O, p), 'w', encoding='utf-8').write(s)
def sub(s, pairs):
    for a, b in pairs:
        assert s.count(a) == 1, (s.count(a), a[:100]); s = s.replace(a, b)
    return s
os.makedirs(O + '/p', exist_ok=True)
now = re.search(r'"(\?v=\d+)"', rd('world.js')).group(1); ver = lambda s: s.replace(now, '?v=' + VER)
for f in os.listdir(L + '/pet/img'):
    if re.match(r'^[a-z]{2,10}-[012]\.png$', f): shutil.copy(f'{L}/pet/img/{f}', f'{O}/p/{f}')
shutil.copy(L + '/day.jpg', O + '/day.jpg'); shutil.copy(L + '/stage.jpg', O + '/p/stage.jpg')
for f in ('zxing.min.js', 'zxing-LICENSE.txt'): shutil.copy(f'{L}/live/{f}', f'{O}/{f}')
wr('rig.js', HEAD + ver(rd('rig.js'))); wr('fx.js', HEAD + ver(rd('fx.js')))
# ---- 條碼與相機：沿用 12-29 在實機修好的那一份 ----
art = rd('art.js'); wr('bcode.js', HEAD + art[art.index('// 前鏡頭專用：讀借書證上的 CODE 128'):])
pad = rd('pad.js'); a = pad.index('  var Scan = {'); scan = pad[a:pad.index('  // ---------- 跟櫃台配對', a)].replace('lab.cam', 'pad.cam')
live = rd('live/pad.js'); assert live.count('  //SCAN//\n') == 1; wr('pad.js', HEAD + live.replace('  //SCAN//\n', scan))
wr('pet.js', HEAD + sub(ver(rd('pet.js')), [('  if (location.hash === "#all") list(); else window.EGG.start();      // 預設從一顆蛋開始；網址加 #all 直接看八隻\n', '')]))
# ---- 書寵：資料改由雲端給，按鈕先問過雲端 ----
egg = ver(rd('egg.js'))
i, j = egg.index('  function books() {'), egg.index('  // 今天借的書要帶回家過一夜'); egg = egg[:i] + '  function books() { return ""; }\n' + egg[j:]
i, j = egg.index('  function page(stage, h, body) {'), egg.index('  function start() {')
egg = egg[:i] + '''  function page(stage, h, body) {
    K().show('<div class="end">' + stage.replace(/<\\/(button|div)>$/, purse() + "</$1>") + '<div class="side"><h1 tabindex="-1">' + K().Z(h) + "</h1>" + body + '<button class="sub bye" data-a="bye">' + K().Z("換|ㄏㄨㄢˋ 下|ㄒㄧㄚˋ 一|ㄧˊ 位|ㄨㄟˋ") + "</button></div></div>");
    K().on("#job", jobs);
  }
  // 我有幾枚：跟按鈕上「要花幾枚」分開寫（老師 12-31：學生看不出自己有多少）
  function purse() { var n = coins(); return tot ? '<span class="havec">' + K().Z("我|ㄨㄛˇ 有|ㄧㄡˇ") + window.SHOP.price(n) + K().Z("枚|ㄇㄟˊ 書|ㄕㄨ 幣|ㄅㄧˋ") + "</span>" : ""; }
  // 雲端給的樣子：本數、九類、動物、買過的東西
  function load(v) { V = v; C = v.c; tot = v.tot; base = v.tot - v.n; pet = v.p ? find(v.p) : null; st = v.s; elem = v.p ? v.e : null; M = v.m.map(function (o) { return { p: find(o.p), st: o.s, e: o.e }; }); job = v.job; window.SHOP.load(v.own, v.on, v.tot - v.coins); }
''' + egg[j:]
egg = sub(egg, [
    ('NEED = [0, 10, 15]', 'NEED = [0, 30, 50]'), ('var TVOK = true;', 'var V = null, SHOW = 3;'),
    ('function wait() { return 0; }', 'function wait() { return V && V.w || 0; }'),
    ('  function top() { return', '  function top() { return V ? V.e :'),
    ('  function start() { reset(); eggPage(""); }', '  function start(v) { reset(); load(v); if (!pet) eggPage(""); else if (ready()) evolve(); else home(true); }'),
    ('K().on(".knock button", function (b) { pet = find(b.getAttribute("data-i")); hatch(); });', 'K().on(".knock button", function (b) { window.PAD.act({ op: "hatch", p: b.getAttribute("data-i") }, hatch); });'),
    ('  function change() {\n    if (lock) return; lock = true; var old = pet[0] + "-" + st, a = st; st++; skip = false;', '  function change() { if (!lock) window.PAD.act({ op: "evolve", s: st }, grow); }\n  function grow() {\n    if (lock) return; lock = true; var a = st - 1, old = pet[0] + "-" + a; skip = false;'),
    ('  function fresh() { keep();', '  function fresh() { window.PAD.act({ op: "egg" }, function () { eggPage(""); }); }\n  function fresh0() { keep();'),
    ('job = +b.getAttribute("data-j"); jobs(); });', 'window.PAD.act({ op: "job", j: +b.getAttribute("data-j") }, jobs); });'),
    ('  window.EGG = { start: start,', '  window.EGG = { start: start, load: load, look: function () { var l = window.SHOP.look(); return { p: V.p, s: V.s, e: V.e, c: l.c, f: l.f }; }, home: function () { if (pet) home(false); else eggPage(""); },')])
# 商店、我的職業、我的書寵放一排；蛋的時候也看得到職業
JB = '\'<button class="sub" id="job">\' + K().Z("主|ㄓㄨˇ 人|ㄖㄣˊ 職|ㄓˊ 業|ㄧㄝˋ") + "</button>"'
egg = sub(egg, [('+ (TVOK ? \'<button class="sub" id="tv">\'', '+ ' + JB + ' + (TVOK ? \'<button class="sub" id="tv">\''),
    ('(M.length ? \'<div class="bar"><button class="sub" id="mine">\'', '(tot ? \'<div class="bar">\' + ' + JB + ' + "</div>" : "") + (M.length ? \'<div class="bar"><button class="sub" id="mine">\'')])
GO = '''  // 花書幣去電視牆：按一下就好，一天一次。排在最前面，牌子有金邊（老師 12-31）
  function go() { window.PAD.act({ op: "show" }, function () { home(false); }); }
  function walkBtn() { var a = K().Z("讓|ㄖㄤˋ 書|ㄕㄨ 寵|ㄔㄨㄥˇ 上|ㄕㄤˋ 電|ㄉㄧㄢˋ 視|ㄕˋ"), n = SHOW - coins(); return V.tv ? '<p class="onair">' + K().Z("牠|ㄊㄚ 上|ㄕㄤˋ 電|ㄉㄧㄢˋ 視|ㄕˋ 了|ㄌㄜ˙") + "</p>" : '<button class="sub" id="tv"' + (n > 0 ? ' disabled aria-label="讓書寵上電視，還差 ' + n + ' 枚書幣"' : "") + ">" + a + '<span class="have">' + (n > 0 ? "還差 " + n + " 枚" : window.SHOP.price(SHOW)) + "</span></button>"; }
'''
i = egg.index("(TVOK ? '<button"); j = egg.index(' : "")', i); egg = egg[:i] + 'walkBtn()' + egg[j + 6:]
a = ''' + '<span class="have">' + window.SHOP.price(coins()) + "</span></button>"'''; assert egg.count(a) == 1; egg = egg.replace(a, ' + "</button>"')
for w in ('測試版，不會記錄', '測試：假裝借書', 'window.api('): 
    if w == 'window.api(': egg = re.sub(r'  // 送牠去電視牆：.*?\n(?=  function bars)', lambda m: GO, egg, flags=re.S)
    assert w not in egg, w
wr('egg.js', HEAD + egg)
shop = ver(rd('shop.js'))
i = shop.index('    P.on("[data-g]", function (b) {'); j = shop.index('\n', i)
shop = shop[:i] + '''    P.on("[data-g]", function (b) { var x = S[+b.getAttribute("data-g")], y = window.pageYOffset; window.PAD.act(own[x[0]] ? { op: "wear", g: x[0], on: !using(x) } : { op: "buy", g: x[0] }, function () { g.shop(); window.scrollTo(0, y); var f = P.app.querySelector('[data-g="' + b.getAttribute("data-g") + '"]'); if (f) f.focus(); }); });''' + shop[j:]
shop = sub(shop, [('  window.SHOP = { reset: reset,', '  window.SHOP = { reset: reset, load: function (o, w, s) { own = o; on = w; spent = s; },')])
wr('shop.js', HEAD + shop)
# ---- 頁面 ----
css = re.search(r'<style>.*?</style>', rd('pet.html'), re.S).group(0)
KAI = '@font-face{font-family:kai;font-weight:700;src:url(data:font/woff2;base64,' + rd('live/kai.txt') + ') format("woff2")}'      # 掃證頁標題用的楷體（霞鶩文楷 OFL），只留用到的字
css = css.replace('</style>', '\n' + KAI + '''
.side .bye{margin-top:30px}.stage .havec{position:absolute;left:14px;top:14px;z-index:4;display:flex;align-items:center;background:var(--card);border:3px solid var(--line);border-radius:14px;padding:6px 14px;font-size:26px;font-weight:700;line-height:1.4;color:var(--ink)}.havec .coin{margin:0 6px 0 10px}.havec>:last-child{margin-left:6px}.bar button[disabled]{opacity:1;background:#ebe2cf;color:var(--mute);cursor:default}.onair{flex:1;align-self:center;text-align:center;font-weight:700;color:#8a5a00}
.bar{display:flex;flex-wrap:wrap}.wait{pointer-events:none}.wait #app{opacity:.75}
.scan{position:fixed;left:0;top:0;right:0;bottom:0;overflow:hidden;background:#dbe5b9 url(p/stage.jpg) center 0/auto 128vh;color:#22392f;text-align:center;display:flex;flex-direction:column;align-items:center}
.way{flex:none;position:relative;height:33vh;width:100%}.arw{position:absolute;left:50%;top:1vh;height:27vh;width:21.6vh;margin-left:-10.8vh;fill:#ffd05a;stroke:#22392f;stroke-width:5;stroke-linejoin:round;-webkit-animation:hop 1.2s ease-in-out infinite;animation:hop 1.2s ease-in-out infinite}
.crd{position:absolute;left:50%;top:14vh;width:22vh;height:13.9vh;margin-left:-11vh;-webkit-animation:fly 3.6s ease-in-out infinite;animation:fly 3.6s ease-in-out infinite}.crd rect{fill:#fffdf7;stroke:#22392f;stroke-width:5}.crd circle{fill:#8fb7c4}.crd .ln{stroke:#a9b3a4;stroke-width:8;stroke-linecap:round;fill:none}.crd .br{stroke:#22392f;stroke-width:4;fill:none}
@-webkit-keyframes hop{50%{-webkit-transform:translateY(1.6vh)}}@keyframes hop{50%{transform:translateY(1.6vh)}}
@-webkit-keyframes fly{0%{-webkit-transform:translateY(5vh);opacity:0}14%{-webkit-transform:translateY(5vh);opacity:1}62%,82%{-webkit-transform:translateY(-21vh);opacity:1}92%,100%{-webkit-transform:translateY(-21vh);opacity:0}}@keyframes fly{0%{transform:translateY(5vh);opacity:0}14%{transform:translateY(5vh);opacity:1}62%,82%{transform:translateY(-21vh);opacity:1}92%,100%{transform:translateY(-21vh);opacity:0}}
.ask{flex:none;padding:0 20px;position:relative}.scan h1{color:#22392f;font-family:kai,"PingFang TC","Microsoft JhengHei",sans-serif;font-size:58px;line-height:1.36;white-space:nowrap}.scan h1 .zy i{font-weight:700}
.low{flex:1;min-height:0;width:100%;display:flex;align-items:flex-end;justify-content:center;padding-bottom:3.5vh}.low img{width:19vh;height:19vh;object-fit:contain;margin:0 1vh}
.cam{position:relative;flex:none;width:27vh;height:27vh;border-radius:50%;overflow:hidden;background:#cfdcc0;border:7px solid #fffdf7;-webkit-transform:translateZ(0);transform:translateZ(0);-webkit-mask-image:-webkit-radial-gradient(#fff,#000)}.cam video{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;-webkit-transform:scaleX(-1);transform:scaleX(-1)}.cam.back video{-webkit-transform:none;transform:none}
.nope{position:absolute;left:50%;top:62%;width:560px;max-width:92%;-webkit-transform:translate(-50%,-50%);transform:translate(-50%,-50%);background:#22392f;color:#fff;border-radius:30px;padding:26px 20px;font-size:38px;line-height:1.45;font-weight:700;visibility:hidden}.oh .nope{visibility:visible}.oh .arw{fill:#ff8a5c;-webkit-animation-duration:.4s;animation-duration:.4s}
.ph{position:absolute;left:0;top:0;right:0;bottom:0;display:flex;align-items:center;justify-content:center;flex-direction:column;font-size:28px;padding:30px;z-index:2}.ph:empty{display:none}.ph{background:#fdfbf4}.ph>div{max-width:22em}.ph .teach{padding:16px 40px;font-size:32px}.ph .why{font-size:23px;margin-top:16px}.ph.yes{background:#1d5a50;color:#fff;font-size:42px;font-weight:700}.ph.yes svg{width:24vh;height:24vh;fill:none;stroke:#ffd05a;stroke-width:13;stroke-linecap:round;stroke-linejoin:round}
/* 鏡頭在左邊、右邊、下面 */
.to-l .way,.to-r .way{position:absolute;top:50%;width:34vh;height:40vh;margin-top:-20vh}.to-l .way{left:3vh;-webkit-transform:rotate(-90deg);transform:rotate(-90deg)}.to-r .way{right:3vh;-webkit-transform:rotate(90deg);transform:rotate(90deg)}.to-l .ask,.to-r .ask{margin-top:9vh}.to-l .ask{padding-left:20vh}.to-r .ask{padding-right:20vh}.to-l .low{padding-left:20vh}.to-r .low{padding-right:20vh}.to-l h1,.to-r h1{font-size:54px}
.to-b{flex-direction:column-reverse}.to-b .way{-webkit-transform:rotate(180deg);transform:rotate(180deg)}.to-b .low{align-items:flex-start;padding:4vh 0 0}
@media (prefers-reduced-motion:reduce){.arw,.crd{-webkit-animation:none!important;animation:none!important}.crd{-webkit-transform:translateY(-6vh);transform:translateY(-6vh)}}
.scan .fact{margin-top:8px;font-size:27px;color:#22392f}.scan .unp{margin:12px auto 0;max-width:620px;font-size:21px;font-weight:700;color:#9a3f1f;background:#fdfbf4;border-radius:16px;padding:8px 18px}.mid{justify-content:center;text-align:center}.note p{font-size:26px;margin-top:14px;max-width:24em}
#oops{position:fixed;left:50%;bottom:28px;-webkit-transform:translateX(-50%);transform:translateX(-50%);background:var(--ink);color:#fff;border-radius:14px;padding:14px 28px;font-size:24px;font-weight:700;z-index:9}#oops[hidden]{display:none}
@media (max-width:660px){.scan h1{font-size:34px}.scan .fact{font-size:19px}.nope{font-size:25px}.low img{width:12vh}}
/* iPad 直放（老師 12-31：圖書室是直式）：書寵在上面、文字和按鈕在下面 */
@media (orientation:portrait) and (min-width:600px){
#app{padding:22px 30px 24px}.end{flex-direction:column;align-items:stretch;justify-content:center}.end>.stage{flex:none;width:100%;height:42vh;max-height:none}
.stage .in{width:37vh;height:37vh;margin-left:-18.5vh}.end>.side{flex:none;width:100%;max-width:620px;margin:0 auto;padding:24px 0 0;text-align:center}.side h1{font-size:46px;white-space:normal}.left{font-size:29px}.side .bye{margin-top:12px}.side button{min-height:62px}.bar{margin-top:10px}.bar .sub,.bar .onair{flex:1 1 44%}
.all{grid-template-columns:repeat(2,minmax(0,1fr));grid-gap:14px}.knock{grid-template-rows:repeat(4,minmax(0,1fr))}.knock button{min-height:0;overflow:hidden}.knock .dark,.knock .had{max-width:none;width:auto;height:calc((100vh - 330px)/4 - 50px)}.all b{font-size:30px}
.jobs{grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(3,minmax(0,1fr)) auto;grid-gap:12px;min-height:0}.jobs .g{width:calc((100vh - 330px)/3 - 112px);max-width:120px;margin-top:0}.jobs button{min-height:0;padding:6px 4px;justify-content:center}.jobs b{font-size:23px;margin-top:6px}.jobs strong{margin-top:4px}.jobs em{font-size:18px}
/* 隱藏職業：自己一條，橫著排 */
.jobs button:last-child{grid-column:1/-1;flex-direction:row;padding:8px 20px}.jobs button:last-child>*{margin:0 0 0 22px}.jobs button:last-child .g{width:64px;margin-left:0}.jobs button:last-child strong{line-height:1.5}
.shop{display:block}.shoptop{margin-bottom:6px}.how{margin-bottom:8px}.try .stage{width:100%;height:17vh;max-height:none}.try .in{width:16vh;height:16vh;margin-left:-8vh}.goods{margin:14px 0 0}.gp{height:60px}.gp img{max-height:60px}.fact{font-size:20px}.scan .fact{font-size:27px}
}
@media (orientation:portrait) and (min-width:600px) and (max-height:945px){.end>.stage{height:40vh}.stage .in{width:36vh;height:36vh;margin-left:-18vh}.try .stage{height:16vh}.try .in{width:14vh;height:14vh;margin-left:-7vh}.gp{height:50px}.gp img{max-height:50px}}
@media (orientation:landscape) and (max-height:760px){#app{padding-top:14px;padding-bottom:14px}.shoptop{margin-bottom:2px}.how{font-size:20px;margin-bottom:6px}.goods{grid-gap:8px!important}.goods button{padding-top:6px;padding-bottom:6px;min-height:0}.gp{height:40px}.gp img{max-height:40px}}
</style>''')
# iPad 的 100vh 比真正看得到的高（分頁列、網址列）：改用量出來的高度
css = css.replace('p/stage.jpg', 'p/stage.jpg?v=' + VER)
css = re.sub(r'(?<![\w.])(-?\d+(?:\.\d+)?)vh', r'calc(var(--vh,1vh)*\1)', css); assert '-calc' not in css
v = '?v=' + VER; tags = ''.join(f'<script src="{n}.js{v}"></script>' for n in ('bcode', 'rig', 'fx', 'pet', 'shop', 'egg', 'pad'))
wr('index.html', '<!DOCTYPE html>\n<!-- 這個檔案由 ipad-lab/build-live.py 產生，不要直接改 -->\n<html lang="zh-Hant" translate="no"><head><meta charset="utf-8"><title>我的書寵</title>\n<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer"><meta name="apple-mobile-web-app-capable" content="no">\n<link rel="icon" href="p/egg-0.png"><link rel="apple-touch-icon" href="p/shihu-0.png">\n' + css + '</head><body><div id="app"></div>\n<script>(function(){function f(){document.documentElement.style.setProperty("--vh",window.innerHeight/100+"px")}f();window.addEventListener("resize",f);window.addEventListener("orientationchange",function(){setTimeout(f,400)})})();</script>\n<script src="zxing.min.js" async></script>' + tags + '</body></html>\n')
# ---- 電視牆 ----
w = ver(rd('world.js')); i = w.index('var CAST = ['); j = w.index('  var prev = 0, sum = 0', i)
cast = re.search(r'var CAST = (\[\[.*?\]\]), q', w[i:j]).group(1)
w = w[:i] + '''  // 正式版：外層的電視牆把今天的名單放在 HHLPETS
  var CAST = ''' + cast + ''', out = null; try { out = window.parent !== window ? window.parent : null; } catch (e) {}
  var q = ((out && out.HHLPETS) || []).slice(0, LIMIT), wait = 0.4; var real = q.map(function (o) { return o.p + o.s; });
  // 今天來的還不多：真的書寵先上，再由沒有牌子的動物補滿，草地才不會空空的（老師 12-31：只有一隻）
  q = q.concat(CAST.filter(function (c) { return real.indexOf(c[0] + c[1]) < 0; }).map(function (c) { return { p: c[0], s: c[1], e: c[2], c: c[3], f: c[4], i: "" }; })).slice(0, LIMIT);
''' + w[j:]
w = sub(w, [('LIMIT = 8;', 'LIMIT = old ? 6 : 8;'), ('wait -= dt; ask += dt;', 'wait -= dt;'), (' if (ask > 5) { ask = 0; poll(); }', ''),
    ('no.textContent = "這台電視的瀏覽器畫不出書寵"; return; }', 'no.textContent = "這台電視的瀏覽器畫不出書寵"; fail("webgl"); return; }'),
    ('  function size() {', '  function fail(why) { try { if (window.parent !== window && window.parent.petsFail) window.parent.petsFail(why); } catch (e) {} }\n  function size() {'),
    ('window.WORLD.fps = Math.round(cnt / sum);', 'window.WORLD.fps = Math.round(cnt / sum); if (window.WORLD.fps < 9 && wide <= 800) fail("fps" + window.WORLD.fps);'),
    ('e.preventDefault(); location.reload();', 'e.preventDefault(); fail("lost");')])
assert 'api' not in w.split('window.WORLD')[0][-400:]
wr('world.js', HEAD + w)
h = ver(rd('world.html')); h = sub(h, [(f'<script src="net.js{v}"></script>', ''), ('書寵相遇（電視牆測試版）', '書寵相遇')]); wr('world.html', h.replace('<!doctype html>', '<!doctype html><!-- 這個檔案由 ipad-lab/build-live.py 產生，不要直接改 -->', 1))
print(sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(O) for f in fs) // 1024, 'KB')
