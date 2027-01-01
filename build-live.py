#!/usr/bin/env python3
"""由測試站的原始檔產生正式頁：hhl-tv/ipad/（iPad 書寵＋電視牆書寵相遇）。用法：python3 build-live.py 目的資料夾 版本號
產生出來的檔案不要手動改；要改就改這裡或原始檔，再重新產生。"""
import os, re, shutil, sys
L = os.path.dirname(os.path.abspath(__file__)); O, VER = sys.argv[1], sys.argv[2]
rd = lambda p: open(os.path.join(L, p), encoding='utf-8').read()
HEAD = "// 這個檔案由 ipad-next/build-live.py 產生，不要直接改\n"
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
pet = ver(rd('pet.js')); i, j = pet.index('  // 老師的測試台'), pet.index('  window.PET = {'); pet = pet[:i] + pet[j:]      # 測試台不上線
wr('pet.js', HEAD + sub(pet, [('  if (parent === window && location.search.indexOf("view") < 0) return bench();\n', ''), (' try { if (parent !== window) parent.LAB(); } catch (e) {}', ''),
    ('  if (location.hash === "#all") list(); else window.EGG.start();      // 預設從一顆蛋開始；網址加 #all 直接看八隻\n', '')]))
# ---- 書寵：資料改由雲端給，按鈕先問過雲端 ----
egg = ver(rd('egg.js'))
def cut(a, z, new):
    global egg
    assert egg.count(a) == 1, (egg.count(a), a); i = egg.index(a); j = egg.index(z, i); egg = egg[:i] + new + egg[j:]
cut('  // 下一顆蛋的機率：', '  function sum(e)', '')                                   # 抽蛋、分本數都在雲端（server/api/_pet.js），這裡只畫畫面
cut('  // 老師看的（在 iPad 外框外面）', '  // 今天借的書要帶回家過一夜', '')
cut('  function borrow(k) {', '  // 屬性的光點', '')
cut('  function start() {', '  function here(joy)', '''  // 雲端給的樣子：一窩（蛋只知道花紋）、正在培養哪隻、和哪隻出門、九類本數、買過的東西
  function load(v) { V = v; C = v.c; tot = v.tot; L = v.L.map(function (o) { return { p: o.g ? null : find(o.p), e: o.e, s: o.s || 0, n: o.n, egg: !!o.g }; }); cur = v.cur; out = v.out; news = !!v.nw; job = v.job; window.SHOP.load(v.own, v.on, v.tot - v.coins); look(cur); }
  function start(v) { reset(); load(v); if (cur >= 0 && pet && ready()) evolve(); else here(true); }
''')
cut('  // 送牠去電視牆：', '  function bars()', '''  // 花書幣去電視牆：按一下就好，一天一次。排在最前面，牌子有金邊（老師 12-31）。去的是「一起出門」的那隻
  function go() { window.PAD.act({ op: "show" }, function () { here(); }); }
  function tvBtn(o) { var n = SHOW - coins(), i = '<span class="tvi">' + pic(o.p[0] + "-" + o.s) + "</span>", a = "上|ㄕㄤˋ 電|ㄉㄧㄢˋ 視|ㄕˋ"; return V.tv ? '<span class="onair"><span class="ic">' + i + "</span>" + K().Z(a + " 了|ㄌㄜ˙") + "</span>" : '<button id="tv"' + (n > 0 ? ' disabled aria-label="上電視，還差 ' + n + ' 枚書幣"' : "") + '><span class="ic">' + i + "</span>" + K().Z(a) + '<span class="have">' + (n > 0 ? "差 " + n + " 枚" : window.SHOP.price(SHOW)) + "</span></button>"; }
  // 左上角寫我有幾枚（老師 12-31：學生看不出自己有多少），右上角換下一位
  function chips(p) { return '<div class="chips">' + (p && out >= 0 ? '<span class="havec">' + K().Z("我|ㄨㄛˇ 有|ㄧㄡˇ") + window.SHOP.price(coins()) + K().Z("枚|ㄇㄟˊ 書|ㄕㄨ 幣|ㄅㄧˋ") + "</span>" : "<span></span>") + '<button class="bye" data-a="bye">' + K().Z("換|ㄏㄨㄢˋ 下|ㄒㄧㄚˋ 一|ㄧˊ 位|ㄨㄟˋ") + "</button></div>"; }
''')
egg = sub(egg, [
    ('var TVOK = true;', 'var V = null, SHOW = 3;'), ('EGGS = 3, EVERY = 10;      // 孵化、第二型態、第三型態；一開始幾顆蛋、之後每幾本多一顆', 'EGGS = 3, EVERY = 10;'),
    ('function wait() { return 0; }', 'function wait() { return V && V.w || 0; }'),
    ('K().show(\'<div class="scene"><div class="ttl"><h1 tabindex="-1">\' + K().Z(h)', 'K().show(\'<div class="scene">\' + chips(true) + \'<div class="ttl"><h1 tabindex="-1">\' + K().Z(h)'),
    ('K().show(\'<div class="scene"><div class="ttl"><h1 tabindex="-1">\' + K().Z("選', 'K().show(\'<div class="scene">\' + chips(false) + \'<div class="ttl"><h1 tabindex="-1">\' + K().Z("選'),
    ('function raise(i) { cur = i; skip = false; feed(); here(); }', 'function raise(i) { window.PAD.act({ op: "raise", i: i }, function () { skip = false; if (pet && ready()) evolve(); else here(); }); }'),
    ('K().on("#who", function () { x.egg = false; if (out < 0) out = at; look(at); hatch(); }); }', 'K().on("#who", function () { window.PAD.act({ op: "hatch" }, hatch); }); }'),
    ('K().on("#out", function () { out = i; visit(i); });', 'K().on("#out", function () { window.PAD.act({ op: "out", i: i }, function () { visit(i); }); });'),
    ('  function change() {\n    if (lock) return; lock = true; var old = pet[0] + "-" + st, a = st; st++; L[at].s = st; skip = false;', '  function change() { if (!lock) window.PAD.act({ op: "evolve", s: st }, morph); }\n  function morph() {\n    if (lock) return; lock = true; var a = st - 1, old = pet[0] + "-" + a; skip = false;'),
    ('K().on("[data-j]", function (b) { job = +b.getAttribute("data-j"); jobs(); });', 'K().on("[data-j]", function (b) { window.PAD.act({ op: "job", j: +b.getAttribute("data-j") }, jobs); });'),
    ('    news = false; var N', '    if (news) { news = false; window.PAD.send({ op: "seen" }); } var N'),
    (''', '<span class="have">' + window.SHOP.price(coins()) + "</span>") + jobBtn()''', ') + jobBtn()'),
    ('dk("tv", \'<span class="tvi">\' + pic(o.p[0] + "-" + o.s) + "</span>", "上|ㄕㄤˋ 電|ㄉㄧㄢˋ 視|ㄕˋ")', 'tvBtn(o)'),
    ('window.EGG = { lab: lab, borrow: function (k) { borrow(k); }, step: function (n) { step = n; }, start: start,', 'window.EGG = { start: start, load: load, look: function (w) { var l = window.SHOP.look(), o = L[w === "show" ? out : cur]; return { p: o.p[0], s: o.s, e: o.e, c: l.c, f: l.f }; }, home: function () { here(); },')])
