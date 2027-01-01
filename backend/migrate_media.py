
from sqlalchemy import inspect, text
from app import app, db


# Columns to add to existing SQLite tables
NEW_COLUMNS = {
    "service_vendors": {
        "profile_image": "VARCHAR(500)",
        "cover_image": "VARCHAR(500)",
    },
    "vendor_packages": {
        "image_path": "VARCHAR(500)",
    },
    "vendor_portfolio": {
        "caption": "VARCHAR(250)",
        "category": "VARCHAR(100)",
        "is_cover": "BOOLEAN DEFAULT 0",
    },
    "vendor_reviews": {
        "customer_id": "INTEGER REFERENCES users(user_id)",
        "booking_id": "INTEGER REFERENCES bookings(booking_id)",
        "is_verified": "BOOLEAN DEFAULT 0",
        "created_at": "DATETIME",
    },
}


def migrate_database():
    with app.app_context():
        engine = db.engine

        if engine.dialect.name != "sqlite":
            raise RuntimeError(
                "This migration script is intended for SQLite."
            )

        with engine.begin() as connection:
            inspector = inspect(connection)

            for table_name, columns in NEW_COLUMNS.items():

                if not inspector.has_table(table_name):
                    print(f"Skipping missing table: {table_name}")
                    continue

                existing_columns = {
                    column["name"]
                    for column in inspector.get_columns(table_name)
                }

                for column_name, column_definition in columns.items():

                    if column_name not in existing_columns:
                        sql = (
                            f'ALTER TABLE "{table_name}" '
                            f'ADD COLUMN "{column_name}" '
                            f'{column_definition}'
                        )

                        connection.execute(text(sql))

                        print(
                            f"Added {table_name}.{column_name}"
                        )
                    else:
                        print(
                            f"Already exists: "
                            f"{table_name}.{column_name}"
                        )

            # One review per booking.
            connection.execute(text("""
                CREATE UNIQUE INDEX IF NOT EXISTS
                unique_review_per_booking
                ON vendor_reviews (booking_id)
            """))

        # Create any new tables that don't exist yet.
        db.create_all()

        print("\nDatabase migration completed successfully!")
        print("Existing records have been preserved.")


if __name__ == "__main__":
    migrate_database()
