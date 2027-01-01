import sqlite3

connection = sqlite3.connect("vowelle.db")
cursor = connection.cursor()

columns = [
    column[1]
    for column in cursor.execute("PRAGMA table_info(bookings)")
]

if "event_type" not in columns:
    cursor.execute("""
        ALTER TABLE bookings
        ADD COLUMN event_type VARCHAR(50) NOT NULL DEFAULT 'Wedding'
    """)
    print("Event type column added successfully!")
else:
    print("Event type column already exists!")

connection.commit()
connection.close()

print("Database update completed!")