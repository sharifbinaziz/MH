// Class management: batches, courses, tests, marks, notices, teacher class payments.
// Admin can do everything. A teacher can work only with their own courses. A student can only read their own results and notices.
import { route, assertOwnId } from "../router.js";
import { json, fail, nowIso, newId, str, req, upper, money, reqDay, dayIn, dayOut, studentOut } from "../lib.js";

// ---------- shapes (same fields as the old API) ----------
const batchOut = (r, students = []) => ({
  _id: r.id, name: r.name, batchId: r.batch_id, comment: r.comment || "", students, createdAt: r.created_at, updatedAt: r.updated_at,
});
const courseOut = (r, extra = {}) => ({
  _id: r.id, name: r.name, courseId: r.course_id, comment: r.comment || "",
  batch: "batch" in extra ? extra.batch : r.batch_id,
  teacher: "teacher" in extra ? extra.teacher : r.teacher_id,
  createdAt: r.created_at, updatedAt: r.updated_at,
});
const testOut = (r, course) => ({
  _id: r.id, name: r.name, date: dayOut(r.date), comment: r.comment || "", course: course ?? r.course_id,
  totalMarks: r.total_marks, createdAt: r.created_at, updatedAt: r.updated_at,
});
const noticeOut = (r, batch) => ({
  _id: r.id, title: r.title, content: r.content, date: dayOut(r.date), batch: batch ?? r.batch_id, createdAt: r.created_at, updatedAt: r.updated_at,
});
const classPayOut = (r) => ({
  _id: r.id, teacherId: r.teacher_id, amount: r.amount, date: dayOut(r.date), comment: r.comment || "", createdAt: r.created_at, updatedAt: r.updated_at,
});

// ---------- lookups ----------
const one = (db, sql, ...args) => db.prepare(sql).bind(...args).first();
const all = async (db, sql, ...args) => (await db.prepare(sql).bind(...args).all()).results;
const teacherRef = (r) => (r.t_id ? { _id: r.t_id, name: r.t_name, teacherId: r.t_login } : null);
const COURSE_WITH_TEACHER =
  "SELECT c.*, t.id AS t_id, t.name AS t_name, t.teacher_id AS t_login FROM courses c LEFT JOIN teachers t ON t.id = c.teacher_id";

async function mustCourse(db, id) {
  const c = await one(db, "SELECT * FROM courses WHERE id = ?", id);
  if (!c) fail(404, "Course not found");
  return c;
}
/** Admin: any course. Teacher: only the courses assigned to them. */
function assertCourseAccess(user, course) {
  if (user.role === "admin") return;
  if (user.role === "teacher" && course.teacher_id === user.id) return;
  fail(403, "Access denied");
}
async function mustTest(db, id) {
  const t = await one(db, "SELECT * FROM tests WHERE id = ?", id);
  if (!t) fail(404, "Test not found");
  return t;
}
async function teacherByLogin(db, teacherId) {
  return one(db, "SELECT * FROM teachers WHERE teacher_id = ?", upper(teacherId));
}
async function studentIdsOfBatch(db, batchDbId) {
  return (await all(db, "SELECT student_id FROM batch_students WHERE batch_id = ?", batchDbId)).map((r) => r.student_id);
}
const dupMessage = (e, label) => {
  if (String(e.message).includes("UNIQUE")) fail(400, `${label} already exists`);
  throw e;
};

// ================= Batches (admin) =================
route("POST", "/class/batches", async (c) => {
  const b = await c.body();
  const id = newId(), t = nowIso();
  try {
    await c.db.prepare("INSERT INTO batches(id, name, batch_id, comment, created_at, updated_at) VALUES(?,?,?,?,?,?)")
      .bind(id, req(b.name, "Name"), upper(req(b.batchId, "Batch ID", 50)), str(b.comment, 500), t, t).run();
  } catch (e) { dupMessage(e, "Batch ID"); }
  return json(batchOut(await one(c.db, "SELECT * FROM batches WHERE id = ?", id)), 201);
}, ["admin"]);

