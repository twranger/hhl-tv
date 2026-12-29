// 玩法規則。雲端（Cloudflare）和試玩頁共用同一份。
// S：{ get(k), put(k, v), update(k, fn) }；update 要保證同一個 k 不會互相蓋掉。
// 雲端只看到匿名代號 u（證號在 iPad 上就已經換成代號），沒有姓名、證號、班級。
import { STORY } from "./story.js";

export const GIFTS = { head: 3, right: 3, left: 3, neck: 3, back: 3, foot: 3, pal: 3 };
const ID = { head: "hat" };
const SLOTS = Object.keys(GIFTS);
export const EGG_FULL = 20;
export const KEEP_DAYS = 60;          // 匿名代號和「誰送了哪樣東西」最多留 60 天
const MAX_TICKETS = 10;
export const FLY = [                   // 蝴蝶的連鎖：前一件事引發下一件事
  ["sprout", 8, "吹動了種子，長出小草"], ["flower", 14, "小草旁邊開了花"], ["bee", 18, "花香引來了蜜蜂"], ["stream", 20, "蜜蜂找到水，小溪開始流"],
  ["mushroom", 18, "溪邊長出蘑菇"], ["snail", 16, "蘑菇請蝸牛來住"], ["tree", 24, "蝸牛帶來一顆種子，長成大樹"], ["bird", 20, "大樹上來了小鳥"],
  ["fish", 20, "小鳥的歌聲叫醒了魚"], ["moon", 22, "魚跳得好高，碰亮了月亮"], ["firefly", 20, "月光下，螢火蟲出來了"], ["blossom", 26, "螢火蟲照了一整夜，大樹開花"],
  ["dawn", 26, "花瓣飄上天空，天亮了"], ["rainbow", 30, "天亮的時候下了一點雨，出現彩虹"]
];

export function hash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ (h >>> 13)) >>> 0; }
export function rng(seed) { let a = hash(seed); return (n) => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) % n; }; }
export function palOf(cat, seed) { cat = Number(cat); if (cat === 8) return [8, 10, 11, 12, 13, 14][hash("p" + seed) % 6]; return cat >= 0 && cat <= 9 ? cat : 0; }
export function genesOf(code, cat) { const r = rng("book" + code); return { b: r(6), p: palOf(cat, code), e: r(6), r: r(8), t: r(5), f: r(3), m: r(5), o: r(5) }; }
const RANGE = { b: 6, p: 15, e: 6, r: 8, t: 5, f: 3, m: 5, o: 5 };
export function mutate(g, n, r) {
  const keys = Object.keys(RANGE).filter((k) => k !== "b" || n > 2), out = { ...g };
  for (let i = 0; i < n && keys.length; i++) { const k = keys.splice(r(keys.length), 1)[0]; let v; do v = r(RANGE[k]); while (v === out[k]); out[k] = v; }
  return out;
}
export function offers(code, gifts) {            // 從還空著的位置挑三樣；都滿了就任選，變成小燈
  const used = new Set(gifts.map((g) => slotOf(g[0]))), r = rng("offer" + code + gifts.length);
  let free = SLOTS.filter((s) => !used.has(s)); const pool = free.length >= 3 ? free : SLOTS.slice();
  const out = [];
  while (out.length < 3) { const s = pool.splice(r(pool.length), 1)[0]; out.push((ID[s] || s) + (1 + r(GIFTS[s]))); }
  return out;
}
export const slotOf = (id) => { const s = String(id).replace(/\d+$/, ""); return s === "hat" ? "head" : s; };
export const validGift = (id) => /^(hat|right|left|neck|back|foot|pal)[1-3]$/.test(id);

const dayNo = (d) => Math.floor(Date.parse(d + "T00:00:00Z") / 864e5);
export const gap = (a, b) => dayNo(b) - dayNo(a);
const weekOf = (d) => Math.floor((dayNo(d) + 3) / 7);          // 星期一換週
const pick = (o, ks) => { const r = {}; for (const k of ks) r[k] = o[k]; return r; };
const top = (v) => (v[1] > v[0] ? 1 : 0);                       // 同票：第一個

