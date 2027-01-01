import sqlite3
import os

db_path = os.path.join(os.path.dirname(__file__), "vowelle.db")

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

cursor.execute("""
    SELECT vendor_id, business_name, is_demo
    FROM service_vendors
    ORDER BY vendor_id
""")

for vendor in cursor.fetchall():
    print(vendor)

conn.close()