route("GET", "/class/batches", async (c) => {
  const batches = await all(c.db, "SELECT * FROM batches ORDER BY created_at DESC");
  const links = await all(c.db, "SELECT batch_id, student_id FROM batch_students");
  const byBatch = {};
  for (const l of links) (byBatch[l.batch_id] ||= []).push(l.student_id);
  return json(batches.map((b) => batchOut(b, byBatch[b.id] || [])));
}, ["admin"]);

route("GET", "/class/batches/:id", async (c) => {
  const b = await one(c.db, "SELECT * FROM batches WHERE id = ?", c.params.id);
  if (!b) fail(404, "Batch not found");
  const students = await all(c.db, "SELECT s.* FROM students s JOIN batch_students bs ON bs.student_id = s.id WHERE bs.batch_id = ? ORDER BY s.name", b.id);
  return json(batchOut(b, students.map(studentOut)));
}, ["admin"]);

route("POST", "/class/batches/:batchId/students", async (c) => {
  const b = await c.body();
  const batch = await one(c.db, "SELECT * FROM batches WHERE id = ?", c.params.batchId);
  if (!batch) fail(404, "Batch not found");
  if (!Array.isArray(b.studentIds) || b.studentIds.length > 500) fail(400, "studentIds must be a list (max 500)");
  // Only real students are added; students already in the batch are skipped
  const stmts = b.studentIds.map((sid) =>
    c.db.prepare("INSERT OR IGNORE INTO batch_students(batch_id, student_id) SELECT ?, id FROM students WHERE id = ?").bind(batch.id, String(sid)));
  if (stmts.length) await c.db.batch(stmts);
  return json({ message: "Students added successfully", batch: batchOut(batch, await studentIdsOfBatch(c.db, batch.id)) });
}, ["admin"]);

// Deleting a batch also deletes its courses, tests, results and notices (database cascade)
route("DELETE", "/class/batches/:id", async (c) => {
  await c.db.prepare("DELETE FROM batches WHERE id = ?").bind(c.params.id).run();
  return json({ message: "Batch deleted" });
}, ["admin"]);

// ================= Courses =================
route("POST", "/class/courses", async (c) => {
  const b = await c.body();
  const batch = await one(c.db, "SELECT id FROM batches WHERE id = ?", String(b.batchId || ""));
  if (!batch) fail(400, "Batch not found");
  const teacher = b.teacherId ? await teacherByLogin(c.db, b.teacherId) : null;
  const id = newId(), t = nowIso();
  try {
    await c.db.prepare("INSERT INTO courses(id, name, course_id, comment, batch_id, teacher_id, created_at, updated_at) VALUES(?,?,?,?,?,?,?,?)")
      .bind(id, req(b.name, "Name"), upper(req(b.courseId, "Course ID", 50)), str(b.comment, 500), batch.id, teacher ? teacher.id : null, t, t).run();
  } catch (e) { dupMessage(e, "Course ID"); }
  return json(courseOut(await one(c.db, "SELECT * FROM courses WHERE id = ?", id)), 201);
}, ["admin"]);

route("GET", "/class/courses/batch/:batchId", async (c) => {
  const rows = await all(c.db, `${COURSE_WITH_TEACHER} WHERE c.batch_id = ? ORDER BY c.created_at`, c.params.batchId);
  return json(rows.map((r) => courseOut(r, { teacher: teacherRef(r) })));
}, ["admin"]);

route("GET", "/class/courses/teacher/:teacherId", async (c) => {
  assertOwnId(c.user, c.params.teacherId, "teacher");
  const teacher = await teacherByLogin(c.db, c.params.teacherId);
  if (!teacher) fail(404, "Teacher not found");
  const rows = await all(c.db,
    "SELECT c.*, b.id AS b_id, b.name AS b_name, b.batch_id AS b_login FROM courses c JOIN batches b ON b.id = c.batch_id WHERE c.teacher_id = ? ORDER BY c.created_at", teacher.id);
  return json(rows.map((r) => courseOut(r, { batch: { _id: r.b_id, name: r.b_name, batchId: r.b_login } })));
}, ["admin", "teacher"]);

