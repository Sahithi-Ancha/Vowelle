
import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "vowelle.db")

REMOVE_IDS = [20, 16, 4, 8, 12]

conn = sqlite3.connect(DB_PATH)
conn.execute("PRAGMA foreign_keys = ON")
cursor = conn.cursor()

try:
    cursor.execute("BEGIN")

    # Verify selected vendors are demo vendors
    placeholders = ",".join("?" for _ in REMOVE_IDS)
    cursor.execute(f"""
        SELECT vendor_id, business_name, is_demo
        FROM service_vendors
        WHERE vendor_id IN ({placeholders})
    """, REMOVE_IDS)

    vendors = cursor.fetchall()

    if len(vendors) != len(REMOVE_IDS) or any(v[2] != 1 for v in vendors):
        raise Exception("Vendor verification failed. Nothing deleted.")

    # Find tables that reference service_vendors
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
    tables = [row[0] for row in cursor.fetchall()]

    references = []

    for table in tables:
        cursor.execute(f'PRAGMA foreign_key_list("{table}")')
        for fk in cursor.fetchall():
            if fk[2] == "service_vendors":
                column = fk[3]
                cursor.execute(
                    f'SELECT COUNT(*) FROM "{table}" '
                    f'WHERE "{column}" IN ({placeholders})',
                    REMOVE_IDS
                )
                count = cursor.fetchone()[0]

                if count:
                    references.append((table, count))

    if references:
        print("Deletion stopped. Related records exist:")
        for table, count in references:
            print(f"{table}: {count} linked records")
        raise Exception("Resolve linked records before deletion.")

    cursor.execute(
        f"DELETE FROM service_vendors WHERE vendor_id IN ({placeholders})",
        REMOVE_IDS
    )

    conn.commit()
    print("SUCCESS! Removed selected 5 demo vendors.")

except Exception as error:
    conn.rollback()
    print("No changes committed:", error)

finally:
    conn.close()
