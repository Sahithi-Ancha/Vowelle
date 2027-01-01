
from app import app
from models import db, ServiceVendor, VendorPackage, VendorPortfolio


vendors = [
    # FOOD & CATERING
    {
        "name": "Saffron Feast Caterers",
        "category": "Food & Catering",
        "location": "Madhapur, Hyderabad",
        "price": 450,
        "unit": "per_plate",
        "description": "Traditional Indian wedding catering with a variety of vegetarian and non-vegetarian menus.",
        "tags": "indian food, buffet, traditional, vegetarian, non vegetarian"
    },
    {
        "name": "Ananya Wedding Kitchens",
        "category": "Food & Catering",
        "location": "Kukatpally, Hyderabad",
        "price": 550,
        "unit": "per_plate",
        "description": "Wedding menus featuring regional dishes and customised food counters.",
        "tags": "south indian, telangana food, food counters, buffet"
    },
    {
        "name": "Royal Thali Events",
        "category": "Food & Catering",
        "location": "Secunderabad, Hyderabad",
        "price": 650,
        "unit": "per_plate",
        "description": "Special occasion catering with traditional thali and festive menus.",
        "tags": "thali, traditional, festive menu, indian food"
    },
    {
        "name": "The Grand Platter",
        "category": "Food & Catering",
        "location": "Gachibowli, Hyderabad",
        "price": 750,
        "unit": "per_plate",
        "description": "Contemporary wedding catering with live counters and multi-cuisine menus.",
        "tags": "live counters, multi cuisine, buffet, modern"
    },

    # PHOTOGRAPHY & VIDEOGRAPHY
    {
        "name": "FrameStory Weddings",
        "category": "Photography & Videography",
        "location": "Madhapur, Hyderabad",
        "price": 25000,
        "unit": "event",
        "description": "Wedding photography covering candid moments and traditional ceremonies.",
        "tags": "candid, traditional photography, wedding portraits"
    },
    {
        "name": "Forever Frames Studio",
        "category": "Photography & Videography",
        "location": "Gachibowli, Hyderabad",
        "price": 35000,
        "unit": "event",
        "description": "Wedding photography and cinematic films with edited albums.",
        "tags": "cinematic video, albums, portraits, candid"
    },
    {
        "name": "Golden Hour Films",
        "category": "Photography & Videography",
        "location": "Kukatpally, Hyderabad",
        "price": 45000,
        "unit": "event",
        "description": "Cinematic wedding films, couple portraits and event coverage.",
        "tags": "cinematic, wedding film, couple shoot, video"
    },
    {
        "name": "The Wedding Lens",
        "category": "Photography & Videography",
        "location": "LB Nagar, Hyderabad",
        "price": 55000,
        "unit": "event",
        "description": "Full wedding-day photo and video coverage with a focus on storytelling.",
        "tags": "full day coverage, storytelling, photography, videography"
    },

    # SOUND & LIGHTING
    {
        "name": "Echo Events",
        "category": "Sound & Lighting",
        "location": "Secunderabad, Hyderabad",
        "price": 15000,
        "unit": "event",
        "description": "Event sound systems and basic stage lighting arrangements.",
        "tags": "sound system, speakers, stage lighting"
    },
    {
        "name": "Rhythm & Lights",
        "category": "Sound & Lighting",
        "location": "Madhapur, Hyderabad",
        "price": 22000,
        "unit": "event",
        "description": "DJ sound, decorative lighting and wedding stage effects.",
        "tags": "dj, decorative lights, stage effects"
    },
    {
        "name": "BeatBox Productions",
        "category": "Sound & Lighting",
        "location": "Gachibowli, Hyderabad",
        "price": 30000,
        "unit": "event",
        "description": "Professional audio setups and coordinated event lighting.",
        "tags": "professional audio, led lights, event lighting"
    },
    {
        "name": "Aura Soundworks",
        "category": "Sound & Lighting",
        "location": "Kukatpally, Hyderabad",
        "price": 40000,
        "unit": "event",
        "description": "Premium sound and lighting concepts for large wedding celebrations.",
        "tags": "premium lighting, sound, led setup, wedding"
    },

    # DECORATION
    {
        "name": "Petal & Pearl Decor",
        "category": "Decoration",
        "location": "Madhapur, Hyderabad",
        "price": 25000,
        "unit": "event",
        "description": "Floral wedding decoration and elegant ceremony backdrops.",
        "tags": "floral, pastel, mandap, elegant"
    },
    {
        "name": "DreamMandap Designs",
        "category": "Decoration",
        "location": "LB Nagar, Hyderabad",
        "price": 40000,
        "unit": "event",
        "description": "Traditional mandap decoration and customised wedding stages.",
        "tags": "traditional, mandap, stage, flowers"
    },
    {
        "name": "The Floral Chapter",
        "category": "Decoration",
        "location": "Gachibowli, Hyderabad",
        "price": 55000,
        "unit": "event",
        "description": "Floral installations and contemporary wedding decoration themes.",
        "tags": "floral installation, modern, pastel, backdrop"
    },
    {
        "name": "Royal Vows Decor",
        "category": "Decoration",
        "location": "Secunderabad, Hyderabad",
        "price": 75000,
        "unit": "event",
        "description": "Grand wedding stage concepts and elaborate venue decoration.",
        "tags": "luxury, grand stage, traditional, royal"
    },

    # BANQUET HALLS
    {
        "name": "The Ivory Grand",
        "category": "Banquet Halls",
        "location": "Kukatpally, Hyderabad",
        "price": 50000,
        "unit": "event",
        "description": "Sample banquet venue listing for intimate wedding functions.",
        "tags": "indoor, intimate wedding, banquet hall"
    },
    {
        "name": "Pearl Palace Convention",
        "category": "Banquet Halls",
        "location": "Secunderabad, Hyderabad",
        "price": 75000,
        "unit": "event",
        "description": "Sample convention venue listing for medium-sized celebrations.",
        "tags": "convention hall, indoor, family events"
    },
    {
        "name": "The Celebration Courtyard",
        "category": "Banquet Halls",
        "location": "Gachibowli, Hyderabad",
        "price": 100000,
        "unit": "event",
        "description": "Sample event venue listing with an open courtyard concept.",
        "tags": "outdoor, courtyard, open venue"
    },
    {
        "name": "Grand Orchid Venue",
        "category": "Banquet Halls",
        "location": "Madhapur, Hyderabad",
        "price": 150000,
        "unit": "event",
        "description": "Sample premium venue listing for larger wedding celebrations.",
        "tags": "premium, large venue, indoor, wedding"
    }
]


