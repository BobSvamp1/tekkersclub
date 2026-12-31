// Tekkers Club server: accounts, sessions and cloud saves.
// Static files in /public are served by Cloudflare; only /api/* reaches this Worker.
// All data lives in one SQLite-backed Durable Object ("Store"), which keeps writes consistent.

import { DurableObject } from "cloudflare:workers";
import { act, newWallet, pubWallet, card, transferValue, receiveCard, recordSale, val, tierOf, FORMS, MENTS, STYLES } from "./econ.js";
import { newVapid, sendPush } from "./push.js";
import { badName, cleanName } from "./names.js";
/* club shown to other managers: offensive names and abbreviations are replaced */
const cleanClub = (c) => { c = c && typeof c === "object" ? { ...c } : {}; if (badName(c.ab)) c.ab = "FC"; if (c.st && typeof c.st === "object" && badName(c.st.tx)) c.st = { ...c.st, tx: "", tifo: "name" }; for (const k of ["c1", "c2"]) if (c[k] != null && !/^#[0-9a-f]{6}$/i.test(c[k])) delete c[k];
  if (c.ab != null) c.ab = String(c.ab).slice(0, 4);
  for (const k of Object.keys(c).slice(20)) delete c[k];
  for (const k of Object.keys(c)) if ((JSON.stringify(c[k]) || "").length > 1500) delete c[k]; // kits and stadium are a few hundred characters
  if (c.name != null) c.name = cleanName(String(c.name), "Club"); return c; };
const cleanTac = (t) => ({ m: MENTS.includes(t?.m) ? t.m : "bal", s: STYLES.includes(t?.s) ? t.s : "bal" });
/* a team another manager will load: only values the game can draw and play with */
function cleanPub(p) {
  if (!p) return p;
  const boost = {}, foc = {}, ids = (a, n) => (Array.isArray(a) ? a.slice(0, n).map((x) => (card(x) ? Number(x) : null)) : []);
  for (const [id, b] of Object.entries(p.boost || {})) if (card(id) && b && Number.isFinite(b.o) && Array.isArray(b.st) && b.st.length <= 6 && b.st.every(Number.isFinite)) boost[id] = { o: b.o, st: b.st, k: Number(b.k) || 0 };
  for (const [id, k] of Object.entries(p.foc || {})) if (card(id) && typeof k === "string" && /^\w{1,16}$/.test(k)) foc[id] = k;
  return { ...p, name: cleanName(String(p.name || "Club").slice(0, 40), "Club"), club: cleanClub(p.club), f: FORMS.includes(p.f) ? p.f : "433", xi: ids(p.xi, 11), bench: ids(p.bench, 12), tac: cleanTac(p.tac), boost, foc };
}

const json = (data, status = 200, extra = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store", ...extra },
  });

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(req);
    if (req.method === "OPTIONS") return new Response(null, { status: 204 });
    const stub = env.DB.get(env.DB.idFromName("main"));
    const ip = req.headers.get("cf-connecting-ip") || "local";
    if (url.pathname === "/api/live/ws") return liveSocket(req, env, stub, url);
    try {
      const b = await body(req);
      if (b === TOO_LARGE) return json({ error: "too_large" }, 413);
      return await stub.handle(url.pathname.slice(5), req.method, req.headers.get("authorization") || "", b, ip, url.origin);
    } catch (e) {
      return json({ error: "server" }, 500);
    }
  },
};

const TOO_LARGE = Symbol("too large");
async function body(req) {
  if (req.method === "GET" || req.method === "HEAD") return null;
  if (Number(req.headers.get("content-length")) > 6_000_000) return TOO_LARGE; // up to four bytes a character
  const t = await req.text();
  if (t.length > 1_500_000) return TOO_LARGE;
  try { return t ? JSON.parse(t) : {}; } catch { return {}; }
}

/* ---------- live friendlies: two phones in one room ----------
   The Store checks who may enter and hands out a one-time ticket; the room only passes messages between the two.
   The inviter's phone runs the match (role 0), the friend's phone shows it and sends its controls (role 1). */
async function liveSocket(req, env, stub, url) {
  if (req.headers.get("upgrade") !== "websocket") return json({ error: "websocket_only" }, 426);
  const origin = req.headers.get("origin");
  if (origin && origin !== url.origin) return json({ error: "forbidden" }, 403);
  let t = null;
  try { t = await stub.liveTicket(String(url.searchParams.get("t") || "")); } catch {}
  if (!t) return json({ error: "bad_ticket" }, 403);
  const h = new Headers(req.headers);
  h.set("x-live-role", String(t.role)); // set here, so a client cannot choose its own side
  return env.LIVE.get(env.LIVE.idFromName(t.room)).fetch(new Request(req, { headers: h }));
}
const LIVE_MAX = 16000, LIVE_RATE = 90; // bytes per message, messages per second and player
export class Live extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.rate = new Map();
    // keep-alive answers do not wake the room
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
  }
  fetch(req) {
    const role = req.headers.get("x-live-role") === "1" ? "1" : "0";
    for (const old of this.ctx.getWebSockets(role)) { try { old.close(4000, "replaced"); } catch {} }
    const pair = new WebSocketPair();
    this.ctx.acceptWebSocket(pair[1], [role]);
    const other = this.peer(role);
    pair[1].send(JSON.stringify({ t: "hi", peer: !!other }));
    if (other) this.send(other, JSON.stringify({ t: "peer", on: 1 }));
    return new Response(null, { status: 101, webSocket: pair[0] });
  }
  peer(role) { return this.ctx.getWebSockets(role === "0" ? "1" : "0").find((w) => w.readyState === 1) || null; }
  send(ws, m) { try { ws.send(m); } catch {} }
  webSocketMessage(ws, m) {
    if (typeof m !== "string" || m.length > LIVE_MAX) return;
    const role = this.ctx.getTags(ws)[0], sec = Math.floor(Date.now() / 1000), r = this.rate.get(role);
    if (r && r.sec === sec) { if (++r.n > LIVE_RATE) return; } else this.rate.set(role, { sec, n: 1 });
    const o = this.peer(role);
    if (o) this.send(o, m);
  }
  webSocketClose(ws, code) {
    const role = this.ctx.getTags(ws)[0];
    if (code !== 4000 && !this.ctx.getWebSockets(role).some((w) => w !== ws && w.readyState === 1)) { const o = this.peer(role); if (o) this.send(o, JSON.stringify({ t: "peer", on: 0 })); }
    try { ws.close(1000); } catch {}
  }
  webSocketError(ws) { this.webSocketClose(ws, 1006); }
  // from the Store: the friend said no, or the invite was taken back
  tell(m) { for (const w of this.ctx.getWebSockets()) this.send(w, JSON.stringify(m)); }
}

/* ---------- helpers ---------- */
const enc = new TextEncoder();
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
const rand = (n = 32) => hex(crypto.getRandomValues(new Uint8Array(n)));
const sha = async (s) => hex(await crypto.subtle.digest("SHA-256", enc.encode(s)));
async function pbkdf2(pass, saltHex, iter = 100000) {
  const key = await crypto.subtle.importKey("raw", enc.encode(pass), "PBKDF2", false, ["deriveBits"]);
  const salt = new Uint8Array(saltHex.match(/../g).map((h) => parseInt(h, 16)));
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: iter }, key, 256));
}
const same = (a, b) => {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
};
const USER_RE = /^[A-Za-z0-9_]{3,16}$/;
const MAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/;
const DAY = 864e5, SESSION_DAYS = 180;
/* What a member may change in a league. Returns a reason when the change is refused.
   Everyone: their own manager entry, their own player claims, the bots, and results of rounds that have kicked off.
   The owner also: settings, starting the season and the schedule while the league is in the lobby. */
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// Official rounds must cover the scheduled pairs once, in fixture order.
function validRounds(d, now) {
  if (!d.res || typeof d.res !== "object" || Array.isArray(d.res)) return false;
  const rounds = Object.keys(d.res);
  if (d.status === "lobby") return !rounds.length;
  const ids = d.order;
  if (!["active","done"].includes(d.status) || !Array.isArray(ids) ||
      ids.length < 2 || ids.length > 10 || ids.length % 2 || new Set(ids).size !== ids.length ||
      ids.length !== Object.keys(d.members).length || !ids.every(id => Object.hasOwn(d.members,id)) ||
      !Number.isSafeInteger(d.start) || !Array.isArray(d.fx) || d.fx.length !== 7 ||
      (d.status === "done" && rounds.length !== d.fx.length)) return false;
  const score = v => Number.isInteger(v) && v >= 0 && v <= 99;
  return d.fx.every((fixtures,i) => {
    if (!Array.isArray(fixtures) || fixtures.length * 2 !== ids.length ||
        !fixtures.every(pair => Array.isArray(pair) && pair.length === 2) ||
        !ids.every(id => fixtures.flat().includes(id))) return false;
    const results = d.res[i];
    if (i >= rounds.length) return results === undefined;
    return d.start + i * DAY <= now + 600000 && Array.isArray(results) &&
      results.length === fixtures.length && results.every((x,j) =>
        x && x.h === fixtures[j][0] && x.a === fixtures[j][1] &&
        Array.isArray(x.g) && x.g.length === 2 && x.g.every(score));
  }) && rounds.length <= d.fx.length;
}
/* league documents are drawn on the other managers' phones: only the shape the game writes is let in */
const LG_KEYS = ["id", "code", "name", "owner", "created", "coins", "kick", "max", "status", "start", "order", "fx", "res", "claims", "members"];
const isObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const lineupOk = (t) => isObj(t) && Array.isArray(t.xi) && t.xi.length === 11 && FORMS.includes(t.f) && isObj(t.tac) && MENTS.includes(t.tac.m) && STYLES.includes(t.tac.s) && (t.bench == null || Array.isArray(t.bench));
const memberOk = (m) => isObj(m) && typeof m.name === "string" && m.name.length <= 40 && isObj(m.club) && typeof m.club.name === "string" && m.club.name.length <= 60 &&
  lineupOk(m.team) && Array.isArray(m.team.own) && m.team.own.every((x) => card(x)) && Number.isFinite(m.team.coins) &&
  isObj(m.team.lu) && Object.values(m.team.lu).every(lineupOk) && JSON.stringify(m).length <= 20000;
