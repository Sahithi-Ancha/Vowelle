
import os
import uuid

from flask import (
    Flask, request, jsonify, send_from_directory
)
from flask_cors import CORS
from flask_bcrypt import Bcrypt
from werkzeug.utils import secure_filename
from PIL import Image, UnidentifiedImageError

from config import Config
from models import (
    db,
    User,
    CustomerProfile,
    VendorProfile,
    ServiceVendor,
    VendorPackage,
    VendorPortfolio,
    VendorServiceArea,
    VendorAvailability,
    ShortlistedVendor,
    Conversation,
    Message,
    VendorAccountLink,
    CustomOffer,
    Booking,
    Notification,
    VendorReview,
    VendorReviewImage
)
from datetime import datetime, date
import numpy as np
import torch
from transformers import CLIPModel, CLIPProcessor


app = Flask(__name__)
app.config.from_object(Config)

CORS(app)
db.init_app(app)
bcrypt = Bcrypt(app)
# --------------------------------------------------
# IMAGE UPLOAD CONFIGURATION
# --------------------------------------------------

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads")

app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024

ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png", "webp"}

IMAGE_FOLDERS = {
    "profile": "vendor_profiles",
    "cover": "vendor_covers",
    "portfolio": "portfolios",
    "package": "packages",
    "review": "reviews"
}

for folder in IMAGE_FOLDERS.values():
    os.makedirs(os.path.join(UPLOAD_FOLDER, folder), exist_ok=True)


def allowed_image(filename):
    return (
        "." in filename
        and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS
    )


def save_uploaded_image(file, image_type):
    if not file or not file.filename:
        raise ValueError("Please select an image")

    if not allowed_image(file.filename):
        raise ValueError("Only JPG, JPEG, PNG and WEBP images are allowed")

    try:
        image = Image.open(file.stream)
        image.verify()
    except (UnidentifiedImageError, OSError):
        raise ValueError("The uploaded file is not a valid image")

    file.stream.seek(0)

    extension = file.filename.rsplit(".", 1)[1].lower()
    filename = f"{uuid.uuid4().hex}.{extension}"

    folder = IMAGE_FOLDERS[image_type]
    destination = os.path.join(UPLOAD_FOLDER, folder)

    file.save(os.path.join(destination, filename))

    return f"{folder}/{filename}"


def delete_uploaded_image(image_path):
    if not image_path:
        return

    full_path = os.path.realpath(
        os.path.join(UPLOAD_FOLDER, image_path)
    )

    upload_root = os.path.realpath(UPLOAD_FOLDER)

    if os.path.commonpath([upload_root, full_path]) != upload_root:
        return

    if os.path.isfile(full_path):
        os.remove(full_path)

ALLOWED_CATEGORIES = [
    "Food & Catering",
    "Photography & Videography",
    "Sound & Lighting",
    "Decoration",
    "Banquet Halls"
]

ALLOWED_EVENT_TYPES = [
    "All Events",
    "Wedding",
    "Reception",
    "Engagement",
    "Haldi",
    "Mehendi"
]


with app.app_context():
    db.create_all()
    print("Vowelle database connected successfully!")


# --------------------------------------------------
# NOTIFICATION HELPER
# --------------------------------------------------

def create_notification(
    recipient_id,
    title,
    message,
    notification_type,
    booking_id=None
):
    notification = Notification(
        recipient_id=recipient_id,
        title=title,
        message=message,
        notification_type=notification_type,
        related_booking_id=booking_id
    )

    db.session.add(notification)
    return notification


def notification_to_dict(notification):
    return {
        "notification_id": notification.notification_id,
        "title": notification.title,
        "message": notification.message,
        "notification_type": notification.notification_type,
        "related_booking_id": notification.related_booking_id,
        "is_read": notification.is_read,
        "created_at": notification.created_at.isoformat()
        if notification.created_at else None
    }


# --------------------------------------------------
# HOME
# --------------------------------------------------

@app.route("/")
def home():
    return jsonify({"message": "Welcome to Vowelle API"})


# --------------------------------------------------
# REGISTRATION AND LOGIN
# --------------------------------------------------

@app.route("/api/register", methods=["POST"])
def register():
    data = request.get_json() or {}

    required = ["name", "email", "phone", "password", "role"]

    if not all(data.get(field) for field in required):
        return jsonify({"message": "All fields are required"}), 400

    role = data["role"].lower()

    if role not in ["customer", "vendor"]:
        return jsonify({"message": "Invalid role"}), 400

    email = data["email"].strip().lower()

    if User.query.filter_by(email=email).first():
        return jsonify({"message": "Email already registered"}), 409

    hashed_password = bcrypt.generate_password_hash(
        data["password"]
    ).decode("utf-8")

    user = User(
        name=data["name"].strip(),
        email=email,
        phone=data["phone"].strip(),
        password_hash=hashed_password,
        role=role
    )

    db.session.add(user)
    db.session.flush()

    if role == "customer":
        db.session.add(CustomerProfile(user_id=user.user_id))
    else:
        db.session.add(VendorProfile(user_id=user.user_id))

    db.session.commit()

    return jsonify({
        "message": "Registration successful",
        "user_id": user.user_id,
        "role": user.role
    }), 201


@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json() or {}

    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    user = User.query.filter_by(email=email).first()

    if not user or not bcrypt.check_password_hash(
        user.password_hash, password
    ):
        return jsonify({"message": "Invalid email or password"}), 401

    return jsonify({
        "message": "Login successful",
        "user_id": user.user_id,
        "name": user.name,
        "role": user.role
    })


# --------------------------------------------------
# CUSTOMER PROFILE
# --------------------------------------------------

@app.route("/api/customer-profile/<int:user_id>", methods=["GET"])
def get_customer_profile(user_id):
    user = db.session.get(User, user_id)

    if not user or user.role != "customer":
        return jsonify({"message": "Customer not found"}), 404

    profile = CustomerProfile.query.filter_by(
        user_id=user_id
    ).first()

    return jsonify({
        "wedding_date": profile.wedding_date.isoformat()
        if profile and profile.wedding_date else "",
        "wedding_location": profile.wedding_location or ""
        if profile else "",
        "budget": profile.budget or ""
        if profile else "",
        "guest_count": profile.guest_count or ""
        if profile else ""
    })


@app.route("/api/customer-profile/<int:user_id>", methods=["PUT"])
def update_customer_profile(user_id):
    user = db.session.get(User, user_id)

    if not user or user.role != "customer":
        return jsonify({"message": "Customer not found"}), 404

    profile = CustomerProfile.query.filter_by(
        user_id=user_id
    ).first()

    if not profile:
        return jsonify({"message": "Customer profile not found"}), 404

    data = request.get_json() or {}

    try:
        wedding_date = data.get("wedding_date", "")
        budget = data.get("budget", "")
        guest_count = data.get("guest_count", "")

        profile.wedding_date = (
            date.fromisoformat(wedding_date) if wedding_date else None
        )

        profile.wedding_location = (
            data.get("wedding_location") or ""
        ).strip()

        profile.budget = float(budget) if budget != "" else None
        profile.guest_count = int(guest_count) if guest_count != "" else None

        if profile.budget is not None and profile.budget < 0:
            return jsonify({"message": "Budget cannot be negative"}), 400

        if profile.guest_count is not None and profile.guest_count < 0:
            return jsonify({"message": "Guest count cannot be negative"}), 400

        db.session.commit()

        return jsonify({
            "message": "Wedding details saved successfully!"
        })

    except ValueError:
        db.session.rollback()
        return jsonify({
            "message": "Please enter valid wedding details"
        }), 400


# --------------------------------------------------
# VENDOR CATEGORIES
# --------------------------------------------------

@app.route("/api/vendor-categories", methods=["GET"])
def get_vendor_categories():
    return jsonify({"categories": ALLOWED_CATEGORIES})


# --------------------------------------------------
# VISUAL SEARCH - CLIP MODEL
# --------------------------------------------------

