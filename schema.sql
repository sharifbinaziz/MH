-- Students are identified by the email used for their login.
CREATE TABLE IF NOT EXISTS attendance (
  student_email TEXT NOT NULL,
  class_date    TEXT NOT NULL,              -- YYYY-MM-DD
  present       INTEGER NOT NULL CHECK (present IN (0, 1)),
  PRIMARY KEY (student_email, class_date)
);

CREATE TABLE IF NOT EXISTS results (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  student_email TEXT NOT NULL,
  exam_name     TEXT NOT NULL,
  subject       TEXT NOT NULL,
  marks         REAL NOT NULL CHECK (marks >= 0),
  full_marks    REAL NOT NULL CHECK (full_marks > 0),
  exam_date     TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_results_student ON results (student_email);

CREATE TABLE IF NOT EXISTS fees (
  student_email TEXT NOT NULL,
  month         TEXT NOT NULL,              -- YYYY-MM
  amount        INTEGER NOT NULL CHECK (amount >= 0),  -- taka
  paid_on       TEXT,                       -- empty until paid
  PRIMARY KEY (student_email, month)
);
