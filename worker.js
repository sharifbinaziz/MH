// Mentors Hub – Cloudflare Worker
// - Admin login uses Cloudflare secrets (ADMIN_PASSWORD, SESSION_SECRET, optional ADMIN_EMAIL)
// - Student/Teacher accounts are created by the admin and stored (hashed) in KV binding USERS
// - Sessions are signed, HttpOnly cookies. Dashboard pages are protected on the server.

const SESSION_TTL = 60 * 60 * 12; // 12 hours
const COOKIE = 'mh_session';
const enc = new TextEncoder();

const PAGE_ROLES = {
  'admin-dashboard': 'admin',
  'teacher-dashboard': 'teacher',
  'student-dashboard': 'student',
};

/* ---------- helpers ---------- */
const toB64u = (buf) => {
  const b = new Uint8Array(buf);
  let s = '';
  for (const x of b) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const fromB64u = (str) => {
  str = str.replace(/-/g, '+').replace(/_/g, '/');
  while (str.length % 4) str += '=';
  const bin = atob(str);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
};

const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers },
  });

async function hmac(secret, data) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(data)));
}

// Constant-time string comparison (compares fixed-length HMAC digests)
async function safeEqual(a, b, secret) {
  const [x, y] = await Promise.all([hmac(secret, a), hmac(secret, b)]);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

async function hashPassword(password, saltB64u) {
  const salt = saltB64u ? fromB64u(saltB64u) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 100000 }, key, 256);
  return { salt: toB64u(salt), hash: toB64u(bits) };
}

/* ---------- sessions ---------- */
async function makeSession(env, payload) {
  const body = toB64u(enc.encode(JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + SESSION_TTL })));
  const sig = toB64u(await hmac(env.SESSION_SECRET, body));
  return `${body}.${sig}`;
}

async function readSession(request, env) {
  if (!env.SESSION_SECRET) return null;
  const cookie = request.headers.get('Cookie') || '';
  const match = cookie.split(/;\s*/).find((c) => c.startsWith(COOKIE + '='));
  if (!match) return null;
  const token = match.slice(COOKIE.length + 1);
  const [body, sig] = token.split('.');
  if (!body || !sig) return null;
  const expected = toB64u(await hmac(env.SESSION_SECRET, body));
  if (!(await safeEqual(sig, expected, env.SESSION_SECRET))) return null;
  let data;
  try { data = JSON.parse(new TextDecoder().decode(fromB64u(body))); } catch { return null; }
  if (!data.exp || data.exp < Date.now() / 1000) return null;
  // Non-admin accounts must still exist (so deleting a user ends their access)
  if (data.role !== 'admin') {
    if (!env.USERS) return null;
    const u = await env.USERS.get('user:' + data.email);
    if (!u) return null;
  }
  return data;
}

const sessionCookie = (value, maxAge) =>
  `${COOKIE}=${value}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${maxAge}`;