const settingsOk = (d) => typeof d.name === "string" && d.name.length <= 40 && Number.isInteger(d.kick) && d.kick >= 0 && d.kick <= 23 && Number.isInteger(d.max) && d.max >= 2 && d.max <= 10 && Number.isFinite(d.coins);
const scorersOk = (x) => x.sc == null || (Array.isArray(x.sc) && x.sc.length === 2 && x.sc.every((l) => Array.isArray(l) && l.length <= 99 && l.every((s) => typeof s === "string" && s.length <= 60)));
function lgCheck(o, n, uid, now) {
  if (!validRounds(n,now) || (o.status === "lobby" && n.status === "active" && n.start < now - 600000)) return "schedule";
  for (const k of ["id", "code", "owner", "created"]) if (!eq(o[k], n[k])) return k;
  if (!o.members[uid] && !(o.status === "lobby" && n.members[uid])) return "not_member";
  const own = uid === o.owner, lobby = o.status === "lobby";
  for (const k of ["name", "coins", "kick", "max", "order", "fx", "start"]) if (!eq(o[k], n[k]) && !(own && lobby)) return k;
  if (own && lobby && !settingsOk(n) && ["name", "coins", "kick", "max"].some((k) => !eq(o[k], n[k]))) return "settings";
  if (o.status !== n.status) {
    const ok = (own && lobby && n.status === "active") || (o.status === "active" && n.status === "done" && Object.keys(n.res || {}).length >= (n.fx || []).length);
    if (!ok) return "status";
  }
  const ids = new Set([...Object.keys(o.members), ...Object.keys(n.members)]);
  for (const k of ids) {
    const a = o.members[k], c = n.members[k];
    if (eq(a, c)) continue;
    if (c && (!memberOk(c) || (k !== uid && !a && !/^bot[a-z0-9]{1,12}$/.test(k)))) return "member";
    if (k === uid) {
      if (!a && (!lobby || Object.keys(n.members).filter((x) => !o.members[x]).length > 1 || Object.keys(n.members).length > (o.max || 10))) return "join";
      if (!c) return "leave";
      continue;
    }
    if (k.startsWith("bot") && (own || (a && c))) continue; // the owner adds bots in the lobby, anyone may play their turn
    return "member";
  }
  const cl = new Set([...Object.keys(o.claims || {}), ...Object.keys(n.claims || {})]);
  for (const k of cl) {
    const a = (o.claims || {})[k], c = (n.claims || {})[k];
    if (a === c) continue;
    if (a != null && c != null) return "claim";
    const who = a ?? c;
    if (who !== uid && !String(who).startsWith("bot")) return "claim";
  }
  for (const r of Object.keys(o.res || {})) if (!eq(o.res[r], (n.res || {})[r])) return "result";
  for (const r of Object.keys(n.res || {})) if (!(o.res || {})[r] && !n.res[r].every(scorersOk)) return "result";
  for (const r of Object.keys(n.res || {})) if (!(o.res || {})[r] && (n.start || 0) + Number(r) * 864e5 > now + 6e5) return "early";
  return null;
}
// the part of a save that friends may see: club, line-up, tactics and the upgrades of those players
function pubTeam(d) {
  const sq = d.squad || {}, ids = [...(sq.xi || []), ...(sq.bench || [])].filter((x) => x != null), boost = {}, foc = {};
  for (const id of ids) {
    if (d.boost && d.boost[id]) boost[id] = d.boost[id];
    if (d.focus && d.focus[id]) foc[id] = d.focus[id];
  }
  const r = d.rec || {};
  return cleanPub({
    name: cleanName(String(d.name || "Club").slice(0, 40), "Club"), club: cleanClub(d.club), f: sq.f || "433", xi: (sq.xi || []).slice(0, 11), bench: (sq.bench || []).slice(0, 12),
    tac: d.tac || { m: "bal", s: "bal" }, foc, boost, div: (d.season || {}).div || 10, rec: { w: r.w | 0, d: r.d | 0, l: r.l | 0 }, rating: Number(d.pr) || null,
  });
}
const pub = (u) => ({ id: u.id, username: u.username, email: u.email });

// push services of the big browsers; subscriptions to anything else are refused
const PUSH_HOSTS = ["fcm.googleapis.com", "android.googleapis.com", "push.apple.com", "push.services.mozilla.com", "notify.windows.com"];
function pushText(k, d) {
  const f = d.from || "";
  if (k === "freq") return { t: "Friend request", b: `${f} wants to be your friend.`, tag: "fr-" + f };
  if (k === "fok") return { t: "New friend", b: `${f} accepted your friend request.`, tag: "fok-" + f };
  if (k === "fr") return { t: "Friendly played", b: `${f} played your team: ${f} ${d.ga}–${d.gb} you.`, tag: "fry-" + f };
  if (k === "live") return { t: "Live match", b: `${f} wants to play you live right now.`, tag: "live-" + f };
  if (k === "lg") return { t: "League invite", b: `${f} invited you to ${d.name || "a Friends League"}.`, tag: "lg-" + (d.lid || "") };
  if (k === "mk") return { t: "Player sold", b: `${f || "A scout"} bought your player for ${Number(d.price || 0).toLocaleString("en-US")} coins.`, tag: "mk" };
  if (k === "mkx") return { t: "Listing expired", b: "A player you listed did not sell and is back in your club.", tag: "mkx" };
  return { t: "Tekkers Club", b: "Something happened at your club.", tag: k };
}

// coins, cards, packs and season progress in a save always come from the server's wallet
function sealSave(d, w) {
  delete d.pq; delete d.mod; delete d.lgOff;
  d.career = w.career || {}; d.costs = w.costs || {}; d.transfers = w.transfers || null;
  d.onMarket = w.onMarket || {}; d.training = w.training || {}; d.coins = w.coins; d.owned = w.owned; d.packs = w.packs;
  d.season = Object.assign({}, d.season || {}, { div: w.season.div, m: w.season.m, pts: w.season.pts, res: w.season.res, best: w.season.best, titles: w.season.titles });
  if (d.squad) { const own = (x) => (x != null && w.owned[x] ? x : null); d.squad.xi = (d.squad.xi || []).map(own); d.squad.bench = (d.squad.bench || []).filter((x) => w.owned[x]); }
}

