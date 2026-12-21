-- MentorsHub database (Cloudflare D1 / SQLite)
-- Replaces the old MongoDB collections. Dates are stored as text: 'YYYY-MM-DD' (day) or ISO time (created_at).

CREATE TABLE admins (
  id            TEXT PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);

CREATE TABLE students (
  id            TEXT PRIMARY KEY,
  student_id    TEXT NOT NULL UNIQUE,          -- login ID, always UPPERCASE
  name          TEXT NOT NULL,
  father_name   TEXT NOT NULL,
  mother_name   TEXT NOT NULL,
  institution   TEXT,
  class_name    TEXT NOT NULL,
  mobile        TEXT NOT NULL,
  address       TEXT,
  branches      TEXT NOT NULL DEFAULT '[]',    -- JSON array of text
  password_hash TEXT NOT NULL,
  is_active     INTEGER NOT NULL DEFAULT 1,
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);

CREATE TABLE teachers (
  id            TEXT PRIMARY KEY,
  teacher_id    TEXT NOT NULL UNIQUE,          -- login ID, always UPPERCASE
  name          TEXT NOT NULL,
  mobile1       TEXT NOT NULL,
  mobile2       TEXT,
  institution   TEXT,
  address       TEXT,
  branches      TEXT NOT NULL DEFAULT '[]',
  password_hash TEXT NOT NULL,
  is_active     INTEGER NOT NULL DEFAULT 1,
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);

-- Refresh tokens (only a hash is stored). Deleted on logout / deactivation / expiry.
CREATE TABLE sessions (
  id         TEXT PRIMARY KEY,
  role       TEXT NOT NULL CHECK (role IN ('admin','student','teacher')),
  user_id    TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at INTEGER NOT NULL,                 -- milliseconds
  created_at INTEGER NOT NULL
);
CREATE INDEX idx_sessions_user ON sessions(role, user_id);

-- Failed logins, used to lock a user + network for a while
CREATE TABLE login_attempts (
  key TEXT NOT NULL,
  ts  INTEGER NOT NULL
);
CREATE INDEX idx_login_attempts ON login_attempts(key, ts);

CREATE TABLE attendance (
  id         TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL,                    -- studentId or teacherId (UPPERCASE)
  user_type  TEXT NOT NULL CHECK (user_type IN ('student','teacher')),
  date       TEXT NOT NULL,                    -- YYYY-MM-DD
  status     TEXT NOT NULL DEFAULT 'present' CHECK (status IN ('present','absent')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (user_id, date)                       -- one record per person per day
);
CREATE INDEX idx_attendance_date ON attendance(date);

CREATE TABLE payments (
  id         TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL,
  user_type  TEXT NOT NULL CHECK (user_type IN ('student','teacher')),
  date       TEXT NOT NULL,
  amount     REAL NOT NULL CHECK (amount >= 0),
  comment    TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX idx_payments_user ON payments(user_id);
CREATE INDEX idx_payments_type_date ON payments(user_type, date);

CREATE TABLE batches (
  id         TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  batch_id   TEXT NOT NULL UNIQUE,
  comment    TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE batch_students (
  batch_id   TEXT NOT NULL REFERENCES batches(id)  ON DELETE CASCADE,
  student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  PRIMARY KEY (batch_id, student_id)
);
CREATE INDEX idx_batch_students_student ON batch_students(student_id);

CREATE TABLE courses (
  id         TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  course_id  TEXT NOT NULL UNIQUE,
  comment    TEXT,
  batch_id   TEXT NOT NULL REFERENCES batches(id)  ON DELETE CASCADE,
  teacher_id TEXT          REFERENCES teachers(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX idx_courses_batch ON courses(batch_id);
CREATE INDEX idx_courses_teacher ON courses(teacher_id);

CREATE TABLE tests (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  date        TEXT NOT NULL,
  comment     TEXT,
  course_id   TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  total_marks REAL NOT NULL DEFAULT 100,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);
CREATE INDEX idx_tests_course ON tests(course_id);

CREATE TABLE results (
  id         TEXT PRIMARY KEY,
  test_id    TEXT NOT NULL REFERENCES tests(id)    ON DELETE CASCADE,
  student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  marks      REAL NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (test_id, student_id)                 -- one result per student per test
);
CREATE INDEX idx_results_student ON results(student_id);

CREATE TABLE notices (
  id         TEXT PRIMARY KEY,
  title      TEXT NOT NULL,
  content    TEXT NOT NULL,
  date       TEXT NOT NULL,
  batch_id   TEXT NOT NULL REFERENCES batches(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX idx_notices_batch ON notices(batch_id);

CREATE TABLE teacher_class_payments (
  id         TEXT PRIMARY KEY,
  teacher_id TEXT NOT NULL,                    -- login ID (UPPERCASE), same style as the old system
  amount     REAL NOT NULL CHECK (amount >= 0),
  date       TEXT NOT NULL,
  comment    TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX idx_tcp_teacher ON teacher_class_payments(teacher_id, date);
