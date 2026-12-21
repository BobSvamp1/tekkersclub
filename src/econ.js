// Tekkers Club economy, run on the server so coins, cards and packs can't be edited on the phone.
// The numbers mirror the game's own tables in public/index.html. Keep them in step when the game changes.

import RAW from "./catalog.json";

/* ---------- catalog ---------- */
// [id, rating, special, totw, position, club, nation, league]
export const CAT = RAW.map(([id, o, sp, tw, pos, club, nat, lg]) => ({ id, o, sp: !!sp, tw: tw < 0 ? null : tw, pos, club, nat, lg }));
const BY = new Map(CAT.map((p) => [p.id, p]));
export const card = (id) => BY.get(Number(id));

// Only a server-issued, transferable training snapshot can identify a graduate.
export function clubCard(w, id) {
  const g = w.training?.[id]?.graduate;
  return g && g.id === id ? {id, pos:g.pos, o:g.ovr, cap:g.ceiling} : card(id);
}

/* ---------- values ---------- */
const DEM = { ST: 1.25, LW: 1.2, RW: 1.2, CAM: 1.15, CM: 1.05, CDM: 1, LM: 1, RM: 1, CB: 1, LB: 0.9, RB: 0.9, GK: 0.8 };
const rnd = (v) => (v < 1000 ? Math.round(v / 10) * 10 : v < 10000 ? Math.round(v / 50) * 50 : v < 100000 ? Math.round(v / 250) * 250 : Math.round(v / 1000) * 1000);
function baseMV(p) {
  const o = p.o, v = p.sp ? (o >= 92 ? 900000 * Math.pow(1.3, o - 92) : 200000 * Math.pow(1.35, o - 88)) : o >= 75 ? 1200 * Math.pow(1.28, o - 75) : o >= 65 ? 260 + (o - 65) * 80 : 80 + (o - 50) * 12;
  return v * DEM[p.pos] * (p.tw != null ? 2.2 : 1);
}
export const val = (p) => rnd(baseMV(p) * 0.2);
const hsh = (n) => { n = Math.imul(n + 1, 2654435761) >>> 0; n ^= n >>> 15; return Math.imul(n, 2246822519) >>> 0; };
const dn = (id, d) => (hsh(id * 31 + d * 7919) % 1000) / 1000;
export const mv = (p, d) => rnd(baseMV(p) * (0.88 + (0.24 * (dn(p.id, d) + dn(p.id, d - 1) + dn(p.id, d - 2))) / 3));
// Only spent levels raise the guide price. Keep the original rarity and cap the premium.
export function transferValue(p, day, training) {
  const base = mv(p, day);
  return rnd(base + Math.min(1500, base * 0.12) * (training?.picks.length || 0));
}
// These figures belong to the club. Only training travels to a new owner.
export function recordSale(w, id, price, net, at, source) {
  if (w.matchForm) delete w.matchForm[id];
  const cost = w.costs?.[id] ?? null;
  const book = w.transfers ??= { sales: [], profit: 0, priced: 0 };
  if (cost != null) {
    book.profit += net - cost;
    book.priced++;
    delete w.costs[id];
  }
  book.sales.unshift({ id, price, net, cost, at, source });
  book.sales.length = Math.min(50, book.sales.length);
}
export function receiveCard(w, id, training, price) {
  // A returned listing has no new price and keeps its original cost basis.
  if (price != null) (w.costs ??= {})[id] = price;
  w.owned[id] = 1;
  if (training) (w.training ??= {})[id] = training;
  else if (w.training) delete w.training[id];
}
export const offerPrice = (p, d) => rnd(mv(p, d) * (1 + ((hsh(p.id * 13 + d * 31337) % 21) - 5) / 100));
export const scoutPrice = (p, d) => rnd(mv(p, d) * 1.1); // the scouts sell a little above value, so managers' listings are usually cheaper
export const tierOf = (p) => (p.tw != null ? "totw" : p.sp ? (p.o >= 92 ? "mythic" : "prime") : p.o >= 75 ? "gold" : p.o >= 65 ? "silver" : "bronze");
const grp = (p) => (p.tw != null ? "totw" : p.sp ? "prime" : p.o >= 75 ? "gold" : p.o >= 65 ? "silver" : "bronze");

