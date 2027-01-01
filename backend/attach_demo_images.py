
import os

from app import app
from models import db, ServiceVendor, VendorPortfolio


# Image paths are relative to backend/uploads/
IMAGE_DATA = {
    1: {
        "name": "Saffron Feast Caterers",
        "cover": "vendor_covers/saff0.jpg",
        "portfolio": [
            "portfolios/saff1.jpg",
            "portfolios/saff2.jpg",
        ],
    },
    2: {
        "name": "Ananya Wedding Kitchens",
        "cover": "vendor_covers/ananya0.jpg",
        "portfolio": [
            "portfolios/ananya1.jpg",
            "portfolios/ananya2.jpg",
        ],
    },
    3: {
        "name": "Royal Thali Events",
        "cover": "vendor_covers/royal0.jpg",
        "portfolio": [
            "portfolios/royal1.jpg",
            "portfolios/royal2.jpg",
        ],
    },
    5: {
        "name": "FrameStory Weddings",
        "cover": "vendor_covers/frame0.jpg",
        "portfolio": [
            "portfolios/frame1.jpg",
            "portfolios/frame2.jpg",
        ],
    },
    6: {
        "name": "Forever Frames Studio",
        "cover": "vendor_covers/forever0.jpg",
        "portfolio": [
            "portfolios/forever1.jpg",
            "portfolios/forever2.jpg",
        ],
    },
    7: {
        "name": "Golden Hour Films",
        "cover": "vendor_covers/golden0.jpg",
        "portfolio": [
            "portfolios/golden1.jpg",
            "portfolios/golden2.jpg",
        ],
    },
    
    13: {
        "name": "Petal & Pearl Decor",
        "cover": "vendor_covers/petal0.jpg",
        "portfolio": [
            "portfolios/petal1.jpg",
            "portfolios/petal2.jpg",
        ],
    },
    14: {
        "name": "DreamMandap Designs",
        "cover": "vendor_covers/dream0.jpg",
        "portfolio": [
            "portfolios/dream1.jpg",
            "portfolios/dream2.jpg",
        ],
    },
    15: {
        "name": "The Floral Chapter",
        "cover": "vendor_covers/floral0.jpg",
        "portfolio": [
            "portfolios/floral1.jpg",
            "portfolios/floral2.jpg",
        ],
    },
    9: {
        "name": "Echo Events",
        "cover": "vendor_covers/echo0.jpg",
        "portfolio": ["portfolios/echo1.jpg", "portfolios/echo2.jpg"],
    },
    10: {
        "name": "Rhythm & Lights",
        "cover": "vendor_covers/rhythm0.jpg",
        "portfolio": ["portfolios/rhythm1.jpg", "portfolios/rhythm2.jpg"],
    },
    11: {
        "name": "BeatBox Productions",
        "cover": "vendor_covers/beatbox0.jpg",
        "portfolio": ["portfolios/beatbox1.jpg", "portfolios/beatbox2.jpg"],
    },
}


def integrate_images():
    upload_folder = app.config.get("UPLOAD_FOLDER")

    if not upload_folder:
        upload_folder = os.path.join(
            os.path.dirname(os.path.abspath(__file__)),
            "uploads"
        )

    # Validate every image before modifying the database.
    missing_files = []

    for vendor_data in IMAGE_DATA.values():
        all_images = [
            vendor_data["cover"],
            *vendor_data["portfolio"]
        ]

        for image_path in all_images:
            full_path = os.path.join(upload_folder, image_path)

            if not os.path.isfile(full_path):
                missing_files.append(full_path)

    if missing_files:
        print("\nERROR: These image files are missing:")
        for path in missing_files:
            print(" -", path)
        print("\nNo database changes were made.")
        return

    try:
        for vendor_id, data in IMAGE_DATA.items():

            vendor = db.session.get(ServiceVendor, vendor_id)

            if not vendor:
                raise ValueError(
                    f"Vendor ID {vendor_id} was not found."
                )

            if not vendor.is_demo:
                raise ValueError(
                    f"Vendor ID {vendor_id} is not a demo vendor. "
                    "Stopping to protect registered vendors."
                )

            if vendor.business_name != data["name"]:
                raise ValueError(
                    f"Vendor ID {vendor_id} name mismatch. "
                    f"Expected '{data['name']}', "
                    f"found '{vendor.business_name}'."
                )

            # Set cover image.
            vendor.cover_image = data["cover"]

            # No profile images for these demo vendors.
            vendor.profile_image = None

            # Get existing demo portfolio entries.
            existing_images = (
                VendorPortfolio.query
                .filter_by(
                    vendor_id=vendor_id,
                    is_demo=True
                )
                .order_by(VendorPortfolio.image_id)
                .all()
            )

            # Update existing rows and create missing rows.
            for index, image_path in enumerate(data["portfolio"]):

                if index < len(existing_images):
                    portfolio_image = existing_images[index]
                else:
                    portfolio_image = VendorPortfolio(
                        vendor_id=vendor_id,
                        is_demo=True
                    )
                    db.session.add(portfolio_image)

                portfolio_image.image_path = image_path
                portfolio_image.tags = data["name"]
                portfolio_image.caption = data["name"]
                portfolio_image.category = vendor.category
                portfolio_image.is_cover = False

            # Remove extra demo portfolio rows beyond the 2 allowed.
            for extra_image in existing_images[2:]:
                db.session.delete(extra_image)

            print(f"Prepared: {data['name']} (ID: {vendor_id})")

        db.session.commit()

        print("\nSUCCESS! Demo vendor images integrated.")
        print("Each selected vendor has:")
        print("- 1 cover image")
        print("- 2 portfolio images")
        print("- No profile image")

        print("\nRegistered vendor ID 21 was not modified.")
        print("Other vendor categories were not modified.")

    except Exception as error:
        db.session.rollback()
        print("\nERROR: Database changes rolled back.")
        print(error)


if __name__ == "__main__":
    with app.app_context():
        integrate_images()