CLIP_MODEL_NAME = "openai/clip-vit-base-patch32"
clip_model = None
clip_processor = None
# Cache portfolio embeddings so repeated searches do not re-encode every image.
portfolio_embedding_cache = {}

def load_clip_model():
    global clip_model, clip_processor

    if clip_model is None or clip_processor is None:
        print("Loading CLIP model...")
        clip_processor = CLIPProcessor.from_pretrained(CLIP_MODEL_NAME)
        clip_model = CLIPModel.from_pretrained(CLIP_MODEL_NAME)
        clip_model.eval()
        print("CLIP model loaded successfully!")

    return clip_model, clip_processor

def create_image_embedding(image):
    model, processor = load_clip_model()
    inputs = processor(images=image.convert("RGB"), return_tensors="pt")

    with torch.inference_mode():
        features = model.get_image_features(**inputs)
        if hasattr(features, "pooler_output"):
            features = features.pooler_output
        features = features / features.norm(dim=-1, keepdim=True).clamp(min=1e-12)

    return features.cpu().numpy()[0]

def get_portfolio_full_path(image_path):
    if not image_path:
        return None

    upload_root = os.path.realpath(UPLOAD_FOLDER)
    full_path = os.path.realpath(os.path.join(upload_root, image_path))

    try:
        if os.path.commonpath([upload_root, full_path]) != upload_root:
            return None
    except ValueError:
        return None

    return full_path if os.path.isfile(full_path) else None

def get_cached_portfolio_embedding(full_path):
    try:
        modified_at = os.path.getmtime(full_path)
        cache_key = (full_path, modified_at)
        cached = portfolio_embedding_cache.get(cache_key)
        if cached is not None:
            return cached

        # Remove stale cache entries for this same file after it changes.
        for old_key in [key for key in portfolio_embedding_cache if key[0] == full_path]:
            portfolio_embedding_cache.pop(old_key, None)

        with Image.open(full_path) as portfolio_image:
            embedding = create_image_embedding(portfolio_image)

        portfolio_embedding_cache[cache_key] = embedding
        return embedding
    except (UnidentifiedImageError, OSError):
        return None


# --------------------------------------------------
# VENDOR BUSINESS HELPERS
# --------------------------------------------------

def get_vendor_business(user_id):
    user = db.session.get(User, user_id)

    if not user or user.role != "vendor":
        return None, None

    link = VendorAccountLink.query.filter_by(
        user_id=user_id
    ).first()

    if not link:
        return user, None

    vendor = db.session.get(ServiceVendor, link.vendor_id)

    return user, vendor

def business_to_dict(vendor):
    return {
        "vendor_id": vendor.vendor_id,
        "business_name": vendor.business_name,
        "category": vendor.category,
        "location": vendor.location,
        "description": vendor.description or "",
        "starting_price": vendor.starting_price,
        "price_unit": vendor.price_unit,
        "contact_phone": vendor.contact_phone or "",
        "business_email": vendor.business_email or "",
        "whatsapp_number": vendor.whatsapp_number or "",
        "full_address": vendor.full_address or "",
        "city": vendor.city or "",
        "state": vendor.state or "",
        "pincode": vendor.pincode or "",
        "google_maps_url": vendor.google_maps_url or "",
        "years_experience": vendor.years_experience,
        "instagram_url": vendor.instagram_url or "",
        "website_url": vendor.website_url or "",
        "is_demo": vendor.is_demo,
        "profile_image": vendor.profile_image or "",
        "cover_image": vendor.cover_image or "",

        "service_areas": [
            area.area_name
            for area in vendor.service_areas
        ],

        "packages": [
            {
                "package_id": package.package_id,
                "package_name": package.package_name,
                "price": package.price,
                "inclusions": package.inclusions or "",
                "image_path": package.image_path or ""
            }
            for package in vendor.packages
        ],

        "portfolio": [
            {
                "image_id": item.image_id,
                "image_path": item.image_path,
                "caption": item.caption or "",
                "category": item.category or "",
                "tags": item.tags or "",
                "is_cover": item.is_cover,
                "is_demo": item.is_demo
            }
            for item in vendor.portfolio
        ]
    }

# --------------------------------------------------
# SERVE UPLOADED IMAGES
# --------------------------------------------------

@app.route("/uploads/<path:filename>", methods=["GET"])
def serve_uploaded_image(filename):
    return send_from_directory(UPLOAD_FOLDER, filename)


# --------------------------------------------------
# GET VENDOR MEDIA
# --------------------------------------------------
@app.route("/api/vendor/media/<int:user_id>", methods=["GET"])
def get_vendor_media(user_id):
    user, vendor = get_vendor_business(user_id)

    if not user or not vendor:
        return jsonify({"message": "Business not found"}), 404

    portfolio = VendorPortfolio.query.filter_by(
        vendor_id=vendor.vendor_id
    ).order_by(VendorPortfolio.image_id.asc()).all()

    packages = VendorPackage.query.filter_by(
        vendor_id=vendor.vendor_id
    ).all()

    return jsonify({
        "cover_image": vendor.cover_image or "",
        "portfolio": [
            {
                "image_id": item.image_id,
                "image_path": item.image_path,
                "caption": item.caption or ""
            }
            for item in portfolio
            if not item.is_cover
        ][:2],
        "packages": [
            {
                "package_id": item.package_id,
                "image_path": item.image_path or ""
            }
            for item in packages
        ]
    })

# --------------------------------------------------
# UPLOAD VENDOR MEDIA
# --------------------------------------------------

@app.route("/api/vendor/media", methods=["POST"])
def upload_vendor_media():
    user_id = request.form.get("user_id", type=int)
    image_type = (request.form.get("image_type") or "").strip()
    uploaded_file = request.files.get("image")

    user, vendor = get_vendor_business(user_id)

    if not user or not vendor:
        return jsonify({"message": "Business not found"}), 404

    if vendor.is_demo:
        return jsonify({
            "message": "Demo vendor images cannot be modified"
        }), 403

    if image_type not in ["cover", "portfolio", "package"]:
        return jsonify({"message": "Invalid image type"}), 400

    # Maximum 2 user-uploaded portfolio images
    if image_type == "portfolio":
        portfolio_count = VendorPortfolio.query.filter_by(
            vendor_id=vendor.vendor_id,
            is_demo=False
        ).count()

        if portfolio_count >= 2:
            return jsonify({
                "message": "You can upload a maximum of 2 portfolio images."
            }), 400

    image_path = None

    try:
        image_path = save_uploaded_image(uploaded_file, image_type)

        if image_type == "cover":
            old_path = vendor.cover_image
            vendor.cover_image = image_path

        elif image_type == "package":
            package_id = request.form.get("package_id", type=int)

            package = VendorPackage.query.filter_by(
                package_id=package_id,
                vendor_id=vendor.vendor_id
            ).first()

            if not package:
                delete_uploaded_image(image_path)
                return jsonify({"message": "Package not found"}), 404

            old_path = package.image_path
            package.image_path = image_path

        else:
            old_path = None

            portfolio_item = VendorPortfolio(
                vendor_id=vendor.vendor_id,
                image_path=image_path,
                caption=(request.form.get("caption") or "").strip(),
                category=(request.form.get("category") or "").strip(),
                tags=(request.form.get("tags") or "").strip(),
                is_demo=False,
                is_cover=False
            )

            db.session.add(portfolio_item)

        db.session.commit()

        if old_path:
            delete_uploaded_image(old_path)

        return jsonify({
            "message": "Image uploaded successfully",
            "image_path": image_path,
            "image_url": f"/uploads/{image_path}"
        }), 201

    except ValueError as error:
        db.session.rollback()
        if image_path:
            delete_uploaded_image(image_path)
        return jsonify({"message": str(error)}), 400

    except Exception:
        db.session.rollback()
        if image_path:
            delete_uploaded_image(image_path)
        raise



