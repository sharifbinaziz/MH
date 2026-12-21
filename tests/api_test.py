# API test for the Worker (83 checks: logins, role permissions, classes, marks, cascade delete, lockout).
#
# 1. npm run db:migrate:local
# 2. npm run admin:seed -- admin@test.com      (use the password AdminPass123 for this test)
#    npx wrangler d1 execute mentorshub-db --local --file=.seed-admin.sql
# 3. npm run dev:api                           (keep it running; needs .dev.vars)
# 4. python3 tests/api_test.py
# Use a fresh local database for each run (delete the .wrangler folder first), because the test creates data and locks an ID.
import json, sys, urllib.request, urllib.error
BASE = "http://127.0.0.1:8787/api"
fails = 0
def call(method, path, body=None, token=None, raw=False):
    req = urllib.request.Request(BASE + path, method=method, data=json.dumps(body).encode() if body is not None else None,
                                 headers={"Content-Type": "application/json", **({"Authorization": "Bearer " + token} if token else {})})
    try:
        with urllib.request.urlopen(req) as r: return r.status, json.loads(r.read() or b"null")
    except urllib.error.HTTPError as e:
        try: return e.code, json.loads(e.read())
        except Exception: return e.code, None
def check(name, cond, extra=""):
    global fails
    print(("PASS " if cond else "FAIL ") + name + ("" if cond else "  -> " + str(extra)))
    if not cond: fails += 1

# --- security basics
s, _ = call("GET", "/students/search?term=a"); check("no token -> 401", s == 401, s)
s, _ = call("POST", "/admin/login", {"email": "admin@test.com", "password": "wrong"}); check("wrong admin password -> 401", s == 401, s)
s, r = call("POST", "/admin/login", {"email": "admin@test.com", "password": "AdminPass123"}); check("admin login ok", s == 200 and r["role"] == "admin" and r["accessToken"] and r["refreshToken"], (s, r))
A = r["accessToken"]; ARF = r["refreshToken"]

# --- create people
s, r = call("POST", "/students", {"name": "Rafi Khan", "fatherName": "F", "motherName": "M", "class": "10", "studentId": "s_01", "password": "stud123", "mobile": "017", "branches": ["Main"]}, A)
check("create student", s == 201 and r["student"]["studentId"] == "S_01" and "password" not in json.dumps(r) and "hash" not in json.dumps(r).lower(), (s, r))
S1 = r["student"]["_id"]
s, r = call("POST", "/students", {"name": "Dup", "fatherName": "F", "motherName": "M", "class": "10", "studentId": "S_01", "password": "stud123", "mobile": "017"}, A); check("duplicate student id -> 400", s == 400 and "already" in r["message"], (s, r))
s, r = call("POST", "/students", {"name": "Short", "fatherName": "F", "motherName": "M", "class": "10", "studentId": "S_09", "password": "123", "mobile": "017"}, A); check("short password -> 400", s == 400, (s, r))
s, r = call("POST", "/students", {"name": "Sara Ali", "fatherName": "F", "motherName": "M", "class": "9", "studentId": "S_02", "password": "stud456", "mobile": "018"}, A); S2 = r["student"]["_id"]
s, r = call("POST", "/teachers", {"name": "Mr Karim", "teacherId": "t_01", "mobile1": "019", "password": "teach123"}, A); check("create teacher", s == 201 and r["teacher"]["teacherId"] == "T_01", (s, r)); T1 = r["teacher"]["_id"]
s, r = call("POST", "/teachers", {"name": "Ms Other", "teacherId": "T_02", "mobile1": "019", "password": "teach456"}, A); T2 = r["teacher"]["_id"]

# --- student/teacher login + permissions
s, r = call("POST", "/students/login", {"studentId": "s_01", "password": "stud123"}); check("student login (case-insensitive id)", s == 200 and r["role"] == "student" and r["studentId"] == "S_01" and r["name"] == "Rafi Khan", (s, r)); ST = r["accessToken"]
s, r = call("POST", "/teachers/login", {"teacherId": "T_01", "password": "teach123"}); check("teacher login", s == 200 and r["role"] == "teacher", (s, r)); TT = r["accessToken"]
s, _ = call("POST", "/students", {"name": "x"}, ST); check("student cannot create students -> 403", s == 403, s)
s, _ = call("GET", "/class/batches", None, TT); check("teacher cannot list batches -> 403", s == 403, s)
s, r = call("GET", "/students/search?term=S_01", None, ST); check("student search returns only self", s == 200 and len(r) == 1 and r[0]["studentId"] == "S_01", (s, r))
s, r = call("GET", "/students/search?term=Sara", None, ST); check("student searching others sees nothing extra", s == 200 and all(x["studentId"] == "S_01" for x in r), r)
s, _ = call("GET", f"/students/{S2}", None, ST); check("student cannot read another student -> 403", s == 403, s)
s, r = call("GET", f"/students/{S1}", None, ST); check("student reads own profile", s == 200 and r["name"] == "Rafi Khan", (s, r))
s, r = call("GET", "/students/search?term=%25", None, A); check("search wildcard is escaped", s == 200 and r == [], r)

