from app import app
from models import db
from sqlalchemy import inspect, text

NEW_COLUMNS = {
    "business_email": "VARCHAR(120)",
    "whatsapp_number": "VARCHAR(20)",
    "full_address": "VARCHAR(300)",
    "city": "VARCHAR(100)",
    "state": "VARCHAR(100)",
    "pincode": "VARCHAR(10)",
    "google_maps_url": "VARCHAR(500)",
    "years_experience": "INTEGER",
    "instagram_url": "VARCHAR(300)",
    "website_url": "VARCHAR(300)",
}

with app.app_context():
    inspector = inspect(db.engine)

    if "service_vendors" not in inspector.get_table_names():
        raise RuntimeError(
            "service_vendors table not found. Check your database."
        )

    existing_columns = {
        column["name"]
        for column in inspector.get_columns("service_vendors")
    }

    with db.engine.begin() as connection:
        for column_name, column_type in NEW_COLUMNS.items():
            if column_name not in existing_columns:
                connection.execute(
                    text(
                        f"ALTER TABLE service_vendors "
                        f"ADD COLUMN {column_name} {column_type}"
                    )
                )
                print(f"Added: {column_name}")
            else:
                print(f"Already exists: {column_name}")

    print("\nVendor business fields migration completed!")