# --------------------------------------------------
# DELETE PORTFOLIO IMAGE
# --------------------------------------------------
@app.route(
    "/api/vendor/portfolio/<int:image_id>/<int:user_id>",
    methods=["DELETE"]
)
def delete_vendor_portfolio(image_id, user_id):
    user, vendor = get_vendor_business(user_id)

    if not user or not vendor:
        return jsonify({"message": "Business not found"}), 404

    if vendor.is_demo:
        return jsonify({
            "message": "Demo images cannot be deleted"
        }), 403

    portfolio_item = VendorPortfolio.query.filter_by(
        image_id=image_id,
        vendor_id=vendor.vendor_id,
        is_demo=False
    ).first()

    if not portfolio_item:
        return jsonify({
            "message": "Portfolio image not found"
        }), 404

    image_path = portfolio_item.image_path

    db.session.delete(portfolio_item)
    db.session.commit()

    delete_uploaded_image(image_path)

    return jsonify({
        "message": "Portfolio image deleted successfully"
    })
# --------------------------------------------------
# DELETE COVER IMAGE
# --------------------------------------------------

@app.route(
    "/api/vendor/media/<image_type>/<int:user_id>",
    methods=["DELETE"]
)
def delete_vendor_media(image_type, user_id):
    user, vendor = get_vendor_business(user_id)

    if not user or not vendor:
        return jsonify({"message": "Business not found"}), 404

    if vendor.is_demo:
        return jsonify({
            "message": "Demo images cannot be deleted"
        }), 403

    if image_type != "cover":
        return jsonify({
            "message": "Only cover images can be deleted here"
        }), 400

    old_path = vendor.cover_image
    vendor.cover_image = None

    db.session.commit()
    delete_uploaded_image(old_path)

    return jsonify({"message": "Cover image deleted successfully"})



# --------------------------------------------------
# GET VENDOR'S OWN BUSINESS
# --------------------------------------------------

@app.route("/api/vendor/business/<int:user_id>", methods=["GET"])
def get_my_business(user_id):
    user, vendor = get_vendor_business(user_id)

    if not user:
        return jsonify({"message": "Vendor account not found"}), 404

    if not vendor:
        return jsonify({
            "business_created": False,
            "message": "Please set up your business"
        })

    return jsonify({
        "business_created": True,
        "business": business_to_dict(vendor)
    })


# --------------------------------------------------
# CREATE BUSINESS LISTING
# --------------------------------------------------

@app.route("/api/vendor/business", methods=["POST"])
def create_vendor_business():
    data = request.get_json() or {}
    user_id = data.get("user_id")

    user = db.session.get(User, user_id) if user_id else None

    if not user or user.role != "vendor":
        return jsonify({
            "message": "Valid vendor account required"
        }), 404

    business_name = (data.get("business_name") or "").strip()
    category = (data.get("category") or "").strip()
    location = (data.get("location") or "").strip()
    description = (data.get("description") or "").strip()
    contact_phone = (data.get("contact_phone") or "").strip()
    business_email = (data.get("business_email") or "").strip()
    whatsapp_number = (data.get("whatsapp_number") or "").strip()
    full_address = (data.get("full_address") or "").strip()
    city = (data.get("city") or "").strip()
    state = (data.get("state") or "").strip()
    pincode = (data.get("pincode") or "").strip()
    google_maps_url = (data.get("google_maps_url") or "").strip()
    instagram_url = (data.get("instagram_url") or "").strip()
    website_url = (data.get("website_url") or "").strip()
    years_experience_value = data.get("years_experience")
    price_unit = (data.get("price_unit") or "event").strip()

    if business_email and ("@" not in business_email or "." not in business_email.rsplit("@", 1)[-1]):
        return jsonify({"message": "Enter a valid business email"}), 400

    try:
        years_experience = int(years_experience_value) if years_experience_value not in (None, "") else None
    except (TypeError, ValueError):
        return jsonify({"message": "Years of experience must be a whole number"}), 400

    if years_experience is not None and years_experience < 0:
        return jsonify({"message": "Years of experience cannot be negative"}), 400

    if not business_name or not category or not location:
        return jsonify({
            "message": "Business name, category and location are required"
        }), 400

    if category not in ALLOWED_CATEGORIES:
        return jsonify({"message": "Invalid business category"}), 400

    try:
        starting_price = float(data.get("starting_price"))
    except (TypeError, ValueError):
        return jsonify({"message": "Enter a valid starting price"}), 400

    if starting_price < 0:
        return jsonify({"message": "Price cannot be negative"}), 400

    existing_link = VendorAccountLink.query.filter_by(
        user_id=user_id
    ).first()

    if existing_link:
        old_business = db.session.get(
            ServiceVendor, existing_link.vendor_id
        )

        if old_business and not old_business.is_demo:
            return jsonify({
                "message": "You already have a business listing",
                "business": business_to_dict(old_business)
            }), 409

        db.session.delete(existing_link)
        db.session.flush()

    vendor = ServiceVendor(
        business_name=business_name,
        category=category,
        location=location,
        description=description,
        starting_price=starting_price,
        price_unit=price_unit,
        contact_phone=contact_phone,
        business_email=business_email,
        whatsapp_number=whatsapp_number,
        full_address=full_address,
        city=city,
        state=state,
        pincode=pincode,
        google_maps_url=google_maps_url,
        years_experience=years_experience,
        instagram_url=instagram_url,
        website_url=website_url,
        is_demo=False
    )

    db.session.add(vendor)
    db.session.flush()

    link = VendorAccountLink(
        user_id=user_id,
        vendor_id=vendor.vendor_id
    )

    db.session.add(link)

    profile = VendorProfile.query.filter_by(
        user_id=user_id
    ).first()

    if profile:
        profile.business_name = business_name
        profile.category = category
        profile.business_address = location
        profile.description = description

    db.session.commit()

    return jsonify({
        "message": "Business created successfully",
        "business": business_to_dict(vendor)
    }), 201


# --------------------------------------------------
# UPDATE BUSINESS DETAILS
# --------------------------------------------------

@app.route("/api/vendor/business/<int:user_id>", methods=["PUT"])
def update_vendor_business(user_id):
    user, vendor = get_vendor_business(user_id)

    if not user:
        return jsonify({"message": "Vendor account not found"}), 404

    if not vendor or vendor.is_demo:
        return jsonify({"message": "Business listing not found"}), 404

    data = request.get_json() or {}

    if "business_name" in data:
        vendor.business_name = (data["business_name"] or "").strip()

    if "category" in data:
        if data["category"] not in ALLOWED_CATEGORIES:
            return jsonify({"message": "Invalid category"}), 400
        vendor.category = data["category"]

    if "location" in data:
        vendor.location = (data["location"] or "").strip()

    if "description" in data:
        vendor.description = (data["description"] or "").strip()

    if "contact_phone" in data:
        vendor.contact_phone = (data["contact_phone"] or "").strip()

    optional_text_fields = [
        "business_email", "whatsapp_number", "full_address",
        "city", "state", "pincode", "google_maps_url",
        "instagram_url", "website_url"
    ]
    for field in optional_text_fields:
        if field in data:
            value = (data[field] or "").strip()
            setattr(vendor, field, value or None)

    if "business_email" in data and vendor.business_email:
        email = vendor.business_email
        if "@" not in email or "." not in email.rsplit("@", 1)[-1]:
            return jsonify({"message": "Enter a valid business email"}), 400

    if "years_experience" in data:
        try:
            experience = int(data["years_experience"]) if data["years_experience"] not in (None, "") else None
        except (TypeError, ValueError):
            return jsonify({"message": "Years of experience must be a whole number"}), 400
        if experience is not None and experience < 0:
            return jsonify({"message": "Years of experience cannot be negative"}), 400
        vendor.years_experience = experience

    if "price_unit" in data:
        vendor.price_unit = (data["price_unit"] or "event").strip()

    if "starting_price" in data:
        try:
            price = float(data["starting_price"])
        except (TypeError, ValueError):
            return jsonify({"message": "Invalid price"}), 400

        if price < 0:
            return jsonify({"message": "Price cannot be negative"}), 400

        vendor.starting_price = price

    profile = VendorProfile.query.filter_by(
        user_id=user_id
    ).first()

    if profile:
        profile.business_name = vendor.business_name
        profile.category = vendor.category
        profile.business_address = vendor.location
        profile.description = vendor.description

    db.session.commit()

    return jsonify({
        "message": "Business updated successfully",
        "business": business_to_dict(vendor)
    })