def get_demo_business_info(item, index):
    """Generate fictional business details for demo listings."""

    slug = (
        item["name"]
        .lower()
        .replace("&", "and")
        .replace(" ", "")
    )

    area = item["location"].split(",")[0]

    return {
        "business_email": f"{slug}@example.com",

        # Fictional contact details - not real or contactable.
        "contact_phone": "",
        "whatsapp_number": "",

        "full_address": (
            f"Sample Business Address, {area}, Hyderabad "
            "(Demo listing - not a real address)"
        ),

        "city": "Hyderabad",
        "state": "Telangana",

        # No invented PIN code.
        "pincode": "",

        # Opens a general area search, not an exact business location.
        "google_maps_url": (
            "https://www.google.com/maps/search/"
            + item["location"].replace(" ", "+")
        ),

        "years_experience": 3 + (index % 8),

        # Reserved example links, not real social profiles.
        "instagram_url": f"https://example.com/{slug}/instagram",
        "website_url": f"https://example.com/{slug}",
    }


def seed_vendors():
    with app.app_context():
        db.create_all()

        added = 0
        updated = 0

        for index, item in enumerate(vendors):
            existing = ServiceVendor.query.filter_by(
                business_name=item["name"]
            ).first()

            business_info = get_demo_business_info(item, index)

            if existing:
                # Update only demo vendors. Never overwrite real accounts.
                if existing.is_demo:
                    existing.category = item["category"]
                    existing.location = item["location"]
                    existing.description = item["description"]
                    existing.starting_price = item["price"]
                    existing.price_unit = item["unit"]

                    for field, value in business_info.items():
                        setattr(existing, field, value)

                    updated += 1

                continue

            vendor = ServiceVendor(
                business_name=item["name"],
                category=item["category"],
                location=item["location"],
                description=item["description"],
                starting_price=item["price"],
                price_unit=item["unit"],
                is_demo=True,
                **business_info
            )

            db.session.add(vendor)
            db.session.flush()

            # Two sample packages for each new demo vendor.
            if item["unit"] == "per_plate":
                package_one_price = item["price"]
                package_two_price = item["price"] + 150
            else:
                package_one_price = item["price"]
                package_two_price = item["price"] + 10000

            db.session.add_all([
                VendorPackage(
                    vendor_id=vendor.vendor_id,
                    package_name="Essential Package",
                    price=package_one_price,
                    inclusions="Basic service selection; sample package details."
                ),
                VendorPackage(
                    vendor_id=vendor.vendor_id,
                    package_name="Premium Package",
                    price=package_two_price,
                    inclusions="Extended service selection; sample package details."
                )
            ])

            db.session.add(
                VendorPortfolio(
                    vendor_id=vendor.vendor_id,
                    image_path=None,
                    tags=item["tags"],
                    is_demo=True
                )
            )

            added += 1

        db.session.commit()

        total = ServiceVendor.query.count()

        print("-----------------------------------")
        print("VOWELLE DEMO VENDOR SEEDING")
        print("-----------------------------------")
        print(f"Added demo vendors: {added}")
        print(f"Updated demo vendors: {updated}")
        print(f"Total vendors in database: {total}")
        print("-----------------------------------")


if __name__ == "__main__":
    seed_vendors()
