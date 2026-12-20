// A very small router. Each route says which roles may use it.
//   route("GET", "/students/:id", handler, ["admin", "student"])   -> only these roles
//   route("POST", "/students/login", handler, "public")             -> no login needed
import { HttpError, fail, verifyToken } from "./lib.js";

const table = [];

export function route(method, path, handler, access) {
  const keys = [];
  const re = new RegExp("^" + path.replace(/:([A-Za-z]+)/g, (_, k) => (keys.push(k), "([^/]+)")) + "$");
  table.push({ method, re, keys, handler, access });
}

async function currentUser(req, env) {
  if (!env.JWT_SECRET) fail(500, "Server is not set up: JWT_SECRET is missing");
  const h = req.headers.get("Authorization") || "";
  if (!h.startsWith("Bearer ")) fail(401, "Not authorized");
  const p = await verifyToken(h.slice(7), env.JWT_SECRET);
  if (!p || p.typ !== "access") fail(401, "Token invalid or expired");
  return { id: p.sub, role: p.role, loginId: p.lid };
}

export async function dispatch(req, env, ctx) {
  const url = new URL(req.url);
  const path = url.pathname.replace(/^\/api/, "").replace(/\/+$/, "") || "/";
  let pathMatched = false;
  for (const r of table) {
    const m = path.match(r.re);
    if (!m) continue;
    pathMatched = true;
    if (r.method !== req.method) continue;
    const params = {};
    r.keys.forEach((k, i) => (params[k] = decodeURIComponent(m[i + 1])));
    let user = null;
    if (r.access !== "public") {
      user = await currentUser(req, env);
      if (r.access !== "any" && !r.access.includes(user.role)) fail(403, "Access denied");
    }
    const c = {
      req,
      env,
      ctx,
      db: env.DB,
      params,
      query: url.searchParams,
      user,
      body: async () => {
        const b = await req.json().catch(() => null);
        return b && typeof b === "object" ? b : {};
      },
    };
    return r.handler(c);
  }
  if (pathMatched) throw new HttpError(405, "Method not allowed");
  throw new HttpError(404, "Not found");
}

/** Non-admin users may only look at their own ID. */
export function assertOwnId(user, userId, type) {
  if (user.role === "admin") return;
  if (user.role !== type || String(user.loginId).toUpperCase() !== String(userId).toUpperCase()) fail(403, "Access denied");
}