# --------------------------------------------------
# ADD PACKAGE
# --------------------------------------------------

@app.route("/api/vendor/packages", methods=["POST"])
def add_vendor_package():
    data = request.get_json() or {}
    user_id = data.get("user_id")

    user, vendor = get_vendor_business(user_id)

    if not user or not vendor or vendor.is_demo:
        return jsonify({"message": "Business listing not found"}), 404

    package_name = (data.get("package_name") or "").strip()
    inclusions = (data.get("inclusions") or "").strip()

    if not package_name:
        return jsonify({"message": "Package name is required"}), 400

    try:
        price = float(data.get("price"))
    except (TypeError, ValueError):
        return jsonify({"message": "Enter a valid package price"}), 400

    if price < 0:
        return jsonify({"message": "Package price cannot be negative"}), 400

    package = VendorPackage(
        vendor_id=vendor.vendor_id,
        package_name=package_name,
        price=price,
        inclusions=inclusions
    )

    db.session.add(package)
    db.session.commit()

    return jsonify({
        "message": "Package added successfully",
        "package_id": package.package_id
    }), 201


# --------------------------------------------------
# DELETE PACKAGE
# --------------------------------------------------

@app.route(
    "/api/vendor/packages/<int:package_id>/<int:user_id>",
    methods=["DELETE"]
)
def delete_vendor_package(package_id, user_id):
    user, vendor = get_vendor_business(user_id)

    if not user or not vendor:
        return jsonify({"message": "Business not found"}), 404

    package = VendorPackage.query.filter_by(
        package_id=package_id,
        vendor_id=vendor.vendor_id
    ).first()

    if not package:
        return jsonify({"message": "Package not found"}), 404

    if Conversation.query.filter_by(package_id=package_id).first():
        return jsonify({
            "message": "This package is already referenced by a conversation"
        }), 409

    if CustomOffer.query.filter_by(package_id=package_id).first():
        return jsonify({
            "message": "This package is already referenced by an offer"
        }), 409

    db.session.delete(package)
    db.session.commit()

    return jsonify({"message": "Package deleted successfully"})


# --------------------------------------------------
# ADD SERVICE AREA
# --------------------------------------------------

@app.route("/api/vendor/service-areas", methods=["POST"])
def add_service_area():
    data = request.get_json() or {}
    user_id = data.get("user_id")
    area_name = (data.get("area_name") or "").strip()

    user, vendor = get_vendor_business(user_id)

    if not user or not vendor or vendor.is_demo:
        return jsonify({"message": "Business not found"}), 404

    if not area_name:
        return jsonify({"message": "Enter a service area"}), 400

    existing = VendorServiceArea.query.filter_by(
        vendor_id=vendor.vendor_id,
        area_name=area_name
    ).first()

    if existing:
        return jsonify({"message": "Service area already exists"}), 409

    area = VendorServiceArea(
        vendor_id=vendor.vendor_id,
        area_name=area_name
    )

    db.session.add(area)
    db.session.commit()

    return jsonify({
        "message": "Service area added successfully",
        "area_id": area.area_id
    }), 201


# --------------------------------------------------
# DELETE SERVICE AREA
# --------------------------------------------------

@app.route(
    "/api/vendor/service-areas/<int:area_id>/<int:user_id>",
    methods=["DELETE"]
)
def delete_service_area(area_id, user_id):
    user, vendor = get_vendor_business(user_id)

    if not user or not vendor:
        return jsonify({"message": "Business not found"}), 404

    area = VendorServiceArea.query.filter_by(
        area_id=area_id,
        vendor_id=vendor.vendor_id
    ).first()

    if not area:
        return jsonify({"message": "Service area not found"}), 404

    db.session.delete(area)
    db.session.commit()

    return jsonify({"message": "Service area removed successfully"})


# --------------------------------------------------
# VENDOR AVAILABILITY MANAGEMENT
# --------------------------------------------------

@app.route("/api/vendor/availability/<int:user_id>", methods=["GET"])
def get_vendor_availability(user_id):
    user, vendor = get_vendor_business(user_id)

    if not user or not vendor or vendor.is_demo:
        return jsonify({"message": "Business not found"}), 404

    entries = VendorAvailability.query.filter_by(
        vendor_id=vendor.vendor_id
    ).order_by(VendorAvailability.available_date.asc()).all()

    return jsonify({
        "availability": [
            {
                "availability_id": item.availability_id,
                "available_date": item.available_date.isoformat(),
                "status": item.status
            }
            for item in entries
        ]
    })


@app.route("/api/vendor/availability", methods=["POST"])
def update_vendor_availability():
    data = request.get_json() or {}

    user_id = data.get("user_id")
    date_value = data.get("available_date")
    status = (data.get("status") or "").strip()

    user, vendor = get_vendor_business(user_id)

    if not user or not vendor or vendor.is_demo:
        return jsonify({"message": "Business not found"}), 404

    if status not in ["Available", "Unavailable"]:
        return jsonify({
            "message": "Status must be Available or Unavailable"
        }), 400

    try:
        selected_date = date.fromisoformat(date_value)
    except (ValueError, TypeError):
        return jsonify({"message": "Enter a valid date"}), 400

    if selected_date < date.today():
        return jsonify({
            "message": "Past dates cannot be updated"
        }), 400

    existing = VendorAvailability.query.filter_by(
        vendor_id=vendor.vendor_id,
        available_date=selected_date
    ).first()

    if existing:
        existing.status = status
        message = "Availability updated successfully"
    else:
        existing = VendorAvailability(
            vendor_id=vendor.vendor_id,
            available_date=selected_date,
            status=status
        )
        db.session.add(existing)
        message = "Availability added successfully"

    db.session.commit()

    return jsonify({
        "message": message,
        "availability": {
            "availability_id": existing.availability_id,
            "available_date": existing.available_date.isoformat(),
            "status": existing.status
        }
    }), 200


# --------------------------------------------------
# CUSTOMER VISUAL VENDOR SEARCH
# --------------------------------------------------

@app.route("/api/vendors/visual-search", methods=["POST"])
def visual_vendor_search():
    uploaded_file = request.files.get("image")
    category = (request.form.get("category") or "").strip()

    if not uploaded_file or not uploaded_file.filename:
        return jsonify({"message": "Please upload an inspiration image"}), 400

    if not allowed_image(uploaded_file.filename):
        return jsonify({"message": "Only JPG, JPEG, PNG and WEBP images are allowed"}), 400

    if uploaded_file.content_length and uploaded_file.content_length > 5 * 1024 * 1024:
        return jsonify({"message": "Image size must be below 5 MB"}), 400

    if category not in ALLOWED_CATEGORIES:
        return jsonify({"message": "Please select a valid category"}), 400

    try:
        with Image.open(uploaded_file.stream) as source_image:
            query_image = source_image.convert("RGB")
        query_embedding = create_image_embedding(query_image)

        vendors = ServiceVendor.query.filter(
            ServiceVendor.is_visible == True,
            ServiceVendor.category == category
        ).all()

        vendor_results = []
        for vendor in vendors:
            # Exclude cover images: compare only actual portfolio work.
            portfolio_images = VendorPortfolio.query.filter(
                VendorPortfolio.vendor_id == vendor.vendor_id,
                VendorPortfolio.image_path.isnot(None),
                VendorPortfolio.image_path != "",
                VendorPortfolio.is_cover == False
            ).all()

            image_matches = []
            for portfolio_item in portfolio_images:
                full_path = get_portfolio_full_path(portfolio_item.image_path)
                if not full_path:
                    continue

                portfolio_embedding = get_cached_portfolio_embedding(full_path)
                if portfolio_embedding is None:
                    continue

                similarity = float(np.dot(query_embedding, portfolio_embedding))
                image_matches.append({
                    "image_id": portfolio_item.image_id,
                    "image_path": portfolio_item.image_path,
                    "caption": portfolio_item.caption or "",
                    "similarity": similarity
                })

            if not image_matches:
                continue

            image_matches.sort(key=lambda item: item["similarity"], reverse=True)
            best_match = image_matches[0]
            vendor_results.append({
                "vendor_id": vendor.vendor_id,
                "business_name": vendor.business_name,
                "category": vendor.category,
                "location": vendor.location,
                "description": vendor.description or "",
                "starting_price": vendor.starting_price,
                "price_unit": vendor.price_unit,
                "cover_image": vendor.cover_image or "",
                "is_demo": vendor.is_demo,
                "match_score": round(best_match["similarity"], 4),
                "matched_image": best_match,
                "matched_image_count": len(image_matches)
            })

        vendor_results.sort(key=lambda item: item["match_score"], reverse=True)
        return jsonify({
            "category": category,
            "total": len(vendor_results),
            "vendors": vendor_results
        }), 200

    except (UnidentifiedImageError, OSError):
        return jsonify({"message": "The uploaded file is not a valid image"}), 400
    except Exception as error:
        db.session.rollback()
        app.logger.exception("Visual search failed: %s", error)
        return jsonify({"message": "Something went wrong during visual search"}), 500


