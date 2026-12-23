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
  // Students and teachers: the account must still exist with the same password
  if (data.role !== 'admin') {
    const raw = env.USERS && (await env.USERS.get('user:' + data.email));
    if (!raw || JSON.parse(raw).salt !== data.v) return null;
  }
  return data;
}

const sessionCookie = (value, maxAge) =>
  `${COOKIE}=${value}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${maxAge}`;

/* ---------- web push (VAPID, no payload) ---------- */
// Push services only get a "wake up" signal; the service worker then fetches the
// message summary from /api/push/latest using the admin's own login cookie.
const PUSH_HOSTS = ['googleapis.com', 'mozilla.com', 'push.apple.com', 'windows.com'];
const pushHostOk = (endpoint) => {
  try {
    const u = new URL(endpoint);
    return u.protocol === 'https:' && PUSH_HOSTS.some((h) => u.hostname === h || u.hostname.endsWith('.' + h));
  } catch { return false; }
};
const pushConfigured = (env) => !!(env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY);

async function vapidAuth(env, endpoint) {
  const header = toB64u(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const claims = toB64u(enc.encode(JSON.stringify({
    aud: new URL(endpoint).origin,
    exp: Math.floor(Date.now() / 1000) + 12 * 3600,
    sub: env.VAPID_SUBJECT || 'mailto:mentorshub12@gmail.com',
  })));
  const pub = fromB64u(env.VAPID_PUBLIC_KEY); // 65-byte uncompressed P-256 point
  const jwk = { kty: 'EC', crv: 'P-256', x: toB64u(pub.slice(1, 33)), y: toB64u(pub.slice(33, 65)), d: env.VAPID_PRIVATE_KEY, ext: true };
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(header + '.' + claims));
  return `vapid t=${header}.${claims}.${toB64u(sig)}, k=${env.VAPID_PUBLIC_KEY}`;
}

async function sendPush(env, sub) {
  const res = await fetch(sub.endpoint, {
    method: 'POST',
    headers: { Authorization: await vapidAuth(env, sub.endpoint), TTL: '86400', Urgency: 'high' },
  });
  return res.status;
}

