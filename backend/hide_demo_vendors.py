
import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "vowelle.db")

conn = sqlite3.connect(DB_PATH)
cursor = conn.cursor()

try:
    cursor.execute("PRAGMA table_info(service_vendors)")
    columns = [row[1] for row in cursor.fetchall()]

    if "is_visible" not in columns:
        cursor.execute("""
            ALTER TABLE service_vendors
            ADD COLUMN is_visible INTEGER DEFAULT 1
        """)

    cursor.execute("""
        UPDATE service_vendors
        SET is_visible = 0
        WHERE vendor_id IN (20, 16, 4, 8, 12)
        AND is_demo = 1
    """)

    conn.commit()
    print("SUCCESS! Five demo vendors are now hidden.")

except Exception as e:
    conn.rollback()
    print("Error:", e)

finally:
    conn.close()