/* ---------- packs ---------- */
export const PACKS = {
  bronze: { price: 1000, c: 5, w: [88, 11.5, 0.5, 0], unl: 10 },
  silver: { price: 3500, c: 6, w: [10, 85, 5, 0], unl: 10 },
  gold: { price: 12000, c: 7, w: [0, 25, 74.9, 0.1], min: 75, unl: 10 },
  prime: { price: 60000, c: 8, w: [0, 0, 98.5, 1.5], min: 82, unl: 10 },
  upS: { c: 1, w: [0, 1, 0, 0], rng: [65, 69] },
  mBronze: { c: 2, w: [90, 10, 0, 0] }, // daily login mini packs: two players, never game-changing
  mSilver: { c: 2, w: [12, 86, 2, 0] },
  mGold: { c: 2, w: [0, 45, 55, 0] },
  upG: { c: 1, w: [0, 0, 1, 0], rng: [75, 78] },
};
const TIERS = ["bronze", "silver", "gold", "prime"];
const rand = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
const wi = (w) => { let s = w.reduce((a, b) => a + b, 0), x = rand() * s; for (let i = 0; i < w.length; i++) if ((x -= w[i]) < 0) return i; return w.length - 1; };
export function roll(k) {
  const d = PACKS[k], out = [], used = new Set();
  for (let i = 0; i < d.c; i++) {
    const tg = TIERS[wi(d.w)];
    let pool = i === 0 && d.min ? CAT.filter((p) => p.o >= d.min && !p.sp && p.tw == null) : CAT.filter((p) => grp(p) === tg);
    if (d.rng) pool = pool.filter((p) => p.o >= d.rng[0] && p.o <= d.rng[1]);
    pool = pool.filter((p) => !used.has(p.id));
    const p = pool[wi(pool.map((p) => (p.sp ? Math.pow(0.75, p.o - 88) * (p.o >= 92 ? 0.3 : 1) : p.o >= 75 ? Math.pow(0.72, p.o - 75) : 1)))];
    used.add(p.id); out.push(p.id);
  }
  return out;
}

/* ---------- reward tables ---------- */
const DIVS = [null, [88, 10000], [85, 7500], [82, 5500], [79, 4500], [76, 3800], [73, 2700], [70, 1900], [66, 1300], [61, 900], [55, 600]];
const PROMO = 18, RELEG = 9;
const SEASON_STEPS = [[5, 100], [10, 150], [15, 250]];
function seasonPay(div, before, result) {
  const level = 10 - div;
  const base = result === 0 ? 150 + 20 * level : result < 0 ? 75 + 5 * level : 25;
  const after = before + (result === 0 ? 3 : result < 0 ? 1 : 0);
  const step = SEASON_STEPS.find(([pts]) => before < pts && pts <= after);
  return step ? { c: base + step[1], bonus: step[1], milestone: step[0] } : { c: base };
}
function seasonCoins(s, outcome) {
  const percent = outcome === 'down' ? 30 + 2 * s.pts
    : outcome === 'stay' ? 60 + 4 * Math.max(0, s.pts - RELEG) : 100;
  return Math.round(DIVS[s.div][1] * percent / 100);
}
function seasonOutcome(s) { return s.pts >= PROMO ? (s.div === 1 ? "champ" : "up") : s.pts < RELEG && s.div < 10 ? "down" : "stay"; }
function seasonReward(s) {
  const o = seasonOutcome(s), c = seasonCoins(s, o);
  const p = o === "champ" ? ["prime"] : o === "up" ? [s.div >= 9 ? "bronze" : s.div >= 7 ? "silver" : "gold"] : o === "stay" && s.div <= 3 ? ["gold"] : [];
  return { c, p, o };
}
const DRAFT = { fee: 15000, rw: [{ c: 1000, p: [] }, { c: 4000, p: ["silver"] }, { c: 9000, p: ["gold"] }, { c: 16000, p: ["gold"] }, { c: 25000, p: ["prime"] }] };
const CUPS = [{ fee: 300, prize: 900 }, { fee: 1000, prize: 3000 }, { fee: 3000, prize: 7000 }, { fee: 15000, prize: 8000, pk: "prime" }];
const BON = [0.15, 0.25, 1];
const WOBJ = { wins: 600, goals: 500, cs: 500, sp: 600, fin: 600, foc: 700, sub: 500, subw: 500, cb: 800, counter: 500, wing: 500, poss: 500, long: 500 };
// Friends League rewards grow with the number of managers (2-10), since a bigger league is harder to win and lasts longer
export function lgReward(rank, n) {
  n = Math.max(2, Math.min(10, n | 0));
  if (rank === 0) return { c: 800 * n, p: n <= 3 ? ["silver"] : n <= 6 ? ["gold"] : ["gold", "silver"] };
  if (rank === 1 && n >= 3) return { c: 450 * n, p: n >= 6 ? ["silver"] : [] };
  if (rank === 2 && n >= 5) return { c: 300 * n, p: [] };
  return { c: 150 * n, p: [] };
}
const SBCS = {
  bu: { c: 11, lim: 3, tier: "bronze", req: [], rw: { p: ["upS"] } },
  su: { c: 11, lim: 2, tier: "silver", req: [], rw: { p: ["upG"] } },
  cl: { c: 11, once: 1, req: [["same", "club", 3], ["avg", 62]], rw: { c: 1500 } },
  np: { c: 11, once: 1, req: [["same", "nat", 4], ["avg", 68]], rw: { p: ["silver"] } },
  ll: { c: 11, once: 1, req: [["same", "lg", 7], ["avg", 72]], rw: { p: ["gold"] } },
  rs: { c: 11, lim: 1, req: [["avg", 76]], rw: { p: ["gold"] } },
  pp: { c: 11, lim: 1, req: [["avg", 83], ["min", 86, 1]], rw: { p: ["prime"] } },
};
const EVOS = { rt: 2500, ss: 8000, gb: 15000, pm: 15000, wl: 15000 };
const EVO_OK = {
  rt: (p) => p.o <= 70 && !p.sp, ss: (p) => p.o >= 65 && p.o <= 74 && !p.sp,
  gb: (p) => ["ST", "LW", "RW", "CAM"].includes(p.pos) && p.o <= 84 && !p.sp, pm: (p) => ["CM", "CAM", "CDM", "LM", "RM"].includes(p.pos) && p.o <= 84 && !p.sp,
  wl: (p) => ["CB", "LB", "RB", "CDM", "GK"].includes(p.pos) && p.o <= 84 && !p.sp,
};
export function lgRank(l, uid) {
  const t = {};
  for (const u of l.order || []) t[u] = { u, pts: 0, gf: 0, ga: 0 };
  for (const r in l.res || {}) for (const x of l.res[r]) {
    const A = t[x.h], B = t[x.a]; if (!A || !B) continue;
    A.gf += x.g[0]; A.ga += x.g[1]; B.gf += x.g[1]; B.ga += x.g[0];
    if (x.g[0] > x.g[1]) A.pts += 3; else if (x.g[0] < x.g[1]) B.pts += 3; else { A.pts++; B.pts++; }
  }
  return Object.values(t).sort((a, b) => b.pts - a.pts || b.gf - b.ga - (a.gf - a.ga) || b.gf - a.gf || a.u.localeCompare(b.u)).findIndex((x) => x.u === uid);
}

