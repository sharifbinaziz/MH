// Shared helpers: responses, errors, security (passwords, tokens, rate limit), dates, data shapes.

// ---------- responses & errors ----------
export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export const fail = (status, message) => {
  throw new HttpError(status, message);
};

// ---------- text helpers ----------
export const nowIso = () => new Date().toISOString();
export const newId = () => crypto.randomUUID();

/** Clean a text field: trim, limit length. Returns null for empty. */
export function str(v, max = 200) {
  if (v === undefined || v === null) return null;
  const s = String(v).trim();
  return s ? s.slice(0, max) : null;
}
/** Required text field. */
export function req(v, label, max = 200) {
  const s = str(v, max);
  if (!s) fail(400, `${label} is required`);
  return s;
}
export const upper = (v) => String(v ?? "").trim().toUpperCase();

export function money(v, label = "Amount") {
  const n = Number(v);
  if (v === "" || v === null || v === undefined || !Number.isFinite(n) || n < 0) fail(400, `${label} must be a number (0 or more)`);
  return n;
}

export function branchesIn(v) {
  if (!Array.isArray(v)) return "[]";
  return JSON.stringify(v.map((x) => String(x).trim()).filter(Boolean).slice(0, 50));
}
export function branchesOut(s) {
  try {
    const a = JSON.parse(s || "[]");
    return Array.isArray(a) ? a : [];
  } catch {
    return [];
  }
}

// ---------- dates (all days are Bangladesh time, UTC+6) ----------
const DHAKA_MS = 6 * 3600 * 1000;
const dhakaDate = (d) => new Date(d.getTime() + DHAKA_MS).toISOString().slice(0, 10);
export const todayDhaka = () => dhakaDate(new Date());

function realDay(s) {
  const [y, m, d] = s.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
}
/** Accepts 'YYYY-MM-DD' or an ISO time. Returns 'YYYY-MM-DD' or null. */
export function dayIn(v) {
  if (!v) return null;
  const s = String(v).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return realDay(s) ? s : null;
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : dhakaDate(d);
}
export function reqDay(v, label = "Date") {
  const d = dayIn(v);
  if (!d) fail(400, `${label} is invalid`);
  return d;
}
/** 'YYYY-MM-DD' -> ISO string the frontend can use with new Date(...) */
export const dayOut = (d) => (d && d.length === 10 ? `${d}T00:00:00.000Z` : d || null);

export function monthRange(offset = 0) {
  const t = new Date(Date.now() + DHAKA_MS);
  const first = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + offset, 1));
  const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0));
  return { start: first.toISOString().slice(0, 10), end: last.toISOString().slice(0, 10) };
}

// ---------- crypto: password hashing, tokens ----------
const enc = new TextEncoder();
const PBKDF2_ITER = 100000; // the highest number Cloudflare Workers allows

const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64u = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

async function derive(password, salt, iterations) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, key, 256));
}
export async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const bits = await derive(password, salt, PBKDF2_ITER);
  return `pbkdf2$${PBKDF2_ITER}$${b64u(salt)}$${b64u(bits)}`;
}
export async function verifyPassword(password, stored) {
  try {
    const [kind, iter, salt, hash] = String(stored).split("$");
    if (kind !== "pbkdf2") return false;
    const bits = await derive(password, fromB64u(salt), Number(iter));
    const want = fromB64u(hash);
    if (bits.length !== want.length) return false;
    let diff = 0;
    for (let i = 0; i < bits.length; i++) diff |= bits[i] ^ want[i];
    return diff === 0;
  } catch {
    return false;
  }
}
export function checkPasswordRule(p) {
  if (typeof p !== "string" || p.length < 6) fail(400, "Password must be at least 6 characters");
  if (p.length > 100) fail(400, "Password is too long");
}

export async function sha256Hex(text) {
  const buf = await crypto.subtle.digest("SHA-256", enc.encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
export const randomToken = () => b64u(crypto.getRandomValues(new Uint8Array(32)));

async function hmacKey(secret) {
  return crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}
/** Signed token (standard JWT, HS256). ttlSeconds = life time. */
export async function signToken(payload, secret, ttlSeconds) {
  const body = { ...payload, exp: Math.floor(Date.now() / 1000) + ttlSeconds };
  const head = b64u(enc.encode(JSON.stringify({ alg: "HS256", typ: "JWT" })));
  const data = `${head}.${b64u(enc.encode(JSON.stringify(body)))}`;
  const sig = await crypto.subtle.sign("HMAC", await hmacKey(secret), enc.encode(data));
  return `${data}.${b64u(sig)}`;
}
export async function verifyToken(token, secret) {
  try {
    const [h, p, s] = String(token).split(".");
    if (!h || !p || !s) return null;
    const ok = await crypto.subtle.verify("HMAC", await hmacKey(secret), fromB64u(s), enc.encode(`${h}.${p}`));
    if (!ok) return null;
    const payload = JSON.parse(new TextDecoder().decode(fromB64u(p)));
    if (!payload.exp || payload.exp < Date.now() / 1000) return null;
    return payload;
  } catch {
    return null;
  }
}

// ---------- login lock (8 wrong tries from one network for one ID => wait 10 minutes) ----------
const LOCK_WINDOW_MS = 10 * 60 * 1000;
const LOCK_MAX = 8;
export async function assertNotLocked(env, key) {
  const row = await env.DB.prepare("SELECT COUNT(*) AS n FROM login_attempts WHERE key = ? AND ts > ?")
    .bind(key, Date.now() - LOCK_WINDOW_MS)
    .first();
  if (row && row.n >= LOCK_MAX) fail(429, "Too many wrong attempts. Please wait 10 minutes and try again.");
}
export const recordFailure = (env, key) =>
  env.DB.prepare("INSERT INTO login_attempts(key, ts) VALUES(?, ?)").bind(key, Date.now()).run();
export const clearFailures = (env, key) => env.DB.prepare("DELETE FROM login_attempts WHERE key = ?").bind(key).run();

// ---------- data shapes (same JSON the old MongoDB API returned, so the React pages keep working) ----------
export const studentOut = (r) => ({
  _id: r.id,
  name: r.name,
  fatherName: r.father_name,
  motherName: r.mother_name,
  institution: r.institution || "",
  class: r.class_name,
  studentId: r.student_id,
  mobile: r.mobile,
  address: r.address || "",
  branches: branchesOut(r.branches),
  isActive: !!r.is_active,
  role: "student",
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});
export const teacherOut = (r) => ({
  _id: r.id,
  name: r.name,
  teacherId: r.teacher_id,
  mobile1: r.mobile1,
  mobile2: r.mobile2 || "",
  institution: r.institution || "",
  address: r.address || "",
  branches: branchesOut(r.branches),
  isActive: !!r.is_active,
  role: "teacher",
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});
export const recordOut = (r) => ({
  _id: r.id,
  userId: r.user_id,
  userType: r.user_type,
  date: dayOut(r.date),
  ...(r.status !== undefined ? { status: r.status } : {}),
  ...(r.amount !== undefined ? { amount: r.amount, comment: r.comment || "" } : {}),
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});