export class Store extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.env = env;
    this.sql = ctx.storage.sql;
    this.hits = new Map();
    this.tickets = new Map();
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY, username TEXT NOT NULL, ulow TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL, salt TEXT NOT NULL, hash TEXT NOT NULL, created INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS sessions(th TEXT PRIMARY KEY, uid TEXT NOT NULL, exp INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS saves(uid TEXT PRIMARY KEY, data TEXT NOT NULL, rev INTEGER NOT NULL, updated INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS careers(uid TEXT PRIMARY KEY, data TEXT NOT NULL, at INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS career_slots(uid TEXT NOT NULL, slot INTEGER NOT NULL, data TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY(uid,slot));
      CREATE TABLE IF NOT EXISTS resets(th TEXT PRIMARY KEY, uid TEXT NOT NULL, exp INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS friends(a TEXT NOT NULL, b TEXT NOT NULL, st INTEGER NOT NULL, at INTEGER NOT NULL, PRIMARY KEY(a,b));
      CREATE INDEX IF NOT EXISTS friends_b ON friends(b);
      CREATE TABLE IF NOT EXISTS friendlies(id INTEGER PRIMARY KEY AUTOINCREMENT, a TEXT NOT NULL, b TEXT NOT NULL, ga INTEGER NOT NULL, gb INTEGER NOT NULL, at INTEGER NOT NULL);
      CREATE INDEX IF NOT EXISTS friendlies_a ON friendlies(a);
      CREATE INDEX IF NOT EXISTS friendlies_b ON friendlies(b);
      CREATE TABLE IF NOT EXISTS leagues(id TEXT PRIMARY KEY, code TEXT UNIQUE NOT NULL, doc TEXT NOT NULL, ver INTEGER NOT NULL, updated INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS league_members(lid TEXT NOT NULL, uid TEXT NOT NULL, PRIMARY KEY(lid,uid));
      CREATE INDEX IF NOT EXISTS league_members_u ON league_members(uid);
      CREATE TABLE IF NOT EXISTS notes(id INTEGER PRIMARY KEY AUTOINCREMENT, uid TEXT NOT NULL, k TEXT NOT NULL, data TEXT NOT NULL, at INTEGER NOT NULL, seen INTEGER NOT NULL DEFAULT 0);
      CREATE INDEX IF NOT EXISTS notes_u ON notes(uid);
      CREATE TABLE IF NOT EXISTS push(endpoint TEXT PRIMARY KEY, uid TEXT NOT NULL, p256dh TEXT NOT NULL, auth TEXT NOT NULL, at INTEGER NOT NULL);
      CREATE INDEX IF NOT EXISTS push_u ON push(uid);
      CREATE TABLE IF NOT EXISTS lives(id TEXT PRIMARY KEY, a TEXT NOT NULL, b TEXT NOT NULL, at INTEGER NOT NULL, st INTEGER NOT NULL DEFAULT 0);
      CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY, v TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS receipts(uid TEXT NOT NULL, tx TEXT NOT NULL, action TEXT NOT NULL, result TEXT NOT NULL, PRIMARY KEY(uid,tx));
      CREATE TABLE IF NOT EXISTS wallets(uid TEXT PRIMARY KEY, w TEXT NOT NULL, updated INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS market(id INTEGER PRIMARY KEY AUTOINCREMENT, seller TEXT NOT NULL, pid INTEGER NOT NULL, price INTEGER NOT NULL, at INTEGER NOT NULL, chk INTEGER NOT NULL, st TEXT NOT NULL, buyer TEXT, done INTEGER);
      CREATE INDEX IF NOT EXISTS market_open ON market(st, pid);
      CREATE INDEX IF NOT EXISTS market_seller ON market(seller, st);
    `);
    // NULL denotes a legacy listing made before training was transferable.
    if (!this.sql.exec("PRAGMA table_info(market)").toArray().some(c => c.name === "training"))
      this.sql.exec("ALTER TABLE market ADD COLUMN training TEXT");
    // public team summary, filled from each cloud save
    try { this.sql.exec("ALTER TABLE saves ADD COLUMN pub TEXT"); } catch {}
    try { this.sql.exec("ALTER TABLE users ADD COLUMN seen INTEGER"); } catch {}
    try { this.sql.exec("ALTER TABLE saves ADD COLUMN dev TEXT"); } catch {}
    // when a receipt was written, so old ones can go; NULL is one from before this column
    if (!this.sql.exec("PRAGMA table_info(receipts)").toArray().some(c => c.name === "at"))
      this.sql.exec("ALTER TABLE receipts ADD COLUMN at INTEGER");
    // a daily clean-up removes accounts nobody has used for two years (see the privacy policy)
    ctx.blockConcurrencyWhile(async () => { if (!(await ctx.storage.getAlarm())) await ctx.storage.setAlarm(Date.now() + 36e5); });
  }

  one(q, ...a) { const r = this.sql.exec(q, ...a).toArray(); return r[0] || null; }

  // simple per-IP rate limit: n requests per window per bucket
  limited(ip, bucket, n, ms) {
    const k = bucket + ":" + ip, now = Date.now();
    const l = (this.hits.get(k) || []).filter((t) => now - t < ms);
    l.push(now);
    if (l.length > n + 1) l.splice(0, l.length - n - 1); // enough to know the limit is passed
    this.hits.delete(k); this.hits.set(k, l); // most recent last
    if (this.hits.size > 5000) for (const old of this.hits.keys()) { // drop the quiet ones first, keep whoever is blocked
      if (this.hits.size <= 4000) break;
      if (this.hits.get(old).length < 5) this.hits.delete(old);
    }
    if (this.hits.size > 20000) this.hits.clear();
    return l.length > n;
  }

  async session(uid) {
    const tok = rand(32);
    this.sql.exec("INSERT INTO sessions(th,uid,exp) VALUES(?,?,?)", await sha(tok), uid, Date.now() + SESSION_DAYS * DAY);
    return tok;
  }

  async auth(h) {
    const tok = (h.match(/^Bearer\s+([a-f0-9]{64})$/) || [])[1];
    if (!tok) return null;
    const th = await sha(tok);
    const s = this.one("SELECT uid,exp FROM sessions WHERE th=?", th);
    if (!s || s.exp < Date.now()) return null;
    if (s.exp - Date.now() < (SESSION_DAYS - 30) * DAY) this.sql.exec("UPDATE sessions SET exp=? WHERE th=?", Date.now() + SESSION_DAYS * DAY, th);
    const u = this.one("SELECT * FROM users WHERE id=?", s.uid);
    if (u && (!u.seen || Date.now() - u.seen > DAY)) this.sql.exec("UPDATE users SET seen=? WHERE id=?", Date.now(), u.id);
    return u ? { u, th } : null;
  }

  saveMeta(uid) {
    return this.one("SELECT rev,updated,length(data) AS size,dev FROM saves WHERE uid=?", uid);
  }

  async handle(path, method, authz, b, ip, origin) {
    b = b || {};
    const route = method + " " + path;

    if (route === "POST register") {
      if (this.limited(ip, "reg", 8, 36e5)) return json({ error: "slow_down" }, 429);
      const username = String(b.username || "").trim(), email = String(b.email || "").trim().toLowerCase(), pw = String(b.password || "");
      if (!USER_RE.test(username)) return json({ error: "bad_username" }, 400);
      if (badName(username)) return json({ error: "name_blocked" }, 400);
      if (!MAIL_RE.test(email) || email.length > 254) return json({ error: "bad_email" }, 400);
      if (pw.length < 8 || pw.length > 200) return json({ error: "bad_password" }, 400);
      if (this.one("SELECT 1 AS x FROM users WHERE ulow=?", username.toLowerCase())) return json({ error: "username_taken" }, 409);
      if (this.one("SELECT 1 AS x FROM users WHERE email=?", email)) return json({ error: "email_taken" }, 409);
      const id = "u" + rand(8), salt = rand(16), hash = await pbkdf2(pw, salt);
      // the same name may have been taken while the password was hashed
      if (this.one("SELECT 1 AS x FROM users WHERE ulow=?", username.toLowerCase())) return json({ error: "username_taken" }, 409);
      if (this.one("SELECT 1 AS x FROM users WHERE email=?", email)) return json({ error: "email_taken" }, 409);
      this.sql.exec("INSERT INTO users(id,username,ulow,email,salt,hash,created) VALUES(?,?,?,?,?,?,?)", id, username, username.toLowerCase(), email, salt, hash, Date.now());
      return json({ token: await this.session(id), user: { id, username, email }, save: null });
    }

    if (route === "POST login") {
      if (this.limited(ip, "login", 12, 9e5)) return json({ error: "slow_down" }, 429);
      const login = String(b.login || "").trim().toLowerCase(), pw = String(b.password || "");
      const u = this.one("SELECT * FROM users WHERE ulow=? OR email=?", login, login);
      if (!u || !same(await pbkdf2(pw, u.salt), u.hash)) return json({ error: "wrong_login" }, 401);
      this.sql.exec("UPDATE users SET seen=? WHERE id=?", Date.now(), u.id);
      return json({ token: await this.session(u.id), user: pub(u), save: this.saveMeta(u.id) });
    }

    if (route === "POST forgot") {
      if (this.limited(ip, "forgot", 5, 36e5)) return json({ error: "slow_down" }, 429);
      if (!this.env.RESEND_API_KEY) return json({ error: "mail_off" }, 503);
      const email = String(b.email || "").trim().toLowerCase();
      const u = this.one("SELECT * FROM users WHERE email=?", email);
      if (u) {
        const tok = rand(32);
        this.sql.exec("DELETE FROM resets WHERE uid=? OR exp<?", u.id, Date.now());
        this.sql.exec("INSERT INTO resets(th,uid,exp) VALUES(?,?,?)", await sha(tok), u.id, Date.now() + 36e5);
        await this.mail(u, `${origin}/?reset=${tok}`);
      }
      return json({ ok: 1 }); // same answer whether or not the address exists
    }

    if (route === "POST reset") {
      if (this.limited(ip, "reset", 10, 36e5)) return json({ error: "slow_down" }, 429);
      const pw = String(b.password || ""), th = await sha(String(b.token || ""));
      if (pw.length < 8 || pw.length > 200) return json({ error: "bad_password" }, 400);
      const r = this.one("SELECT * FROM resets WHERE th=?", th);
      if (!r || r.exp < Date.now()) return json({ error: "reset_expired" }, 400);
      const salt = rand(16), hash = await pbkdf2(pw, salt);
      if (!this.one("SELECT 1 AS x FROM resets WHERE th=?", th)) return json({ error: "reset_expired" }, 400); // used while hashing
      this.sql.exec("UPDATE users SET salt=?,hash=? WHERE id=?", salt, hash, r.uid);
      this.sql.exec("DELETE FROM resets WHERE uid=?", r.uid);
      this.sql.exec("DELETE FROM sessions WHERE uid=?", r.uid); // sign out everywhere
      this.sql.exec("DELETE FROM push WHERE uid=?", r.uid); // a device links itself again when it signs in
      const u = this.one("SELECT * FROM users WHERE id=?", r.uid);
      return json({ token: await this.session(u.id), user: pub(u), save: this.saveMeta(u.id) });
    }

    // the owner's overview of who has signed up; only works when the ADMIN_KEY secret is set in Cloudflare
    if (route === "GET admin/users") {
      const key = this.env.ADMIN_KEY || "", given = String(authz || "").replace(/^Admin\s+/i, "");
      if (!key) return json({ error: "not_found" }, 404);
      if (this.limited(ip, "admin", 30, 36e5)) return json({ error: "slow_down" }, 429);
      if (!given || !same(await sha(given), await sha(key))) return json({ error: "wrong_key" }, 401);
      const now = Date.now(), rows = this.sql.exec("SELECT u.id,u.username,u.email,u.created,u.seen,w.w AS w,s.pub AS pub FROM users u LEFT JOIN wallets w ON w.uid=u.id LEFT JOIN saves s ON s.uid=u.id ORDER BY u.created DESC").toArray();
      const users = rows.map((r) => {
        let div = null, club = null, coins = null;
        try { const w = r.w && JSON.parse(r.w); if (w) { div = w.season && w.season.div; coins = w.coins; } } catch {}
        try { const p = r.pub && JSON.parse(r.pub); if (p) club = p.name; } catch {}
        return { username: r.username, email: r.email, club, div, coins, created: r.created, seen: r.seen || r.created };
      });
      const n = (ms) => users.filter((x) => now - x.seen < ms).length;
      return json({ total: users.length, newToday: users.filter((x) => now - x.created < DAY).length, active24h: n(DAY), active7d: n(7 * DAY), users });
    }

    // everything below needs a signed-in user
    const a = await this.auth(authz);
    if (!a) return json({ error: "signed_out" }, 401);
    const { u } = a;

    if (route === "GET me") return json({ user: pub(u), save: this.saveMeta(u.id), w: pubWallet(this.wallet(u)) });

    if (route === "POST econ") {
      // A receipt and its wallet change commit together, including after a lost response.
      const op = String(b.op || ""), tx = b.tx;
      const tracked = ["match","open","buy"].includes(op) || (op === "evo" && tx !== undefined); // games loaded before this send no id for evo
      if (tracked && (typeof tx !== "string" || !/^[a-f0-9-]{32,40}$/i.test(tx)))
        return json({ error: "update_required" }, 400);
      if (op === "match" && (![-1,0,1].includes(b.w) || !["season","friendly","cup","draft"].includes(b.mode)))
        return json({ error: "bad_match" }, 400);
      const fields = [op,b.mode,b.w,b.k];
      if (op === "match" && b.minutes !== undefined) {
        if (JSON.stringify(b.minutes).length > 512) return json({error:"bad_match"},400);
        fields.push(b.minutes);
      }
      if (op === "evo") fields.push(b.e, b.id);
      const action = JSON.stringify(fields);
      return this.ctx.storage.transactionSync(() => {
        if (tracked) {
          const prior = this.one("SELECT action,result FROM receipts WHERE uid=? AND tx=?",u.id,tx);
          if (prior) {
            if (prior.action !== action) return json({ error: "transaction_conflict" },409);
            return json({ r: JSON.parse(prior.result), w: pubWallet(this.wallet(u)), repeated: true });
          }
        }
        if (this.limited(u.id, "econ", 300, 36e5)) return json({ error: "slow_down" }, 429);
        const w = this.wallet(u), ctx = { now: Date.now(), uid: u.id };
        if (op === "lg") {
          const row = this.one("SELECT doc FROM leagues WHERE id=?", String(b.lid || ""));
          ctx.league = row ? JSON.parse(row.doc) : null;
          if (!ctx.league || !validRounds(ctx.league,ctx.now)) return json({error:"not_done"},400);
        }
        const res = act(w, op, b, ctx);
        if (res.err) return json({ error: res.err, w: pubWallet(w) }, res.err === "slow_down" ? 429 : 400);
        this.putWallet(u.id, w);
        if (tracked) this.sql.exec("INSERT INTO receipts(uid,tx,action,result,at) VALUES(?,?,?,?,?)",u.id,tx,action,JSON.stringify(res),Date.now());
        return json({ r: res, w: pubWallet(w) });
      });
    }

    if (route === "GET push/key") return json({ key: (await this.vapid()).pub });
    if (route === "POST push/sub") {
      const ep = String(b.endpoint || ""), k = b.keys || {};
      let host = "";
      try { const x = new URL(ep); if (x.protocol === "https:") host = x.hostname; } catch {}
      if (!PUSH_HOSTS.some((h) => host === h || host.endsWith("." + h)) || ep.length > 800) return json({ error: "bad_push" }, 400);
      const p256dh = String(k.p256dh || ""), auth = String(k.auth || "");
      if (!/^[A-Za-z0-9_-]{80,100}$/.test(p256dh) || !/^[A-Za-z0-9_-]{16,30}$/.test(auth)) return json({ error: "bad_push" }, 400);
      this.sql.exec("INSERT OR REPLACE INTO push(endpoint,uid,p256dh,auth,at) VALUES(?,?,?,?,?)", ep, u.id, p256dh, auth, Date.now());
      this.sql.exec("DELETE FROM push WHERE uid=? AND endpoint NOT IN (SELECT endpoint FROM push WHERE uid=? ORDER BY at DESC LIMIT 10)", u.id, u.id);
      return json({ ok: 1 });
    }
    if (route === "POST push/unsub") {
      this.sql.exec("DELETE FROM push WHERE uid=? AND endpoint=?", u.id, String(b.endpoint || ""));
      return json({ ok: 1 });
    }
    if (route === "POST push/test") {
      if (this.limited(u.id, "ptest", 5, 36e5)) return json({ error: "slow_down" }, 429);
      const subs = this.sql.exec("SELECT endpoint,p256dh,auth FROM push WHERE uid=?", u.id).toArray();
      const st = await this.pushOut(subs, { t: "Notifications are on", b: "You will hear about friend requests, invites and sales here.", tag: "test" });
      return json({ ok: 1, n: subs.length, st });
    }

    if (route === "GET export") { // everything stored about this account (right of access / portability)
      if (this.limited(u.id, "export", 10, 36e5)) return json({ error: "slow_down" }, 429);
      const s = this.one("SELECT data,updated FROM saves WHERE uid=?", u.id), fl = this.friendList(u.id);
      const games = this.sql.exec("SELECT a,b,ga,gb,at FROM friendlies WHERE a=? OR b=? ORDER BY id", u.id, u.id).toArray();
      const nm = (id) => (this.one("SELECT username FROM users WHERE id=?", id) || {}).username || "(deleted account)";
      const cr = this.one("SELECT data FROM careers WHERE uid=?", u.id);
      return json({
        exported: new Date().toISOString(), career: cr ? JSON.parse(cr.data) : null, careers: this.sql.exec("SELECT data FROM career_slots WHERE uid=? ORDER BY slot", u.id).toArray().map((x) => JSON.parse(x.data)),
        account: { username: u.username, email: u.email, created: new Date(u.created).toISOString(), lastSeen: u.seen ? new Date(u.seen).toISOString() : null },
        friends: fl.friends.map((f) => f.username), friendRequestsReceived: fl.incoming.map((f) => f.username), friendRequestsSent: fl.outgoing.map((f) => f.username),
        friendlies: games.map((g) => ({ playedBy: g.a === u.id ? u.username : nm(g.a), againstTeamOf: g.b === u.id ? u.username : nm(g.b), score: g.ga + "-" + g.gb, at: new Date(g.at).toISOString() })),
        notifications: this.sql.exec("SELECT k,data,at FROM notes WHERE uid=? ORDER BY id", u.id).toArray().map((n) => ({ type: n.k, ...JSON.parse(n.data), at: new Date(n.at).toISOString() })),
        wallet: pubWallet(this.wallet(u)),
        pushDevices: this.sql.exec("SELECT at FROM push WHERE uid=?", u.id).toArray().map((r) => ({ addedAt: new Date(r.at).toISOString() })),
        club: s ? { savedAt: new Date(s.updated).toISOString(), save: JSON.parse(s.data) } : null,
      }, 200, { "content-disposition": 'attachment; filename="tekkersclub-data.json"' });
    }

    if (route === "POST logout") {
      this.sql.exec("DELETE FROM sessions WHERE th=?", a.th);
      return json({ ok: 1 });
    }

    if (route === "GET save") {
      const s = this.one("SELECT data,rev,updated,dev FROM saves WHERE uid=?", u.id);
      return json(s ? { data: JSON.parse(s.data), rev: s.rev, updated: s.updated, dev: s.dev } : { data: null, rev: 0 });
    }

    /* the player career: a plain copy of what the phone keeps. It is only for fun and never touches coins, cards or packs, so nothing in it is checked */
    /* three places for careers. The first is the table there has always been, so that nothing that is saved has to be moved */
    if (route === "GET careers") {
      const L = this.sql.exec("SELECT slot,at FROM career_slots WHERE uid=? ORDER BY slot", u.id).toArray(), c = this.one("SELECT at FROM careers WHERE uid=?", u.id);
      return json({ list: [...(c ? [{ slot: 0, at: c.at }] : []), ...L] });
    }
    const place = /^(GET|PUT) career(?:\/([12]))?$/.exec(route), slot = place && Number(place[2] || 0);
    if (place && place[1] === "GET") {
      const c = slot ? this.one("SELECT data FROM career_slots WHERE uid=? AND slot=?", u.id, slot) : this.one("SELECT data FROM careers WHERE uid=?", u.id);
      return json({ data: c ? JSON.parse(c.data) : null });
    }
    if (place) {
      if (this.limited(u.id, "career", 60, 6e4)) return json({ error: "slow_down" }, 429);
      /* a career with a custom database stays on the player's own device. The game never sends one; should it happen all the same, it is not kept */
      if (isObj(b.data) && (b.data.db || b.data.dbx)) return json({ error: "local_only" }, 400);
      if (!isObj(b.data)) {
        if (b.data !== null) return json({ error: "bad_save" }, 400);
        if (slot) this.sql.exec("DELETE FROM career_slots WHERE uid=? AND slot=?", u.id, slot); else this.sql.exec("DELETE FROM careers WHERE uid=?", u.id);
        return json({ ok: 1 });
      }
      const data = JSON.stringify(b.data), at = Math.min(Date.now() + 864e5, Number(b.at) || 0), cur = slot ? this.one("SELECT at FROM career_slots WHERE uid=? AND slot=?", u.id, slot) : this.one("SELECT at FROM careers WHERE uid=?", u.id);
      if (data.length > 900_000) return json({ error: "too_large" }, 413);
      if (cur && cur.at > at) return json({ error: "older" }, 409); // another device has played on since
      if (slot) this.sql.exec("INSERT INTO career_slots(uid,slot,data,at) VALUES(?,?,?,?) ON CONFLICT(uid,slot) DO UPDATE SET data=excluded.data,at=excluded.at", u.id, slot, data, at);
      else this.sql.exec("INSERT INTO careers(uid,data,at) VALUES(?,?,?) ON CONFLICT(uid) DO UPDATE SET data=excluded.data,at=excluded.at", u.id, data, at);
      return json({ ok: 1 });
    }

    if (route === "PUT save") {
      if (this.limited(u.id, "save", 120, 6e4)) return json({ error: "slow_down" }, 429);
      if (!b.data || typeof b.data !== "object" || !b.data.owned || !b.data.squad) return json({ error: "bad_save" }, 400);
      // coins, cards, packs and season progress come from the server's wallet, never from the phone
      const w = this.wallet(u, b.data), d = b.data;
      sealSave(d, w);
      const data = JSON.stringify(d);
      if (data.length > 1_400_000) return json({ error: "too_large" }, 413);
      const cur = this.one("SELECT rev FROM saves WHERE uid=?", u.id), rev = cur ? cur.rev : 0;
      // the client sends the revision it last saw; a mismatch means another device saved in between
      if (Number(b.base || 0) !== rev) return json({ error: "conflict", rev }, 409);
      const now = Date.now(), nrev = rev + 1;
      this.sql.exec("INSERT INTO saves(uid,data,rev,updated,pub,dev) VALUES(?,?,?,?,?,?) ON CONFLICT(uid) DO UPDATE SET data=excluded.data,rev=excluded.rev,updated=excluded.updated,pub=excluded.pub,dev=excluded.dev", u.id, data, nrev, now, JSON.stringify(pubTeam(b.data)), String(b.dev || "").slice(0, 40));
      return json({ rev: nrev, updated: now, w: pubWallet(w) });
    }

    /* start over: a new starter club in the same account. Friends, leagues, club name and badge stay.
       Rewards already collected today or this week are remembered, so starting over never pays them twice. */
    if (route === "POST club/reset") {
      const d = b.data;
      if (!d || typeof d !== "object" || !d.owned || !d.squad || JSON.stringify(d).length > 200_000) return json({ error: "bad_save" }, 400);
      if (this.limited(u.id, "clreset", 5, DAY)) return json({ error: "slow_down" }, 429);
      return this.ctx.storage.transactionSync(() => {
        const old = this.wallet(u), w = newWallet(d, Date.now()), now = Date.now();
        for (const k of ["daily", "ls", "wk", "lgDone", "sbcDay", "mt", "drafts"]) if (old[k] !== undefined) w[k] = old[k];
        this.sql.exec("DELETE FROM market WHERE seller=?", u.id);
        this.sql.exec("DELETE FROM notes WHERE uid=? AND k IN ('mk','mkx')", u.id);
        this.putWallet(u.id, w);
        sealSave(d, w);
        // the revision keeps counting, so every other device sees that the club changed
        const cur = this.one("SELECT rev FROM saves WHERE uid=?", u.id), rev = (cur ? cur.rev : 0) + 1;
        this.sql.exec("INSERT INTO saves(uid,data,rev,updated,pub,dev) VALUES(?,?,?,?,?,?) ON CONFLICT(uid) DO UPDATE SET data=excluded.data,rev=excluded.rev,updated=excluded.updated,pub=excluded.pub,dev=excluded.dev", u.id, JSON.stringify(d), rev, now, JSON.stringify(pubTeam(d)), String(b.dev || "").slice(0, 40));
        return json({ rev, updated: now, data: d, w: pubWallet(w) });
      });
    }

    if (route === "POST delete") {
      if (this.limited(u.id, "del", 10, 36e5)) return json({ error: "slow_down" }, 429);
      const pw = String(b.password || "");
      if (!same(await pbkdf2(pw, u.salt), u.hash)) return json({ error: "wrong_login" }, 401);
      this.ctx.storage.transactionSync(() => this.forget(u.id, u.username));
      return json({ ok: 1 });
    }

    /* ---------- friends ---------- */
    if (route === "GET friends") return json(this.friendList(u.id));

    if (route === "POST friends/add") {
      if (this.limited(u.id, "fadd", 30, 36e5)) return json({ error: "slow_down" }, 429);
      const t = this.byName(b.username);
      if (!t) return json({ error: "no_user" }, 404);
      if (t.id === u.id) return json({ error: "self" }, 400);
      if (this.one("SELECT 1 AS x FROM friends WHERE a=? AND b=?", u.id, t.id)) return json(this.friendList(u.id)); // already sent or friends
      const back = this.one("SELECT st FROM friends WHERE a=? AND b=?", t.id, u.id);
      if (back) { // they already asked us: adding them back accepts
        if (back.st !== 1) this.note(t.id, "fok", { from: u.username });
        this.sql.exec("UPDATE friends SET st=1 WHERE a=? AND b=?", t.id, u.id);
        return json(this.friendList(u.id));
      }
      if (this.one("SELECT COUNT(*) AS n FROM friends WHERE a=? OR b=?", u.id, u.id).n >= 200) return json({ error: "too_many" }, 400);
      this.sql.exec("INSERT INTO friends(a,b,st,at) VALUES(?,?,0,?)", u.id, t.id, Date.now());
      this.note(t.id, "freq", { from: u.username });
      return json(this.friendList(u.id));
    }

    if (route === "POST friends/accept") {
      const t = this.byName(b.username);
      if (t && this.one("SELECT 1 AS x FROM friends WHERE a=? AND b=? AND st=0", t.id, u.id)) {
        this.sql.exec("UPDATE friends SET st=1 WHERE a=? AND b=?", t.id, u.id);
        this.note(t.id, "fok", { from: u.username });
      }
      if (t) this.sql.exec("DELETE FROM notes WHERE uid=? AND k='freq' AND json_extract(data,'$.from')=?", u.id, t.username);
      return json(this.friendList(u.id));
    }

    if (route === "POST friends/remove") { // decline, cancel or unfriend
      const t = this.byName(b.username);
      if (t) {
        this.sql.exec("DELETE FROM friends WHERE (a=? AND b=?) OR (a=? AND b=?)", u.id, t.id, t.id, u.id);
        this.sql.exec("DELETE FROM notes WHERE (uid=? AND json_extract(data,'$.from')=?) OR (uid=? AND k='freq' AND json_extract(data,'$.from')=?)", u.id, t.username, t.id, u.username);
      }
      return json(this.friendList(u.id));
    }

    if (route === "POST friend") { // a friend's public team
      const t = this.byName(b.username);
      if (!t || !this.areFriends(u.id, t.id)) return json({ error: "not_friends" }, 403);
      const s = this.one("SELECT pub,updated FROM saves WHERE uid=?", t.id);
      if (!s || !s.pub) return json({ error: "no_team" }, 404);
      return json({ username: t.username, team: cleanPub(JSON.parse(s.pub)), updated: s.updated });
    }

    if (route === "POST friendly") { // result of a friendly I played against a friend's team
      if (this.limited(u.id, "fr", 60, 36e5)) return json({ error: "slow_down" }, 429);
      const t = this.byName(b.username), ga = Math.round(Number(b.ga)), gb = Math.round(Number(b.gb));
      if (!t || !this.areFriends(u.id, t.id)) return json({ error: "not_friends" }, 403);
      if (!(ga >= 0 && ga <= 30 && gb >= 0 && gb <= 30)) return json({ error: "bad_score" }, 400);
      this.sql.exec("INSERT INTO friendlies(a,b,ga,gb,at) VALUES(?,?,?,?,?)", u.id, t.id, ga, gb, Date.now());
      if (!b.live) this.note(t.id, "fr", { from: u.username, ga, gb }); // after a live match both already know
      return json(this.friendList(u.id));
    }

    /* ---------- live friendlies (beta) ---------- */
    if (route === "POST live/invite") {
      if (this.limited(u.id, "live", 30, 36e5)) return json({ error: "slow_down" }, 429);
      const t = this.byName(b.username);
      if (!t || !this.areFriends(u.id, t.id)) return json({ error: "not_friends" }, 403);
      if (!this.one("SELECT 1 AS x FROM saves WHERE uid=? AND pub IS NOT NULL", t.id)) return json({ error: "no_team" }, 404);
      this.liveEnd(this.sql.exec("SELECT * FROM lives WHERE a=?", u.id).toArray(), "cancelled"); // one open invite at a time
      const id = rand(12);
      this.sql.exec("INSERT INTO lives(id,a,b,at) VALUES(?,?,?,?)", id, u.id, t.id, Date.now());
      this.note(t.id, "live", { from: u.username, room: id });
      return json({ room: id });
    }
    if (route === "POST live/ticket") {
      if (this.limited(u.id, "livet", 120, 36e5)) return json({ error: "slow_down" }, 429);
      const l = this.one("SELECT * FROM lives WHERE id=?", String(b.room || "")), now = Date.now();
      if (!l || (l.a !== u.id && l.b !== u.id)) return json({ error: "live_gone" }, 404);
      // an unanswered invite lasts ten minutes, a match that has started can be rejoined for half an hour
      if (now - l.at > (l.st ? 18e5 : 6e5)) { this.liveEnd([l]); return json({ error: "live_gone" }, 404); }
      const role = l.a === u.id ? 0 : 1, o = this.one("SELECT username FROM users WHERE id=?", role ? l.a : l.b);
      if (role && !l.st) { this.sql.exec("UPDATE lives SET st=1,at=? WHERE id=?", now, l.id); this.liveNote(l); }
      for (const [k, x] of this.tickets) if (now > x.exp) this.tickets.delete(k);
      const tok = rand(16);
      this.tickets.set(tok, { room: l.id, role, exp: now + 3e4 });
      return json({ ticket: tok, role, with: o ? o.username : "" });
    }
    if (route === "POST live/end") { // take an invite back, say no, or finish
      const l = this.one("SELECT * FROM lives WHERE id=? AND (a=? OR b=?)", String(b.room || ""), u.id, u.id);
      if (l) this.liveEnd([l], l.st ? "" : l.a === u.id ? "cancelled" : "declined");
      return json({ ok: 1 });
    }

    /* ---------- Friends League ---------- */
    if (route === "GET lg/mine") {
      const rows = this.sql.exec("SELECT l.doc,l.ver FROM leagues l JOIN league_members m ON m.lid=l.id WHERE m.uid=? ORDER BY l.updated DESC", u.id).toArray();
      return json(rows.map((r) => ({ doc: JSON.parse(r.doc), ver: r.ver })));
    }
    if (route === "POST lg/get") {
      const r = this.one("SELECT doc,ver FROM leagues WHERE id=?", String(b.id || ""));
      if (!r) return json({ error: "no_league" }, 404);
      const d = JSON.parse(r.doc);
      if (!d.members[u.id]) return json({ error: "not_member" }, 403);
      return json({ doc: d, ver: r.ver });
    }
    if (route === "POST lg/code") {
      const r = this.one("SELECT doc,ver FROM leagues WHERE code=?", String(b.code || "").toUpperCase());
      return r ? json({ doc: JSON.parse(r.doc), ver: r.ver }) : json({ error: "no_league" }, 404);
    }
    if (route === "POST lg/put") {
      if (this.limited(u.id, "lgput", 240, 36e5)) return json({ error: "slow_down" }, 429);
      const d = b.doc, ver = Number(b.ver || 0);
      if (!d || typeof d !== "object" || typeof d.id !== "string" || !isObj(d.members)) return json({ error: "bad_league" }, 400);
      for (const k of Object.keys(d)) if (!LG_KEYS.includes(k)) delete d[k];
      if (badName(d.name)) d.name = "Friends League";
      if (isObj(d.members[u.id])) d.members[u.id].name = u.username; // nobody plays under someone else's name
      const cur = this.one("SELECT doc,ver FROM leagues WHERE id=?", d.id), old = cur && JSON.parse(cur.doc);
      // entries that did not change stay exactly as they are stored, or the comparison below would blame the sender
      for (const [k, m] of Object.entries(d.members)) if (m && typeof m === "object" && m.club && !(old && eq(old.members[k], m))) m.club = cleanClub(m.club);
      const txt = JSON.stringify(d);
      if (txt.length > 600_000) return json({ error: "too_large" }, 413);
      if (!cur) {
        if (!/^[A-Za-z0-9_-]{1,40}$/.test(d.id) || !settingsOk(d) || !memberOk(d.members[u.id])) return json({ error: "bad_league" }, 400);
        if (!validRounds(d, Date.now()) || ver !== 0 || d.owner !== u.id || !d.members[u.id] || Object.keys(d.members).length !== 1 || d.status !== "lobby") return json({ error: "bad_league" }, 400);
        if (!/^[A-Z2-9]{6}$/.test(d.code || "") || this.one("SELECT 1 AS x FROM leagues WHERE code=?", d.code)) return json({ error: "code_taken" }, 409);
        if (this.one("SELECT COUNT(*) AS n FROM league_members m JOIN leagues l ON l.id=m.lid WHERE m.uid=? AND json_extract(l.doc,'$.status')!='done'", u.id).n >= 20) return json({ error: "too_many" }, 400);
        this.sql.exec("INSERT INTO leagues(id,code,doc,ver,updated) VALUES(?,?,?,1,?)", d.id, d.code, txt, Date.now());
        this.sql.exec("INSERT INTO league_members(lid,uid) VALUES(?,?)", d.id, u.id);
        return json({ ver: 1 });
      }
      if (ver !== cur.ver) return json({ error: "conflict", ver: cur.ver }, 409);
      const why = lgCheck(old, d, u.id, Date.now());
      if (why) return json({ error: "not_allowed", why }, 403);
      const nv = cur.ver + 1;
      this.sql.exec("UPDATE leagues SET doc=?,ver=?,updated=? WHERE id=?", txt, nv, Date.now(), d.id);
      for (const k of Object.keys(d.members)) if (!d.members[k].bot && !old.members[k]) this.sql.exec("INSERT OR IGNORE INTO league_members(lid,uid) VALUES(?,?)", d.id, k);
      return json({ ver: nv });
    }
    /* ---------- transfer market: real listings between managers, with the game's scouts as buyers of last resort ---------- */
    if (route === "GET market" || route.startsWith("GET market?")) {
      this.mkSweep();
      const rows = this.sql.exec("SELECT m.id,m.pid,m.training,m.price,m.at,m.seller,u.username FROM market m JOIN users u ON u.id=m.seller WHERE m.st='open' ORDER BY m.price LIMIT 600").toArray();
      return json({ list: rows.map((r) => ({ id: r.id, pid: r.pid, training: JSON.parse(r.training || "null"), price: r.price, at: r.at, seller: r.username, mine: r.seller === u.id })) });
    }
    if (route === "GET market/mine") {
      this.mkSweep();
      const open = this.sql.exec("SELECT id,pid,training,price,at FROM market WHERE seller=? AND st='open' ORDER BY at DESC", u.id).toArray();
      const sold = this.sql.exec("SELECT m.id,m.pid,m.training,m.price,m.done,m.buyer,u.username FROM market m LEFT JOIN users u ON u.id=m.buyer WHERE m.seller=? AND m.st='sold' ORDER BY m.done DESC LIMIT 15", u.id).toArray();
      return json({ open: open.map(r => ({ ...r, training: JSON.parse(r.training || "null") })), sold: sold.map((r) => ({ id: r.id, pid: r.pid, training: JSON.parse(r.training || "null"), price: r.price, at: r.done, net: Math.round(r.price * 0.95), to: r.buyer === "ai" ? null : r.username })), w: pubWallet(this.wallet(u)) });
    }
    if (route === "POST market/list") {
      if (this.limited(u.id, "mkl", 60, 36e5)) return json({ error: "slow_down" }, 429);
      const w = this.wallet(u), p = card(b.pid), price = Math.round(Number(b.price));
      if (!p || !w.owned[p.id]) return json({ error: "not_owned", w: pubWallet(w) }, 400);
      if (Object.keys(w.owned).length <= 11) return json({ error: "min_squad" }, 400);
      if (this.one("SELECT COUNT(*) AS n FROM market WHERE seller=? AND st='open'", u.id).n >= 10) return json({ error: "too_many" }, 400);
      const training = w.training?.[p.id] || null;
      // A stale client must never list upgrades the seller did not see.
      if ((training || b.preview) && b.preview !== JSON.stringify(training))
        return json({ error: "refresh_training", w: pubWallet(w) }, 409);
      const m = transferValue(p, Math.floor(Date.now() / DAY), training), lo = Math.max(50, val(p)), hi = Math.max(lo, m * 3);
      if (!(price >= lo && price <= hi)) return json({ error: "bad_price", lo, hi }, 400);
      this.ctx.storage.transactionSync(() => {
        delete w.owned[p.id];
        if (w.training) delete w.training[p.id];
        (w.onMarket ??= {})[p.id] = 1;
        this.putWallet(u.id, w);
        this.sql.exec("INSERT INTO market(seller,pid,price,at,chk,st,training) VALUES(?,?,?,?,?,'open',?)",
          u.id, p.id, price, Date.now(), Date.now(), JSON.stringify(training));
      });
      return json({ ok: 1, w: pubWallet(w) });
    }
    if (route === "POST market/cancel") {
      const l = this.one("SELECT * FROM market WHERE id=? AND seller=? AND st='open'", Number(b.id) || 0, u.id);
      if (!l) return json({ error: "gone" }, 400);
      this.mkReturn(l, "cancelled");
      return json({ ok: 1, w: pubWallet(this.wallet(u)) });
    }
    if (route === "POST market/buy") {
      if (this.limited(u.id, "mkb", 120, 36e5)) return json({ error: "slow_down" }, 429);
      this.mkSweep();
      const l = this.one("SELECT * FROM market WHERE id=? AND st='open'", Number(b.id) || 0);
      if (!l) return json({ error: "gone" }, 400);
      if (l.seller === u.id) return json({ error: "own_listing" }, 400);
      const w = this.wallet(u);
      if (w.owned[l.pid] || w.onMarket?.[l.pid]) return json({ error: "owned" }, 400);
      if (w.coins < l.price) return json({ error: "no_coins" }, 400);
      this.ctx.storage.transactionSync(() => {
        w.coins -= l.price;
        receiveCard(w, l.pid, JSON.parse(l.training || "null"), l.price);
        this.putWallet(u.id, w);
        this.mkSold(l, u.id, u.username);
      });
      return json({ ok: 1, w: pubWallet(w) });
    }

    if (route === "POST lg/invite") {
      if (this.limited(u.id, "lginv", 60, 36e5)) return json({ error: "slow_down" }, 429);
      const r = this.one("SELECT doc FROM leagues WHERE id=?", String(b.id || "")), t = this.byName(b.username);
      if (!r || !t) return json({ error: "no_league" }, 404);
      const d = JSON.parse(r.doc);
      if (!d.members[u.id]) return json({ error: "not_member" }, 403);
      if (!this.areFriends(u.id, t.id)) return json({ error: "not_friends" }, 403);
      if (d.members[t.id]) return json({ error: "already_in" }, 400);
      if (d.status !== "lobby") return json({ error: "started" }, 400);
      this.sql.exec("DELETE FROM notes WHERE uid=? AND k='lg' AND data LIKE ?", t.id, '%"lid":"' + d.id + '"%');
      this.note(t.id, "lg", { from: u.username, lid: d.id, name: d.name, code: d.code });
      return json({ ok: 1 });
    }
    if (route === "GET notes") {
      this.sql.exec("DELETE FROM notes WHERE uid=? AND k='live' AND at<?", u.id, Date.now() - 6e5);
      const rows = this.sql.exec("SELECT id,k,data,at,seen FROM notes WHERE uid=? ORDER BY id DESC LIMIT 50", u.id).toArray();
      return json({ items: rows.map((r) => ({ id: r.id, k: r.k, at: r.at, seen: !!r.seen, ...JSON.parse(r.data) })), unread: rows.filter((r) => !r.seen).length });
    }
    if (route === "POST notes/seen") {
      this.sql.exec("UPDATE notes SET seen=1 WHERE uid=?", u.id);
      return json({ ok: 1 });
    }
    if (route === "POST notes/del") {
      this.sql.exec("DELETE FROM notes WHERE uid=? AND id=?", u.id, Number(b.id) || 0);
      return json({ ok: 1 });
    }
    if (route === "POST lg/del") {
      const cur = this.one("SELECT doc FROM leagues WHERE id=?", String(b.id || ""));
      if (!cur) return json({ ok: 1 });
      const d = JSON.parse(cur.doc);
      if (d.owner !== u.id || d.status === "active") return json({ error: "not_allowed" }, 403);
      if (d.status === "done") { // the others may still have a prize to collect: it only goes when the last one has left
        this.sql.exec("DELETE FROM league_members WHERE lid=? AND uid=?", d.id, u.id);
        if (this.one("SELECT 1 AS x FROM league_members WHERE lid=?", d.id)) return json({ ok: 1 });
      }
      this.sql.exec("DELETE FROM leagues WHERE id=?", d.id);
      this.sql.exec("DELETE FROM league_members WHERE lid=?", d.id);
      return json({ ok: 1 });
    }

    return json({ error: "not_found" }, 404);
  }

  // removes an account and everything that belongs to it
  forget(id, username) {
    for (const { lid } of this.sql.exec("SELECT lid FROM league_members WHERE uid=?", id).toArray()) this.lgForget(lid, id);
    for (const t of ["sessions", "saves", "careers", "career_slots", "resets", "notes", "wallets", "receipts", "push", "league_members"]) this.sql.exec(`DELETE FROM ${t} WHERE uid=?`, id);
    this.sql.exec("DELETE FROM notes WHERE k IN ('freq','fok','fr','live','lg') AND json_extract(data,'$.from')=?", username); // nothing left to answer
    this.sql.exec("DELETE FROM friends WHERE a=? OR b=?", id, id);
    this.sql.exec("DELETE FROM friendlies WHERE a=? OR b=?", id, id);
    this.sql.exec("DELETE FROM lives WHERE a=? OR b=?", id, id);
    this.sql.exec("DELETE FROM market WHERE seller=?", id);
    this.sql.exec("DELETE FROM users WHERE id=?", id);
  }
  // a league in the lobby loses the manager (or closes, if it was theirs); one that has started keeps the team, without the name
  lgForget(lid, id) {
    const r = this.one("SELECT doc FROM leagues WHERE id=?", lid);
    if (!r) return;
    const d = JSON.parse(r.doc), others = this.one("SELECT COUNT(*) AS n FROM league_members WHERE lid=? AND uid!=?", lid, id).n;
    if (!others || (d.status === "lobby" && d.owner === id)) {
      this.sql.exec("DELETE FROM leagues WHERE id=?", lid);
      this.sql.exec("DELETE FROM league_members WHERE lid=?", lid);
      return;
    }
    if (d.status === "lobby") {
      delete d.members[id];
      for (const k of Object.keys(d.claims || {})) if (d.claims[k] === id) delete d.claims[k];
    } else if (d.members[id]) { d.members[id].name = "Former manager"; d.members[id].club = { ...d.members[id].club, name: "Former club", ab: "FC" }; }
    this.sql.exec("UPDATE leagues SET doc=?,ver=ver+1 WHERE id=?", JSON.stringify(d), lid);
  }

  async alarm() {
    const now = Date.now(), cut = now - 730 * DAY;
    const old = this.sql.exec("SELECT id,username FROM users WHERE COALESCE(seen,created) < ?", cut).toArray();
    for (const { id, username } of old) this.ctx.storage.transactionSync(() => this.forget(id, username));
    this.sql.exec("DELETE FROM sessions WHERE exp<?", now);
    this.sql.exec("DELETE FROM resets WHERE exp<?", now);
    this.sql.exec("DELETE FROM notes WHERE at<?", now - 60 * DAY);
    this.sql.exec("DELETE FROM lives WHERE at<?", now - 36e5);
    // a phone only asks again while its result is still queued; undated receipts start counting today
    this.sql.exec("DELETE FROM receipts WHERE at<?", now - SESSION_DAYS * DAY);
    this.sql.exec("UPDATE receipts SET at=? WHERE at IS NULL", now);
    this.mkSweep(true);
    this.sql.exec("DELETE FROM market WHERE st!='open' AND done<?", now - 30 * DAY);
    await this.ctx.storage.setAlarm(now + DAY);
  }

  // the account's coins, cards and packs; made on first use, from the club the account already had
  wallet(u, saveData) {
    const r = this.one("SELECT w FROM wallets WHERE uid=?", u.id);
    if (r) return JSON.parse(r.w);
    // an old club is only taken over from the save stored here; what the phone sends counts as a new club
    const s = this.one("SELECT data FROM saves WHERE uid=?", u.id), w = s ? newWallet(JSON.parse(s.data), u.created) : newWallet(saveData || null, Date.now());
    this.putWallet(u.id, w);
    return w;
  }
  putWallet(uid, w) {
    this.sql.exec("INSERT INTO wallets(uid,w,updated) VALUES(?,?,?) ON CONFLICT(uid) DO UPDATE SET w=excluded.w,updated=excluded.updated", uid, JSON.stringify(w), Date.now());
  }

  /* market upkeep: listings expire after three days, and the game's scouts buy players listed near their value */
  mkSweep(force) {
    const now = Date.now();
    if (!force && now - (this.lastSweep || 0) < 30000) return;
    this.lastSweep = now;
    const day = Math.floor(now / DAY);
    for (const l of this.sql.exec("SELECT * FROM market WHERE st='open'").toArray()) {
      if (now - l.at > 3 * DAY) { this.mkReturn(l, "expired"); continue; }
      const p = card(l.pid); if (!p) continue;
      if (now - l.at < 60 * 60000) continue; // other managers get the first hour
      const r = l.price / transferValue(p, day, JSON.parse(l.training || "null")), e = r > 1.15 ? Infinity : 120000 * Math.pow(r / 0.8, 14) * (p.sp ? 2.5 : 1), dt = now - l.chk;
      this.sql.exec("UPDATE market SET chk=? WHERE id=?", now, l.id);
      if (e !== Infinity && Math.random() < 1 - Math.exp(-dt / e)) this.mkSold(l, "ai", null);
    }
  }
  mkSold(l, buyer, buyerName) {
    this.sql.exec("UPDATE market SET st='sold',buyer=?,done=? WHERE id=?", buyer, Date.now(), l.id);
    const sw = this.wallet({ id: l.seller, created: 0 }), net = Math.round(l.price * 0.95);
    if (l.training != null && sw.onMarket) delete sw.onMarket[l.pid];
    recordSale(sw, l.pid, l.price, net, Date.now(), buyer === "ai" ? "scout" : "manager");
    sw.coins += net; this.putWallet(l.seller, sw);
    this.note(l.seller, "mk", { from: buyerName || "", pid: l.pid, price: l.price, net });
  }
  mkReturn(l, why) {
    this.sql.exec("UPDATE market SET st=?,done=? WHERE id=?", why, Date.now(), l.id);
    const sw = this.wallet({ id: l.seller, created: 0 }), p = card(l.pid);
    if (l.training != null) {
      if (sw.onMarket) delete sw.onMarket[l.pid];
      receiveCard(sw, l.pid, JSON.parse(l.training));
    } else if (sw.owned[l.pid] || sw.onMarket?.[l.pid]) sw.coins += val(p);
    else sw.owned[l.pid] = 1;
    this.putWallet(l.seller, sw);
    if (why === "expired") this.note(l.seller, "mkx", { from: "", pid: l.pid });
  }

  liveNote(l) { this.sql.exec("DELETE FROM notes WHERE uid=? AND k='live' AND data LIKE ?", l.b, '%"room":"' + l.id + '"%'); }
  liveEnd(rows, why) {
    for (const l of rows) {
      this.liveNote(l);
      this.sql.exec("DELETE FROM lives WHERE id=?", l.id);
      if (why && this.env.LIVE) this.ctx.waitUntil(this.env.LIVE.get(this.env.LIVE.idFromName(l.id)).tell({ t: why }).catch(() => {}));
    }
  }
  // one use, thirty seconds: the socket address then never contains the login token
  liveTicket(tok) { const x = this.tickets.get(tok); if (!x) return null; this.tickets.delete(tok); return x.exp > Date.now() ? { room: x.room, role: x.role } : null; }

  note(uid, k, data) {
    this.sql.exec("INSERT INTO notes(uid,k,data,at) VALUES(?,?,?,?)", uid, k, JSON.stringify(data), Date.now());
    this.sql.exec("DELETE FROM notes WHERE uid=? AND id NOT IN (SELECT id FROM notes WHERE uid=? ORDER BY id DESC LIMIT 100)", uid, uid);
    const subs = this.sql.exec("SELECT endpoint,p256dh,auth FROM push WHERE uid=?", uid).toArray();
    if (subs.length) {
      const job = this.pushOut(subs, pushText(k, data)).catch(() => {});
      if (this.ctx && this.ctx.waitUntil) this.ctx.waitUntil(job);
    }
  }

  // VAPID keys are made once and kept in the database, so no secret has to be set up by hand
  async vapid() {
    if (this._vapid) return this._vapid;
    const r = this.one("SELECT v FROM kv WHERE k='vapid'");
    if (r) return (this._vapid = JSON.parse(r.v));
    const v = await newVapid();
    this.sql.exec("INSERT OR IGNORE INTO kv(k,v) VALUES('vapid',?)", JSON.stringify(v));
    return (this._vapid = JSON.parse(this.one("SELECT v FROM kv WHERE k='vapid'").v));
  }

  async pushOut(subs, msg) {
    const v = await this.vapid(), payload = JSON.stringify(msg);
    return Promise.all(subs.map(async (sb) => {
      try {
        const st = await sendPush(v, sb, payload, "mailto:support@tekkersclub.com");
        if (st === 404 || st === 410) this.sql.exec("DELETE FROM push WHERE endpoint=?", sb.endpoint);
        return st;
      } catch (e) { return 0; }
    }));
  }

  byName(n) {
    const k = String(n || "").trim().replace(/^@/, "").toLowerCase();
    return k ? this.one("SELECT id,username FROM users WHERE ulow=?", k) : null;
  }
  areFriends(a, b) {
    return !!this.one("SELECT 1 AS x FROM friends WHERE st=1 AND ((a=? AND b=?) OR (a=? AND b=?))", a, b, b, a);
  }
  friendList(me) {
    const rows = this.sql.exec(
      `SELECT f.a,f.b,f.st,f.at,u.id AS oid,u.username,s.pub FROM friends f
       JOIN users u ON u.id = CASE WHEN f.a=? THEN f.b ELSE f.a END
       LEFT JOIN saves s ON s.uid=u.id WHERE f.a=? OR f.b=? ORDER BY u.ulow`, me, me, me).toArray();
    const games = this.sql.exec("SELECT a,b,ga,gb,at FROM friendlies WHERE a=? OR b=? ORDER BY id DESC LIMIT 400", me, me).toArray();
    const friends = [], incoming = [], outgoing = [];
    for (const r of rows) {
      if (r.st === 1) {
        const h = { w: 0, d: 0, l: 0 };
        for (const g of games) {
          if (!((g.a === me && g.b === r.oid) || (g.b === me && g.a === r.oid))) continue;
          const mine = g.a === me ? g.ga : g.gb, theirs = g.a === me ? g.gb : g.ga;
          mine > theirs ? h.w++ : mine < theirs ? h.l++ : h.d++;
        }
        let card = null;
        if (r.pub) { const p = cleanPub(JSON.parse(r.pub)); card = { name: p.name, club: p.club, div: p.div, rating: p.rating }; }
        friends.push({ username: r.username, team: card, h2h: h });
      } else if (r.b === me) incoming.push({ username: r.username, at: r.at });
      else outgoing.push({ username: r.username, at: r.at });
    }
    const names = {};
    for (const r of rows) names[r.oid] = r.username;
    const recent = games.slice(0, 12).filter((g) => names[g.a === me ? g.b : g.a]).map((g) => ({
      mine: g.a === me, vs: names[g.a === me ? g.b : g.a], ga: g.ga, gb: g.gb, at: g.at,
    }));
    return { friends, incoming, outgoing, recent };
  }

  async mail(u, link) {
    const from = this.env.MAIL_FROM || "Tekkers Club <noreply@tekkersclub.com>";
    const html = `<div style="font-family:Arial,sans-serif;font-size:15px;color:#111">
<p>Hi ${u.username},</p><p>Someone asked to reset the password for your Tekkers Club account.</p>
<p><a href="${link}" style="display:inline-block;background:#f2b83a;color:#111;padding:10px 18px;text-decoration:none;font-weight:bold">Choose a new password</a></p>
<p>The link works for one hour. If you didn't ask for this, you can ignore this email.</p></div>`;
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: "Bearer " + this.env.RESEND_API_KEY, "content-type": "application/json" },
      body: JSON.stringify({ from, to: [u.email], subject: "Reset your Tekkers Club password", html, text: `Choose a new password: ${link}\nThe link works for one hour.` }),
    });
    if (!r.ok) throw new Error("mail_failed " + r.status);
  }
}