/* ---------- wallets ---------- */
const DAY = 864e5;
/* daily login: a seven-day ladder that moves one step per day logged in (a missed day only pauses it),
   plus bigger packs when the total number of days logged in reaches a milestone */
export const DLY = [{ c: 250, p: ["mBronze"] }, { c: 0, p: ["mBronze"] }, { c: 400, p: ["mBronze"] }, { c: 0, p: ["mSilver"] }, { c: 600, p: ["mSilver"] }, { c: 400, p: ["mSilver"] }, { c: 1000, p: ["mGold"] }];
export const DMS = { 14: "silver", 30: "gold", 60: "gold", 100: "prime" };
export const dlyMs = (n) => DMS[n] || (n > 100 && n % 50 === 0 ? "gold" : null);
export const dayNo = (now) => Math.floor((now + 36e5) / DAY); // days turn at midnight Swedish time
export const ECON_START = Date.UTC(2026, 11, 17, 9, 0); // accounts made before this keep the club they already had
const fail = (e, extra = {}) => ({ err: e, ...extra });

export function starter() {
  const lo = CAT.filter((p) => p.o <= 61 && !p.sp && p.tw == null), used = new Set();
  for (const pos of ["GK", "LB", "CB", "CB", "RB", "CM", "CM", "CM", "LW", "ST", "RW"]) {
    const c = lo.filter((p) => p.pos === pos && !used.has(p.id)); const p = c[Math.floor(rand() * c.length)] || lo.find((p) => !used.has(p.id)); used.add(p.id);
  }
  while (used.size < 18) used.add(lo[Math.floor(rand() * lo.length)].id);
  const owned = {}; for (const id of used) owned[id] = 1;
  return owned;
}

