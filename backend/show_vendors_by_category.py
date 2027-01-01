import sqlite3
import os

db_path = os.path.join(os.path.dirname(__file__), "vowelle.db")

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

cursor.execute("""
    SELECT vendor_id, business_name, category
    FROM service_vendors
    WHERE is_demo = 1
    ORDER BY category, vendor_id
""")

for vendor_id, name, category in cursor.fetchall():
    print(f"ID: {vendor_id} | {category} | {name}")

conn.close()