// 兩個世界每兩週重新開始一次：一天二三十次的話，60 格大約一週多就會長滿
// ---------- 每個東西怎麼開始、怎麼過一天 ----------
function pair(g, day) { const r = rng("beast" + day + JSON.stringify(g)); return [mutate(g, 1, r), mutate(g, 4, r)]; }
const NEW = {
  beast: (d) => { const g = { b: 0, p: 12, e: 0, r: 0, t: 0, f: 0, m: 0, o: 0 }; return { day: d, week: weekOf(d), now: g, two: pair(g, d), v: [0, 0], n: 0, line: [g], hall: [] }; },
  egg: (d) => ({ day: d, eggs: [3, 8, 9].map((p, i) => ({ id: i + 1, p, n: i * 4, mix: {} })), next: 4, born: [] }),
  comic: (d) => ({ day: d, now: [48], last: [], n: 0 }),
  story: (d) => ({ day: d, ch: 0, v: [0, 0], path: [], round: 1 }),
  fly: (d) => ({ day: d, step: 0, n: 0, on: [], log: [], round: 1, list: [] }),
  world: (d) => { const t = ".".repeat(24) + "w" + ".".repeat(10) + "s" + ".".repeat(24); return { day: d, term: weekOf(d) >> 1, t: [t, t], n: [0, 0], put: [{}, {}], hall: [], birth: d }; }
};
const ROLL = {
  beast(b, d) {
    if (b.v[0] + b.v[1]) { b.now = b.two[top(b.v)]; b.line = b.line.concat([b.now]).slice(-8); }
    if (weekOf(d) !== b.week) { if (b.line.length > 1) b.hall = [{ g: b.now, day: b.day, n: b.n }].concat(b.hall).slice(0, 12); const r = rng("egg" + d); b.now = { b: r(6), p: r(15), e: 0, r: 0, t: 0, f: 0, m: 0, o: 0 }; b.line = [b.now]; b.n = 0; b.week = weekOf(d); }
    b.two = pair(b.now, d); b.v = [0, 0];
  },
  egg() {},
  comic(c) { if (c.now.length > 3) c.last = [{ day: c.day, p: c.now }].concat(c.last).slice(0, 5); const r = rng("comic" + c.day + c.n); c.now = [r(72)]; },
  story(s) {
    if (!(s.v[0] + s.v[1])) return;
    s.path.push(top(s.v)); s.v = [0, 0]; s.ch++;
    if (s.ch >= STORY.length) { s.ch = 0; s.path = []; s.round++; }
  },
  fly(f, d) {
    if (f.step < FLY.length && f.n >= FLY[f.step][1]) { const e = FLY[f.step]; f.on.push(e[0]); f.log = [{ day: d, id: e[0], text: e[2], n: f.n }].concat(f.log).slice(0, 14); f.step++; f.n = 0; f.list = []; }
    else if (f.step >= FLY.length && f.n >= 20) { f.step = 0; f.n = 0; f.on = []; f.round++; f.list = []; }
  },
  world(w, d) {
    if (weekOf(d) >> 1 !== w.term) { w.hall = [{ day: w.birth, t: w.t, n: w.n }].concat(w.hall).slice(0, 6); const h = w.hall; Object.assign(w, NEW.world(d), { hall: h }); return; }
    w.t = w.t.map((t, i) => evolve(t, d + i));
  }
};
// 世界：. 土 w 水 s 芽 t 樹 r 石 h 屋 k 有人住的屋 c 田 f 有魚的水 b 橋 x 塔
const near = (i) => { const x = i % 10, o = []; if (x) o.push(i - 1); if (x < 9) o.push(i + 1); if (i > 9) o.push(i - 10); if (i < 50) o.push(i + 10); return o; };
export function evolve(t, seed) {
  const a = t.split(""), r = rng("w" + seed);
  const cnt = (i, ks) => near(i).filter((j) => ks.includes(t[j])).length;
  for (let i = 0; i < 60; i++) {
    const k = t[i], wet = cnt(i, "wfb"), home = cnt(i, "hk");
    if (k === "s" && (wet || cnt(i, "t"))) a[i] = "t";                                 // 有水或有樹陪，長成樹
    else if (k === "r" && cnt(i, "st") && r(2)) a[i] = "h";                            // 石頭旁邊有樹：蓋房子
    else if (k === "r" && cnt(i, "r") >= 2) a[i] = "x";                                // 石頭聚在一起：蓋塔
    else if (k === "h" && (wet || cnt(i, "tc"))) a[i] = "k";                           // 有水或有樹的房子：有人搬來
    else if (k === "s" && home) a[i] = "c";                                            // 房子旁邊的芽：變成田
    else if (k === "w" && wet >= 2 && r(3) === 0) a[i] = "f";                          // 大片的水：有魚
    else if (k === "w" && home >= 2) a[i] = "b";                                       // 兩邊有房子：搭橋
    else if (k === "." && cnt(i, "t") && wet && r(4) === 0) a[i] = "s";                // 樹和水之間自己冒芽
  }
  return a.join("");
}
export function place(t, kind, seed) {                                                // 放在已經有東西的旁邊，世界才會連在一起
  const c = { seed: "s", water: "w", stone: "r" }[kind], r = rng("put" + seed + t);
  const free = [], loose = [];
  for (let i = 0; i < 60; i++) if (t[i] === ".") (near(i).some((j) => t[j] !== ".") ? free : loose).push(i);
  const pool = free.length ? free : loose;
  if (!pool.length) return { t: evolve(t, seed), at: -1 };
  const like = pool.filter((i) => near(i).some((j) => (c === "w" ? "wfb" : c === "s" ? "wt" : "rst").includes(t[j]))), p = like.length && r(3) ? like : pool, at = p[r(p.length)];
  return { t: t.slice(0, at) + c + t.slice(at + 1), at };
}

