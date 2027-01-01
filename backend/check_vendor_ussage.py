
import sqlite3
import os

db = os.path.join(os.path.dirname(__file__), "vowelle.db")
conn = sqlite3.connect(db)
cur = conn.cursor()

remove_ids = [20, 16, 4, 8, 12]

for vendor_id in remove_ids:
    cur.execute("""
        SELECT business_name
        FROM service_vendors
        WHERE vendor_id = ?
    """, (vendor_id,))
    result = cur.fetchone()

    if not result:
        continue

    print(f"\n{result[0]} (ID {vendor_id})")

    cur.execute("""
        SELECT package_id, package_name
        FROM vendor_packages
        WHERE vendor_id = ?
    """, (vendor_id,))

    packages = cur.fetchall()

    for package_id, package_name in packages:
        print(f"  Package: {package_name} (ID {package_id})")

        for table in ["bookings", "conversations", "custom_offers"]:
            cur.execute(
                f"SELECT COUNT(*) FROM {table} WHERE package_id = ?",
                (package_id,)
            )
            print(f"    {table}: {cur.fetchone()[0]}")

conn.close()
