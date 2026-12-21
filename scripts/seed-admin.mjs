// Creates the admin account (or resets its password). The password is NOT stored in the code.
//
//   node scripts/seed-admin.mjs you@example.com
//   (it asks for the password)   or:   ADMIN_PASSWORD="your-password" node scripts/seed-admin.mjs you@example.com
//
// It writes .seed-admin.sql. Then run ONE of:
//   npx wrangler d1 execute mentorshub-db --remote --file=.seed-admin.sql    (live website)
//   npx wrangler d1 execute mentorshub-db --local  --file=.seed-admin.sql    (your computer)
// Delete .seed-admin.sql afterwards.
import { pbkdf2Sync, randomBytes, randomUUID } from "node:crypto";
import { writeFileSync } from "node:fs";
import readline from "node:readline/promises";

const email = (process.argv[2] || "").trim().toLowerCase();
if (!email.includes("@")) {
  console.error("Usage: node scripts/seed-admin.mjs admin@example.com");
  process.exit(1);
}

let password = process.env.ADMIN_PASSWORD;
if (!password) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  password = await rl.question("New admin password (min 8 characters): ");
  rl.close();
}
if (!password || password.length < 8) {
  console.error("Password must be at least 8 characters.");
  process.exit(1);
}

// Same format as worker/lib.js: pbkdf2$iterations$salt$hash (base64url)
const ITER = 100000;
const salt = randomBytes(16);
const hash = pbkdf2Sync(password, salt, ITER, 32, "sha256");
const stored = `pbkdf2$${ITER}$${salt.toString("base64url")}$${hash.toString("base64url")}`;
const now = new Date().toISOString();
const q = (s) => `'${String(s).replace(/'/g, "''")}'`;

writeFileSync(
  ".seed-admin.sql",
  `INSERT INTO admins(id, email, password_hash, created_at, updated_at) VALUES(${q(randomUUID())}, ${q(email)}, ${q(stored)}, ${q(now)}, ${q(now)})
ON CONFLICT(email) DO UPDATE SET password_hash = excluded.password_hash, updated_at = excluded.updated_at;
`
);
console.log("Written: .seed-admin.sql  (run it with wrangler d1 execute, then delete the file)");