export function newWallet(save, created) {
  const w = { coins: 2000, owned: null, packs: ["bronze", "bronze"], season: { div: 10, m: 0, pts: 0, res: [], best: 10, titles: 0 }, cup: null, draft: null, wk: null, daily: 0, lgDone: {}, sbc: {}, sbcDay: null, mt: [], v: 1 };
  if (save && save.owned && created < ECON_START) { // bring over a club that existed before the server took over the economy
    const owned = {}; for (const k of Object.keys(save.owned)) if (card(k)) owned[k] = 1;
    w.owned = owned; w.coins = Math.max(0, Math.min(3e6, Math.floor(Number(save.coins) || 0)));
    w.packs = (Array.isArray(save.packs) ? save.packs : []).filter((k) => PACKS[k]).slice(0, 60);
    const s = save.season || {}; const div = Math.min(10, Math.max(1, s.div | 0 || 10));
    w.season = { div, m: Math.min(9, s.m | 0), pts: Math.min(27, s.pts | 0), res: (s.res || []).slice(0, 9), best: Math.min(div, Math.max(1, s.best | 0 || div)), titles: s.titles | 0 };
    w.lgDone = save.lgDone || {}; w.sbc = save.sbc || {};
  } else if (save && save.owned) { // a club made on the phone after the switch: keep the starter players only if they look like one
    const ids = Object.keys(save.owned).filter((k) => card(k));
    const ok = ids.length >= 11 && ids.length <= 18 && ids.every((k) => card(k).o <= 61 && !card(k).sp);
    const owned = {}; for (const k of ok ? ids : Object.keys(starter())) owned[k] = 1; w.owned = owned;
  } else w.owned = starter();
  if (Object.keys(w.owned).length < 11) for (const k of Object.keys(starter())) w.owned[k] = 1;
  return w;
}

export const pubWallet = (w) => ({ academy: academyView(w.academy), matchForm: w.matchForm || {}, career: w.career || {}, costs: w.costs || {}, transfers: w.transfers || null, onMarket: w.onMarket || {}, training: w.training || {}, coins: w.coins, owned: w.owned, packs: w.packs, season: w.season, cup: w.cup ? { tier: w.cup.tier, round: w.cup.round } : null, draft: w.draft ? { wins: w.draft.wins, done: !!w.draft.done } : null, drafts: w.drafts || 0, wk: w.wk, daily: w.daily, ls: w.ls || null, lgDone: w.lgDone, sbc: w.sbc, sbcDay: w.sbcDay });

const giveCards = (w, ids) => ids.map((id) => { const dup = !!(w.owned[id] || w.onMarket?.[id]); if (dup) w.coins += val(card(id)); else receiveCard(w, id); return { id, dup }; });
const weekNo = (now) => Math.floor((Math.floor(now / DAY) - 20801) / 7);
const matchOk = (w, now) => { w.mt = (w.mt || []).filter((t) => now - t < 36e5); if (w.mt.length >= 40) return false; w.mt.push(now); return true; };
const SBC_DIV = {bu:10,su:8,cl:9,np:7,ll:6,rs:5,pp:3};

/* One economy action. Changes the wallet in place and returns what the game needs to show. */
// Only one copy per catalog ID can be owned or listed at once.
// Match participation is client-reported like the result. Bound both minutes and XP here.
export function potential(p) {
  if (p.cap != null) return p.cap - p.o;
  const levels = p.sp || p.tw != null ? 1 : p.o >= 85 ? 2 : p.o >= 75 ? 3 : p.o >= 65 ? 5 : 7;
  return Math.min(99 - p.o, levels);
}

// Ratings are tenths. Keep actual ratings for the profile, and separate
// contributions so a rest can ease pressure without rewriting past results.
function updateForm(w, rows, seen) {
  const forms = w.matchForm ??= {};
  for (const [id, f] of Object.entries(forms)) {
    if (!w.owned[id] || seen.has(+id)) continue;
    f.impact = f.impact.map(x => Math.sign(x) * Math.max(0, Math.abs(x) - 3));
    f.delta = formDelta(f.impact);
  }
  for (const [id, min, rating] of rows) {
    if (!w.owned[id]) continue;
    const f = forms[id] ??= { recent: [], impact: [] };
    const effect = Math.max(-12, Math.min(12, rating - 65));
    f.recent = [...f.recent, rating].slice(-5);
    f.impact = [...f.impact, Math.round(effect * Math.min(min, 60) / 60)].slice(-5);
    f.delta = formDelta(f.impact);
  }
}
function formDelta(impact) {
  const score = impact.reduce((sum, x) => sum + x, 0);
  return score >= 32 ? 3 : score >= 14 ? 1 : score <= -32 ? -2 : score <= -14 ? -1 : 0;
}