# --------------------------------------------------
# CUSTOMER VENDOR DISCOVERY
# --------------------------------------------------

@app.route("/api/vendors", methods=["GET"])
def get_vendors():
    category = request.args.get("category")
    location = request.args.get("location")
    max_price = request.args.get("max_price")
    search = request.args.get("search")

    query = ServiceVendor.query.filter(
    ServiceVendor.is_visible == True
)

    if category:
        query = query.filter(
            ServiceVendor.category.ilike(f"%{category}%")
        )

    if location:
        query = query.filter(
            db.or_(
                ServiceVendor.location.ilike(f"%{location}%"),
                ServiceVendor.service_areas.any(
                    VendorServiceArea.area_name.ilike(f"%{location}%")
                )
            )
        )

    if max_price:
        try:
            query = query.filter(
                ServiceVendor.starting_price <= float(max_price)
            )
        except ValueError:
            return jsonify({"message": "Invalid maximum price"}), 400

    if search:
        query = query.filter(
            db.or_(
                ServiceVendor.business_name.ilike(f"%{search}%"),
                ServiceVendor.description.ilike(f"%{search}%")
            )
        )

    vendors = query.order_by(ServiceVendor.vendor_id).all()

    result = []

    for vendor in vendors:
        valid_reviews = [
            review for review in vendor.reviews
            if review.rating is not None
        ]

        review_count = len(valid_reviews)

        average_rating = (
            round(
                sum(review.rating for review in valid_reviews)
                / review_count, 1
            )
            if review_count else 0
        )

        result.append({
            "vendor_id": vendor.vendor_id,
            "business_name": vendor.business_name,
            "category": vendor.category,
            "location": vendor.location,
            "description": vendor.description or "",
            "starting_price": vendor.starting_price,
            "price_unit": vendor.price_unit,
            "contact_phone": vendor.contact_phone or "",
            "business_email": vendor.business_email or "",
            "whatsapp_number": vendor.whatsapp_number or "",
            "full_address": vendor.full_address or "",
            "city": vendor.city or "",
            "state": vendor.state or "",
            "pincode": vendor.pincode or "",
            "google_maps_url": vendor.google_maps_url or "",
            "years_experience": vendor.years_experience,
            "instagram_url": vendor.instagram_url or "",
            "website_url": vendor.website_url or "",
            "is_demo": vendor.is_demo,

            "profile_image": vendor.profile_image or "",
            "cover_image": vendor.cover_image or "",

            "average_rating": average_rating,
            "review_count": review_count,

            "service_areas": [
                area.area_name
                for area in vendor.service_areas
            ],

            "packages": [
                {
                    "package_id": package.package_id,
                    "package_name": package.package_name,
                    "price": package.price,
                    "inclusions": package.inclusions or "",
                    "image_path": package.image_path or ""
                }
                for package in vendor.packages
            ],

            "portfolio": [
                {
                    "image_id": image.image_id,
                    "image_path": image.image_path,
                    "caption": image.caption or "",
                    "category": image.category or "",
                    "tags": image.tags or "",
                    "is_cover": image.is_cover,
                    "is_demo": image.is_demo
                }
                for image in vendor.portfolio
            ]
        })

    return jsonify({
        "total": len(result),
        "vendors": result
    })

# --------------------------------------------------
# VENDOR DETAILS
# --------------------------------------------------

@app.route("/api/vendors/<int:vendor_id>", methods=["GET"])
def get_vendor_details(vendor_id):
    vendor = db.session.get(ServiceVendor, vendor_id)

    if not vendor:
        return jsonify({"message": "Vendor not found"}), 404

    valid_reviews = [
        review for review in vendor.reviews
        if review.rating is not None
    ]

    review_count = len(valid_reviews)

    average_rating = (
        round(
            sum(review.rating for review in valid_reviews)
            / review_count, 1
        )
        if review_count else 0
    )

    return jsonify({
        "vendor_id": vendor.vendor_id,
        "business_name": vendor.business_name,
        "category": vendor.category,
        "location": vendor.location,
        "description": vendor.description or "",
        "starting_price": vendor.starting_price,
        "price_unit": vendor.price_unit,
        "contact_phone": vendor.contact_phone or "",
        "business_email": vendor.business_email or "",
        "whatsapp_number": vendor.whatsapp_number or "",
        "full_address": vendor.full_address or "",
        "city": vendor.city or "",
        "state": vendor.state or "",
        "pincode": vendor.pincode or "",
        "google_maps_url": vendor.google_maps_url or "",
        "years_experience": vendor.years_experience,
        "instagram_url": vendor.instagram_url or "",
        "website_url": vendor.website_url or "",
        "is_demo": vendor.is_demo,

        "profile_image": vendor.profile_image or "",
        "cover_image": vendor.cover_image or "",

        "average_rating": average_rating,
        "review_count": review_count,

        "service_areas": [
            area.area_name
            for area in vendor.service_areas
        ],

        "packages": [
            {
                "package_id": package.package_id,
                "package_name": package.package_name,
                "price": package.price,
                "inclusions": package.inclusions or "",
                "image_path": package.image_path or ""
            }
            for package in vendor.packages
        ],

        "portfolio": [
            {
                "image_id": item.image_id,
                "image_path": item.image_path,
                "caption": item.caption or "",
                "category": item.category or "",
                "tags": item.tags or "",
                "is_cover": item.is_cover,
                "is_demo": item.is_demo
            }
            for item in vendor.portfolio
        ]
    })


# --------------------------------------------------
# CUSTOMER CHECKS VENDOR AVAILABILITY
# --------------------------------------------------

@app.route(
    "/api/vendors/<int:vendor_id>/availability",
    methods=["GET"]
)
def check_vendor_availability(vendor_id):
    date_value = request.args.get("date")

    vendor = db.session.get(ServiceVendor, vendor_id)

    if not vendor:
        return jsonify({"message": "Vendor not found"}), 404

    try:
        selected_date = date.fromisoformat(date_value)
    except (ValueError, TypeError):
        return jsonify({"message": "Enter a valid date"}), 400

    if selected_date < date.today():
        return jsonify({
            "status": "Invalid",
            "message": "Please select a future date"
        }), 400

    existing_booking = Booking.query.filter(
        Booking.vendor_id == vendor_id,
        Booking.wedding_date == selected_date,
        Booking.status.in_(["Pending", "Accepted"])
    ).first()

    if existing_booking:
        return jsonify({
            "status": "Unavailable",
            "message": "This vendor already has a booking request for this date"
        })

    availability = VendorAvailability.query.filter_by(
        vendor_id=vendor_id,
        available_date=selected_date
    ).first()

    if not availability:
        return jsonify({
            "status": "Not Updated",
            "message": "The vendor has not updated availability for this date"
        })

    return jsonify({
        "status": availability.status,
        "message": (
            "This vendor is available on the selected date"
            if availability.status == "Available"
            else "This vendor is unavailable on the selected date"
        )
    })