# --- attendance + payments
s, r = call("POST", "/attendance", {"userId": "s_01", "userType": "student", "status": "present", "date": "2026-12-19"}, A); check("mark attendance", s == 200 and r["record"]["date"].startswith("2026-12-19"), (s, r))
s, r = call("POST", "/attendance", {"userId": "S_01", "userType": "student", "status": "absent", "date": "2026-12-19"}, A); check("attendance upsert (present->absent)", s == 200 and r["record"]["status"] == "absent", (s, r))
s, r = call("GET", "/attendance/history?userId=S_01", None, A); check("one record per day", s == 200 and len(r) == 1, r)
s, r = call("POST", "/attendance", {"userId": "S_99", "userType": "student", "date": "2026-12-19"}, A); check("attendance unknown user -> 404", s == 404, (s, r))
s, r = call("GET", "/attendance/history?userId=S_01", None, ST); check("student reads own attendance", s == 200 and len(r) == 1, (s, r))
s, _ = call("GET", "/attendance/history?userId=S_02", None, ST); check("student cannot read others' attendance -> 403", s == 403, s)
s, _ = call("GET", "/attendance/history?userId=S_01", None, TT); check("teacher cannot read student attendance -> 403", s == 403, s)
s, r = call("POST", "/attendance", {"userId": "T_01", "userType": "teacher", "date": "2026-12-19T18:30:00.000Z"}, A); check("ISO time maps to Dhaka day (Dec 20)", s == 200 and r["record"]["date"].startswith("2026-12-20"), (s, r))
s, r = call("GET", "/attendance/today?userType=student", None, A); check("today list ok", s == 200 and isinstance(r, list), (s, r))
s, r = call("POST", "/payments", {"userId": "S_01", "userType": "student", "amount": 1500, "date": "2026-12-05", "comment": "Dec fee"}, A); check("add payment", s == 201 and r["payment"]["amount"] == 1500, (s, r))
s, r = call("POST", "/payments", {"userId": "S_01", "userType": "student", "amount": -5, "date": "2026-12-05"}, A); check("negative amount -> 400", s == 400, (s, r))
s, r = call("GET", "/payments/history?userId=S_01", None, ST); check("student sees own payments", s == 200 and len(r) == 1 and r[0]["comment"] == "Dec fee", (s, r))
s, r = call("GET", "/payments/summary?userType=student", None, A); check("payment summary shape", s == 200 and "totalAmount" in r["currentMonth"] and "start" in r["previousMonth"], (s, r))