route("GET", "/class/courses/:id", async (c) => {
  const r = await one(c.db, `${COURSE_WITH_TEACHER} WHERE c.id = ?`, c.params.id);
  if (!r) fail(404, "Course not found");
  assertCourseAccess(c.user, r);
  const batch = await one(c.db, "SELECT id, name FROM batches WHERE id = ?", r.batch_id);
  return json(courseOut(r, { teacher: teacherRef(r), batch: batch ? { _id: batch.id, name: batch.name } : null }));
}, ["admin", "teacher"]);

route("PUT", "/class/courses/:id", async (c) => {
  const b = await c.body();
  const cur = await mustCourse(c.db, c.params.id);
  const name = b.name !== undefined ? req(b.name, "Name") : cur.name;
  const comment = b.comment !== undefined ? str(b.comment, 500) : cur.comment;
  let teacherDbId = cur.teacher_id;
  if (b.teacherId === "") teacherDbId = null; // cleared on purpose
  else if (b.teacherId) {
    const t = await teacherByLogin(c.db, b.teacherId);
    if (t) teacherDbId = t.id;
  }
  await c.db.prepare("UPDATE courses SET name = ?, comment = ?, teacher_id = ?, updated_at = ? WHERE id = ?").bind(name, comment, teacherDbId, nowIso(), cur.id).run();
  const r = await one(c.db, `${COURSE_WITH_TEACHER} WHERE c.id = ?`, cur.id);
  return json(courseOut(r, { teacher: teacherRef(r) }));
}, ["admin"]);

route("DELETE", "/class/courses/:id", async (c) => {
  await c.db.prepare("DELETE FROM courses WHERE id = ?").bind(c.params.id).run();
  return json({ message: "Course deleted" });
}, ["admin"]);

// ================= Tests =================
route("POST", "/class/tests", async (c) => {
  const b = await c.body();
  const course = await mustCourse(c.db, String(b.courseId || ""));
  assertCourseAccess(c.user, course);
  const total = b.totalMarks === undefined || b.totalMarks === "" ? 100 : money(b.totalMarks, "Total marks");
  const id = newId(), t = nowIso();
  await c.db.prepare("INSERT INTO tests(id, name, date, comment, course_id, total_marks, created_at, updated_at) VALUES(?,?,?,?,?,?,?,?)")
    .bind(id, req(b.name, "Name"), reqDay(b.date), str(b.comment, 500), course.id, total, t, t).run();
  return json(testOut(await mustTest(c.db, id)), 201);
}, ["admin", "teacher"]);

route("GET", "/class/tests/course/:courseId", async (c) => {
  const course = await mustCourse(c.db, c.params.courseId);
  assertCourseAccess(c.user, course);
  const rows = await all(c.db, "SELECT * FROM tests WHERE course_id = ? ORDER BY date DESC, created_at DESC", course.id);
  return json(rows.map((r) => testOut(r)));
}, ["admin", "teacher"]);

// Test + the students of its batch + marks saved so far
route("GET", "/class/tests/:id", async (c) => {
  const test = await mustTest(c.db, c.params.id);
  const course = await mustCourse(c.db, test.course_id);
  assertCourseAccess(c.user, course);
  const students = await all(c.db, "SELECT s.id, s.name, s.student_id FROM students s JOIN batch_students bs ON bs.student_id = s.id WHERE bs.batch_id = ? ORDER BY s.name", course.batch_id);
  const results = await all(c.db, "SELECT * FROM results WHERE test_id = ?", test.id);
  return json({
    test: testOut(test, courseOut(course)),
    students: students.map((s) => ({ _id: s.id, name: s.name, studentId: s.student_id })),
    results: results.map((r) => ({ _id: r.id, test: r.test_id, student: r.student_id, marks: r.marks, createdAt: r.created_at, updatedAt: r.updated_at })),
  });
}, ["admin", "teacher"]);