# --------------------------------------------------
# SHORTLIST
# --------------------------------------------------

@app.route("/api/shortlist", methods=["POST"])
def add_to_shortlist():
    data = request.get_json() or {}

    user_id = data.get("user_id")
    vendor_id = data.get("vendor_id")

    if not user_id or not vendor_id:
        return jsonify({
            "message": "User ID and vendor ID are required"
        }), 400

    user = db.session.get(User, user_id)
    vendor = db.session.get(ServiceVendor, vendor_id)

    if not user or user.role != "customer":
        return jsonify({"message": "Customer not found"}), 404

    if not vendor:
        return jsonify({"message": "Vendor not found"}), 404

    existing = ShortlistedVendor.query.filter_by(
        user_id=user_id,
        vendor_id=vendor_id
    ).first()

    if existing:
        return jsonify({
            "message": "Vendor is already shortlisted"
        }), 200

    item = ShortlistedVendor(
        user_id=user_id,
        vendor_id=vendor_id
    )

    db.session.add(item)
    db.session.commit()

    return jsonify({"message": "Vendor added to shortlist"}), 201


@app.route("/api/shortlist/<int:user_id>", methods=["GET"])
def get_shortlist(user_id):
    user = db.session.get(User, user_id)

    if not user or user.role != "customer":
        return jsonify({"message": "Customer not found"}), 404

    items = ShortlistedVendor.query.filter_by(
        user_id=user_id
    ).order_by(ShortlistedVendor.created_at.desc()).all()

    result = []

    for item in items:
        vendor = db.session.get(ServiceVendor, item.vendor_id)

        if not vendor:
            continue

        result.append({
            "shortlist_id": item.shortlist_id,
            "vendor_id": vendor.vendor_id,
            "business_name": vendor.business_name,
            "category": vendor.category,
            "location": vendor.location,
            "description": vendor.description,
            "starting_price": vendor.starting_price,
            "price_unit": vendor.price_unit,
            "is_demo": vendor.is_demo
        })

    return jsonify({
        "total": len(result),
        "shortlist": result
    })


@app.route(
    "/api/shortlist/<int:user_id>/<int:vendor_id>",
    methods=["DELETE"]
)
def remove_from_shortlist(user_id, vendor_id):
    item = ShortlistedVendor.query.filter_by(
        user_id=user_id,
        vendor_id=vendor_id
    ).first()

    if not item:
        return jsonify({
            "message": "Shortlisted vendor not found"
        }), 404

    db.session.delete(item)
    db.session.commit()

    return jsonify({"message": "Vendor removed from shortlist"})


# --------------------------------------------------
# MESSAGING
# --------------------------------------------------

def can_access_conversation(conversation, user_id):
    if conversation.customer_id == user_id:
        return True

    vendor_link = VendorAccountLink.query.filter_by(
        user_id=user_id,
        vendor_id=conversation.vendor_id
    ).first()

    return vendor_link is not None


@app.route("/api/conversations", methods=["POST"])
def create_conversation():
    data = request.get_json() or {}

    customer_id = data.get("customer_id")
    vendor_id = data.get("vendor_id")
    package_id = data.get("package_id")
    initial_message = (data.get("message") or "").strip()

    customer = db.session.get(User, customer_id) if customer_id else None
    vendor = db.session.get(ServiceVendor, vendor_id) if vendor_id else None

    if not customer or customer.role != "customer":
        return jsonify({
            "message": "Valid customer account required"
        }), 404

    if not vendor:
        return jsonify({"message": "Vendor not found"}), 404

    if package_id:
        package = VendorPackage.query.filter_by(
            package_id=package_id,
            vendor_id=vendor_id
        ).first()

        if not package:
            return jsonify({"message": "Invalid vendor package"}), 400

    conversation = Conversation.query.filter_by(
        customer_id=customer_id,
        vendor_id=vendor_id
    ).first()

    if not conversation:
        conversation = Conversation(
            customer_id=customer_id,
            vendor_id=vendor_id,
            package_id=package_id
        )
        db.session.add(conversation)
        db.session.flush()

    elif package_id and not conversation.package_id:
        conversation.package_id = package_id

    if initial_message:
        db.session.add(Message(
            conversation_id=conversation.conversation_id,
            sender_id=customer_id,
            message_text=initial_message
        ))

    db.session.commit()

    return jsonify({
        "message": "Conversation opened successfully",
        "conversation_id": conversation.conversation_id
    }), 201


@app.route(
    "/api/conversations/<int:conversation_id>/messages",
    methods=["POST"]
)
def send_message(conversation_id):
    data = request.get_json() or {}

    sender_id = data.get("sender_id")
    message_text = (data.get("message_text") or "").strip()

    conversation = db.session.get(Conversation, conversation_id)
    sender = db.session.get(User, sender_id) if sender_id else None

    if not conversation or not sender:
        return jsonify({
            "message": "Conversation or user not found"
        }), 404

    if not can_access_conversation(conversation, sender_id):
        return jsonify({"message": "Access denied"}), 403

    if sender.role == "customer" and sender_id != conversation.customer_id:
        return jsonify({"message": "Access denied"}), 403

    if sender.role not in ["customer", "vendor"]:
        return jsonify({"message": "Access denied"}), 403

    if not message_text:
        return jsonify({"message": "Message cannot be empty"}), 400

    message = Message(
        conversation_id=conversation_id,
        sender_id=sender_id,
        message_text=message_text
    )

    conversation.updated_at = datetime.utcnow()

    db.session.add(message)
    db.session.commit()

    return jsonify({
        "message": "Message sent",
        "message_id": message.message_id
    }), 201


@app.route(
    "/api/conversations/<int:conversation_id>/messages",
    methods=["GET"]
)
def get_messages(conversation_id):
    user_id = request.args.get("user_id", type=int)

    conversation = db.session.get(Conversation, conversation_id)

    if not conversation:
        return jsonify({"message": "Conversation not found"}), 404

    if not user_id or not can_access_conversation(conversation, user_id):
        return jsonify({"message": "Access denied"}), 403

    messages = Message.query.filter_by(
        conversation_id=conversation_id
    ).order_by(Message.created_at.asc()).all()

    return jsonify([
        {
            "message_id": item.message_id,
            "sender_id": item.sender_id,
            "message_text": item.message_text,
            "created_at": item.created_at.isoformat()
            if item.created_at else None
        }
        for item in messages
    ])


@app.route("/api/conversations/user/<int:user_id>", methods=["GET"])
def get_user_conversations(user_id):
    user = db.session.get(User, user_id)

    if not user:
        return jsonify({"message": "User not found"}), 404

    if user.role == "customer":
        conversations = Conversation.query.filter_by(
            customer_id=user_id
        ).order_by(Conversation.updated_at.desc()).all()

    elif user.role == "vendor":
        links = VendorAccountLink.query.filter_by(
            user_id=user_id
        ).all()

        vendor_ids = [link.vendor_id for link in links]

        conversations = Conversation.query.filter(
            Conversation.vendor_id.in_(vendor_ids)
        ).order_by(Conversation.updated_at.desc()).all()

    else:
        return jsonify({"message": "Invalid user role"}), 403

    results = []

    for conversation in conversations:
        vendor = db.session.get(
            ServiceVendor, conversation.vendor_id
        )
        customer = db.session.get(
            User, conversation.customer_id
        )

        last_message = Message.query.filter_by(
            conversation_id=conversation.conversation_id
        ).order_by(Message.created_at.desc()).first()

        results.append({
            "conversation_id": conversation.conversation_id,
            "vendor_id": conversation.vendor_id,
            "vendor_name": vendor.business_name if vendor else "",
            "customer_id": conversation.customer_id,
            "customer_name": customer.name if customer else "",
            "package_id": conversation.package_id,
            "last_message": last_message.message_text if last_message else "",
            "updated_at": conversation.updated_at.isoformat()
            if conversation.updated_at else None
        })

    return jsonify(results)


