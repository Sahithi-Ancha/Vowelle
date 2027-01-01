import sqlite3
import os

db_path = os.path.join(os.path.dirname(__file__), "vowelle.db")

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

cursor.execute("PRAGMA table_info(service_vendors)")

for column in cursor.fetchall():
    print(column)

conn.close()