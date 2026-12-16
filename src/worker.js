// Tekkers Club server: accounts, sessions and cloud saves.
// Static files in /public are served by Cloudflare; only /api/* reaches this Worker.
// All data lives in one SQLite-backed Durable Object ("Store"), which keeps writes consistent.

import { DurableObject } from "cloudflare:workers";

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
    try {
      return await stub.handle(url.pathname.slice(5), req.method, req.headers.get("authorization") || "", await body(req), ip, url.origin);
    } catch (e) {
      return json({ error: "server", msg: String(e && e.message || e) }, 500);
    }
  },
};

async function body(req) {
  if (req.method === "GET" || req.method === "HEAD") return null;
  const t = await req.text();
  if (t.length > 1_500_000) throw new Error("too_large");
  try { return t ? JSON.parse(t) : {}; } catch { return {}; }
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
// the part of a save that friends may see: club, line-up, tactics and the upgrades of those players
function pubTeam(d) {
  const sq = d.squad || {}, ids = [...(sq.xi || []), ...(sq.bench || [])].filter((x) => x != null), boost = {}, foc = {};
  for (const id of ids) {
    if (d.boost && d.boost[id]) boost[id] = d.boost[id];
    if (d.focus && d.focus[id]) foc[id] = d.focus[id];
  }
  const r = d.rec || {};
  return {
    name: String(d.name || "Club").slice(0, 40), club: d.club || {}, f: sq.f || "433", xi: (sq.xi || []).slice(0, 11), bench: (sq.bench || []).slice(0, 12),
    tac: d.tac || { m: "bal", s: "bal" }, foc, boost, div: (d.season || {}).div || 10, rec: { w: r.w | 0, d: r.d | 0, l: r.l | 0 }, rating: Number(d.pr) || null,
  };
}
const pub = (u) => ({ id: u.id, username: u.username, email: u.email });

export class Store extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.env = env;
    this.sql = ctx.storage.sql;
    this.hits = new Map();
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY, username TEXT NOT NULL, ulow TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL, salt TEXT NOT NULL, hash TEXT NOT NULL, created INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS sessions(th TEXT PRIMARY KEY, uid TEXT NOT NULL, exp INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS saves(uid TEXT PRIMARY KEY, data TEXT NOT NULL, rev INTEGER NOT NULL, updated INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS resets(th TEXT PRIMARY KEY, uid TEXT NOT NULL, exp INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS friends(a TEXT NOT NULL, b TEXT NOT NULL, st INTEGER NOT NULL, at INTEGER NOT NULL, PRIMARY KEY(a,b));
      CREATE INDEX IF NOT EXISTS friends_b ON friends(b);
      CREATE TABLE IF NOT EXISTS friendlies(id INTEGER PRIMARY KEY AUTOINCREMENT, a TEXT NOT NULL, b TEXT NOT NULL, ga INTEGER NOT NULL, gb INTEGER NOT NULL, at INTEGER NOT NULL);
      CREATE INDEX IF NOT EXISTS friendlies_a ON friendlies(a);
      CREATE INDEX IF NOT EXISTS friendlies_b ON friendlies(b);
    `);
    // public team summary, filled from each cloud save
    try { this.sql.exec("ALTER TABLE saves ADD COLUMN pub TEXT"); } catch {}
    try { this.sql.exec("ALTER TABLE users ADD COLUMN seen INTEGER"); } catch {}
    // a daily clean-up removes accounts nobody has used for two years (see the privacy policy)
    ctx.blockConcurrencyWhile(async () => { if (!(await ctx.storage.getAlarm())) await ctx.storage.setAlarm(Date.now() + 36e5); });
  }

  one(q, ...a) { const r = this.sql.exec(q, ...a).toArray(); return r[0] || null; }

  // simple per-IP rate limit: n requests per window per bucket
  limited(ip, bucket, n, ms) {
    const k = bucket + ":" + ip, now = Date.now();
    const l = (this.hits.get(k) || []).filter((t) => now - t < ms);
    l.push(now);
    this.hits.set(k, l);
    if (this.hits.size > 5000) this.hits.clear();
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
    return this.one("SELECT rev,updated,length(data) AS size FROM saves WHERE uid=?", uid);
  }

  async handle(path, method, authz, b, ip, origin) {
    b = b || {};
    const route = method + " " + path;

    if (route === "POST register") {
      if (this.limited(ip, "reg", 8, 36e5)) return json({ error: "slow_down" }, 429);
      const username = String(b.username || "").trim(), email = String(b.email || "").trim().toLowerCase(), pw = String(b.password || "");
      if (!USER_RE.test(username)) return json({ error: "bad_username" }, 400);
      if (!MAIL_RE.test(email) || email.length > 254) return json({ error: "bad_email" }, 400);
      if (pw.length < 8 || pw.length > 200) return json({ error: "bad_password" }, 400);
      if (this.one("SELECT 1 AS x FROM users WHERE ulow=?", username.toLowerCase())) return json({ error: "username_taken" }, 409);
      if (this.one("SELECT 1 AS x FROM users WHERE email=?", email)) return json({ error: "email_taken" }, 409);
      const id = "u" + rand(8), salt = rand(16), hash = await pbkdf2(pw, salt);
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
      const salt = rand(16);
      this.sql.exec("UPDATE users SET salt=?,hash=? WHERE id=?", salt, await pbkdf2(pw, salt), r.uid);
      this.sql.exec("DELETE FROM resets WHERE uid=?", r.uid);
      this.sql.exec("DELETE FROM sessions WHERE uid=?", r.uid); // sign out everywhere
      const u = this.one("SELECT * FROM users WHERE id=?", r.uid);
      return json({ token: await this.session(u.id), user: pub(u), save: this.saveMeta(u.id) });
    }

    // everything below needs a signed-in user
    const a = await this.auth(authz);
    if (!a) return json({ error: "signed_out" }, 401);
    const { u } = a;

    if (route === "GET me") return json({ user: pub(u), save: this.saveMeta(u.id) });

    if (route === "GET export") { // everything stored about this account (right of access / portability)
      if (this.limited(u.id, "export", 10, 36e5)) return json({ error: "slow_down" }, 429);
      const s = this.one("SELECT data,updated FROM saves WHERE uid=?", u.id), fl = this.friendList(u.id);
      const games = this.sql.exec("SELECT a,b,ga,gb,at FROM friendlies WHERE a=? OR b=? ORDER BY id", u.id, u.id).toArray();
      const nm = (id) => (this.one("SELECT username FROM users WHERE id=?", id) || {}).username || "(deleted account)";
      return json({
        exported: new Date().toISOString(),
        account: { username: u.username, email: u.email, created: new Date(u.created).toISOString(), lastSeen: u.seen ? new Date(u.seen).toISOString() : null },
        friends: fl.friends.map((f) => f.username), friendRequestsReceived: fl.incoming.map((f) => f.username), friendRequestsSent: fl.outgoing.map((f) => f.username),
        friendlies: games.map((g) => ({ playedBy: g.a === u.id ? u.username : nm(g.a), againstTeamOf: g.b === u.id ? u.username : nm(g.b), score: g.ga + "-" + g.gb, at: new Date(g.at).toISOString() })),
        club: s ? { savedAt: new Date(s.updated).toISOString(), save: JSON.parse(s.data) } : null,
      }, 200, { "content-disposition": 'attachment; filename="tekkersclub-data.json"' });
    }

    if (route === "POST logout") {
      this.sql.exec("DELETE FROM sessions WHERE th=?", a.th);
      return json({ ok: 1 });
    }

    if (route === "GET save") {
      const s = this.one("SELECT data,rev,updated FROM saves WHERE uid=?", u.id);
      return json(s ? { data: JSON.parse(s.data), rev: s.rev, updated: s.updated } : { data: null, rev: 0 });
    }

    if (route === "PUT save") {
      if (this.limited(u.id, "save", 120, 6e4)) return json({ error: "slow_down" }, 429);
      if (!b.data || typeof b.data !== "object" || !b.data.owned || !b.data.squad) return json({ error: "bad_save" }, 400);
      const data = JSON.stringify(b.data);
      if (data.length > 1_400_000) return json({ error: "too_large" }, 413);
      const cur = this.one("SELECT rev FROM saves WHERE uid=?", u.id), rev = cur ? cur.rev : 0;
      // the client sends the revision it last saw; a mismatch means another device saved in between
      if (!b.force && Number(b.base || 0) !== rev) return json({ error: "conflict", rev }, 409);
      const now = Date.now(), nrev = rev + 1;
      this.sql.exec("INSERT INTO saves(uid,data,rev,updated,pub) VALUES(?,?,?,?,?) ON CONFLICT(uid) DO UPDATE SET data=excluded.data,rev=excluded.rev,updated=excluded.updated,pub=excluded.pub", u.id, data, nrev, now, JSON.stringify(pubTeam(b.data)));
      return json({ rev: nrev, updated: now });
    }

    if (route === "POST delete") {
      const pw = String(b.password || "");
      if (!same(await pbkdf2(pw, u.salt), u.hash)) return json({ error: "wrong_login" }, 401);
      for (const t of ["sessions", "saves", "resets"]) this.sql.exec(`DELETE FROM ${t} WHERE uid=?`, u.id);
      this.sql.exec("DELETE FROM friends WHERE a=? OR b=?", u.id, u.id);
      this.sql.exec("DELETE FROM friendlies WHERE a=? OR b=?", u.id, u.id);
      this.sql.exec("DELETE FROM users WHERE id=?", u.id);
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
        this.sql.exec("UPDATE friends SET st=1 WHERE a=? AND b=?", t.id, u.id);
        return json(this.friendList(u.id));
      }
      if (this.one("SELECT COUNT(*) AS n FROM friends WHERE a=? OR b=?", u.id, u.id).n >= 200) return json({ error: "too_many" }, 400);
      this.sql.exec("INSERT INTO friends(a,b,st,at) VALUES(?,?,0,?)", u.id, t.id, Date.now());
      return json(this.friendList(u.id));
    }

    if (route === "POST friends/accept") {
      const t = this.byName(b.username);
      if (t) this.sql.exec("UPDATE friends SET st=1 WHERE a=? AND b=?", t.id, u.id);
      return json(this.friendList(u.id));
    }

    if (route === "POST friends/remove") { // decline, cancel or unfriend
      const t = this.byName(b.username);
      if (t) this.sql.exec("DELETE FROM friends WHERE (a=? AND b=?) OR (a=? AND b=?)", u.id, t.id, t.id, u.id);
      return json(this.friendList(u.id));
    }

    if (route === "POST friend") { // a friend's public team
      const t = this.byName(b.username);
      if (!t || !this.areFriends(u.id, t.id)) return json({ error: "not_friends" }, 403);
      const s = this.one("SELECT pub,updated FROM saves WHERE uid=?", t.id);
      if (!s || !s.pub) return json({ error: "no_team" }, 404);
      return json({ username: t.username, team: JSON.parse(s.pub), updated: s.updated });
    }

    if (route === "POST friendly") { // result of a friendly I played against a friend's team
      if (this.limited(u.id, "fr", 60, 36e5)) return json({ error: "slow_down" }, 429);
      const t = this.byName(b.username), ga = Math.round(Number(b.ga)), gb = Math.round(Number(b.gb));
      if (!t || !this.areFriends(u.id, t.id)) return json({ error: "not_friends" }, 403);
      if (!(ga >= 0 && ga <= 30 && gb >= 0 && gb <= 30)) return json({ error: "bad_score" }, 400);
      this.sql.exec("INSERT INTO friendlies(a,b,ga,gb,at) VALUES(?,?,?,?,?)", u.id, t.id, ga, gb, Date.now());
      return json(this.friendList(u.id));
    }

    return json({ error: "not_found" }, 404);
  }

  async alarm() {
    const now = Date.now(), cut = now - 730 * DAY;
    const old = this.sql.exec("SELECT id FROM users WHERE COALESCE(seen,created) < ?", cut).toArray();
    for (const { id } of old) {
      for (const t of ["sessions", "saves", "resets"]) this.sql.exec(`DELETE FROM ${t} WHERE uid=?`, id);
      this.sql.exec("DELETE FROM friends WHERE a=? OR b=?", id, id);
      this.sql.exec("DELETE FROM friendlies WHERE a=? OR b=?", id, id);
      this.sql.exec("DELETE FROM users WHERE id=?", id);
    }
    this.sql.exec("DELETE FROM sessions WHERE exp<?", now);
    this.sql.exec("DELETE FROM resets WHERE exp<?", now);
    await this.ctx.storage.setAlarm(now + DAY);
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
        if (r.pub) { const p = JSON.parse(r.pub); card = { name: p.name, club: p.club, div: p.div, rating: p.rating }; }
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
