import sqlite3
import os

db_path = os.path.join(os.path.dirname(__file__), "vowelle.db")

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

cursor.execute("""
    SELECT category, COUNT(*)
    FROM service_vendors
    WHERE is_demo = 1
    GROUP BY category
""")

print("Demo vendors by category:\n")

for category, count in cursor.fetchall():
    print(f"{category}: {count}")

conn.close()