
import os

from app import app
from models import db, ServiceVendor, VendorPortfolio

with app.app_context():

    vendor = ServiceVendor.query.filter_by(
        business_name="Saffron Feast Caterers"
    ).first()

    if not vendor:
        print("Vendor not found!")
        raise SystemExit

    # Image paths stored relative to the uploads folder
    cover_path = "vendor_covers/saff0.jpg"

    portfolio_paths = [
        "portfolios/saff1.jpg",
        "portfolios/saff2.jpg",
        "portfolios/saff3.jpg"
    ]

    # Verify all image files exist
    upload_folder = app.config.get("UPLOAD_FOLDER")

    if not upload_folder:
        upload_folder = os.path.join(os.path.dirname(__file__), "uploads")

    all_paths = [cover_path] + portfolio_paths

    for path in all_paths:
        full_path = os.path.join(upload_folder, path)

        if not os.path.isfile(full_path):
            print(f"Image not found: {full_path}")
            raise SystemExit

    # Attach cover image
    vendor.cover_image = cover_path

    # Reuse an empty portfolio record if one exists
    empty_portfolio = VendorPortfolio.query.filter_by(
        vendor_id=vendor.vendor_id,
        image_path=None
    ).first()

    for index, path in enumerate(portfolio_paths):
        if index == 0 and empty_portfolio:
            portfolio = empty_portfolio
            portfolio.image_path = path
        else:
            portfolio = VendorPortfolio(
                vendor_id=vendor.vendor_id,
                image_path=path,
                is_demo=True
            )
            db.session.add(portfolio)

    db.session.commit()

    print("SUCCESS! Images attached to Saffron Feast Caterers.")
    print("Cover:", vendor.cover_image)
    print("Portfolio:", portfolio_paths)
