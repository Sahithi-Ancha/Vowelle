
import sqlite3
import os

db = os.path.join(os.path.dirname(__file__), "vowelle.db")
conn = sqlite3.connect(db)
cur = conn.cursor()

for table in ["vendor_packages", "vendor_portfolio"]:
    print(f"\n--- {table} ---")

    cur.execute(f'PRAGMA table_info("{table}")')
    print("Columns:", [r[1] for r in cur.fetchall()])

    cur.execute(f'PRAGMA foreign_key_list("{table}")')
    print("Foreign keys:")
    for row in cur.fetchall():
        print(row)

print("\n--- Tables referencing packages or portfolio ---")

cur.execute("SELECT name FROM sqlite_master WHERE type='table'")
for (table,) in cur.fetchall():
    cur.execute(f'PRAGMA foreign_key_list("{table}")')
    for fk in cur.fetchall():
        if fk[2] in ["vendor_packages", "vendor_portfolio"]:
            print(table, "references", fk[2], "via", fk[3])

conn.close()