// Keep accepting 3.2/3.3 XP rows in the offline queue. Extended rows also
// contain goals, assists and minutes in goal during a team shutout.
function recordMatch(w, rows, season) {
  if (!Array.isArray(rows) || !rows.length || rows.length > 18) return;
  const seen = new Set();
  const size = rows[0]?.length;
  if (size !== 3 && size !== 6) return;
  let total = 0, goals = 0, assists = 0, shutout = 0;
  for (const row of rows) {
    if (!Array.isArray(row) || row.length !== size || !row.every(Number.isInteger)) return;
    const [id, min, rating, g = 0, a = 0, keeper = 0] = row;
    if (g < 0 || a < 0 || keeper < 0 || keeper > min) return;
    goals += g; assists += a; shutout += keeper;
    if (!clubCard(w,id) || seen.has(id) || min < (size === 6 ? 0 : 1) || min > 90 || rating < 0 || rating > 100) return;
    seen.add(id);
    total += min;
  }
  if (total > 990 || goals > 99 || assists > goals || shutout > 90) return;
  if (size === 6 && total > 0) updateForm(w, rows, seen);
  let xp = 0, ready = 0;
  for (const [id, min, rating, g, a, keeper] of rows) {
    if (!w.owned[id]) continue;
    if (size === 6) {
      const c = (w.career ??= {})[id] ??= { apps: 0, min: 0, g: 0, a: 0, ratings: 0, cs: 0 };
      c.apps++; c.min += min; c.g += g; c.a += a; c.ratings += rating;
      const clean = keeper >= 60 && clubCard(w,id).pos === "GK";
      if (clean) c.cs++;
      const life = w.training?.[id]?.graduate?.career;
      if (life) {
        life.apps++; life.min += min; life.g += g; life.a += a;
        if (clean) life.cs++;
        if (g >= 3) life.hatTricks++;
        if (rating >= 90 && min >= 45) life.stars++;
      }
    }
    if (!season || !min) continue;
    const t = (w.training ??= {})[id] ??= { xp: 0, picks: [] };
    const room = 100 * (potential(clubCard(w,id)) - t.picks.length) - t.xp;
    if (room <= 0) continue;
    const gain = Math.min(room, Math.round(min * (15 + (rating >= 80 ? 5 : rating >= 70 ? 3 : 0)) / 90));
    if (t.xp < 100 && t.xp + gain >= 100) ready++;
    t.xp += gain;
    xp += gain;
  }
  return { xp, ready };
}