export function make(S, clock) {
  const today = () => clock();                          // "2026-12-28"
  async function doc(name, fn) {                        // 讀的時候順便過日子
    const d = today();
    const cur = await S.get(name);
    if (cur && cur.day === d && !fn) return cur;
    return S.update(name, (o) => {
      o = o || NEW[name](d);
      if (o.day !== d) { ROLL[name](o, d); o.day = d; }
      if (fn) fn(o, d);
      return o;
    });
  }
  const feed = (e) => S.update("tv", (o) => { o = o || { seq: 0, list: [] }; o.seq++; o.list = o.list.concat([{ ...e, id: o.seq, day: today() }]).slice(-20); return o; });
  const book = (code) => S.get("b:" + code);
  const user = (u, fn) => S.update("u:" + u, (o) => fn(o || { days: {}, used: 0, books: [], seen: today(), notes: [], did: [] }));
  const chances = (o) => Math.max(0, Math.min(MAX_TICKETS, Object.values(o.days).reduce((n, c) => n + (c >= 4 ? 2 : 1), 0) - o.used));

  // 櫃台借出一本書：給機會、把書記到這個匿名代號底下
  async function borrow({ u, code, title, cat }) {
    const d = today();
    await user(u, (o) => {
      o.days[d] = (o.days[d] || 0) + 1; o.seen = d;
      o.books = [{ code, d, done: 0 }].concat(o.books.filter((b) => b.code !== code)).slice(0, 12);
      for (const k of Object.keys(o.days)) if (gap(k, d) > KEEP_DAYS) { o.used = Math.max(0, o.used - (o.days[k] >= 4 ? 2 : 1)); delete o.days[k]; }
      o.books = o.books.filter((b) => gap(b.d, d) <= KEEP_DAYS);
      return o;
    });
    await S.update("b:" + code, (b) => { b = b || { gifts: [], n: 0, last: "" }; b.title = title; b.cat = Number(cat); b.n++; b.prev = b.last; b.last = d; return b; });
    return { ok: true };
  }
  const view = (code, b) => ({ code, title: b.title, cat: b.cat, g: genesOf(code, b.cat), gifts: b.gifts.map((x) => x[0]), offers: offers(code, b.gifts),
    sleep: !b.gifts.length && (!b.prev || gap(b.prev, today()) > 120), days: b.prev ? gap(b.prev, today()) : 0, readers: b.gifts.length });
  async function games() {
    const [beast, egg, comic, story, fly, world] = await Promise.all(["beast", "egg", "comic", "story", "fly", "world"].map((n) => doc(n)));
    const ch = STORY[story.ch], last = story.path[story.path.length - 1] || 0, r = rng("next" + comic.now.join("-") + comic.day);
    const next = []; while (next.length < 3) { const p = r(72); if (!next.includes(p) && !comic.now.includes(p) && !next.some((x) => x % 12 === p % 12)) next.push(p); }
    return {
      beast: pick(beast, ["now", "two", "n"]), egg: { eggs: egg.eggs.map((e) => pick(e, ["id", "p", "n"])), full: EGG_FULL },
      comic: { now: comic.now, next }, world: pick(world, ["t", "n"]),
      story: { ch: story.ch + 1, of: STORY.length, title: ch.t, text: (ch.o[last] || ch.o[0]) + (ch.b || ""), q: ch.q, c: ch.c.map((x) => x[0]), first: story.ch === 0 },
      fly: { on: fly.on, n: fly.n, need: (FLY[fly.step] || ["", 20])[1], last: fly.log[0] || null }
    };
  }
  async function hello({ u, demo }) {
    let o = await S.get("u:" + u);
    if (!o && demo) { for (const b of demo) await borrow({ u, ...b }); await user(u, (x) => { x.days["demo"] = 4; x.days["demo2"] = 4; return x; }); o = await S.get("u:" + u); }
    if (!o) return { ok: true, none: true, look: 0 };
    if (!o.books.length && !Object.keys(o.days).length) return { ok: true, none: true, look: o.look || 0 };
    const books = [];
    for (const b of o.books) if (!b.done && books.length < 4) { const x = await book(b.code); if (x) books.push(view(b.code, x)); }
    books.sort((a, b) => b.sleep - a.sleep || b.days - a.days);
    const notes = await notices(u, o);
    return { ok: true, look: o.look || 0, chances: chances(o), books, notes, played: o.did.filter((x) => x[0] === today()).map((x) => x[1]), games: await games() };
  }
  async function notices(u, o) {                        // 你上次做的事，後來怎麼了
    const d = today(), out = o.notes.slice(0, 2).map((n) => ({ ...n }));
    for (const [day, game, v] of o.did.slice().reverse()) {
      if (day === d || out.length >= 3) continue;
      if (game === "fly") { const f = await doc("fly"), e = f.log.find((x) => x.id === v); if (e) out.push({ kind: "fly", text: "你放的蝴蝶" + e.text }); }
      if (game === "egg") { const e = (await doc("egg")).born.find((x) => x.id === v); if (e) out.push({ kind: "egg", g: e.g, text: "你幫忙孵的蛋，孵出來了" }); }
      if (game === "beast") { const b = await doc("beast"); if (b.line.some((g) => JSON.stringify(g) === v)) out.push({ kind: "beast", g: JSON.parse(v), text: "你選的神獸贏了" }); }
    }
    const w = o.did.filter((x) => x[1] === "world" && x[0] !== d).pop();
    if (w && out.length < 3) out.push({ kind: "world", t: (await doc("world")).t[w[2] >= 3 ? 1 : 0], text: "你送過東西的世界，現在長這樣" });
    if (out.length) await user(u, (x) => { x.notes = []; x.did = x.did.filter((y) => y[0] === d); return x; });
    return out.slice(0, 3);
  }
  async function gift({ u, code, g }) {
    const b = await book(code), o = await S.get("u:" + u);
    if (!b || !o) return { ok: false, why: "none" };
    const mine = o.books.find((x) => x.code === code);
    if (!mine || mine.done) return { ok: false, why: "done" };
    if (!offers(code, b.gifts).includes(g)) return { ok: false, why: "offer" };
    let ok = false;
    await user(u, (x) => { const m = x.books.find((y) => y.code === code); ok = !!m && !m.done; if (ok) m.done = 1; return x; });
    if (!ok) return { ok: false, why: "done" };
    const before = view(code, b);
    const after = await S.update("b:" + code, (x) => { x.gifts = x.gifts.concat([[g, today(), u]]).slice(-16).map((y) => (y[2] && gap(y[1], today()) > KEEP_DAYS ? [y[0], y[1]] : y)); return x; });
    const prev = b.gifts[b.gifts.length - 1];
    if (prev && prev[2] && prev[2] !== u && (await S.get("u:" + prev[2]))) await user(prev[2], (x) => { x.notes = [{ kind: "gift", gift: prev[0], title: b.title, text: "下一位讀者看到你送的禮物了" }].concat(x.notes).slice(0, 4); return x; });
    await feed({ kind: "gift", code, title: b.title, g: before.g, gifts: after.gifts.map((x) => x[0]), gift: g, woke: before.sleep });
    return { ok: true, book: { ...view(code, after), sleep: false }, woke: before.sleep };
  }
  async function play({ u, game, pick: p }) {
    const o = await S.get("u:" + u); if (!o || chances(o) < 1) return { ok: false, why: "chance" };
    const st = await games(); p = Number(p);
    const n = { beast: 2, egg: 3, comic: 3, story: 2, fly: 1, world: 6 }[game];
    if (!n || !(p >= 0 && p < n)) return { ok: false, why: "pick" };
    let ok = false; await user(u, (x) => { ok = chances(x) > 0; if (ok) { x.used++; x.seen = today(); } return x; });
    if (!ok) return { ok: false, why: "chance" };
    const cat = await lastCat(o), out = { ok: true }; let mark = p;
    if (game === "beast") { const b = await doc("beast", (x) => { x.v[p]++; x.n++; }); mark = JSON.stringify(b.two[p]); await feed({ kind: "beast", g: b.two[p] }); }
    if (game === "egg") {
      let hatched = null, id = 0;
      const e = await doc("egg", (x, d) => {
        const y = x.eggs[p]; id = y.id; y.n++; y.mix[cat] = (y.mix[cat] || 0) + 1;
        if (y.n >= EGG_FULL) {
          const main = Object.entries(y.mix).sort((a, b) => b[1] - a[1])[0][0], r = rng("hatch" + y.id + d);
          hatched = { id: y.id, day: d, n: y.n, cat: Number(main), g: { ...genesOf("egg" + y.id + d, main), p: palOf(main, "egg" + y.id) } };
          x.born = [hatched].concat(x.born).slice(0, 30); x.eggs[p] = { id: x.next++, p: r(15), n: 0, mix: {} };
        }
      });
      mark = id; out.hatched = hatched; out.egg = hatched ? null : pick(e.eggs[p], ["id", "p", "n"]);
      await feed(hatched ? { kind: "hatch", g: hatched.g, n: hatched.n } : { kind: "egg", i: p, n: e.eggs[p].n });
    }
    if (game === "comic") { const c = await doc("comic", (x) => { if (x.now.length >= 24) { x.last = [{ day: x.day, p: x.now }].concat(x.last).slice(0, 5); x.now = []; } x.now.push(st.comic.next[p]); x.n++; }); out.now = c.now; await feed({ kind: "comic", p: st.comic.next[p], n: c.now.length }); }
    if (game === "story") { const s = await doc("story", (x) => { x.v[p]++; }); await feed({ kind: "story", pick: STORY[s.ch].c[p][0] }); }
    if (game === "fly") { const f = await doc("fly", (x) => { x.n++; x.list = x.list.concat([cat]).slice(-14); }); mark = (FLY[f.step] || ["end"])[0]; out.n = f.n; await feed({ kind: "fly", cat }); }
    if (game === "world") { const side = p >= 3 ? 1 : 0, kind = ["seed", "water", "stone"][p % 3]; const w = await doc("world", (x, d) => { const q = place(x.t[side], kind, d + x.n[side]); x.t[side] = q.t; out.at = q.at; x.n[side]++; x.put[side][kind] = (x.put[side][kind] || 0) + 1; }); out.t = w.t; out.side = side; await feed({ kind: "world", side, res: kind, at: out.at }); }
    const nu = await user(u, (x) => { x.did = x.did.concat([[today(), game, mark]]).slice(-12); return x; });
    return { ...out, chances: chances(nu), games: await games() };
  }
  async function lastCat(o) { for (const b of o.books) { const x = await book(b.code); if (x && x.cat >= 0) return x.cat; } return 8; }
  // 星光拉繩：不用機會、每人隨時可拉，只送出顏色
  async function rope({ u }) { const o = await S.get("u:" + u); if (!o) return { ok: false, why: "none" }; const cat = await lastCat(o); await feed({ kind: "rope", cat }); return { ok: true, cat }; }
  async function tv({ after, day } = {}) {
    const head = await S.get("tv"), d = today();
    if (after && head && head.seq === after && day === d) return { ok: true, same: true };   // 沒有新的事：只讀一列就回
    const [t, g, beast, egg, comic, story, fly, world] = [head || { seq: 0, list: [] }, await games(), ...(await Promise.all(["beast", "egg", "comic", "story", "fly", "world"].map((n) => doc(n))))];
    return { ok: true, day: today(), seq: t.seq, feed: t.list, games: g, beast: pick(beast, ["now", "two", "v", "n", "line", "hall"]), egg: { eggs: g.egg.eggs, born: egg.born.slice(0, 8), full: EGG_FULL },
      comic: { now: comic.now, last: comic.last.slice(0, 1) }, story: { ...g.story, n: story.v[0] + story.v[1] }, fly: { on: fly.on, n: fly.n, need: g.fly.need, log: fly.log.slice(0, 3), list: fly.list }, world: { t: world.t, n: world.n, day: gap(world.birth, today()) + 1 } };
  }
  // 選外框：只記第幾款。測試版五款都能選；接上櫃台後，能選幾款依等級
  async function look({ u, n }) { n = Number(n); if (!Number.isInteger(n) || n < 1 || n > 5) return { ok: false, why: "n" }; const o = await user(u, (x) => { x.look = n; x.seen = today(); return x; }); return { ok: true, look: o.look }; }
  const OPS = { look, hello, gift, play, rope, tv, borrow };
  return { run: (q) => (OPS[q.op] ? OPS[q.op](q) : Promise.resolve({ ok: false, why: "op" })), OPS };
}
export function memory(init) {
  const m = new Map(Object.entries(init || {})), cl = (x) => (x == null ? null : JSON.parse(JSON.stringify(x)));
  return { map: m, get: async (k) => cl(m.get(k)), put: async (k, v) => { m.set(k, cl(v)); }, update: async (k, f) => { const v = f(cl(m.get(k))); m.set(k, cl(v)); return cl(v); } };
}
