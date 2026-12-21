// MentorsHub Worker: the website files come from frontend/dist (assets), everything under /api is handled here.
import { dispatch } from "./router.js";
import { HttpError, json } from "./lib.js";
import "./routes/auth.js";
import "./routes/people.js";
import "./routes/records.js";
import "./routes/classes.js";

export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    if (!pathname.startsWith("/api/") && pathname !== "/api") {
      const res = await env.ASSETS.fetch(request);
      // login and dashboard paths belong to the React app
      return res.status === 404 ? env.ASSETS.fetch(new URL("/app", request.url)) : res;
    }
    try {
      return await dispatch(request, env, ctx);
    } catch (e) {
      if (e instanceof HttpError) return json({ message: e.message }, e.status);
      console.error("Unhandled error:", e && e.stack ? e.stack : e);
      return json({ message: "Server error" }, 500);
    }
  },

  // Daily cleanup (see "triggers" in wrangler.jsonc)
  async scheduled(event, env, ctx) {
    const keepDays = Math.max(1, Number(env.ATTENDANCE_KEEP_DAYS) || 35);
    const cutoff = new Date(Date.now() - keepDays * 86400000).toISOString().slice(0, 10);
    ctx.waitUntil(
      env.DB.batch([
        env.DB.prepare("DELETE FROM attendance WHERE date < ?").bind(cutoff),
        env.DB.prepare("DELETE FROM sessions WHERE expires_at < ?").bind(Date.now()),
        env.DB.prepare("DELETE FROM login_attempts WHERE ts < ?").bind(Date.now() - 24 * 3600 * 1000),
      ])
    );
  },
};