route("PUT", "/class/tests/:id", async (c) => {
  const b = await c.body();
  const test = await mustTest(c.db, c.params.id);
  assertCourseAccess(c.user, await mustCourse(c.db, test.course_id));
  const name = b.name !== undefined ? req(b.name, "Name") : test.name;
  const date = b.date !== undefined ? reqDay(b.date) : test.date;
  const comment = b.comment !== undefined ? str(b.comment, 500) : test.comment;
  const total = b.totalMarks !== undefined ? money(b.totalMarks, "Total marks") : test.total_marks;
  await c.db.prepare("UPDATE tests SET name = ?, date = ?, comment = ?, total_marks = ?, updated_at = ? WHERE id = ?").bind(name, date, comment, total, nowIso(), test.id).run();
  return json(testOut(await mustTest(c.db, test.id)));
}, ["admin", "teacher"]);

route("DELETE", "/class/tests/:id", async (c) => {
  const test = await mustTest(c.db, c.params.id);
  assertCourseAccess(c.user, await mustCourse(c.db, test.course_id));
  await c.db.prepare("DELETE FROM tests WHERE id = ?").bind(test.id).run(); // results are removed with it
  return json({ message: "Test and results deleted" });
}, ["admin", "teacher"]);

// ================= Marks =================
route("POST", "/class/marks", async (c) => {
  const b = await c.body();
  const test = await mustTest(c.db, String(b.testId || ""));
  const course = await mustCourse(c.db, test.course_id);
  assertCourseAccess(c.user, course);
  if (!Array.isArray(b.marksData) || b.marksData.length > 500) fail(400, "marksData must be a list (max 500)");

  const members = new Set(await studentIdsOfBatch(c.db, course.batch_id));
  const t = nowIso();
  const stmts = [];
  for (const item of b.marksData) {
    if (item.marks === "" || item.marks === null || item.marks === undefined) continue; // empty box = nothing to save
    const marks = Number(item.marks);
    if (!Number.isFinite(marks) || marks < 0) fail(400, "Marks must be a number (0 or more)");
    if (!members.has(String(item.studentId))) fail(400, "A student in the list is not in this batch");
    stmts.push(c.db.prepare(
      `INSERT INTO results(id, test_id, student_id, marks, created_at, updated_at) VALUES(?,?,?,?,?,?)
       ON CONFLICT(test_id, student_id) DO UPDATE SET marks = excluded.marks, updated_at = excluded.updated_at`)
      .bind(newId(), test.id, String(item.studentId), marks, t, t));
  }
  if (stmts.length) await c.db.batch(stmts);
  return json({ message: "Marks updated successfully" });
}, ["admin", "teacher"]);

route("GET", "/class/results/student/:studentId", async (c) => {
  assertOwnId(c.user, c.params.studentId, "student");
  const s = await one(c.db, "SELECT id FROM students WHERE student_id = ?", upper(c.params.studentId));
  if (!s) fail(404, "Student not found");
  const rows = await all(c.db,
    `SELECT r.*, t.name AS t_name, t.date AS t_date, t.comment AS t_comment, t.total_marks AS t_total, t.created_at AS t_created, t.updated_at AS t_updated,
            c.id AS c_id, c.name AS c_name, c.course_id AS c_login
       FROM results r JOIN tests t ON t.id = r.test_id JOIN courses c ON c.id = t.course_id
      WHERE r.student_id = ? ORDER BY r.created_at DESC`, s.id);
  return json(rows.map((r) => ({
    _id: r.id, student: r.student_id, marks: r.marks, createdAt: r.created_at, updatedAt: r.updated_at,
    test: {
      _id: r.test_id, name: r.t_name, date: dayOut(r.t_date), comment: r.t_comment || "", totalMarks: r.t_total,
      course: { _id: r.c_id, name: r.c_name, courseId: r.c_login }, createdAt: r.t_created, updatedAt: r.t_updated,
    },
  })));
}, ["admin", "student"]);

// ================= Notices =================
route("POST", "/class/notices", async (c) => {
  const b = await c.body();
  const batch = await one(c.db, "SELECT id FROM batches WHERE id = ?", String(b.batchId || ""));
  if (!batch) fail(400, "Batch not found");
  const id = newId(), t = nowIso();
  await c.db.prepare("INSERT INTO notices(id, title, content, date, batch_id, created_at, updated_at) VALUES(?,?,?,?,?,?,?)")
    .bind(id, req(b.title, "Title"), req(b.content, "Content", 5000), t, batch.id, t, t).run();
  return json(noticeOut(await one(c.db, "SELECT * FROM notices WHERE id = ?", id)), 201);
}, ["admin"]);

