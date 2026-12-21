// Students and teachers: create, search, view, edit.
// Admin can do everything. A student / teacher can only see their own profile.
import { route } from "../router.js";
import {
  json, fail, nowIso, newId, str, req, upper, branchesIn, hashPassword, checkPasswordRule, studentOut, teacherOut,
} from "../lib.js";

const likeEscape = (t) => t.replace(/[\\%_]/g, (m) => "\\" + m);

function searchTerm(c) {
  const term = (c.query.get("term") || "").trim();
  if (!term) fail(400, "Search term is required");
  return `%${likeEscape(term.slice(0, 100))}%`;
}

const kinds = {
  student: {
    table: "students",
    idCol: "student_id",
    label: "Student",
    out: studentOut,
    path: "students",
    // JSON field -> [column, required?, max length]
    fields: { name: ["name", true], fatherName: ["father_name", true], motherName: ["mother_name", true], institution: ["institution"], class: ["class_name", true], mobile: ["mobile", true], address: ["address", false, 500] },
    refTables: ["attendance:user_id", "payments:user_id"], // places that store the login ID
  },
  teacher: {
    table: "teachers",
    idCol: "teacher_id",
    label: "Teacher",
    out: teacherOut,
    path: "teachers",
    fields: { name: ["name", true], mobile1: ["mobile1", true], mobile2: ["mobile2"], institution: ["institution"], address: ["address", false, 500] },
    refTables: ["attendance:user_id", "payments:user_id", "teacher_class_payments:teacher_id"],
  },
};

for (const [type, k] of Object.entries(kinds)) {
  const idKey = k.idCol === "student_id" ? "studentId" : "teacherId";

  // Create (admin)
  route("POST", `/${k.path}`, async (c) => {
    const b = await c.body();
    const id = upper(req(b[idKey], `${k.label} ID`, 50));
    if (!/^[A-Z0-9_@.-]+$/.test(id)) fail(400, `${k.label} ID may only use letters, numbers and _ - . @`);
    checkPasswordRule(b.password);
    const exists = await c.db.prepare(`SELECT 1 FROM ${k.table} WHERE ${k.idCol} = ?`).bind(id).first();
    if (exists) fail(400, `${k.label} ID already exists`);

    const cols = { id: newId(), [k.idCol]: id };
    for (const [jsonKey, [col, required, max]] of Object.entries(k.fields)) {
      cols[col] = required ? req(b[jsonKey], jsonKey, max || 200) : str(b[jsonKey], max || 200);
    }
    cols.branches = branchesIn(b.branches);
    cols.password_hash = await hashPassword(b.password);
    cols.created_at = cols.updated_at = nowIso();

    const names = Object.keys(cols);
    await c.db.prepare(`INSERT INTO ${k.table}(${names.join(",")}) VALUES(${names.map(() => "?").join(",")})`).bind(...Object.values(cols)).run();
    const row = await c.db.prepare(`SELECT * FROM ${k.table} WHERE id = ?`).bind(cols.id).first();
    return json({ message: `${k.label} created successfully`, [type]: k.out(row) }, 201);
  }, ["admin"]);

  // Search by ID or name (admin: everyone, others: only themselves)
  route("GET", `/${k.path}/search`, async (c) => {
    const like = searchTerm(c);
    let rows;
    if (c.user.role === "admin") {
      rows = (await c.db.prepare(`SELECT * FROM ${k.table} WHERE ${k.idCol} LIKE ?1 ESCAPE '\\' OR name LIKE ?1 ESCAPE '\\' ORDER BY name LIMIT 200`).bind(like).all()).results;
    } else if (c.user.role === type) {
      rows = (await c.db.prepare(`SELECT * FROM ${k.table} WHERE id = ?`).bind(c.user.id).all()).results;
    } else fail(403, "Access denied");
    return json(rows.map(k.out));
  }, ["admin", type]);

  // One person by database id
  route("GET", `/${k.path}/:id`, async (c) => {
    if (c.user.role !== "admin" && c.user.id !== c.params.id) fail(403, "Access denied");
    const row = await c.db.prepare(`SELECT * FROM ${k.table} WHERE id = ?`).bind(c.params.id).first();
    if (!row) fail(404, `${k.label} not found`);
    return json(k.out(row));
  }, ["admin", type]);

  // Edit (admin)
  route("PUT", `/${k.path}/:id`, async (c) => {
    const b = await c.body();
    const cur = await c.db.prepare(`SELECT * FROM ${k.table} WHERE id = ?`).bind(c.params.id).first();
    if (!cur) fail(404, `${k.label} not found`);

    const sets = {};
    for (const [jsonKey, [col, required, max]] of Object.entries(k.fields)) {
      if (b[jsonKey] === undefined) continue;
      sets[col] = required ? req(b[jsonKey], jsonKey, max || 200) : str(b[jsonKey], max || 200);
    }
    if (b.branches !== undefined) sets.branches = branchesIn(b.branches);
    if (b.isActive !== undefined) sets.is_active = b.isActive ? 1 : 0;
    if (b.password) {
      checkPasswordRule(b.password);
      sets.password_hash = await hashPassword(b.password);
    }

    const statements = [];
    // Changing the login ID: also move the attendance / payment records that use it
    const newLogin = b[idKey] !== undefined ? upper(b[idKey]) : cur[k.idCol];
    if (newLogin !== cur[k.idCol]) {
      if (!/^[A-Z0-9_@.-]+$/.test(newLogin)) fail(400, `${k.label} ID may only use letters, numbers and _ - . @`);
      const taken = await c.db.prepare(`SELECT 1 FROM ${k.table} WHERE ${k.idCol} = ?`).bind(newLogin).first();
      if (taken) fail(400, `${k.label} ID already exists`);
      sets[k.idCol] = newLogin;
      for (const ref of k.refTables) {
        const [t, col] = ref.split(":");
        const typeFilter = t === "teacher_class_payments" ? "" : ` AND user_type = '${type}'`;
        statements.push(c.db.prepare(`UPDATE ${t} SET ${col} = ? WHERE ${col} = ?${typeFilter}`).bind(newLogin, cur[k.idCol]));
      }
    }

    if (Object.keys(sets).length) {
      sets.updated_at = nowIso();
      const names = Object.keys(sets);
      statements.push(c.db.prepare(`UPDATE ${k.table} SET ${names.map((n) => `${n} = ?`).join(", ")} WHERE id = ?`).bind(...Object.values(sets), c.params.id));
    }
    if (sets.is_active === 0) statements.push(c.db.prepare("DELETE FROM sessions WHERE role = ? AND user_id = ?").bind(type, c.params.id));
    if (sets.password_hash) statements.push(c.db.prepare("DELETE FROM sessions WHERE role = ? AND user_id = ?").bind(type, c.params.id));

    try {
      if (statements.length) await c.db.batch(statements);
    } catch (e) {
      if (String(e.message).includes("UNIQUE")) fail(400, "That ID already has attendance records. Pick another ID.");
      throw e;
    }
    const row = await c.db.prepare(`SELECT * FROM ${k.table} WHERE id = ?`).bind(c.params.id).first();
    return json({ message: `${k.label} updated successfully`, [type]: k.out(row) });
  }, ["admin"]);
}