# --------------------------------------------------
# CUSTOM PACKAGE OFFERS
# --------------------------------------------------

@app.route(
    "/api/conversations/<int:conversation_id>/offers",
    methods=["POST"]
)
def create_custom_offer(conversation_id):
    data = request.get_json() or {}

    vendor_user_id = data.get("vendor_user_id")
    package_id = data.get("package_id")
    customization = (
        data.get("customization_details") or ""
    ).strip()

    try:
        additional_price = float(data.get("additional_price", 0))
    except (TypeError, ValueError):
        return jsonify({"message": "Invalid additional price"}), 400

    conversation = db.session.get(
        Conversation, conversation_id
    )

    if not conversation:
        return jsonify({"message": "Conversation not found"}), 404

    link = VendorAccountLink.query.filter_by(
        user_id=vendor_user_id,
        vendor_id=conversation.vendor_id
    ).first()

    if not link:
        return jsonify({
            "message": "Only the linked vendor can send offers"
        }), 403

    if not customization:
        return jsonify({
            "message": "Customization details are required"
        }), 400

    if additional_price < 0:
        return jsonify({
            "message": "Additional price cannot be negative"
        }), 400

    original_price = None

    if package_id:
        package = VendorPackage.query.filter_by(
            package_id=package_id,
            vendor_id=conversation.vendor_id
        ).first()

        if not package:
            return jsonify({"message": "Invalid package"}), 400

        original_price = package.price
        final_price = original_price + additional_price

    else:
        try:
            final_price = float(data.get("final_price"))
        except (TypeError, ValueError):
            return jsonify({
                "message": "Final price is required for a custom quote"
            }), 400

    if final_price < 0:
        return jsonify({
            "message": "Final price cannot be negative"
        }), 400

    offer = CustomOffer(
        conversation_id=conversation_id,
        package_id=package_id,
        customization_details=customization,
        original_price=original_price,
        additional_price=additional_price,
        final_price=final_price,
        status="Pending"
    )

    db.session.add(offer)
    db.session.flush()

    customer = db.session.get(User, conversation.customer_id)

    create_notification(
        recipient_id=conversation.customer_id,
        title="New Custom Package Offer",
        message=(
            f"{customer.name if customer else 'A vendor'} has sent "
            f"a custom offer of ₹{final_price:,.0f}."
        ),
        notification_type="offer_received"
    )

    db.session.commit()

    return jsonify({
        "message": "Custom offer sent successfully",
        "offer_id": offer.offer_id,
        "original_price": original_price,
        "additional_price": additional_price,
        "final_price": final_price,
        "status": offer.status
    }), 201


@app.route(
    "/api/conversations/<int:conversation_id>/offers",
    methods=["GET"]
)
def get_custom_offers(conversation_id):
    user_id = request.args.get("user_id", type=int)

    conversation = db.session.get(
        Conversation, conversation_id
    )

    if not conversation:
        return jsonify({"message": "Conversation not found"}), 404

    if not user_id or not can_access_conversation(conversation, user_id):
        return jsonify({"message": "Access denied"}), 403

    offers = CustomOffer.query.filter_by(
        conversation_id=conversation_id
    ).order_by(CustomOffer.created_at.desc()).all()

    return jsonify([
        {
            "offer_id": offer.offer_id,
            "package_id": offer.package_id,
            "customization_details": offer.customization_details,
            "original_price": offer.original_price,
            "additional_price": offer.additional_price,
            "final_price": offer.final_price,
            "status": offer.status,
            "created_at": offer.created_at.isoformat()
            if offer.created_at else None
        }
        for offer in offers
    ])


@app.route("/api/offers/<int:offer_id>/respond", methods=["PATCH"])
def respond_to_custom_offer(offer_id):
    data = request.get_json() or {}

    user_id = data.get("user_id")
    response_status = data.get("status")

    offer = db.session.get(CustomOffer, offer_id)

    if not offer:
        return jsonify({"message": "Offer not found"}), 404

    conversation = db.session.get(
        Conversation, offer.conversation_id
    )

    if not conversation or conversation.customer_id != user_id:
        return jsonify({
            "message": "Only the customer can respond"
        }), 403

    if response_status not in ["Accepted", "Declined"]:
        return jsonify({"message": "Invalid response"}), 400

    if offer.status != "Pending":
        return jsonify({
            "message": "This offer has already been responded to"
        }), 400

    offer.status = response_status

    vendor_link = VendorAccountLink.query.filter_by(
        vendor_id=conversation.vendor_id
    ).first()

    if vendor_link:
        create_notification(
            recipient_id=vendor_link.user_id,
            title=f"Custom Offer {response_status}",
            message=(
                f"The customer has {response_status.lower()} "
                f"your custom package offer."
            ),
            notification_type=f"offer_{response_status.lower()}"
        )

    db.session.commit()

    return jsonify({
        "message": f"Offer {response_status.lower()} successfully",
        "offer_id": offer.offer_id,
        "status": offer.status
    })


# --------------------------------------------------
# BOOKING MANAGEMENT
# --------------------------------------------------

def booking_to_dict(booking):
    customer = db.session.get(User, booking.customer_id)
    vendor = db.session.get(ServiceVendor, booking.vendor_id)

    return {
        "booking_id": booking.booking_id,
        "customer_id": booking.customer_id,
        "customer_name": customer.name if customer else "",
        "vendor_id": booking.vendor_id,
        "business_name": vendor.business_name if vendor else "",
        "category": vendor.category if vendor else "",
        "package_id": booking.package_id,
        "offer_id": booking.offer_id,
        "package_name": booking.package_name,
        "agreed_price": booking.agreed_price,
        "event_type": booking.event_type,
        "wedding_date": booking.wedding_date.isoformat()
        if booking.wedding_date else None,
        "wedding_location": booking.wedding_location,
        "guest_count": booking.guest_count,
        "requirements": booking.requirements or "",
        "status": booking.status,
        "created_at": booking.created_at.isoformat()
        if booking.created_at else None,
        "updated_at": booking.updated_at.isoformat()
        if booking.updated_at else None
    }


# --------------------------------------------------
# CUSTOMER CREATES A BOOKING
# --------------------------------------------------