for w in ('Math.random', 'window.api(', 'odds(', ' lay(', ' feed(', 'TVOK', ' lab('):
    assert w not in egg, (w, egg.count(w))
wr('egg.js', HEAD + egg)
shop = ver(rd('shop.js'))
i = shop.index('    P.on("[data-g]", function (b) {'); j = shop.index('\n', i)
shop = shop[:i] + '''    P.on("[data-g]", function (b) { var x = S[+b.getAttribute("data-g")], y = window.pageYOffset; window.PAD.act(own[x[0]] ? { op: "wear", g: x[0], on: !using(x) } : { op: "buy", g: x[0] }, function () { g.shop(); window.scrollTo(0, y); var f = P.app.querySelector('[data-g="' + b.getAttribute("data-g") + '"]'); if (f) f.focus(); }); });''' + shop[j:]
shop = sub(shop, [('  window.SHOP = { reset: reset,', '  window.SHOP = { reset: reset, load: function (o, w, s) { own = o; on = w; spent = s; },')])
wr('shop.js', HEAD + shop)
# ---- 頁面 ----
css = re.search(r'<style id="ui">.*?</style>', rd('pet.html'), re.S).group(0).replace('<style id="ui">', '<style>')
css = css.replace('</style>', '''
.scene{position:relative}.chips{position:absolute;left:16px;right:16px;top:14px;z-index:5;display:flex;justify-content:space-between;align-items:center;pointer-events:none}.havec,.bye{display:flex;align-items:center;min-height:48px;padding:2px 16px;border-radius:24px;background:var(--paper);font-size:20px;white-space:nowrap}.havec .coin{margin:0 5px 0 8px}.havec>:last-child{margin-left:4px}.bye{pointer-events:auto}.bye:hover,.bye:active{background:var(--tile)}.ttl{padding-top:66px}
.dock .onair{flex:1 1 0;min-width:0;padding:4px 2px;font-size:22px;text-align:center;white-space:nowrap;color:#8a5a00}.dock button[disabled]{cursor:default}.dock button[disabled] .ic{opacity:.45}.dock button[disabled]:hover{background:none}
@media (orientation:landscape) and (min-width:900px){.ttl{padding-top:20px}.dock .onair{font-size:20px}}@media (max-width:660px){.havec,.bye{font-size:16px;min-height:44px;padding:2px 12px}.dock .onair{font-size:13px}}
.wait{pointer-events:none}.wait #app{opacity:.75}
.end.mid{height:100%;display:flex;align-items:center}.note{background:var(--paper);border-radius:34px;padding:34px 40px}.note h1{font-size:46px}
.scan{position:fixed;left:0;top:0;right:0;bottom:0;overflow:hidden;background:#dbe5b9 url(p/stage.jpg) center 0/auto 128vh;color:#22392f;text-align:center;display:flex;flex-direction:column;align-items:center}
.way{flex:none;position:relative;height:33vh;width:100%}.arw{position:absolute;left:50%;top:1vh;height:27vh;width:21.6vh;margin-left:-10.8vh;fill:#ffd05a;stroke:#22392f;stroke-width:5;stroke-linejoin:round;-webkit-animation:hop 1.2s ease-in-out infinite;animation:hop 1.2s ease-in-out infinite}
.crd{position:absolute;left:50%;top:14vh;width:22vh;height:13.9vh;margin-left:-11vh;-webkit-animation:fly 3.6s ease-in-out infinite;animation:fly 3.6s ease-in-out infinite}.crd rect{fill:#fffdf7;stroke:#22392f;stroke-width:5}.crd circle{fill:#8fb7c4}.crd .ln{stroke:#a9b3a4;stroke-width:8;stroke-linecap:round;fill:none}.crd .br{stroke:#22392f;stroke-width:4;fill:none}
@-webkit-keyframes hop{50%{-webkit-transform:translateY(1.6vh)}}@keyframes hop{50%{transform:translateY(1.6vh)}}
@-webkit-keyframes fly{0%{-webkit-transform:translateY(5vh);opacity:0}14%{-webkit-transform:translateY(5vh);opacity:1}62%,82%{-webkit-transform:translateY(-21vh);opacity:1}92%,100%{-webkit-transform:translateY(-21vh);opacity:0}}@keyframes fly{0%{transform:translateY(5vh);opacity:0}14%{transform:translateY(5vh);opacity:1}62%,82%{transform:translateY(-21vh);opacity:1}92%,100%{transform:translateY(-21vh);opacity:0}}
.ask{flex:none;padding:0 20px;position:relative}.scan h1{color:#22392f;font-size:58px;font-family:kai,"PingFang TC","Microsoft JhengHei",sans-serif;line-height:1.36;white-space:nowrap}.scan h1 .zy i{font-weight:700}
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
</style>''')
# iPad 的 100vh 比真正看得到的高（分頁列、網址列）：改用量出來的高度
css = css.replace('p/stage.jpg', 'p/stage.jpg?v=' + VER).replace('p/stage-0.png', 'p/stage-0.png?v=' + VER)
css = re.sub(r'(?<![\w.])(-?\d+(?:\.\d+)?)vh', r'calc(var(--vh,1vh)*\1)', css); assert '-calc' not in css
v = '?v=' + VER; tags = ''.join(f'<script src="{n}.js{v}"></script>' for n in ('bcode', 'rig', 'fx', 'pet', 'shop', 'egg', 'pad'))
wr('index.html', '<!DOCTYPE html>\n<!-- 這個檔案由 ipad-next/build-live.py 產生，不要直接改 -->\n<html lang="zh-Hant" translate="no"><head><meta charset="utf-8"><title>我的書寵</title>\n<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer"><meta name="apple-mobile-web-app-capable" content="no">\n<link rel="icon" href="p/egg-0.png"><link rel="apple-touch-icon" href="p/shihu-0.png">\n' + css + '</head><body><div id="app"></div>\n<script>(function(){function f(){document.documentElement.style.setProperty("--vh",window.innerHeight/100+"px")}f();window.addEventListener("resize",f);window.addEventListener("orientationchange",function(){setTimeout(f,400)})})();</script>\n<script src="zxing.min.js" async></script>' + tags + '</body></html>\n')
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
h = ver(rd('world.html')); h = sub(h, [(f'<script src="net.js{v}"></script>', ''), ('書寵相遇（電視牆測試版）', '書寵相遇')]); wr('world.html', h.replace('<!doctype html>', '<!doctype html><!-- 這個檔案由 ipad-next/build-live.py 產生，不要直接改 -->', 1))
print(sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(O) for f in fs) // 1024, 'KB')
