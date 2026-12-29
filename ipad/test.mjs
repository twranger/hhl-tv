import { make, memory, FLY, offers, slotOf, validGift, evolve, place, mutate, rng, EGG_FULL } from "./core.js";
import { STORY } from "./story.js";
import assert from "node:assert";
let day = "2026-12-28"; const S = memory(), G = make(S, () => day);
const next = (n = 1) => { day = new Date(Date.parse(day + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10); };
let ok = 0; const t = async (n, f) => { await f(); ok++; console.log("通過", n); };
const bor = (u, code, cat = 8) => G.run({ op: "borrow", u, code, title: "測試書" + code, cat });
await t("沒借過書：沒有機會", async () => { assert.equal((await G.run({ op: "hello", u: "x" })).none, true); });
await t("同一天借 1～3 本給 1 次、借 4 本給 2 次", async () => {
  await bor("a", "A1"); assert.equal((await G.run({ op: "hello", u: "a" })).chances, 1);
  await bor("a", "A2"); await bor("a", "A3"); assert.equal((await G.run({ op: "hello", u: "a" })).chances, 1);
  await bor("a", "A4"); assert.equal((await G.run({ op: "hello", u: "a" })).chances, 2);
});
await t("送禮物：只能送給自己借的書、一本一次、只能選給的三樣", async () => {
  const h = await G.run({ op: "hello", u: "a" }), b = h.books[0];
  assert.equal(b.sleep, true); assert.equal(new Set(b.offers.map(slotOf)).size, 3); assert.ok(b.offers.every(validGift));
  assert.equal((await G.run({ op: "gift", u: "a", code: "ZZ", g: b.offers[0] })).ok, false);
  const bad = ["hat1", "hat2", "hat3", "neck1", "pal1", "back1", "foot1", "left1"].find((x) => !b.offers.includes(x));
  assert.equal((await G.run({ op: "gift", u: "a", code: b.code, g: bad })).why, "offer");
  const r = await G.run({ op: "gift", u: "a", code: b.code, g: b.offers[1] }); assert.equal(r.ok, true); assert.equal(r.woke, true); assert.deepEqual(r.book.gifts, [b.offers[1]]);
  assert.equal((await G.run({ op: "gift", u: "a", code: b.code, g: b.offers[1] })).why, "done");
  await bor("b", b.code); const h2 = await G.run({ op: "hello", u: "b" }), b2 = h2.books.find((x) => x.code === b.code);
  assert.deepEqual(b2.gifts, [b.offers[1]]); assert.equal(b2.sleep, false);
  await G.run({ op: "gift", u: "b", code: b.code, g: b2.offers[0] });
  const n = (await G.run({ op: "hello", u: "a" })).notes; assert.equal(n[0].kind, "gift"); assert.equal(n[0].gift, b.offers[1]);
  assert.equal((await G.run({ op: "hello", u: "a" })).notes.length, 0);
});
await t("回給畫面的資料裡沒有別人的匿名代號", async () => { const u = "deadbeefcafe0001"; await bor(u, "S1"); const h = await G.run({ op: "hello", u }); await G.run({ op: "gift", u, code: "S1", g: h.books[0].offers[0] }); await G.run({ op: "play", u, game: "beast", pick: 1 }); await bor("b", "S1"); assert.ok(!JSON.stringify([await G.run({ op: "tv" }), await G.run({ op: "hello", u: "b" })]).includes(u)); });
await t("機會用完就不能玩", async () => { await G.run({ op: "play", u: "a", game: "fly", pick: 0 }); await G.run({ op: "play", u: "a", game: "fly", pick: 0 }); assert.equal((await G.run({ op: "play", u: "a", game: "fly", pick: 0 })).why, "chance"); });
await t("亂送選項：不扣機會", async () => { await bor("c", "C1"); assert.equal((await G.run({ op: "play", u: "c", game: "beast", pick: 9 })).why, "pick"); assert.equal((await G.run({ op: "play", u: "c", game: "nope", pick: 0 })).why, "pick"); assert.equal((await G.run({ op: "hello", u: "c" })).chances, 1); });
await t("神獸：票多的隔天繼續進化，兩隻差別一小一大，投贏的人收到通知", async () => {
  next(); await bor("p1", "P1"); await bor("p2", "P2"); await bor("p3", "P3");
  const two = (await G.run({ op: "hello", u: "p1" })).games.beast.two;
  await G.run({ op: "play", u: "p1", game: "beast", pick: 1 }); await G.run({ op: "play", u: "p2", game: "beast", pick: 1 }); await G.run({ op: "play", u: "p3", game: "beast", pick: 0 });
  next(); const b = (await G.run({ op: "tv" })).beast; assert.deepEqual(b.now, two[1]);
  const diff = (x) => Object.keys(x).filter((k) => x[k] !== b.now[k]).length; assert.equal(diff(b.two[0]), 1); assert.equal(diff(b.two[1]), 4);
  assert.equal((await G.run({ op: "hello", u: "p1" })).notes[0].kind, "beast"); assert.equal((await G.run({ op: "hello", u: "p3" })).notes.length, 0);
});
await t("神獸：換週收進圖鑑", async () => { next(7); const b = (await G.run({ op: "tv" })).beast; assert.equal(b.hall.length, 1); assert.equal(b.line.length, 1); });
await t("蛋：滿 " + EGG_FULL + " 份孵化，換一顆新的，出過力的人收到通知", async () => {
  let born = 0, i = 0; for (; !born && i < 25; i++) { await bor("e" + i, "E" + i, 3); const r = await G.run({ op: "play", u: "e" + i, game: "egg", pick: 0 }); if (r.hatched) { born = r.hatched; assert.equal(r.games.egg.eggs[0].n, 0); } }
  assert.ok(born); assert.equal(born.cat, 3); next(); assert.equal((await G.run({ op: "hello", u: "e0" })).notes[0].kind, "egg");
});
await t("蝴蝶：數量夠了，隔天才發生，照順序走完再重來", async () => {
  let steps = 0, i = 0, last = null;
  for (let d = 0; d < FLY.length; d++) { for (let k = 0; k < 30; k++) { const u = "f" + i++; await bor(u, "F" + i); last = u; await G.run({ op: "play", u, game: "fly", pick: 0 }); } const b4 = (await G.run({ op: "tv" })).fly.on.length; next(); const f = (await G.run({ op: "tv" })).fly; assert.equal(f.on.length, b4 + 1); if (d === 0) { const n = (await G.run({ op: "hello", u: last })).notes; assert.ok(n[0].text.includes(FLY[0][2])); } steps++; }
  assert.equal(steps, FLY.length);
});
await t("故事：照大家選的走，走完從頭開始；沒人投票就停著", async () => {
  const c0 = (await G.run({ op: "tv" })).story.ch; next(); assert.equal((await G.run({ op: "tv" })).story.ch, c0);
  for (let k = 0; k < STORY.length; k++) { await bor("s" + k, "SS" + k); const h = await G.run({ op: "hello", u: "s" + k }); assert.ok(h.games.story.text.length < 95 && h.games.story.c.length === 2); await G.run({ op: "play", u: "s" + k, game: "story", pick: k % 2 }); next(); }
  assert.equal((await G.run({ op: "tv" })).story.ch, c0);
});
await t("漫畫：三格都不一樣、接得上、滿了收起來", async () => { for (let k = 0; k < 26; k++) { await bor("m" + k, "M" + k); const h = await G.run({ op: "hello", u: "m" + k }), n = h.games.comic.next; assert.equal(new Set(n).size, 3); const r = await G.run({ op: "play", u: "m" + k, game: "comic", pick: k % 3 }); assert.equal(r.now[r.now.length - 1], n[k % 3]); assert.ok(r.now.length <= 24); } });
await t("兩個世界：起點一樣，選擇不同就愈長愈不一樣，格子永遠 60 格", async () => {
  next(40); let w = (await G.run({ op: "tv" })).world; assert.equal(w.t[0], w.t[1]);
  next(14 - 0); w = (await G.run({ op: "tv" })).world; for (let d = 0; d < 5; d++) { for (let k = 0; k < 12; k++) { const u = "w" + d + "_" + k; await bor(u, "W" + d + k); await G.run({ op: "play", u, game: "world", pick: k % 2 ? 3 + (k % 4 === 1 ? 2 : 0) : k % 3 }); } next(); w = (await G.run({ op: "tv" })).world; assert.ok(w.t.every((x) => x.length === 60 && /^[.wstrhkcfbx]+$/.test(x))); }
  assert.notEqual(w.t[0], w.t[1]); console.log("   世界一", w.t[0], "\n   世界二", w.t[1]);
});
await t("滿格也不會壞", async () => { const r = place("t".repeat(60), "seed", "z"); assert.equal(r.at, -1); assert.equal(r.t.length, 60); });
await t("60 天後匿名代號底下的借書紀錄清掉", async () => { await bor("old", "O1"); next(61); await bor("old", "O2"); const o = await S.get("u:old"); assert.deepEqual(o.books.map((b) => b.code), ["O2"]); assert.equal((await G.run({ op: "hello", u: "old" })).chances, 1); });
await t("拉繩：不扣機會、帶出書的顏色", async () => { await bor("r", "R1", 9); const r = await G.run({ op: "rope", u: "r" }); assert.equal(r.cat, 9); assert.equal((await G.run({ op: "hello", u: "r" })).chances, 1); });
await t("選外框：不扣機會、記得選了哪一款、亂填不收、沒借過書也能選", async () => {
  await bor("lk", "L1"); let h = await G.run({ op: "hello", u: "lk" }); assert.equal(h.look, 0); const c = h.chances;
  assert.equal((await G.run({ op: "look", u: "lk", n: 3 })).look, 3); h = await G.run({ op: "hello", u: "lk" }); assert.equal(h.look, 3); assert.equal(h.chances, c);
  for (const n of [0, 6, 1.5, "x", null]) assert.equal((await G.run({ op: "look", u: "lk", n })).ok, false);
  await G.run({ op: "look", u: "nobook", n: 5 }); h = await G.run({ op: "hello", u: "nobook" }); assert.ok(h.none && h.look === 5); await bor("nobook", "L2"); h = await G.run({ op: "hello", u: "nobook" }); assert.ok(!h.none && h.look === 5 && h.books.length === 1);
});
console.log(ok + " 項通過");
