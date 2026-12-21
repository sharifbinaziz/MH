// Login for the 3 roles, token refresh, logout.
//   access token  = 30 minutes (sent with every request)
//   refresh token = 7 days (kept hashed in the "sessions" table, so logout really works)
import { route } from "../router.js";
import {
  json, fail, newId, upper, verifyPassword, hashPassword, signToken,
  sha256Hex, randomToken, assertNotLocked, recordFailure, clearFailures,
} from "../lib.js";

const ACCESS_TTL = 30 * 60;
const REFRESH_TTL_MS = 7 * 24 * 3600 * 1000;
const MAX_SESSIONS = 5; // one person can be logged in on up to 5 devices

async function startSession(env, role, userId, loginId) {
  const refreshToken = randomToken();
  await env.DB.batch([
    env.DB.prepare("INSERT INTO sessions(id, role, user_id, token_hash, expires_at, created_at) VALUES(?,?,?,?,?,?)")
      .bind(newId(), role, userId, await sha256Hex(refreshToken), Date.now() + REFRESH_TTL_MS, Date.now()),
    env.DB.prepare(
      "DELETE FROM sessions WHERE role = ?1 AND user_id = ?2 AND id NOT IN (SELECT id FROM sessions WHERE role = ?1 AND user_id = ?2 ORDER BY created_at DESC LIMIT ?3)"
    ).bind(role, userId, MAX_SESSIONS),
  ]);
  const accessToken = await signToken({ typ: "access", sub: userId, role, lid: loginId }, env.JWT_SECRET, ACCESS_TTL);
  return { accessToken, refreshToken };
}

/** Shared login steps: lock check, find user, check password, record failures. */
async function login(c, { role, table, idColumn, idValue, password }) {
  if (!c.env.JWT_SECRET) fail(500, "Server is not set up: JWT_SECRET is missing");
  if (!idValue || typeof password !== "string" || !password) fail(400, "ID and password are required");
  const ip = c.req.headers.get("CF-Connecting-IP") || "local";
  const key = `${role}:${idValue}:${ip}`;
  await assertNotLocked(c.env, key);

  const user = await c.db.prepare(`SELECT * FROM ${table} WHERE ${idColumn} = ?`).bind(idValue).first();
  // Always do one password check, so "wrong ID" and "wrong password" take the same time
  const ok = user ? await verifyPassword(password, user.password_hash) : (await hashPassword(password), false);
  if (!ok) {
    await recordFailure(c.env, key);
    fail(401, "Invalid credentials");
  }
  if (user.is_active === 0) fail(403, "This account is inactive. Please contact the office.");
  await clearFailures(c.env, key);
  return user;
}

// The admin is set in Cloudflare: Variables and secrets -> ADMIN_USER and ADMIN_PASSWORD.
// The id changes when either one changes, which ends old admin sessions.
const adminId = async (env) => "env-" + (await sha256Hex(`${env.ADMIN_USER}\n${env.ADMIN_PASSWORD}`)).slice(0, 24);

route("POST", "/admin/login", async (c) => {
  const b = await c.body();
  const { ADMIN_USER, ADMIN_PASSWORD, JWT_SECRET } = c.env;
  if (!ADMIN_USER || !ADMIN_PASSWORD || !JWT_SECRET) fail(500, "Server is not set up: add ADMIN_USER, ADMIN_PASSWORD and JWT_SECRET");
  const name = String(b.username || b.email || "").trim().toLowerCase();
  if (!name || typeof b.password !== "string" || !b.password) fail(400, "Username and password are required");
  const key = `admin:${c.req.headers.get("CF-Connecting-IP") || "local"}`;
  await assertNotLocked(c.env, key);
  const ok = (await sha256Hex(`${name}\n${b.password}`)) === (await sha256Hex(`${ADMIN_USER.trim().toLowerCase()}\n${ADMIN_PASSWORD}`));
  if (!ok) {
    await recordFailure(c.env, key);
    fail(401, "Invalid credentials");
  }
  await clearFailures(c.env, key);
  const t = await startSession(c.env, "admin", await adminId(c.env), ADMIN_USER);
  return json({ message: "Login successful", ...t, role: "admin" });
}, "public");

route("POST", "/students/login", async (c) => {
  const b = await c.body();
  const s = await login(c, { role: "student", table: "students", idColumn: "student_id", idValue: upper(b.studentId), password: b.password });
  const t = await startSession(c.env, "student", s.id, s.student_id);
  return json({ message: "Login successful", ...t, role: "student", studentId: s.student_id, name: s.name, institution: s.institution });
}, "public");

route("POST", "/teachers/login", async (c) => {
  const b = await c.body();
  const t0 = await login(c, { role: "teacher", table: "teachers", idColumn: "teacher_id", idValue: upper(b.teacherId), password: b.password });
  const t = await startSession(c.env, "teacher", t0.id, t0.teacher_id);
  return json({ message: "Login successful", ...t, role: "teacher", teacherId: t0.teacher_id, name: t0.name, institution: t0.institution });
}, "public");

// New access token from a refresh token
route("POST", "/auth/refresh", async (c) => {
  const { refreshToken } = await c.body();
  if (!refreshToken) fail(401, "Refresh token missing");
  const s = await c.db.prepare("SELECT * FROM sessions WHERE token_hash = ?").bind(await sha256Hex(String(refreshToken))).first();
  if (!s || s.expires_at < Date.now()) fail(403, "Session expired. Please log in again.");

  const table = { admin: "admins", student: "students", teacher: "teachers" }[s.role];
  const u = s.role === "admin"
    ? (s.user_id === (await adminId(c.env)) ? { email: c.env.ADMIN_USER } : null)
    : await c.db.prepare(`SELECT * FROM ${table} WHERE id = ?`).bind(s.user_id).first();
  if (!u || u.is_active === 0) {
    await c.db.prepare("DELETE FROM sessions WHERE id = ?").bind(s.id).run();
    fail(403, "Account not available");
  }
  const loginId = s.role === "admin" ? u.email : s.role === "student" ? u.student_id : u.teacher_id;
  const accessToken = await signToken({ typ: "access", sub: s.user_id, role: s.role, lid: loginId }, c.env.JWT_SECRET, ACCESS_TTL);
  return json({ accessToken });
}, "public");

// Logout: removes this person's saved sessions. Same endpoint under the old admin path.
const logout = async (c) => {
  await c.db.prepare("DELETE FROM sessions WHERE role = ? AND user_id = ?").bind(c.user.role, c.user.id).run();
  return json({ message: "Logout successful" });
};
route("POST", "/auth/logout", logout, "any");
route("POST", "/admin/logout", logout, "any");