async function pushKeyFor(endpoint) {
  const d = await crypto.subtle.digest('SHA-256', enc.encode(endpoint));
  return 'push:' + [...new Uint8Array(d)].slice(0, 16).map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function notifyAdmins(env) {
  if (!env.USERS || !pushConfigured(env)) return { sent: 0, failed: 0 };
  let sent = 0, failed = 0, cursor;
  do {
    const list = await env.USERS.list({ prefix: 'push:', cursor });
    for (const k of list.keys) {
      const raw = await env.USERS.get(k.name);
      if (!raw) continue;
      try {
        const status = await sendPush(env, JSON.parse(raw));
        if (status === 404 || status === 410) await env.USERS.delete(k.name); // device unsubscribed
        else if (status >= 200 && status < 300) sent++;
        else failed++;
      } catch { failed++; }
    }
    cursor = list.list_complete ? undefined : list.cursor;
  } while (cursor);
  return { sent, failed };
}

// Same tables as schema.sql. Created on first use, so no setup command is needed.
const TABLES = [
  "CREATE TABLE IF NOT EXISTS attendance ( student_email TEXT NOT NULL, class_date TEXT NOT NULL, present INTEGER NOT NULL CHECK (present IN (0, 1)), PRIMARY KEY (student_email, class_date) )",
  "CREATE TABLE IF NOT EXISTS results ( id INTEGER PRIMARY KEY AUTOINCREMENT, student_email TEXT NOT NULL, exam_name TEXT NOT NULL, subject TEXT NOT NULL, marks REAL NOT NULL CHECK (marks >= 0), full_marks REAL NOT NULL CHECK (full_marks > 0), exam_date TEXT NOT NULL )",
  "CREATE INDEX IF NOT EXISTS idx_results_student ON results (student_email)",
  "CREATE TABLE IF NOT EXISTS fees ( student_email TEXT NOT NULL, month TEXT NOT NULL, amount INTEGER NOT NULL CHECK (amount >= 0), paid_on TEXT, PRIMARY KEY (student_email, month) )",
];

/* ---------- API ---------- */
async function handleApi(request, env, url, ctx) {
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

    // 8 wrong passwords blocks further tries for up to 15 minutes. Admin is counted per network
    // (any email may be accepted); others per network and email, so a shared classroom Wi-Fi is not blocked.
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const failKey = `fail:${ip}:${role === 'admin' ? 'admin' : email.slice(0, 150)}:${Math.floor(Date.now() / 900000)}`;
    const fails = env.USERS ? parseInt((await env.USERS.get(failKey)) || '0', 10) : 0;
    if (fails >= 8) return json({ error: 'Too many wrong attempts. Try again in 15 minutes.' }, 429);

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
        session = { role: user.role, email: user.email, name: user.name, v: user.salt };
      }
    }

    if (!session) {
      if (env.USERS) await env.USERS.put(failKey, String(fails + 1), { expirationTtl: 1800 });
      return json({ error: 'Incorrect email or password.' }, 401);
    }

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

  /* ---- push notifications (admin only) ---- */
  if (path.startsWith('/api/push/')) {
    const s = await readSession(request, env);
    if (!s || s.role !== 'admin') return json({ error: 'Forbidden' }, 403);
    if (!env.USERS) return json({ error: 'Storage (KV binding USERS) is not set up yet.' }, 500);

    if (path === '/api/push/key' && method === 'GET') {
      if (!pushConfigured(env)) return json({ error: 'Push is not configured yet (missing VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY secrets).' }, 500);
      return json({ key: env.VAPID_PUBLIC_KEY });
    }

    if (path === '/api/push/subscribe' && method === 'POST') {
      const b = await request.json().catch(() => ({}));
      const sub = b.subscription || {};
      const endpoint = String(sub.endpoint || '');
      if (endpoint.length > 1000 || !pushHostOk(endpoint)) return json({ error: 'This browser\'s push service is not supported.' }, 400);
      await env.USERS.put(await pushKeyFor(endpoint), JSON.stringify({ endpoint, created: new Date().toISOString() }));
      return json({ ok: true });
    }

    if (path === '/api/push/unsubscribe' && method === 'POST') {
      const b = await request.json().catch(() => ({}));
      const endpoint = String(b.endpoint || '');
      if (endpoint) await env.USERS.delete(await pushKeyFor(endpoint));
      return json({ ok: true });
    }

    if (path === '/api/push/test' && method === 'POST') {
      if (!pushConfigured(env)) return json({ error: 'Push is not configured yet.' }, 500);
      const r = await notifyAdmins(env);
      if (!r.sent) return json({ error: r.failed ? 'The push service rejected the notification.' : 'No device is subscribed yet.' }, 400);
      return json({ ok: true, sent: r.sent });
    }

    // Used by the service worker to build the notification text
    if (path === '/api/push/latest' && method === 'GET') {
      const list = await env.USERS.list({ prefix: 'msg:', limit: 1 });
      if (!list.keys.length) return json({ latest: null });
      const m = JSON.parse((await env.USERS.get(list.keys[0].name)) || 'null');
      if (!m) return json({ latest: null });
      return json({ latest: { created: m.created, name: m.name, subject: m.subject, snippet: String(m.message || '').slice(0, 120) } });
    }
    return json({ error: 'Not found' }, 404);
  }

  /* ---- website messages ---- */
  if (path === '/api/messages') {
    // Public: anyone can send a message from the contact form
    if (method === 'POST') {
      if (!env.USERS) return json({ error: 'Messaging is not set up yet. Please call us instead.' }, 500);
      const b = await request.json().catch(() => ({}));
      if (b.website) return json({ ok: true }); // honeypot: bots fill this hidden field
      const clean = (v, n) => String(v || '').trim().slice(0, n);
      const name = clean(b.name, 100);
      const phone = clean(b.phone, 30);
      const email = clean(b.email, 150).toLowerCase();
      const subject = clean(b.subject, 100);
      const message = clean(b.message, 2000);
      if (!name) return json({ error: 'Please enter your name.' }, 400);
      if (!phone && !email) return json({ error: 'Please enter a phone number or email.' }, 400);
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: 'Please enter a valid email.' }, 400);
      if (!message && !subject) return json({ error: 'Please write a message.' }, 400);

      // Simple rate limit: 5 messages per IP per hour
      const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
      const rlKey = 'rl:' + ip + ':' + Math.floor(Date.now() / 3600000);
      const count = parseInt((await env.USERS.get(rlKey)) || '0', 10);
      if (count >= 5) return json({ error: 'Too many messages. Please try again later.' }, 429);
      await env.USERS.put(rlKey, String(count + 1), { expirationTtl: 7200 });

      // Newest first when listed (keys sort alphabetically)
      const id = String(9999999999999 - Date.now()).padStart(13, '0') + '-' + Math.random().toString(36).slice(2, 8);
      await env.USERS.put('msg:' + id, JSON.stringify({ id, name, phone, email, subject, message, created: new Date().toISOString(), read: false }));
      if (ctx && pushConfigured(env)) ctx.waitUntil(notifyAdmins(env).catch(() => {}));
      return json({ ok: true });
    }

    // Everything else: admin only
    const s = await readSession(request, env);
    if (!s || s.role !== 'admin') return json({ error: 'Forbidden' }, 403);
    if (!env.USERS) return json({ error: 'Storage (KV binding USERS) is not set up yet.' }, 500);
    const validId = (id) => /^[0-9]{13}-[a-z0-9]{1,8}$/.test(id);

    if (method === 'GET') {
      const list = await env.USERS.list({ prefix: 'msg:', limit: 200 });
      const messages = (await Promise.all(list.keys.map(async (k) => {
        const raw = await env.USERS.get(k.name);
        return raw ? JSON.parse(raw) : null;
      }))).filter(Boolean);
      return json({ messages, unread: messages.filter((m) => !m.read).length });
    }

    if (method === 'PUT') {
      const b = await request.json().catch(() => ({}));
      const ids = b.all ? (await env.USERS.list({ prefix: 'msg:', limit: 200 })).keys.map((k) => k.name.slice(4)) : [String(b.id || '')];
      for (const id of ids) {
        if (!validId(id)) continue;
        const raw = await env.USERS.get('msg:' + id);
        if (!raw) continue;
        const m = JSON.parse(raw);
        m.read = !!b.read;
        await env.USERS.put('msg:' + id, JSON.stringify(m));
      }
      return json({ ok: true });
    }

    if (method === 'DELETE') {
      const id = String(url.searchParams.get('id') || '');
      if (!validId(id)) return json({ error: 'Invalid message.' }, 400);
      await env.USERS.delete('msg:' + id);
      return json({ ok: true });
    }
  }

  /* ---- student notices (web push) ---- */
  if (path.startsWith('/api/notice')) {
    if (!env.USERS) return json({ error: 'Storage (KV binding USERS) is not set up yet.' }, 500);
    const subKey = async (endpoint) => (await pushKeyFor(endpoint)).replace('push:', 'sub:');

    if (path === '/api/notice' && method === 'GET') {
      return json({ notice: JSON.parse((await env.USERS.get('notice:latest')) || 'null') });
    }
    if (path === '/api/notice/key' && method === 'GET') {
      if (!pushConfigured(env)) return json({ error: 'Notifications are not available yet.' }, 500);
      return json({ key: env.VAPID_PUBLIC_KEY });
    }
    if ((path === '/api/notice/subscribe' || path === '/api/notice/unsubscribe') && method === 'POST') {
      const endpoint = String((await request.json().catch(() => ({}))).endpoint || '');
      if (endpoint.length > 1000 || !pushHostOk(endpoint)) return json({ error: 'This browser\'s push service is not supported.' }, 400);
      if (path.endsWith('/unsubscribe')) await env.USERS.delete(await subKey(endpoint));
      else await env.USERS.put(await subKey(endpoint), JSON.stringify({ endpoint }));
      return json({ ok: true });
    }
    if (path === '/api/notice/send' && method === 'POST') {
      const s = await readSession(request, env);
      if (!s || s.role !== 'admin') return json({ error: 'Forbidden' }, 403);
      if (!pushConfigured(env)) return json({ error: 'Push is not configured yet (missing VAPID secrets).' }, 500);
      const b = await request.json().catch(() => ({}));
      const title = String(b.title || '').trim().slice(0, 80);
      const body = String(b.body || '').trim().slice(0, 200);
      if (!title || !body) return json({ error: 'Write a title and a message.' }, 400);
      if (!b.cursor) await env.USERS.put('notice:latest', JSON.stringify({ title, body, created: new Date().toISOString() }));
      // 40 per request keeps within the Worker's limit on outgoing calls; the page asks for the next batch
      const list = await env.USERS.list({ prefix: 'sub:', cursor: b.cursor || undefined, limit: 40 });
      let sent = 0;
      await Promise.all(list.keys.map(async (k) => {
        try {
          const raw = await env.USERS.get(k.name);
          if (!raw) return;
          const status = await sendPush(env, JSON.parse(raw));
          if (status === 404 || status === 410) await env.USERS.delete(k.name);
          else if (status >= 200 && status < 300) sent++;
        } catch (e) { /* skip this device */ }
      }));
      return json({ sent, cursor: list.list_complete ? null : list.cursor });
    }
    return json({ error: 'Not found' }, 404);
  }

  /* ---- attendance and results (D1) ---- */
  if (['/api/attendance', '/api/results', '/api/results/sheet', '/api/my'].includes(path)) {
    const s = await readSession(request, env);
    const need = path === '/api/my' ? 'student' : 'admin';
    if (!s || s.role !== need) return json({ error: 'Forbidden' }, 403);
    if (!env.DB) return json({ error: 'Database (D1 binding DB) is not set up yet.' }, 500);
    const q = (sql, ...args) => env.DB.prepare(sql).bind(...args);
    await env.DB.batch(TABLES.map((t) => env.DB.prepare(t)));
    const isDate = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d);

    if (path === '/api/my' && method === 'GET') {
      const a = await q('SELECT class_date, present FROM attendance WHERE student_email = ? ORDER BY class_date DESC', s.email).all();
      const r = await q('SELECT exam_name, subject, marks, full_marks, exam_date FROM results WHERE student_email = ? ORDER BY exam_date DESC, id DESC', s.email).all();
      return json({ name: s.name, attendance: a.results, results: r.results });
    }
    if (path === '/api/attendance' && method === 'GET') {
      const r = await q('SELECT student_email, present FROM attendance WHERE class_date = ?', url.searchParams.get('date') || '').all();
      return json({ marks: r.results });
    }
    if (path === '/api/attendance' && method === 'POST') {
      const b = await request.json().catch(() => ({}));
      const date = String(b.date || '');
      const marks = Array.isArray(b.marks) ? b.marks.slice(0, 500) : [];
      if (!isDate(date) || !marks.length) return json({ error: 'Choose a date and mark at least one student.' }, 400);
      const rows = JSON.stringify(marks.map((m) => ({ e: String(m.email || '').toLowerCase(), p: m.present ? 1 : 0 })));
      await q(`INSERT INTO attendance (student_email, class_date, present)
        SELECT json_extract(value, '$.e'), ?, json_extract(value, '$.p') FROM json_each(?) WHERE true
        ON CONFLICT (student_email, class_date) DO UPDATE SET present = excluded.present`, date, rows).run();
      return json({ ok: true });
    }
    if (path === '/api/results/sheet' && method === 'POST') {
      const b = await request.json().catch(() => ({}));
      const exam = String(b.exam || '').trim().slice(0, 100), full = Number(b.full), date = String(b.date || '');
      const list = Array.isArray(b.rows) ? b.rows.slice(0, 5000) : [];
      if (!exam || !isDate(date) || !(full > 0) || !list.length) return json({ error: 'Fill in the exam, full marks, date and at least one mark.' }, 400);
      const clean = list.map((r) => ({ e: String(r.email || '').toLowerCase(), s: String(r.subject || '').trim().slice(0, 100), m: Number(r.marks) }));
      if (clean.some((r) => !r.e || !r.s || !(r.m >= 0 && r.m <= full))) return json({ error: 'Marks must be between 0 and full marks.' }, 400);
      const rows = JSON.stringify(clean);
      // Saving the same student, exam and subject again replaces the old mark
      await env.DB.batch([
        q(`DELETE FROM results WHERE exam_name = ? AND (student_email, subject) IN
          (SELECT json_extract(value, '$.e'), json_extract(value, '$.s') FROM json_each(?))`, exam, rows),
        q(`INSERT INTO results (student_email, exam_name, subject, marks, full_marks, exam_date)
          SELECT json_extract(value, '$.e'), ?, json_extract(value, '$.s'), json_extract(value, '$.m'), ?, ? FROM json_each(?)`, exam, full, date, rows),
      ]);
      return json({ ok: true, saved: clean.length });
    }
    if (path === '/api/results' && method === 'GET') {
      const exam = url.searchParams.get('exam');
      const r = exam ? await q('SELECT * FROM results WHERE exam_name = ?', exam).all()
        : await q('SELECT * FROM results ORDER BY id DESC LIMIT 100').all();
      return json({ results: r.results });
    }
    if (path === '/api/results' && method === 'POST') {
      const b = await request.json().catch(() => ({}));
      const email = String(b.email || '').toLowerCase();
      const exam = String(b.exam || '').trim().slice(0, 100);
      const subject = String(b.subject || '').trim().slice(0, 100);
      const marks = Number(b.marks), full = Number(b.full), date = String(b.date || '');
      if (!email || !exam || !subject || !isDate(date)) return json({ error: 'Fill in every field.' }, 400);
      if (String(b.marks).trim() === '' || !(full > 0) || !(marks >= 0 && marks <= full)) return json({ error: 'Marks must be between 0 and full marks.' }, 400);
      await q('INSERT INTO results (student_email, exam_name, subject, marks, full_marks, exam_date) VALUES (?, ?, ?, ?, ?, ?)', email, exam, subject, marks, full, date).run();
      return json({ ok: true });
    }
    if (path === '/api/results' && method === 'DELETE') {
      await q('DELETE FROM results WHERE id = ?', Number(url.searchParams.get('id'))).run();
      return json({ ok: true });
    }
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
      // Remove their records too, so a reused email does not inherit them
      if (env.DB) {
        try {
          await env.DB.batch(['attendance', 'results', 'fees'].map((t) => env.DB.prepare(`DELETE FROM ${t} WHERE student_email = ?`).bind(email)));
        } catch (e) { /* tables not created yet */ }
      }
      await env.USERS.delete('user:' + email);
      return json({ ok: true });
    }
  }

  return json({ error: 'Not found' }, 404);
}

/* ---------- entry ---------- */
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname.startsWith('/api/')) {
      try {
        return await handleApi(request, env, url, ctx);
      } catch (e) {
        // Show database errors so they can be fixed; hide everything else
        const msg = String((e && e.message) || '');
        return json({ error: msg.startsWith('D1_') ? 'Database error: ' + msg : 'Server error' }, 500);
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
