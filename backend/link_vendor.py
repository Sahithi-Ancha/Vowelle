from app import app
from models import db, User, ServiceVendor, VendorAccountLink

with app.app_context():

    vendor_users = User.query.filter_by(role="vendor").all()
    businesses = ServiceVendor.query.all()

    if not vendor_users:
        print("No vendor accounts found. Register a vendor account first.")
        exit()

    print("\n--- REGISTERED VENDOR ACCOUNTS ---")
    for user in vendor_users:
        print(f"User ID: {user.user_id} | {user.name} | {user.email}")

    print("\n--- AVAILABLE BUSINESS LISTINGS ---")
    for business in businesses:
        print(
            f"Vendor ID: {business.vendor_id} | "
            f"{business.business_name} | {business.category}"
        )

    print("\nEnter the IDs to create a link.")

    try:
        user_id = int(input("Vendor account User ID: "))
        vendor_id = int(input("Business listing Vendor ID: "))

        user = User.query.filter_by(
            user_id=user_id,
            role="vendor"
        ).first()

        business = ServiceVendor.query.get(vendor_id)

        if not user or not business:
            print("Invalid user ID or business ID.")

        elif VendorAccountLink.query.filter_by(user_id=user_id).first():
            print("This vendor account is already linked.")

        elif VendorAccountLink.query.filter_by(vendor_id=vendor_id).first():
            print("This business is already linked to another account.")

        else:
            link = VendorAccountLink(
                user_id=user_id,
                vendor_id=vendor_id
            )

            db.session.add(link)
            db.session.commit()

            print(
                f"\nSuccessfully linked {user.name} "
                f"to {business.business_name}!"
            )

    except ValueError:
        print("Please enter valid numeric IDs.")