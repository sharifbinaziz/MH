# MentorsHub on Cloudflare

The MentorsHub coaching-center system (admin, teachers, students), rebuilt in the same style as the Bagdad Bread Factory site:
**one Cloudflare Worker** serves the website and the API, and the data lives in **Cloudflare D1** (SQLite).
No MongoDB, no Express server, no Vercel, no Render.

```
mentorshub-cloudflare/
  wrangler.jsonc          Cloudflare settings (Worker, website files, D1 database, daily cron)
  worker/
    index.js              entry point: /api/* -> API, everything else -> website; daily cleanup
    router.js             tiny router + role check (who may call which endpoint)
    lib.js                passwords, tokens, login lock, dates, data shapes
    routes/auth.js        admin / student / teacher login, refresh, logout
    routes/people.js      students and teachers
    routes/records.js     attendance and payments
    routes/classes.js     batches, courses, tests, marks, notices, teacher class payments
  migrations/0001_init.sql   database tables
  scripts/seed-admin.mjs     creates the admin / resets the admin password
  frontend/               the React app (your old pages, with small fixes)
  tests/api_test.py       83 automatic API checks
```

The API paths and JSON are the same as the old backend (`/api/students`, `/api/class/batches`, ...), so the React pages work as before.

---

## 1. Run it on your computer

You need Node.js 20 or newer.

```bash
npm install
npm --prefix frontend install

copy .dev.vars.example .dev.vars        # (Mac/Linux: cp)  then put a long random text in JWT_SECRET
npm run db:migrate:local                # creates the local database
npm run admin:seed -- you@example.com   # asks for the admin password (min 8 characters), writes .seed-admin.sql
npx wrangler d1 execute mentorshub-db --local --file=.seed-admin.sql
del .seed-admin.sql                     # (Mac/Linux: rm)

npm run dev:api     # terminal 1: Worker + database on http://localhost:8787
npm run dev:web     # terminal 2: React site on http://localhost:5173  (it forwards /api to the Worker)
```

Open http://localhost:5173 and log in. The admin logs in at `/login` (choose Admin).

A random secret: `node -e "console.log(crypto.randomBytes(48).toString('base64url'))"`

## 2. Put it online (Cloudflare)

```bash
npx wrangler login
npx wrangler d1 create mentorshub-db
```
Copy the `database_id` it prints into `wrangler.jsonc` (replace `PASTE-YOUR-DATABASE-ID-HERE`). Then:

```bash
npm run db:migrate                       # creates the tables on the live database
npx wrangler secret put JWT_SECRET       # paste a long random text (not the same as on your computer)
npm run admin:seed -- you@example.com
npx wrangler d1 execute mentorshub-db --remote --file=.seed-admin.sql
del .seed-admin.sql
npm run deploy                           # builds the React site and publishes everything
```

You get an address like `https://mentorshub.<your-account>.workers.dev`. Add your own domain in the Cloudflare dashboard:
Workers & Pages > mentorshub > Settings > Domains & Routes.

**Deploy from GitHub instead:** Workers & Pages > Create > connect the repo. Build command `npm run build`, deploy command `npx wrangler deploy`.
After that, every push to GitHub updates the site. (Run `npm run db:migrate` yourself when you add a new migration.)

## 3. Maintenance

| Task | How |
|---|---|
| Back up the data | `npx wrangler d1 export mentorshub-db --remote --output=backup.sql` (do this regularly; keep the file somewhere safe) |
| Look at the data | `npx wrangler d1 execute mentorshub-db --remote --command "SELECT * FROM students LIMIT 10"` or Cloudflare dashboard > Storage & Databases > D1 |
| Change a table | add a new file `migrations/0002_something.sql`, then `npm run db:migrate:local` to try it and `npm run db:migrate` for the live site. Never edit `0001_init.sql` after it is live. |
| New API endpoint | add a `route(...)` in a file under `worker/routes/` (the last argument says who may use it: `["admin"]`, `["admin","teacher"]`, `"any"`, `"public"`) |
| New page | add the page in `frontend/src/pages/` and its path in `frontend/src/app/router.jsx` |
| Forgot admin password | `npm run admin:seed -- you@example.com` again (same email = password reset), run the SQL file, delete it |
| See errors | `npx wrangler tail` (live log of the Worker) |
| Change how long attendance is kept | `ATTENDANCE_KEEP_DAYS` in `wrangler.jsonc` (default 35, same as the old system). The daily job at 03:00 Bangladesh time deletes older records. Export first if you need long history. |
| Update packages | `npm outdated`, update, run `tests/api_test.py` and open the site |
| Check everything still works | start `npm run dev:api` on a fresh local database and run `python3 tests/api_test.py` |

## 4. What changed compared with the old MentorsHub

**Security (these were open problems in the old backend)**
- Every API endpoint now needs a login, and each role only gets its own data:
  admin = everything; teacher = own courses, tests, marks, own attendance/payments/class history; student = own attendance, payments, results, notices.
- Passwords are hashed with PBKDF2 (the strong method Workers supports). Hashes are never sent to the browser. (The old create-student reply included the hash.)
- The admin email/password is no longer written in the code. You choose it with `admin:seed`.
- Login lock: 8 wrong tries for the same ID from the same network = 10 minutes wait.
- Access token lives 30 minutes and is renewed automatically with a 7-day refresh token. Logout and deactivating a user really end their sessions. (Before, the refresh code existed but was never connected, so users were thrown out after 15 minutes.)
- The student/teacher "isActive" switch now works: inactive people cannot log in.
- No CORS needed: website and API are on the same address.

**Behaviour**
- Passwords need at least 6 characters (admin: 8).
- Student/teacher ID is saved in UPPERCASE; login ignores case. If an admin changes an ID, the old attendance and payment records move to the new ID automatically.
- Deleting a batch also deletes its courses, tests, results and notices (the old code left them behind).
- Marks can only be saved for students who are in the course's batch. Empty boxes are skipped instead of causing an error.
- Dates use Bangladesh time. (Before, "today" was UTC, so between 12:00 am and 6:00 am it showed yesterday.)
- Search escapes `%` and `_` and returns at most 200 people.

**Frontend fixes**
- `AdminLogin.jsx` saved the token under a different name than the route guard read, so the `/login/admin` page could never open the dashboard. Fixed.
- One token name (`accessToken`) everywhere, automatic token renewal, logout calls the server.
- `vercel.json` removed (not needed; the Worker sends unknown paths to the React app).

## 5. Not included / next steps

- **Old data:** the MongoDB data is **not** copied automatically. If the old system has real students and payments, export them from MongoDB and import them into D1 (a one-time script; students and teachers need a new password because the old bcrypt hashes are not accepted here — or tell me and I will write the import script with a "reset password" step).
- Turnstile ("verify you are human") on the login form, like on the Bagdad site, can be added later. The login lock already protects against password guessing.
- The React bundle is one big file (about 600 kB). It works fine; code splitting is an optional improvement.
