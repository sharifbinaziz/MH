"""Shows the admission requests. Run: python report.py"""
import csv, sys
from collections import Counter
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
path = Path(__file__).parent / "data" / "admissions.csv"
if not path.exists():
    sys.exit("No requests yet.")
with path.open(encoding="utf-8", newline="") as f:
    rows = list(csv.reader(f))
for name, phone, course, campus, when in rows:
    print(f"{when[:10]} | {name} | {phone} | {course} | {campus}")
print("\nTotal:", len(rows))
for course, n in Counter(r[2] for r in rows).most_common():
    print(f"{course}: {n}")