# --- classes
s, r = call("POST", "/class/batches", {"name": "SSC 26", "batchId": "b1", "comment": "c"}, A); check("create batch", s == 201 and r["batchId"] == "B1" and r["students"] == [], (s, r)); B1 = r["_id"]
s, r = call("POST", "/class/batches", {"name": "dup", "batchId": "B1"}, A); check("duplicate batch -> 400", s == 400, (s, r))
s, r = call("POST", f"/class/batches/{B1}/students", {"studentIds": [S1, S2, "nonexistent"]}, A); check("add students (ignores unknown ids)", s == 200 and sorted(r["batch"]["students"]) == sorted([S1, S2]), (s, r))
s, r = call("POST", f"/class/batches/{B1}/students", {"studentIds": [S1]}, A); check("adding twice is safe", s == 200 and len(r["batch"]["students"]) == 2, (s, r))
s, r = call("GET", f"/class/batches/{B1}", None, A); check("batch details: populated students", s == 200 and len(r["students"]) == 2 and r["students"][0]["studentId"] and "password" not in json.dumps(r), (s, r))
s, r = call("GET", "/class/batches", None, A); check("batch list: students are ids", s == 200 and len(r[0]["students"]) == 2 and isinstance(r[0]["students"][0], str), (s, r))
s, r = call("POST", "/class/courses", {"name": "Math", "courseId": "m1", "batchId": B1, "teacherId": "t_01"}, A); check("create course", s == 201 and r["courseId"] == "M1" and r["teacher"] == T1, (s, r)); C1 = r["_id"]
s, r = call("POST", "/class/courses", {"name": "Physics", "courseId": "p1", "batchId": B1, "teacherId": "T_02"}, A); C2 = r["_id"]
s, r = call("GET", f"/class/courses/batch/{B1}", None, A); check("courses by batch: teacher populated", s == 200 and len(r) == 2 and r[0]["teacher"]["name"], (s, r))
s, r = call("GET", f"/class/courses/{C1}", None, TT); check("teacher reads own course (populated)", s == 200 and r["batch"]["name"] == "SSC 26" and r["teacher"]["teacherId"] == "T_01", (s, r))
s, _ = call("GET", f"/class/courses/{C2}", None, TT); check("teacher cannot read another teacher's course -> 403", s == 403, s)
s, r = call("GET", "/class/courses/teacher/T_01", None, TT); check("teacher courses (own)", s == 200 and len(r) == 1 and r[0]["batch"]["name"] == "SSC 26", (s, r))
s, _ = call("GET", "/class/courses/teacher/T_02", None, TT); check("teacher cannot list other's courses -> 403", s == 403, s)
s, r = call("PUT", f"/class/courses/{C1}", {"name": "Math Advanced", "comment": "x", "teacherId": ""}, A); check("update course + clear teacher", s == 200 and r["name"] == "Math Advanced" and r["teacher"] is None, (s, r))
s, r = call("PUT", f"/class/courses/{C1}", {"teacherId": "T_01"}, A); check("assign teacher back", s == 200 and r["teacher"]["teacherId"] == "T_01", (s, r))
s, r = call("POST", "/class/tests", {"name": "Quiz 1", "date": "2026-12-10", "comment": "", "courseId": C1}, TT); check("teacher creates test in own course", s == 201 and r["totalMarks"] == 100 and r["course"] == C1, (s, r)); TS1 = r["_id"]
s, _ = call("POST", "/class/tests", {"name": "X", "date": "2026-12-10", "courseId": C2}, TT); check("teacher cannot create test in other's course -> 403", s == 403, s)
s, r = call("GET", f"/class/tests/{TS1}", None, TT); check("test details: test+students+results", s == 200 and len(r["students"]) == 2 and r["results"] == [] and r["test"]["course"]["_id"] == C1, (s, r))
s, r = call("POST", "/class/marks", {"testId": TS1, "marksData": [{"studentId": S1, "marks": "85"}, {"studentId": S2, "marks": 70}]}, TT); check("save marks", s == 200, (s, r))
s, r = call("POST", "/class/marks", {"testId": TS1, "marksData": [{"studentId": S1, "marks": 90}, {"studentId": S2, "marks": ""}]}, TT); check("update marks (upsert, empty skipped)", s == 200, (s, r))
s, r = call("GET", f"/class/tests/{TS1}", None, TT); m = {x["student"]: x["marks"] for x in r["results"]}; check("marks stored once per student", m == {S1: 90, S2: 70}, m)
s, r = call("POST", "/class/marks", {"testId": TS1, "marksData": [{"studentId": "not-in-batch", "marks": 1}]}, TT); check("marks for non-member -> 400", s == 400, (s, r))
s, r = call("POST", "/class/marks", {"testId": TS1, "marksData": [{"studentId": S1, "marks": "abc"}]}, TT); check("non-numeric marks -> 400", s == 400, (s, r))
s, r = call("PUT", f"/class/tests/{TS1}", {"totalMarks": 50}, TT); check("update total marks", s == 200 and r["totalMarks"] == 50, (s, r))
s, r = call("GET", "/class/results/student/S_01", None, ST); check("student results (test+course populated)", s == 200 and len(r) == 1 and r[0]["marks"] == 90 and r[0]["test"]["course"]["courseId"] == "M1" and r[0]["test"]["totalMarks"] == 50, (s, r))
s, _ = call("GET", "/class/results/student/S_02", None, ST); check("student cannot read other's results -> 403", s == 403, s)
s, r = call("POST", "/class/notices", {"title": "Holiday", "content": "Closed Friday", "batchId": B1}, A); check("create notice", s == 201, (s, r)); N1 = r["_id"]
s, r = call("GET", "/class/notices/student/S_01", None, ST); check("student notices (batch populated)", s == 200 and len(r) == 1 and r[0]["batch"]["name"] == "SSC 26", (s, r))
s, r = call("PUT", f"/class/notices/{N1}", {"title": "Holiday!"}, A); check("update notice", s == 200 and r["title"] == "Holiday!" and r["content"] == "Closed Friday", (s, r))
s, r = call("POST", "/class/teacher-class", {"teacherId": "t_01", "amount": 500, "date": "2026-12-08", "comment": "Class"}, A); check("teacher class record", s == 201 and r["record"]["teacherId"] == "T_01", (s, r)); TC1 = r["record"]["_id"]
s, r = call("GET", "/class/teacher-class/history?teacherId=T_01", None, TT); check("teacher reads own class history", s == 200 and len(r) == 1, (s, r))
s, _ = call("GET", "/class/teacher-class/history?teacherId=T_02", None, TT); check("teacher cannot read other's history -> 403", s == 403, s)
s, _ = call("DELETE", f"/class/teacher-class/{TC1}", None, A); check("delete class record", s == 200, s)
s, _ = call("DELETE", f"/class/teacher-class/{TC1}", None, A); check("delete missing record -> 404", s == 404, s)