@app.route("/api/bookings", methods=["POST"])
def create_booking():
    data = request.get_json() or {}

    customer_id = data.get("customer_id")
    package_id = data.get("package_id")
    offer_id = data.get("offer_id")

    event_type = (data.get("event_type") or "Wedding").strip()

    if event_type not in ALLOWED_EVENT_TYPES:
        return jsonify({"message": "Invalid event type"}), 400

    customer = db.session.get(User, customer_id) if customer_id else None

    if not customer or customer.role != "customer":
        return jsonify({
            "message": "Valid customer account required"
        }), 404

    if bool(package_id) == bool(offer_id):
        return jsonify({
            "message": "Select either a package or an accepted custom offer"
        }), 400

    try:
        wedding_date = date.fromisoformat(
            data.get("wedding_date", "")
        )
    except (ValueError, TypeError):
        return jsonify({
            "message": "Enter a valid wedding date"
        }), 400

    if wedding_date < date.today():
        return jsonify({
            "message": "Event date cannot be in the past"
        }), 400

    wedding_location = (
        data.get("wedding_location") or ""
    ).strip()

    if not wedding_location:
        return jsonify({
            "message": "Event location is required"
        }), 400

    try:
        guest_count = (
            int(data["guest_count"])
            if data.get("guest_count") not in [None, ""]
            else None
        )
    except (TypeError, ValueError):
        return jsonify({
            "message": "Enter a valid guest count"
        }), 400

    if guest_count is not None and guest_count <= 0:
        return jsonify({
            "message": "Guest count must be greater than zero"
        }), 400

    package = None
    offer = None

    if package_id:
        package = db.session.get(VendorPackage, package_id)

        if not package:
            return jsonify({"message": "Package not found"}), 404

        vendor_id = package.vendor_id
        package_name = package.package_name
        agreed_price = package.price

    else:
        offer = db.session.get(CustomOffer, offer_id)

        if not offer:
            return jsonify({"message": "Custom offer not found"}), 404

        if offer.status != "Accepted":
            return jsonify({
                "message": "Only accepted custom offers can be booked"
            }), 400

        conversation = db.session.get(
            Conversation, offer.conversation_id
        )

        if not conversation or conversation.customer_id != customer_id:
            return jsonify({
                "message": "This offer does not belong to you"
            }), 403

        vendor_id = conversation.vendor_id

        package = (
            db.session.get(VendorPackage, offer.package_id)
            if offer.package_id else None
        )

        package_name = (
            f"Customized - {package.package_name}"
            if package else "Customized Package"
        )

        agreed_price = offer.final_price

    # Check vendor availability before creating the booking.

    availability = VendorAvailability.query.filter_by(
        vendor_id=vendor_id,
        available_date=wedding_date
    ).first()

    if not availability:
        return jsonify({
            "message": "The vendor has not updated availability for this date"
        }), 409

    if availability.status != "Available":
        return jsonify({
            "message": "The vendor is unavailable on this date"
        }), 409

    existing_booking = Booking.query.filter(
        Booking.vendor_id == vendor_id,
        Booking.wedding_date == wedding_date,
        Booking.status.in_(["Pending", "Accepted"])
    ).first()

    if existing_booking:
        return jsonify({
            "message": "This vendor already has a booking request for this date"
        }), 409

    booking = Booking(
        customer_id=customer_id,
        vendor_id=vendor_id,
        package_id=package.package_id if package else None,
        offer_id=offer.offer_id if offer else None,
        package_name=package_name,
        agreed_price=agreed_price,
        event_type=event_type,
        wedding_date=wedding_date,
        wedding_location=wedding_location,
        guest_count=guest_count,
        requirements=(data.get("requirements") or "").strip(),
        status="Pending"
    )

    db.session.add(booking)
    db.session.flush()

    vendor_link = VendorAccountLink.query.filter_by(
        vendor_id=vendor_id
    ).first()

    if vendor_link:
        create_notification(
            recipient_id=vendor_link.user_id,
            title="New Booking Request",
            message=(
                f"{customer.name} has requested "
                f"{package_name} for {event_type}."
            ),
            notification_type="booking_created",
            booking_id=booking.booking_id
        )

    db.session.commit()

    return jsonify({
        "message": "Booking request submitted successfully",
        "booking": booking_to_dict(booking)
    }), 201


# --------------------------------------------------
# CUSTOMER VIEWS THEIR BOOKINGS
# --------------------------------------------------

@app.route("/api/bookings/customer/<int:user_id>", methods=["GET"])
def get_customer_bookings(user_id):
    user = db.session.get(User, user_id)

    if not user or user.role != "customer":
        return jsonify({
            "message": "Customer not found"
        }), 404

    bookings = Booking.query.filter_by(
        customer_id=user_id
    ).order_by(Booking.created_at.desc()).all()

    return jsonify({
        "total": len(bookings),
        "bookings": [
            booking_to_dict(booking)
            for booking in bookings
        ]
    })


# --------------------------------------------------
# VENDOR VIEWS INCOMING BOOKINGS
# --------------------------------------------------

@app.route("/api/bookings/vendor/<int:user_id>", methods=["GET"])
def get_vendor_bookings(user_id):
    user = db.session.get(User, user_id)

    if not user or user.role != "vendor":
        return jsonify({
            "message": "Vendor account not found"
        }), 404

    link = VendorAccountLink.query.filter_by(
        user_id=user_id
    ).first()

    if not link:
        return jsonify({
            "total": 0,
            "bookings": [],
            "message": "Set up your business to receive bookings"
        })

    bookings = Booking.query.filter_by(
        vendor_id=link.vendor_id
    ).order_by(Booking.created_at.desc()).all()

    return jsonify({
        "total": len(bookings),
        "bookings": [
            booking_to_dict(booking)
            for booking in bookings
        ]
    })


# --------------------------------------------------
# VENDOR ACCEPTS OR REJECTS A BOOKING
# --------------------------------------------------

@app.route("/api/bookings/<int:booking_id>/status", methods=["PATCH"])
def update_booking_status(booking_id):
    data = request.get_json() or {}

    user_id = data.get("user_id")
    new_status = data.get("status")

    if new_status not in ["Accepted", "Rejected"]:
        return jsonify({
            "message": "Status must be Accepted or Rejected"
        }), 400

    user = db.session.get(User, user_id) if user_id else None

    if not user or user.role != "vendor":
        return jsonify({
            "message": "Valid vendor account required"
        }), 403

    booking = db.session.get(Booking, booking_id)

    if not booking:
        return jsonify({
            "message": "Booking not found"
        }), 404

    link = VendorAccountLink.query.filter_by(
        user_id=user_id,
        vendor_id=booking.vendor_id
    ).first()

    if not link:
        return jsonify({
            "message": "You cannot manage this booking"
        }), 403

    if booking.status != "Pending":
        return jsonify({
            "message": "This booking has already been processed"
        }), 400

    booking.status = new_status
    booking.updated_at = datetime.utcnow()

    if new_status == "Accepted":
        create_notification(
            recipient_id=booking.customer_id,
            title="Booking Accepted!",
            message=(
                f"Your booking for {booking.package_name} "
                f"has been accepted by the vendor."
            ),
            notification_type="booking_accepted",
            booking_id=booking.booking_id
        )
    else:
        create_notification(
            recipient_id=booking.customer_id,
            title="Booking Rejected",
            message=(
                f"Your booking request for {booking.package_name} "
                f"has been rejected by the vendor."
            ),
            notification_type="booking_rejected",
            booking_id=booking.booking_id
        )

    db.session.commit()

    return jsonify({
        "message": f"Booking {new_status.lower()} successfully",
        "booking": booking_to_dict(booking)
    })


# --------------------------------------------------
# NOTIFICATION APIs
# --------------------------------------------------

@app.route("/api/notifications/<int:user_id>", methods=["GET"])
def get_notifications(user_id):
    user = db.session.get(User, user_id)

    if not user:
        return jsonify({"message": "User not found"}), 404

    notifications = Notification.query.filter_by(
        recipient_id=user_id
    ).order_by(
        Notification.created_at.desc()
    ).all()

    unread_count = Notification.query.filter_by(
        recipient_id=user_id,
        is_read=False
    ).count()

    return jsonify({
        "total": len(notifications),
        "unread_count": unread_count,
        "notifications": [
            notification_to_dict(item)
            for item in notifications
        ]
    })


@app.route(
    "/api/notifications/<int:notification_id>/read",
    methods=["PATCH"]
)
def mark_notification_read(notification_id):
    data = request.get_json() or {}
    user_id = data.get("user_id")

    notification = db.session.get(
        Notification, notification_id
    )

    if not notification:
        return jsonify({"message": "Notification not found"}), 404

    if notification.recipient_id != user_id:
        return jsonify({"message": "Access denied"}), 403

    notification.is_read = True
    db.session.commit()

    return jsonify({
        "message": "Notification marked as read",
        "notification": notification_to_dict(notification)
    })


@app.route(
    "/api/notifications/<int:user_id>/read-all",
    methods=["PATCH"]
)
def mark_all_notifications_read(user_id):
    user = db.session.get(User, user_id)

    if not user:
        return jsonify({"message": "User not found"}), 404

    Notification.query.filter_by(
        recipient_id=user_id,
        is_read=False
    ).update({"is_read": True})

    db.session.commit()

    return jsonify({
        "message": "All notifications marked as read"
    })


# --------------------------------------------------
# RUN APPLICATION
# --------------------------------------------------

if __name__ == "__main__":
    app.run(debug=True, port=5000)
