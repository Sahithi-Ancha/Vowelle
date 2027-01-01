
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime


db = SQLAlchemy()


class User(db.Model):
    __tablename__ = "users"

    user_id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    phone = db.Column(db.String(20), nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    customer_profile = db.relationship(
        "CustomerProfile", backref="user", uselist=False
    )
    vendor_profile = db.relationship(
        "VendorProfile", backref="user", uselist=False
    )


class CustomerProfile(db.Model):
    __tablename__ = "customer_profiles"

    profile_id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer, db.ForeignKey("users.user_id"), unique=True
    )
    wedding_date = db.Column(db.Date)
    wedding_location = db.Column(db.String(200))
    budget = db.Column(db.Float)
    guest_count = db.Column(db.Integer)


class VendorProfile(db.Model):
    __tablename__ = "vendor_profiles"

    vendor_id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer, db.ForeignKey("users.user_id"), unique=True
    )
    business_name = db.Column(db.String(150))
    category = db.Column(db.String(100))
    business_address = db.Column(db.String(250))
    description = db.Column(db.Text)
    verification_status = db.Column(
        db.String(30), default="Pending"
    )


class ServiceVendor(db.Model):
    __tablename__ = "service_vendors"

    vendor_id = db.Column(db.Integer, primary_key=True)
    business_name = db.Column(db.String(150), nullable=False)
    category = db.Column(db.String(100), nullable=False)
    location = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    starting_price = db.Column(db.Float, nullable=False)
    price_unit = db.Column(db.String(30), default="event")

    # Business contact information
    contact_phone = db.Column(db.String(20))
    business_email = db.Column(db.String(120))
    whatsapp_number = db.Column(db.String(20))

    # Business address
    full_address = db.Column(db.String(300))
    city = db.Column(db.String(100))
    state = db.Column(db.String(100))
    pincode = db.Column(db.String(10))
    google_maps_url = db.Column(db.String(500))

    # Additional business information
    years_experience = db.Column(db.Integer)
    instagram_url = db.Column(db.String(300))
    website_url = db.Column(db.String(300))

    is_demo = db.Column(db.Boolean, default=True)
    is_visible = db.Column(db.Boolean, default=True, nullable=False)

    # New image fields
    profile_image = db.Column(db.String(500))
    cover_image = db.Column(db.String(500))

    packages = db.relationship(
        "VendorPackage",
        backref="vendor",
        cascade="all, delete-orphan"
    )

    portfolio = db.relationship(
        "VendorPortfolio",
        backref="vendor",
        cascade="all, delete-orphan",
        order_by="VendorPortfolio.image_id"
    )

    service_areas = db.relationship(
        "VendorServiceArea",
        backref="vendor",
        cascade="all, delete-orphan"
    )

    reviews = db.relationship(
        "VendorReview",
        backref="vendor",
        cascade="all, delete-orphan",
        order_by="VendorReview.created_at.desc()"
    )


class VendorPackage(db.Model):
    __tablename__ = "vendor_packages"

    package_id = db.Column(db.Integer, primary_key=True)
    vendor_id = db.Column(
        db.Integer,
        db.ForeignKey("service_vendors.vendor_id"),
        nullable=False
    )
    package_name = db.Column(db.String(120), nullable=False)
    price = db.Column(db.Float, nullable=False)
    inclusions = db.Column(db.Text)

    # New package image
    image_path = db.Column(db.String(500))


class VendorPortfolio(db.Model):
    __tablename__ = "vendor_portfolio"

    image_id = db.Column(db.Integer, primary_key=True)
    vendor_id = db.Column(
        db.Integer,
        db.ForeignKey("service_vendors.vendor_id"),
        nullable=False
    )

    image_path = db.Column(db.String(500))
    tags = db.Column(db.String(300))
    is_demo = db.Column(db.Boolean, default=True)

    # New portfolio fields
    caption = db.Column(db.String(250))
    category = db.Column(db.String(100))
    is_cover = db.Column(db.Boolean, default=False)


class VendorServiceArea(db.Model):
    """Areas in which a business provides its services."""

    __tablename__ = "vendor_service_areas"

    area_id = db.Column(db.Integer, primary_key=True)
    vendor_id = db.Column(
        db.Integer,
        db.ForeignKey("service_vendors.vendor_id"),
        nullable=False
    )
    area_name = db.Column(db.String(150), nullable=False)

    __table_args__ = (
        db.UniqueConstraint(
            "vendor_id",
            "area_name",
            name="unique_vendor_service_area"
        ),
    )


class VendorAvailability(db.Model):
    __tablename__ = "vendor_availability"

    availability_id = db.Column(db.Integer, primary_key=True)
    vendor_id = db.Column(
        db.Integer,
        db.ForeignKey("service_vendors.vendor_id"),
        nullable=False
    )
    available_date = db.Column(db.Date, nullable=False)
    status = db.Column(db.String(20), default="Available")


class VendorReview(db.Model):
    __tablename__ = "vendor_reviews"

    review_id = db.Column(db.Integer, primary_key=True)
    vendor_id = db.Column(
        db.Integer,
        db.ForeignKey("service_vendors.vendor_id"),
        nullable=False
    )

    reviewer_name = db.Column(db.String(100))
    rating = db.Column(db.Integer)
    comment = db.Column(db.Text)
    is_demo = db.Column(db.Boolean, default=True)

    # New review verification fields
    customer_id = db.Column(
        db.Integer,
        db.ForeignKey("users.user_id"),
        nullable=True
    )

    booking_id = db.Column(
        db.Integer,
        db.ForeignKey("bookings.booking_id"),
        nullable=True,
        unique=True
    )

    is_verified = db.Column(db.Boolean, default=False)
    created_at = db.Column(
        db.DateTime,
        default=datetime.utcnow
    )

    images = db.relationship(
        "VendorReviewImage",
        backref="review",
        cascade="all, delete-orphan"
    )


