// Attendance and payments (for students and teachers).
import { route, assertOwnId } from "../router.js";
import { json, fail, nowIso, newId, upper, str, money, reqDay, todayDhaka, monthRange, dayOut, recordOut } from "../lib.js";

const TYPES = ["student", "teacher"];
const typeOf = (v) => {
  if (!TYPES.includes(v)) fail(400, "userType must be student or teacher");
  return v;
};

/** The person must exist in the database. */
async function assertPersonExists(db, userId, userType) {
  const sql = userType === "student" ? "SELECT 1 FROM students WHERE student_id = ?" : "SELECT 1 FROM teachers WHERE teacher_id = ?";
  if (!(await db.prepare(sql).bind(userId).first())) fail(404, "User ID not found in database");
}

// ---------- attendance ----------
route("POST", "/attendance", async (c) => {
  const b = await c.body();
  const userId = upper(b.userId);
  if (!userId) fail(400, "User ID is required");
  const userType = typeOf(b.userType);
  const status = b.status === "absent" ? "absent" : "present";
  const date = reqDay(b.date);
  await assertPersonExists(c.db, userId, userType);

  const t = nowIso();
  await c.db
    .prepare(
      `INSERT INTO attendance(id, user_id, user_type, date, status, created_at, updated_at) VALUES(?,?,?,?,?,?,?)
       ON CONFLICT(user_id, date) DO UPDATE SET status = excluded.status, user_type = excluded.user_type, updated_at = excluded.updated_at`
    )
    .bind(newId(), userId, userType, date, status, t, t)
    .run();
  const record = await c.db.prepare("SELECT * FROM attendance WHERE user_id = ? AND date = ?").bind(userId, date).first();
  return json({ message: "Attendance marked successfully", record: recordOut(record) });
}, ["admin"]);

route("GET", "/attendance/history", async (c) => {
  const userId = upper(c.query.get("userId"));
  if (!userId) fail(400, "User ID is required");
  if (c.user.role !== "admin") assertOwnId(c.user, userId, c.user.role);
  const rows = (await c.db.prepare("SELECT * FROM attendance WHERE user_id = ? ORDER BY date DESC").bind(userId).all()).results;
  return json(rows.map(recordOut));
}, "any");

route("GET", "/attendance/today", async (c) => {
  const userType = c.query.get("userType");
  const rows = userType
    ? (await c.db.prepare("SELECT * FROM attendance WHERE date = ? AND user_type = ? ORDER BY created_at DESC").bind(todayDhaka(), typeOf(userType)).all()).results
    : (await c.db.prepare("SELECT * FROM attendance WHERE date = ? ORDER BY created_at DESC").bind(todayDhaka()).all()).results;
  return json(rows.map(recordOut));
}, ["admin"]);

// ---------- payments ----------
route("POST", "/payments", async (c) => {
  const b = await c.body();
  const userId = upper(b.userId);
  if (!userId) fail(400, "User ID is required");
  const userType = typeOf(b.userType);
  const amount = money(b.amount);
  const date = reqDay(b.date);
  await assertPersonExists(c.db, userId, userType);

  const id = newId(), t = nowIso();
  await c.db
    .prepare("INSERT INTO payments(id, user_id, user_type, date, amount, comment, created_at, updated_at) VALUES(?,?,?,?,?,?,?,?)")
    .bind(id, userId, userType, date, amount, str(b.comment, 500), t, t)
    .run();
  const payment = await c.db.prepare("SELECT * FROM payments WHERE id = ?").bind(id).first();
  return json({ message: "Payment added successfully", payment: recordOut(payment) }, 201);
}, ["admin"]);

route("GET", "/payments/history", async (c) => {
  const userId = upper(c.query.get("userId"));
  if (!userId) fail(400, "User ID is required");
  if (c.user.role !== "admin") assertOwnId(c.user, userId, c.user.role);
  const rows = (await c.db.prepare("SELECT * FROM payments WHERE user_id = ? ORDER BY date DESC, created_at DESC").bind(userId).all()).results;
  return json(rows.map(recordOut));
}, "any");

// Totals for this month and last month
route("GET", "/payments/summary", async (c) => {
  const userType = c.query.get("userType");
  if (!TYPES.includes(userType)) fail(400, "Valid userType (student or teacher) is required");
  const sum = async ({ start, end }) => {
    const r = await c.db
      .prepare("SELECT COALESCE(SUM(amount),0) AS totalAmount, COUNT(*) AS count FROM payments WHERE user_type = ? AND date >= ? AND date <= ?")
      .bind(userType, start, end)
      .first();
    return { totalAmount: r.totalAmount, count: r.count, start: dayOut(start), end: dayOut(end) };
  };
  return json({ userType, currentMonth: await sum(monthRange(0)), previousMonth: await sum(monthRange(-1)) });
}, ["admin"]);