# --- editing people, id change moves records
s, r = call("PUT", f"/students/{S1}", {"name": "Rafi K.", "studentId": "S_77", "institution": "ABC School", "class": "10", "_id": "hack", "role": "admin"}, A); check("edit student + change ID", s == 200 and r["student"]["studentId"] == "S_77" and r["student"]["role"] == "student", (s, r))
s, r = call("GET", "/attendance/history?userId=S_77", None, A); check("attendance moved to new ID", s == 200 and len(r) == 1, (s, r))
s, r = call("GET", "/payments/history?userId=S_77", None, A); check("payments moved to new ID", s == 200 and len(r) == 1, (s, r))
s, r = call("PUT", f"/students/{S1}", {"password": "newpass1"}, A); s2, r2 = call("POST", "/students/login", {"studentId": "S_77", "password": "newpass1"}); check("password change works", s == 200 and s2 == 200, (s, s2, r2))

# --- refresh / logout / deactivate
s, r = call("POST", "/auth/refresh", {"refreshToken": ARF}); check("refresh token -> new access token", s == 200 and r["accessToken"], (s, r))
s, _ = call("GET", "/class/batches", None, r["accessToken"]); check("refreshed token works", s == 200, s)
s, _ = call("POST", "/admin/logout", {}, A); s2, _ = call("POST", "/auth/refresh", {"refreshToken": ARF}); check("logout kills refresh token", s == 200 and s2 == 403, (s, s2))
s, r = call("POST", "/admin/login", {"email": "admin@test.com", "password": "AdminPass123"}); A = r["accessToken"]
s, r = call("POST", "/teachers/login", {"teacherId": "T_02", "password": "teach456"}); T2R = r["refreshToken"]
s, _ = call("PUT", f"/teachers/{T2}", {"isActive": False}, A); s2, _ = call("POST", "/teachers/login", {"teacherId": "T_02", "password": "teach456"}); s3, _ = call("POST", "/auth/refresh", {"refreshToken": T2R})
check("deactivated teacher: login 403 + refresh 403", s == 200 and s2 == 403 and s3 == 403, (s, s2, s3))
s, _ = call("POST", "/auth/refresh", {"refreshToken": "garbage"}); check("garbage refresh -> 403", s == 403, s)
s, _ = call("GET", "/class/batches", None, "a.b.c"); check("garbage access token -> 401", s == 401, s)

# --- cascade delete: batch -> courses -> tests -> results, notices
s, _ = call("DELETE", f"/class/batches/{B1}", None, A); check("delete batch", s == 200, s)
s, r = call("GET", f"/class/tests/{TS1}", None, A); check("tests/results gone after batch delete (cascade)", s == 404, (s, r))
s, r = call("GET", "/class/results/student/S_77", None, A); check("student results empty after cascade", s == 200 and r == [], (s, r))
s, r = call("GET", "/students/search?term=S_77", None, A); check("students survive batch delete", s == 200 and len(r) == 1, (s, r))

# --- lockout
for i in range(8): call("POST", "/students/login", {"studentId": "S_02", "password": "bad" + str(i)})
s, r = call("POST", "/students/login", {"studentId": "S_02", "password": "stud456"}); check("lockout after 8 wrong tries -> 429", s == 429, (s, r))
s, _ = call("GET", "/nothing/here", None, A); check("unknown route -> 404", s == 404, s)
print("\nFAILED:", fails); sys.exit(1 if fails else 0)
