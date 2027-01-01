
import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "vowelle.db")
IMAGE_PATH = "vendor_profiles/saff4.jpg"

image_file = os.path.join(
    os.path.dirname(__file__), "uploads", IMAGE_PATH
)

if not os.path.exists(image_file):
    print("Image not found:", image_file)
    raise SystemExit

conn = sqlite3.connect(DB_PATH)
cursor = conn.cursor()

cursor.execute(
    """
    UPDATE service_vendors
    SET profile_image = ?
    WHERE vendor_id = ?
    """,
    (IMAGE_PATH, 1)
)

conn.commit()

if cursor.rowcount:
    print("SUCCESS! Saffron Feast Caterers profile image updated.")
else:
    print("Vendor ID 1 not found. No changes made.")

conn.close()