// Youths belong to one wallet. They never share IDs with tradeable cards.
const scouts = {
  BR: ["Caio João Bruno Gabriel Rafael Paulo Lucas Pedro Davi André", "Rocha Ramos Alves Moura Lima Santos Ribeiro Dias Carvalho Luz", 3],
  SE: ["Elias Noah Adam Isak Hugo Ludvig Leo Nils Emil Erik", "Lindström Berglund Nyström Ek Holm Sjöberg Lundin Andersson Lind Berg", 4],
  AR: ["Mateo Thiago Juan Enzo Nicolás Tomás Santiago Facundo Julián Lautaro", "Vega Acosta Núñez Luna Cruz Ríos Silva Romero Pérez Ortiz", 1],
  NG: ["Emeka Tobi Chidi Samuel Isaac Musa Kelechi David Victor Femi", "Obi Bala Okoro Eze Musa Yusuf Adeyemi Sani Ibrahim Okafor", 0],
  ES: ["Pablo Álvaro Carlos Diego Martín Daniel Hugo Iker José Sergio", "López García Martín Torres Molina Ruiz Navarro Pérez Díaz Cano", 2]
};
const rollYouth = n => Math.floor(rand() * n);
function scoutReport(country, squad) {
  const [first, last, specialty] = scouts[country];
  const used = new Set(squad.map(y => y.name));
  const names = first.split(" ").flatMap(f => last.split(" ").map(l => f+" "+l)).filter(n => !used.has(n));
  const positions = ["GK","CB","LB","RB","CM","CDM","CAM","LW","RW","ST"];
  const strengths = [3,4,4,4,2,5,3,0,0,1];
  return Array.from({length:3}, () => {
    const index = rollYouth(positions.length), pos = positions[index];
    const focus = pos !== "GK" && rand() < .55 ? specialty : strengths[index];
    const ovr = 48 + rollYouth(14), ceiling = rand() < .005 ? 90 + rollYouth(5) : 68 + rollYouth(12) + rollYouth(11);
    const stats = Array.from({length:6}, (_, i) =>
      ovr - 7 + rollYouth(11) + (i === strengths[index] ? 6 : 0) + (i === focus ? 5 : 0));
    return { id: crypto.randomUUID(), name: names.splice(rollYouth(names.length),1)[0],
      country, seed: rollYouth(10000000), age: 15 + rollYouth(3), pos, stats, focus, ovr,
      ceiling, lower: 5 + rollYouth(9), upper: 5 + rollYouth(9),
      late: rand() < .5, games: 0, xp: 0 };
  });
}
function academyView({squad=[], report=[], scout=null} = {}) {
  function visible({id,name,country,seed,age,pos,stats,focus,ovr,games,xp,ceiling,lower,upper}) {
    const remaining = ovr === ceiling ? 0 : Math.max(0, 5 - Math.floor(games / 4));
    return {id,name,country,seed,age,pos,stats,focus,ovr,games,xp,
      low: Math.max(ovr, ceiling - Math.ceil(lower * remaining / 5)),
      high: Math.min(99, ceiling + Math.ceil(upper * remaining / 5))};
  }
  return {squad:squad.map(visible), report:report.map(visible), scout};
}
function academyAction(w, {action,country,id,stat}, ctx) {
  const a = w.academy ??= {squad:[], report:[], scout:null};
  if (action === "scout") {
    if (typeof country !== "string" || !Object.hasOwn(scouts,country)) return fail("bad_country");
    if (a.scout || a.report.length) return fail("scout_busy");
    a.scout = {country, games:0};
  } else if (action === "sign") {
    const i = a.report.findIndex(y => y.id === id);
    if (i < 0) return fail("missing_youth");
    if (a.squad.length >= 5) return fail("academy_full");
    a.squad.push(...a.report.splice(i,1));
  } else if (action === "dismiss") {
    if (!a.report.length || id !== a.report.map(y=>y.id).join(",")) return fail("report_changed");
    a.report = [];
  } else {
    const i = a.squad.findIndex(y => y.id === id);
    if (i < 0) return fail("missing_youth");
    if (action === "promote") {
      const issued = ctx.issueGraduate?.();
      if (!issued) return fail("save_club");
      const {name,seed,age,country,pos,ovr,stats,ceiling,xp,games} = a.squad[i];
      const graduate = {...issued, name,seed,age,country,pos,ovr,stats,ceiling,games,
        career:{apps:0,min:0,g:0,a:0,cs:0,hatTricks:0,stars:0}};
      receiveCard(w, issued.id, {xp,picks:[],graduate});
      a.squad.splice(i,1);
      return {pid:issued.id};
    }
    if (action === "release") a.squad.splice(i,1);
    else if (action === "focus") {
      if (!Number.isInteger(stat) || stat < 0 || stat > 5) return fail("bad_stat");
      a.squad[i].focus = stat;
    } else return fail("bad_action");
  }
  return {ok:true};
}
function academyMatch(a) {
  const notes = [];
  if (a.scout && ++a.scout.games >= 5) {
    a.report = scoutReport(a.scout.country, a.squad);
    a.scout = null;
    notes.push("Scout report ready in Club → Youth Academy.");
  }
  let improved = 0;
  for (const y of a.squad) {
    if (y.ovr >= y.ceiling) continue;
    y.games++;
    y.xp += (y.games > 10) === y.late ? 50 : 35;
    if (y.xp < 100) continue;
    y.xp -= 100;
    y.ovr++;
    if (y.ovr === y.ceiling) y.xp = 0;
    y.stats = y.stats.map((v,i) => Math.min(99, v + (i === y.focus ? 2 : 1)));
    improved++;
  }
  if (improved) notes.push("Academy: "+improved+" improved (+1 OVR).");
  return notes.join(" ");
}

