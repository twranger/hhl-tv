// 圖書室 iPad 測試版（獨立的一套，跟櫃台正在用的雲端分開）。
// 頁面檔案放在 GitHub，這裡依固定版本取用；資料放 D1。資料庫裡只有匿名代號，沒有姓名、班級、證號。
import { make } from "./core.js";
const TYPE = { html: "text/html; charset=utf-8", js: "text/javascript; charset=utf-8", png: "image/png", jpg: "image/jpeg" };
const PAGES = { "/": "start.html", "/pad": "pad.html", "/look": "pad.html", "/tv": "tv.html", "/art.js": "art.js", "/net.js": "net.js", "/pad.js": "pad.js", "/tv.js": "tv.js", "/pet": "pet.html", "/pet.js": "pet.js", "/shop.js": "shop.js", "/rig.js": "rig.js", "/egg.js": "egg.js", "/fx.js": "fx.js", "/world": "world.html", "/world.js": "world.js", "/day.jpg": "day.jpg" };
// 測試版：沒接櫃台，掃到沒看過的代號就給幾本示範書
const BOOKS = [["小熊的雨天", 8], ["海底為什麼是黑的", 3], ["會走路的房子", 8], ["火車怎麼轉彎", 4], ["恐龍的早餐", 3], ["奶奶的漢字盒", 8], ["臺南的老街", 7], ["畫一隻不一樣的貓", 9], ["螞蟻搬家記", 3], ["鬼屋裡的圖書館", 8], ["為什麼要排隊", 5], ["一百萬個為什麼", 0], ["月亮不見了", 8], ["想一想再說", 1], ["昆蟲旅館", 3], ["第十三號教室", 8]];
export function demoBooks(u) { const n = parseInt(u.slice(0, 6), 16); return [0, 5, 11].map((k) => { const i = (n + k) % BOOKS.length; return { code: "D" + (1000 + i), title: BOOKS[i][0], cat: BOOKS[i][1] }; }); }
export function store(db) {
  const get = async (k) => { const r = await db.prepare("SELECT v FROM kv WHERE k=?").bind(k).first(); return r ? JSON.parse(r.v) : null; };
  return { get, async update(k, fn) {
    for (let i = 0; i < 40; i++) {                       // 兩台 iPad 同時改同一筆：版本不對就重讀再算一次，不會互相蓋掉
      const r = await db.prepare("SELECT v, rev FROM kv WHERE k=?").bind(k).first(), v = fn(r ? JSON.parse(r.v) : null), s = JSON.stringify(v), t = Math.floor(Date.now() / 1000);
      const w = r ? await db.prepare("UPDATE kv SET v=?, rev=rev+1, ts=? WHERE k=? AND rev=?").bind(s, t, k, r.rev).run() : await db.prepare("INSERT OR IGNORE INTO kv (k, v, rev, ts) VALUES (?, ?, 1, ?)").bind(k, s, t).run();
      if (w.meta.changes) return JSON.parse(s);
      await new Promise((ok) => setTimeout(ok, 5 + Math.random() * 25 * Math.min(i + 1, 6)));
    }
    throw new Error("busy");
  } };
}
let skip = null;
const day = () => new Date(Date.now() + (8 * 3600 + (skip || 0) * 86400) * 1000).toISOString().slice(0, 10);
const json = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    // 沒加密的網址一律轉成 https：iOS 12 在 http 網頁會直接擋掉相機（12-29 實機）
    if (url.protocol === "http:" && url.hostname.endsWith(".workers.dev")) { url.protocol = "https:"; return Response.redirect(url.href, 301); }
    if (url.pathname === "/api" && req.method === "POST") {
      try {
        const t = await req.text(); if (t.length > 2000) return json({ ok: false, why: "big" }, 413);
        const q = JSON.parse(t), S = store(env.DB);
        const off = await S.get("lab:skip"); skip = off || 0;
        if (q.op === "skip") { skip = await S.update("lab:skip", (n) => Math.min((n || 0) + 1, 3000)); return json({ ok: true, day: day() }); }
        // 書寵去電視牆：記動物、型態、屬性、夥伴、足跡，加上紙牌的號碼。測試版網址誰都能開，所以只收假座號（90 以後），真的會被拒絕。留最近 12 隻
        if (q.op === "walk") { const m = { p: String(q.p), s: +q.s, e: String(q.e), c: String(q.c || ""), f: String(q.f || ""), i: String(q.i || "") };
          if (!/^(shihu|lu|pilu|xiniu|caoxiao|bibi|shuizhi|meng)$/.test(m.p) || ![0, 1, 2].includes(m.s) || !/^[nhsa]$/.test(m.e) || !/^(|butterfly|firefly|fish)$/.test(m.c) || !/^(|ripple|garden|stardust)$/.test(m.f) || !/^(|[1-6]\d\d9\d)$/.test(m.i)) return json({ ok: false, why: "pet" }, 400);
          const v = await S.update("lab:world", (o) => { const n = (o ? o.n : 0) + 1; return { n, l: (o ? o.l : []).concat({ ...m, n }).slice(-12) }; }); return json({ ok: true, n: v.n }); }
        if (q.op === "world") { const v = (await S.get("lab:world")) || { n: 0, l: [] }; return json({ ok: true, n: v.n, l: v.l.filter((x) => x.n > (+q.after || 0)) }); }
        if (!["hello", "gift", "play", "rope", "tv", "look"].includes(q.op)) return json({ ok: false, why: "op" }, 400);   // 借書紀錄只能由櫃台送，測試版不開放
        if (q.op !== "tv" && !/^[0-9a-f]{16}$/.test(q.u || "")) return json({ ok: false, why: "u" }, 400);
        const G = make(S, day);
        return json(await G.run({ op: q.op, u: q.u, code: String(q.code || "").slice(0, 24), g: String(q.g || "").slice(0, 8), game: String(q.game || ""), pick: q.pick, n: q.n, after: q.after, day: q.day, demo: q.op === "hello" ? demoBooks(q.u) : null }));
      } catch (e) { return json({ ok: false, why: "error" }, 500); }
    }
    const im = /^\/p\/([a-z]{2,10}-[ab012])\.png$/.exec(url.pathname), f = im ? "pet/img/" + im[1] + ".png" : PAGES[url.pathname]; if (!f) return new Response("找不到這一頁", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
    const key = new Request("https://static.invalid/" + env.SRC + "/" + f), hit = await caches.default.match(key); if (hit) return hit;
    const r = await fetch(env.SRC + "/" + f); if (!r.ok) return new Response("頁面暫時拿不到，請重新整理", { status: 502, headers: { "content-type": "text/plain; charset=utf-8" } });
    const out = new Response(await r.arrayBuffer(), { headers: { "content-type": TYPE[f.split(".").pop()], "cache-control": im ? "public, max-age=604800" : "public, max-age=60", "permissions-policy": "camera=(self)", "x-robots-tag": "noindex" } });
    ctx.waitUntil(caches.default.put(key, out.clone())); return out;
  },
  async scheduled(e, env) { await env.DB.prepare("DELETE FROM kv WHERE k LIKE 'u:%' AND ts < ?").bind(Math.floor(Date.now() / 1000) - 60 * 86400).run(); }
};