class VendorReviewImage(db.Model):
    """Customer photos attached to a vendor review."""

    __tablename__ = "vendor_review_images"

    image_id = db.Column(db.Integer, primary_key=True)

    review_id = db.Column(
        db.Integer,
        db.ForeignKey("vendor_reviews.review_id"),
        nullable=False
    )

    image_path = db.Column(db.String(500), nullable=False)
    created_at = db.Column(
        db.DateTime,
        default=datetime.utcnow
    )


class ShortlistedVendor(db.Model):
    __tablename__ = "shortlisted_vendors"

    shortlist_id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.user_id"),
        nullable=False
    )
    vendor_id = db.Column(
        db.Integer,
        db.ForeignKey("service_vendors.vendor_id"),
        nullable=False
    )
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    __table_args__ = (
        db.UniqueConstraint(
            "user_id",
            "vendor_id",
            name="unique_user_vendor_shortlist"
        ),
    )


class VendorAccountLink(db.Model):
    """Connects a vendor login to its business listing."""

    __tablename__ = "vendor_account_links"

    link_id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.user_id"),
        nullable=False,
        unique=True
    )
    vendor_id = db.Column(
        db.Integer,
        db.ForeignKey("service_vendors.vendor_id"),
        nullable=False,
        unique=True
    )


class Conversation(db.Model):
    __tablename__ = "conversations"

    conversation_id = db.Column(db.Integer, primary_key=True)
    customer_id = db.Column(
        db.Integer,
        db.ForeignKey("users.user_id"),
        nullable=False
    )
    vendor_id = db.Column(
        db.Integer,
        db.ForeignKey("service_vendors.vendor_id"),
        nullable=False
    )
    package_id = db.Column(
        db.Integer,
        db.ForeignKey("vendor_packages.package_id"),
        nullable=True
    )
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(
        db.DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow
    )

    messages = db.relationship(
        "Message",
        backref="conversation",
        cascade="all, delete-orphan",
        order_by="Message.created_at"
    )

    __table_args__ = (
        db.UniqueConstraint(
            "customer_id",
            "vendor_id",
            name="unique_customer_vendor_conversation"
        ),
    )


class Message(db.Model):
    __tablename__ = "messages"

    message_id = db.Column(db.Integer, primary_key=True)
    conversation_id = db.Column(
        db.Integer,
        db.ForeignKey("conversations.conversation_id"),
        nullable=False
    )
    sender_id = db.Column(
        db.Integer,
        db.ForeignKey("users.user_id"),
        nullable=False
    )
    message_text = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class CustomOffer(db.Model):
    __tablename__ = "custom_offers"

    offer_id = db.Column(db.Integer, primary_key=True)
    conversation_id = db.Column(
        db.Integer,
        db.ForeignKey("conversations.conversation_id"),
        nullable=False
    )
    package_id = db.Column(
        db.Integer,
        db.ForeignKey("vendor_packages.package_id"),
        nullable=True
    )
    customization_details = db.Column(db.Text, nullable=False)
    original_price = db.Column(db.Float, nullable=True)
    additional_price = db.Column(
        db.Float,
        nullable=False,
        default=0
    )
    final_price = db.Column(db.Float, nullable=False)
    status = db.Column(db.String(30), default="Pending")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class Booking(db.Model):
    __tablename__ = "bookings"

    booking_id = db.Column(db.Integer, primary_key=True)

    customer_id = db.Column(
        db.Integer,
        db.ForeignKey("users.user_id"),
        nullable=False
    )

    vendor_id = db.Column(
        db.Integer,
        db.ForeignKey("service_vendors.vendor_id"),
        nullable=False
    )

    package_id = db.Column(
        db.Integer,
        db.ForeignKey("vendor_packages.package_id"),
        nullable=True
    )

    offer_id = db.Column(
        db.Integer,
        db.ForeignKey("custom_offers.offer_id"),
        nullable=True
    )

    package_name = db.Column(db.String(150), nullable=False)
    agreed_price = db.Column(db.Float, nullable=False)

    event_type = db.Column(
        db.String(50),
        nullable=False,
        default="Wedding"
    )

    wedding_date = db.Column(db.Date, nullable=False)
    wedding_location = db.Column(db.String(250), nullable=False)
    guest_count = db.Column(db.Integer)
    requirements = db.Column(db.Text)

    status = db.Column(
        db.String(30),
        default="Pending",
        nullable=False
    )

    created_at = db.Column(
        db.DateTime,
        default=datetime.utcnow
    )

    updated_at = db.Column(
        db.DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow
    )


class Notification(db.Model):
    __tablename__ = "notifications"

    notification_id = db.Column(db.Integer, primary_key=True)

    recipient_id = db.Column(
        db.Integer,
        db.ForeignKey("users.user_id"),
        nullable=False
    )

    title = db.Column(db.String(150), nullable=False)
    message = db.Column(db.Text, nullable=False)

    notification_type = db.Column(
        db.String(50),
        nullable=False
    )

    related_booking_id = db.Column(
        db.Integer,
        db.ForeignKey("bookings.booking_id"),
        nullable=True
    )

    is_read = db.Column(
        db.Boolean,
        default=False,
        nullable=False
    )

    created_at = db.Column(
        db.DateTime,
        default=datetime.utcnow,
        nullable=False
    )