export function act(w, op, a, ctx) {
  const now = ctx.now;
  switch (op) {
    case "academy": return academyAction(w, a, ctx);
    case "buy": {
      const d = PACKS[a.k]; if (!d || !d.price) return fail("bad_pack");
      if ((w.season.best || 10) > d.unl) return fail("locked");
      if (w.coins < d.price) return fail("no_coins");
      w.coins -= d.price; return { cards: giveCards(w, roll(a.k)), k: a.k };
    }
    case "open": {
      const i = w.packs.indexOf(a.k); if (i < 0) return fail("no_pack");
      w.packs.splice(i, 1); return { cards: giveCards(w, roll(a.k)), k: a.k };
    }
    case "daily": {
      const d = dayNo(now), ls = w.ls || { d: -9, n: 0 };
      if (ls.d === d) return fail("done");
      ls.n++; ls.d = d; w.ls = ls; w.daily = now;
      const r = DLY[(ls.n - 1) % 7], p = r.p.slice(), ms = dlyMs(ls.n); if (ms) p.push(ms);
      w.coins += r.c; w.packs.push(...p);
      return { c: r.c, p, n: ls.n, day: (ls.n - 1) % 7 + 1, ms };
    }
    case "qs": {
      const p = card(a.id); if (!p || !w.owned[p.id]) return fail("not_owned");
      if (Object.keys(w.owned).length <= 11) return fail("min_squad");
      delete w.owned[p.id]; if (w.training) delete w.training[p.id]; const c = val(p); recordSale(w, p.id, c, c, now, "quick"); w.coins += c; return { c };
    }
    case "aiBuy": { // buying a player from the game's own market
      const p = card(a.id), d = Number(a.d); if (!p || p.tw != null) return fail("bad_player");
      if (Math.abs(d - Math.floor(now / DAY)) > 1) return fail("bad_day");
      if (w.owned[p.id] || w.onMarket?.[p.id]) return fail("owned");
      const price = scoutPrice(p, d); if (w.coins < price) return fail("no_coins");
      w.coins -= price; receiveCard(w, p.id, null, price); return { c: -price };
    }
    case "evo": {
      const cost = EVOS[a.e], p = card(a.id); if (!cost || !p || !w.owned[p.id] || !EVO_OK[a.e](p)) return fail("bad_evo");
      if (w.coins < cost) return fail("no_coins");
      w.coins -= cost; return { c: -cost };
    }
    case "train": {
      const { id, stat, level } = a;
      if (!Number.isInteger(id) || !clubCard(w,id) || !w.owned[id]) return fail("not_owned");
      if (!Number.isInteger(stat) || stat < 0 || stat > 5) return fail("bad_stat");
      const t = w.training?.[id];
      if (!t || level !== t.picks.length || level >= potential(clubCard(w,id)) || t.xp < 100)
        return fail("not_ready");
      t.xp -= 100;
      t.picks.push(stat);
      return { level: level + 1 };
    }
    case "match": { // the end of a match: the server works out the coins from its own state
      if (!matchOk(w, now)) return fail("slow_down");
      const r = a.w === 0 ? 0 : a.w === 1 ? 1 : -1;
      if (a.mode === "season") {
        const s = w.season; if (s.m >= 10) return fail("season_over");
        const pay = seasonPay(s.div, s.pts, r);
        const pts = r === 0 ? 3 : r < 0 ? 1 : 0; s.pts += pts; s.res.push(r === 0 ? "w" : r < 0 ? "d" : "l"); s.m++;
        if (w.academy) pay.academyNote = academyMatch(w.academy);
        w.coins += pay.c; return Object.assign(pay, recordMatch(w, a.minutes, true));
      }
      if (a.mode === "friendly") { const c = r === 0 ? 80 : r === 1 ? 10 : 30; w.coins += c; return { c }; }
      if (a.mode === "cup") {
        const cu = w.cup; if (!cu || cu.done) return fail("no_cup"); const u = CUPS[cu.tier];
        recordMatch(w, a.minutes, false);
        if (r !== 0) { cu.done = "lost"; w.cup = null; return { c: 0, out: 1 }; }
        const c = Math.round(u.prize * BON[cu.round]); w.coins += c; cu.round++; let pk = null;
        if (cu.round === 3) { w.cup = null; if (u.pk) { w.packs.push(u.pk); pk = u.pk; } }
        return { c, won: cu.round === 3, pk };
      }
      if (a.mode === "draft") {
        const d = w.draft; if (!d || d.done) return fail("no_draft");
        if (r === 0) { d.wins++; if (d.wins >= 4) d.done = 1; } else d.done = 1;
        return { c: 0 };
      }
      if (a.mode === "none") return { c: 0 };
      return fail("bad_mode");
    }
    case "season": {
      const s = w.season; if (s.m < 10) return fail("not_over");
      const rw = seasonReward(s); w.coins += rw.c; w.packs.push(...rw.p);
      if (rw.o === "champ") s.titles = (s.titles || 0) + 1; if (rw.o === "up") s.div--; if (rw.o === "down") s.div++;
      s.best = Math.min(s.best || 10, s.div); s.m = 0; s.pts = 0; s.res = [];
      return { c: rw.c, p: rw.p, o: rw.o };
    }
    case "cupEnter": {
      const u = CUPS[a.i | 0]; if (!u || a.i < 0) return fail("bad_cup"); if (w.cup) return fail("in_cup");
      if (w.coins < u.fee) return fail("no_coins");
      w.coins -= u.fee; w.cup = { tier: a.i | 0, round: 0 }; return { c: -u.fee };
    }
    case "cupQuit": { w.cup = null; return {}; }
    case "draftEnter": {
      if (w.draft) return fail(w.draft.done ? "claim_first" : "in_draft");
      const fee = (w.drafts || 0) > 0 ? DRAFT.fee : 0; // the first draft is free
      if (w.coins < fee) return fail("no_coins");
      w.coins -= fee; w.drafts = (w.drafts || 0) + 1; w.draft = { wins: 0, done: 0 }; return { c: -fee };
    }
    case "draftClaim": {
      const d = w.draft; if (!d) return fail("no_draft");
      const rw = DRAFT.rw[Math.min(4, d.wins)]; w.coins += rw.c; w.packs.push(...rw.p); w.draft = null; return { c: rw.c, p: rw.p };
    }
    case "wk": {
      const wk = weekNo(now); if (!w.wk || w.wk.w !== wk) w.wk = { w: wk, claimed: {}, pick: 0 };
      const c = WOBJ[a.id]; if (!Object.hasOwn(WOBJ,a.id)) return fail("bad_obj"); if (w.wk.claimed[a.id]) return fail("done");
      if (Object.keys(w.wk.claimed).length >= 5) return fail("done");
      w.wk.claimed[a.id] = 1; w.coins += c; return { c };
    }
    case "wkPick": {
      const wk = weekNo(now); if (!w.wk || w.wk.w !== wk) w.wk = { w: wk, claimed: {}, pick: 0 };
      if (w.wk.pick || Object.keys(w.wk.claimed).length < 5) return fail("not_ready");
      w.wk.pick = 1; const k = w.season.div >= 8 ? "silver" : "gold"; w.packs.push(k); return { p: [k] };
    }
    case "sbc": {
      const ch = SBCS[a.id], ids = [...new Set((a.cards || []).map(Number))]; if (!Object.hasOwn(SBCS,a.id)) return fail("bad_sbc");
      if (w.season.best > SBC_DIV[a.id]) return fail("locked");
      if (ids.length !== ch.c || ids.some((i) => !w.owned[i] || !card(i))) return fail("bad_cards");
      if (Object.keys(w.owned).length - ids.length < 11) return fail("min_squad");
      const ps = ids.map(card);
      if (ch.tier && !ps.every((p) => tierOf(p) === ch.tier)) return fail("requirements");
      for (const [k, x, y] of ch.req) {
        if (k === "avg" && Math.round(ps.reduce((s, p) => s + p.o, 0) / ps.length) < x) return fail("requirements");
        if (k === "same") { const m = {}; ps.forEach((p) => (m[p[x]] = (m[p[x]] || 0) + 1)); if (Math.max(...Object.values(m)) < y) return fail("requirements"); }
        if (k === "min" && ps.filter((p) => p.o >= x).length < y) return fail("requirements");
      }
      const day = Math.floor(now / DAY);
      if (ch.once && w.sbc[a.id]) return fail("done");
      if (ch.lim) { if (!w.sbcDay || w.sbcDay.d !== day) w.sbcDay = { d: day, n: {} }; if ((w.sbcDay.n[a.id] || 0) >= ch.lim) return fail("limit"); w.sbcDay.n[a.id] = (w.sbcDay.n[a.id] || 0) + 1; }
      for (const i of ids) { delete w.owned[i]; if (w.matchForm) delete w.matchForm[i]; if (w.costs) delete w.costs[i]; if (w.training) delete w.training[i]; }
      w.sbc[a.id] = (w.sbc[a.id] || 0) + 1; if (ch.rw.c) w.coins += ch.rw.c; const p = (ch.rw.p || []).slice(); w.packs.push(...p);
      return { c: ch.rw.c || 0, p };
    }
    case "lg": {
      const l = ctx.league; if (!l || l.status !== "done" || !l.members[ctx.uid]) return fail("not_done");
      if (w.lgDone[l.id]) return fail("done");
      const rank = lgRank(l, ctx.uid), rw = lgReward(rank, (l.order || Object.keys(l.members)).length);
      if (rank < 0) return fail("not_member");
      w.lgDone[l.id] = 1; w.coins += rw.c; w.packs.push(...rw.p); return { c: rw.c, p: rw.p, rank };
    }
  }
  return fail("bad_op");
}