route("GET", "/class/notices/batch/:batchId", async (c) => {
  const rows = await all(c.db, "SELECT * FROM notices WHERE batch_id = ? ORDER BY created_at DESC", c.params.batchId);
  return json(rows.map((r) => noticeOut(r)));
}, ["admin"]);

route("GET", "/class/notices/student/:studentId", async (c) => {
  assertOwnId(c.user, c.params.studentId, "student");
  const s = await one(c.db, "SELECT id FROM students WHERE student_id = ?", upper(c.params.studentId));
  if (!s) fail(404, "Student not found");
  const rows = await all(c.db,
    `SELECT n.*, b.name AS b_name FROM notices n JOIN batch_students bs ON bs.batch_id = n.batch_id JOIN batches b ON b.id = n.batch_id
      WHERE bs.student_id = ? ORDER BY n.created_at DESC`, s.id);
  return json(rows.map((r) => noticeOut(r, { _id: r.batch_id, name: r.b_name })));
}, ["admin", "student"]);

route("PUT", "/class/notices/:id", async (c) => {
  const b = await c.body();
  const cur = await one(c.db, "SELECT * FROM notices WHERE id = ?", c.params.id);
  if (!cur) fail(404, "Notice not found");
  const title = b.title !== undefined ? req(b.title, "Title") : cur.title;
  const content = b.content !== undefined ? req(b.content, "Content", 5000) : cur.content;
  await c.db.prepare("UPDATE notices SET title = ?, content = ?, updated_at = ? WHERE id = ?").bind(title, content, nowIso(), cur.id).run();
  return json(noticeOut(await one(c.db, "SELECT * FROM notices WHERE id = ?", cur.id)));
}, ["admin"]);

route("DELETE", "/class/notices/:id", async (c) => {
  await c.db.prepare("DELETE FROM notices WHERE id = ?").bind(c.params.id).run();
  return json({ message: "Notice deleted" });
}, ["admin"]);

// ================= Teacher class payments (admin writes, the teacher can read their own) =================
route("POST", "/class/teacher-class", async (c) => {
  const b = await c.body();
  if (!b.teacherId || b.amount === undefined || b.amount === "" || !b.date) fail(400, "teacherId, amount and date are required");
  const teacher = await teacherByLogin(c.db, b.teacherId);
  if (!teacher) fail(404, "Teacher ID not found in database");
  const id = newId(), t = nowIso();
  await c.db.prepare("INSERT INTO teacher_class_payments(id, teacher_id, amount, date, comment, created_at, updated_at) VALUES(?,?,?,?,?,?,?)")
    .bind(id, teacher.teacher_id, money(b.amount), reqDay(b.date), str(b.comment, 500), t, t).run();
  const record = await one(c.db, "SELECT * FROM teacher_class_payments WHERE id = ?", id);
  return json({ message: "Teacher class record added successfully", record: classPayOut(record) }, 201);
}, ["admin"]);

route("GET", "/class/teacher-class/history", async (c) => {
  const teacherId = upper(c.query.get("teacherId"));
  if (!teacherId) fail(400, "Teacher ID is required");
  assertOwnId(c.user, teacherId, "teacher");
  const rows = await all(c.db, "SELECT * FROM teacher_class_payments WHERE teacher_id = ? ORDER BY date DESC, created_at DESC", teacherId);
  return json(rows.map(classPayOut));
}, ["admin", "teacher"]);

route("DELETE", "/class/teacher-class/:id", async (c) => {
  const r = await c.db.prepare("DELETE FROM teacher_class_payments WHERE id = ?").bind(c.params.id).run();
  if (!r.meta || r.meta.changes === 0) fail(404, "Record not found");
  return json({ message: "Record deleted successfully" });
}, ["admin"]);