/* ---------- API ---------- */
async function handleApi(request, env, url) {
  const path = url.pathname;
  const method = request.method;

  // CSRF defence in depth: state-changing requests must be JSON
  if (method !== 'GET' && method !== 'DELETE' && !(request.headers.get('Content-Type') || '').includes('application/json')) {
    return json({ error: 'Invalid request' }, 400);
  }

  if (path === '/api/login' && method === 'POST') {
    if (!env.ADMIN_PASSWORD || !env.SESSION_SECRET) {
      return json({ error: 'Server is not configured yet (missing ADMIN_PASSWORD / SESSION_SECRET secrets).' }, 500);
    }
    let body;
    try { body = await request.json(); } catch { return json({ error: 'Invalid request' }, 400); }
    const role = String(body.role || '');
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    if (!['admin', 'teacher', 'student'].includes(role) || !email || !password) {
      return json({ error: 'Please enter email and password.' }, 400);
    }

    let session = null;

    if (role === 'admin') {
      const emailOk = env.ADMIN_EMAIL ? await safeEqual(email, String(env.ADMIN_EMAIL).trim().toLowerCase(), env.SESSION_SECRET) : true;
      const passOk = await safeEqual(password, env.ADMIN_PASSWORD, env.SESSION_SECRET);
      if (emailOk && passOk) session = { role: 'admin', email, name: 'Admin' };
    } else {
      if (!env.USERS) return json({ error: 'User storage (KV binding USERS) is not set up yet.' }, 500);
      const raw = await env.USERS.get('user:' + email);
      const user = raw ? JSON.parse(raw) : null;
      // Always run the hash so timing doesn't reveal whether the account exists
      const { hash } = await hashPassword(password, user ? user.salt : toB64u(new Uint8Array(16)));
      if (user && user.role === role && (await safeEqual(hash, user.hash, env.SESSION_SECRET))) {
        session = { role: user.role, email: user.email, name: user.name };
      }
    }

    if (!session) return json({ error: 'Incorrect email or password.' }, 401);

    const token = await makeSession(env, session);
    return json({ ok: true, role: session.role, redirect: `/${session.role}-dashboard.html` }, 200, {
      'Set-Cookie': sessionCookie(token, SESSION_TTL),
    });
  }

  if (path === '/api/logout' && method === 'POST') {
    return json({ ok: true }, 200, { 'Set-Cookie': sessionCookie('', 0) });
  }

  if (path === '/api/me' && method === 'GET') {
    const s = await readSession(request, env);
    if (!s) return json({ error: 'Not logged in' }, 401);
    return json({ role: s.role, email: s.email, name: s.name });
  }

  /* ---- admin-only user management ---- */
  if (path === '/api/users') {
    const s = await readSession(request, env);
    if (!s || s.role !== 'admin') return json({ error: 'Forbidden' }, 403);
    if (!env.USERS) return json({ error: 'User storage (KV binding USERS) is not set up yet.' }, 500);

    if (method === 'GET') {
      const users = [];
      let cursor;
      do {
        const list = await env.USERS.list({ prefix: 'user:', cursor });
        for (const k of list.keys) {
          const u = JSON.parse(await env.USERS.get(k.name));
          users.push({ name: u.name, email: u.email, role: u.role, created: u.created });
        }
        cursor = list.list_complete ? undefined : list.cursor;
      } while (cursor);
      users.sort((a, b) => (a.role + a.name).localeCompare(b.role + b.name));
      return json({ users });
    }

    if (method === 'POST') {
      const b = await request.json().catch(() => ({}));
      const role = String(b.role || '');
      const name = String(b.name || '').trim().slice(0, 100);
      const email = String(b.email || '').trim().toLowerCase();
      const password = String(b.password || '');
      if (!['student', 'teacher'].includes(role)) return json({ error: 'Role must be student or teacher.' }, 400);
      if (!name) return json({ error: 'Name is required.' }, 400);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: 'Enter a valid email.' }, 400);
      if (password.length < 8 || password.length > 128) return json({ error: 'Password must be 8–128 characters.' }, 400);
      if (await env.USERS.get('user:' + email)) return json({ error: 'A user with this email already exists.' }, 409);
      const { salt, hash } = await hashPassword(password);
      await env.USERS.put('user:' + email, JSON.stringify({ name, email, role, salt, hash, created: new Date().toISOString() }));
      return json({ ok: true });
    }

    if (method === 'PUT') {
      const b = await request.json().catch(() => ({}));
      const email = String(b.email || '').trim().toLowerCase();
      const password = String(b.password || '');
      if (password.length < 8 || password.length > 128) return json({ error: 'Password must be 8–128 characters.' }, 400);
      const raw = await env.USERS.get('user:' + email);
      if (!raw) return json({ error: 'User not found.' }, 404);
      const user = JSON.parse(raw);
      const { salt, hash } = await hashPassword(password);
      await env.USERS.put('user:' + email, JSON.stringify({ ...user, salt, hash }));
      return json({ ok: true });
    }

    if (method === 'DELETE') {
      const email = String(url.searchParams.get('email') || '').trim().toLowerCase();
      if (!email) return json({ error: 'Email required.' }, 400);
      await env.USERS.delete('user:' + email);
      return json({ ok: true });
    }
  }

  return json({ error: 'Not found' }, 404);
}

/* ---------- entry ---------- */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname.startsWith('/api/')) {
      try {
        return await handleApi(request, env, url);
      } catch (e) {
        return json({ error: 'Server error' }, 500);
      }
    }

    // Protect dashboard pages on the server
    const page = url.pathname.replace(/^\/+|\/+$/g, '').replace(/\.html$/, '');
    const requiredRole = PAGE_ROLES[page];
    if (requiredRole) {
      const s = await readSession(request, env);
      if (!s || s.role !== requiredRole) {
        return Response.redirect(new URL('/login.html', url).toString(), 302);
      }
      const res = await env.ASSETS.fetch(request);
      const out = new Response(res.body, res);
      out.headers.set('Cache-Control', 'no-store');
      return out;
    }

    return env.ASSETS.fetch(request);
  },
};
