import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  MapPin,
  Package,
  Heart,
  Camera,
  Sparkles,
  Check,
  LoaderCircle,
  MessageCircle,
  CalendarDays,
  Phone,
  Mail,
  MessageSquare,
  Globe,
  BriefcaseBusiness,
  MapPinned,
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

const money = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const categoryEmoji = {
  "Food & Catering": "🍽️",
  "Photography & Videography": "📸",
  "Sound & Lighting": "🎵",
  Decoration: "🌸",
  "Banquet Halls": "🏛️",
};

function getToday() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function cleanPhone(value) {
  return String(value || "").replace(/[^\d+]/g, "");
}

// Safely generate uploaded image URLs
function getImageUrl(imagePath) {
  if (!imagePath) return "";

  if (/^https?:\/\//i.test(imagePath)) {
    return imagePath;
  }

  const cleanPath = String(imagePath)
    .replace(/^\/+/, "")
    .replace(/^uploads\//, "");

  return `${API}/uploads/${cleanPath}`;
}

// Normalize external URLs
function normalizeUrl(value) {
  if (!value) return "";

  return /^https?:\/\//i.test(value)
    ? value
    : `https://${value}`;
}

export default function VendorDetails() {
  const { vendorId } = useParams();
  const navigate = useNavigate();

  const [vendor, setVendor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // SHORTLIST STATES
  const [isShortlisted, setIsShortlisted] = useState(false);
  const [shortlistMessage, setShortlistMessage] = useState("");
  const [shortlistLoading, setShortlistLoading] = useState(false);

  // MESSAGING STATES
  const [messageLoading, setMessageLoading] = useState(false);
  const [messageError, setMessageError] = useState("");

  // AVAILABILITY STATES
  const [eventDate, setEventDate] = useState("");
  const [availabilityStatus, setAvailabilityStatus] = useState("");
  const [availabilityMessage, setAvailabilityMessage] = useState("");
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [availabilityChecked, setAvailabilityChecked] = useState(false);

  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem("vowelle_user") || "null");
    } catch {
      return null;
    }
  })();

  // FETCH VENDOR DETAILS
  useEffect(() => {
    const controller = new AbortController();

    async function fetchVendor() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API}/api/vendors/${vendorId}`,
          { signal: controller.signal }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load vendor.");
        }

        setVendor(data);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchVendor();

    return () => controller.abort();
  }, [vendorId]);

  // CHECK WHETHER VENDOR IS ALREADY SHORTLISTED
  useEffect(() => {
    const controller = new AbortController();

    async function checkShortlist() {
      if (!user?.user_id || user.role !== "customer") {
        setIsShortlisted(false);
        return;
      }

      try {
        const response = await fetch(
          `${API}/api/shortlist/${user.user_id}`,
          { signal: controller.signal }
        );

        if (!response.ok) return;

        const data = await response.json();

        const shortlist = Array.isArray(data)
          ? data
          : data.shortlist || [];

        setIsShortlisted(
          shortlist.some(
            (item) => Number(item.vendor_id) === Number(vendorId)
          )
        );
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Could not check shortlist:", err);
        }
      }
    }

    checkShortlist();

    return () => controller.abort();
  }, [vendorId, user?.user_id, user?.role]);

  // ADD OR REMOVE FROM SHORTLIST
  async function toggleShortlist() {
    if (!user || user.role !== "customer") {
      navigate("/login");
      return;
    }

    if (shortlistLoading || !vendor) return;

    setShortlistLoading(true);
    setShortlistMessage("");

    try {
      const response = await fetch(
        isShortlisted
          ? `${API}/api/shortlist/${user.user_id}/${vendor.vendor_id}`
          : `${API}/api/shortlist`,
        {
          method: isShortlisted ? "DELETE" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          ...(isShortlisted
            ? {}
            : {
                body: JSON.stringify({
                  user_id: user.user_id,
                  vendor_id: vendor.vendor_id,
                }),
              }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not update shortlist.");
      }

      setIsShortlisted(!isShortlisted);
      setShortlistMessage(data.message || "Shortlist updated.");
    } catch (err) {
      setShortlistMessage(err.message || "Something went wrong.");
    } finally {
      setShortlistLoading(false);
    }
  }

  // START GENERAL OR PACKAGE-SPECIFIC CONVERSATION
  async function handleMessageVendor(packageId = null) {
    if (!user) {
      navigate("/login");
      return;
    }

    if (user.role !== "customer") {
      setMessageError("Only customer accounts can contact vendors.");
      return;
    }

    if (messageLoading || !vendor) return;

    setMessageLoading(true);
    setMessageError("");

    try {
      const response = await fetch(`${API}/api/conversations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customer_id: user.user_id,
          vendor_id: Number(vendor.vendor_id),
          package_id: packageId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not start conversation.");
      }

      navigate("/messages");
    } catch (err) {
      setMessageError(err.message || "Something went wrong.");
    } finally {
      setMessageLoading(false);
    }
  }

  // CHECK VENDOR AVAILABILITY
  async function checkAvailability() {
    if (!eventDate) {
      setAvailabilityMessage("Please select your event date first.");
      setAvailabilityStatus("");
      setAvailabilityChecked(false);
      return;
    }

    if (eventDate < getToday()) {
      setAvailabilityMessage("Please select a future date.");
      setAvailabilityStatus("");
      setAvailabilityChecked(false);
      return;
    }

    setAvailabilityLoading(true);
    setAvailabilityMessage("");
    setAvailabilityStatus("");
    setAvailabilityChecked(false);

    try {
      const response = await fetch(
        `${API}/api/vendors/${vendor.vendor_id}/availability?date=${encodeURIComponent(eventDate)}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to check availability.");
      }

      const status = data.status || "Not Updated";

      setAvailabilityStatus(status);
      setAvailabilityChecked(true);

      if (status === "Available") {
        setAvailabilityMessage(
          "Great! This vendor is available on your selected date."
        );
      } else if (status === "Unavailable") {
        setAvailabilityMessage(
          "Sorry, this vendor is not available on your selected date."
        );
      } else {
        setAvailabilityMessage(
          "This vendor has not updated availability for this date yet. Please contact them."
        );
      }
    } catch (err) {
      setAvailabilityMessage(err.message || "Something went wrong.");
      setAvailabilityStatus("");
      setAvailabilityChecked(false);
    } finally {
      setAvailabilityLoading(false);
    }
  }

  // PROCEED TO BOOKING
  function handlePackageBooking(packageId) {
    if (!user || user.role !== "customer") {
      navigate("/login");
      return;
    }

    if (
      !availabilityChecked ||
      availabilityStatus !== "Available" ||
      !eventDate
    ) {
      return;
    }

    navigate(
      `/book-vendor/${vendor.vendor_id}?package=${packageId}&date=${encodeURIComponent(eventDate)}`
    );
  }

  // LOADING
  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F2EA] flex flex-col items-center justify-center">
        <LoaderCircle
          className="animate-spin text-[#521D32]"
          size={35}
        />

        <p className="mt-4 text-sm text-[#82776e]">
          Loading vendor details...
        </p>
      </div>
    );
  }

  // ERROR
  if (error || !vendor) {
    return (
      <div className="min-h-screen bg-[#F7F2EA] flex flex-col items-center justify-center px-6 text-center">
        <h2 className="text-3xl text-[#521D32]">
          Vendor not found
        </h2>

        <p className="text-sm text-[#82776e] mt-3">
          {error || "This vendor may no longer be available."}
        </p>

        <button
          onClick={() => navigate("/explore-vendors")}
          className="mt-6 bg-[#521D32] text-white px-6 py-3"
        >
          Back to vendors
        </button>
      </div>
    );
  }

  // SHOW ONLY TWO PORTFOLIO IMAGES
  const portfolioImages = (vendor.portfolio || [])
    .filter((item) => item.image_path)
    .slice(0, 2);

  const hasBusinessInformation = [
    vendor.business_email,
    vendor.contact_phone,
    vendor.whatsapp_number,
    vendor.full_address,
    vendor.city,
    vendor.state,
    vendor.pincode,
    vendor.google_maps_url,
    vendor.years_experience !== null &&
      vendor.years_experience !== undefined &&
      vendor.years_experience !== "",
    vendor.instagram_url,
    vendor.website_url,
  ].some(Boolean);

  const mapsUrl = normalizeUrl(vendor.google_maps_url);
  const instagramUrl = normalizeUrl(vendor.instagram_url);
  const websiteUrl = normalizeUrl(vendor.website_url);

  // WhatsApp requires country code and digits only
  const whatsappLink = String(vendor.whatsapp_number || "").replace(/\D/g, "");

  return (
    <div className="min-h-screen bg-[#F7F2EA] text-[#292522]">

      {/* NAVBAR */}
      <nav className="sticky top-0 z-30 bg-[#F7F2EA]/95 backdrop-blur border-b border-[#e6ddd1] px-6 md:px-14 py-5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="text-3xl text-[#521D32]">
            vowelle<span className="text-[#C58E91]">.</span>
          </Link>

          <Link
            to="/customer-dashboard"
            className="text-sm text-[#521D32] hover:underline"
          >
            My Dashboard
          </Link>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 md:px-14 py-10">

        {/* BACK BUTTON */}
        <button
          onClick={() => navigate("/explore-vendors")}
          className="flex items-center gap-2 text-sm text-[#8a5363] hover:underline mb-10"
        >
          <ArrowLeft size={16} />
          Back to all vendors
        </button>

        {/* VENDOR INTRODUCTION */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">

          {/* ONE COVER IMAGE */}
          <div className="bg-[#eee5db] min-h-[330px] md:min-h-[480px] relative overflow-hidden">

            {vendor.cover_image ? (
              <img
                src={getImageUrl(vendor.cover_image)}
                alt={`${vendor.business_name} cover`}
                className="w-full h-full min-h-[330px] md:min-h-[480px] object-cover"
              />
            ) : (
              <div className="min-h-[330px] md:min-h-[480px] flex items-center justify-center">
                <span className="text-8xl md:text-9xl">
                  {categoryEmoji[vendor.category] || "💍"}
                </span>
              </div>
            )}

            {vendor.is_demo && (
              <span className="absolute top-5 left-5 bg-[#F7F2EA] text-[#795363] text-[10px] uppercase tracking-wider px-4 py-2">
                Demo listing
              </span>
            )}
          </div>

          {/* VENDOR DETAILS */}
          <div className="py-2">

            <p className="text-xs tracking-[0.25em] uppercase text-[#9b7472]">
              {vendor.category}
            </p>

            <h1 className="text-4xl md:text-5xl text-[#521D32] leading-tight mt-4">
              {vendor.business_name}
            </h1>

            <p className="flex items-center gap-2 text-sm text-[#82776e] mt-5">
              <MapPin size={17} />
              {vendor.location}
            </p>

            <div className="border-y border-[#ded3c7] py-6 my-8">
              <p className="text-xs text-[#91857b]">
                Starting price
              </p>

              <p className="text-3xl text-[#521D32] mt-2">
                {money(vendor.starting_price)}
              </p>

              {vendor.price_unit === "per_plate" && (
                <p className="text-xs text-[#91857b] mt-1">
                  Per plate
                </p>
              )}
            </div>

            <h2 className="text-xl text-[#521D32]">
              About this service
            </h2>

            <p className="text-sm text-[#746b64] leading-7 mt-4">
              {vendor.description}
            </p>

            {/* SHORTLIST AND MESSAGE BUTTONS */}
            <div className="mt-7 flex flex-wrap gap-3">

              <button
                onClick={toggleShortlist}
                disabled={shortlistLoading}
                className={`flex items-center justify-center gap-3 px-6 py-4 text-sm transition disabled:opacity-60 ${
                  isShortlisted
                    ? "bg-[#eee5db] text-[#521D32] border border-[#521D32]"
                    : "bg-[#521D32] text-white hover:bg-[#713c52]"
                }`}
              >
                {shortlistLoading ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : (
                  <Heart
                    size={17}
                    fill={isShortlisted ? "currentColor" : "none"}
                  />
                )}

                {shortlistLoading
                  ? "Updating..."
                  : isShortlisted
                  ? "Remove from shortlist"
                  : "Add to shortlist"}
              </button>

              <button
                onClick={() => handleMessageVendor()}
                disabled={messageLoading}
                className="flex items-center justify-center gap-2 border border-[#521D32] px-6 py-4 text-sm text-[#521D32] transition hover:bg-[#521D32] hover:text-white disabled:opacity-60"
              >
                {messageLoading ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : (
                  <MessageCircle size={17} />
                )}

                Message Vendor
              </button>

            </div>

            {shortlistMessage && (
              <p className="text-xs text-[#8a5363] mt-3">
                {shortlistMessage}
              </p>
            )}

            {messageError && (
              <p className="text-xs text-red-700 mt-3">
                {messageError}
              </p>
            )}

            {vendor.is_demo && (
              <div className="mt-8 flex items-center gap-3 text-xs text-[#82776e]">
                <Sparkles size={16} className="text-[#C58E91]" />
                Sample vendor information for demonstration.
              </div>
            )}

          </div>
        </div>

        {/* BUSINESS INFORMATION */}
        {hasBusinessInformation && (
          <section className="mt-16 bg-white border border-[#e8dfd4] p-6 md:p-9">

            <div className="mb-7">
              <p className="text-xs tracking-[0.2em] uppercase text-[#9b7472]">
                Connect with the business
              </p>

              <h2 className="text-2xl md:text-3xl text-[#521D32] mt-2">
                Business Information
              </h2>

              <p className="text-sm text-[#746b64] mt-3">
                Contact details and location shared by this vendor.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">

              {vendor.business_email && (
                <div className="flex items-start gap-3">
                  <Mail size={19} className="text-[#9b7472] mt-1 shrink-0" />

                  <div className="min-w-0">
                    <p className="text-xs text-[#91857b]">Business email</p>

                    <a
                      href={`mailto:${vendor.business_email}`}
                      className="text-sm text-[#521D32] hover:underline break-all mt-1 inline-block"
                    >
                      {vendor.business_email}
                    </a>
                  </div>
                </div>
              )}

              {vendor.contact_phone && (
                <div className="flex items-start gap-3">
                  <Phone size={19} className="text-[#9b7472] mt-1 shrink-0" />

                  <div>
                    <p className="text-xs text-[#91857b]">Contact phone</p>

                    <a
                      href={`tel:${cleanPhone(vendor.contact_phone)}`}
                      className="text-sm text-[#521D32] hover:underline mt-1 inline-block"
                    >
                      {vendor.contact_phone}
                    </a>
                  </div>
                </div>
              )}

              {vendor.whatsapp_number && (
                <div className="flex items-start gap-3">
                  <MessageSquare size={19} className="text-[#9b7472] mt-1 shrink-0" />

                  <div>
                    <p className="text-xs text-[#91857b]">WhatsApp</p>

                    <a
                      href={`https://wa.me/${whatsappLink}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-[#521D32] hover:underline mt-1 inline-block"
                    >
                      {vendor.whatsapp_number}
                    </a>
                  </div>
                </div>
              )}

              {(vendor.full_address || vendor.city || vendor.state || vendor.pincode) && (
                <div className="flex items-start gap-3">
                  <MapPin size={19} className="text-[#9b7472] mt-1 shrink-0" />

                  <div>
                    <p className="text-xs text-[#91857b]">Business address</p>

                    <p className="text-sm text-[#521D32] mt-1 leading-6">
                      {[
                        vendor.full_address,
                        vendor.city,
                        vendor.state,
                        vendor.pincode,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                  </div>
                </div>
              )}

              {mapsUrl && (
                <div className="flex items-start gap-3">
                  <MapPinned size={19} className="text-[#9b7472] mt-1 shrink-0" />

                  <div>
                    <p className="text-xs text-[#91857b]">Google Maps</p>

                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-[#521D32] hover:underline mt-1 inline-block"
                    >
                      View business location
                    </a>
                  </div>
                </div>
              )}

              {vendor.years_experience !== null &&
                vendor.years_experience !== undefined &&
                vendor.years_experience !== "" && (
                  <div className="flex items-start gap-3">
                    <BriefcaseBusiness size={19} className="text-[#9b7472] mt-1 shrink-0" />

                    <div>
                      <p className="text-xs text-[#91857b]">Experience</p>

                      <p className="text-sm text-[#521D32] mt-1">
                        {vendor.years_experience}{" "}
                        {Number(vendor.years_experience) === 1 ? "year" : "years"}
                      </p>
                    </div>
                  </div>
                )}

              {instagramUrl && (
                <div className="flex items-start gap-3">
                  <Camera size={19} className="text-[#9b7472] mt-1 shrink-0" />

                  <div>
                    <p className="text-xs text-[#91857b]">Instagram</p>

                    <a
                      href={instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-[#521D32] hover:underline mt-1 inline-block"
                    >
                      Visit Instagram
                    </a>
                  </div>
                </div>
              )}

              {websiteUrl && (
                <div className="flex items-start gap-3">
                  <Globe size={19} className="text-[#9b7472] mt-1 shrink-0" />

                  <div>
                    <p className="text-xs text-[#91857b]">Website</p>

                    <a
                      href={websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-[#521D32] hover:underline mt-1 inline-block"
                    >
                      Visit website
                    </a>
                  </div>
                </div>
              )}

            </div>
          </section>
        )}

        {/* AVAILABILITY CHECKER */}
        <section className="mt-16 bg-white border border-[#e8dfd4] p-6 md:p-9">

          <div className="flex items-center gap-3 mb-3">
            <CalendarDays size={24} className="text-[#9b7472]" />

            <h2 className="text-2xl md:text-3xl text-[#521D32]">
              Check Availability
            </h2>
          </div>

          <p className="text-sm text-[#746b64] leading-6 mb-7 max-w-2xl">
            Planning your special day? Select your event date to check whether
            this vendor is available before choosing a package.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 sm:items-end">

            <div className="flex-1">
              <label className="block text-sm text-[#521D32] mb-2">
                Your event date
              </label>

              <input
                type="date"
                min={getToday()}
                value={eventDate}
                onChange={(e) => {
                  setEventDate(e.target.value);
                  setAvailabilityStatus("");
                  setAvailabilityMessage("");
                  setAvailabilityChecked(false);
                }}
                className="w-full border border-[#e5dcd0] bg-[#FDFBF8] px-4 py-3 text-sm outline-none focus:border-[#9B5869]"
              />
            </div>

            <button
              onClick={checkAvailability}
              disabled={availabilityLoading || !eventDate}
              className="bg-[#521D32] text-white px-7 py-3 text-sm hover:bg-[#713c52] disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {availabilityLoading ? (
                <>
                  <LoaderCircle size={16} className="animate-spin" />
                  Checking...
                </>
              ) : (
                "Check Availability"
              )}
            </button>

          </div>

          {availabilityMessage && (
            <div
              className={`mt-6 p-4 text-sm leading-6 ${
                availabilityStatus === "Available"
                  ? "bg-green-50 text-green-800 border border-green-100"
                  : availabilityStatus === "Unavailable"
                  ? "bg-red-50 text-red-800 border border-red-100"
                  : "bg-[#f8f2eb] text-[#795363] border border-[#eee5dc]"
              }`}
            >
              <div className="flex items-center gap-2 font-medium mb-1">

                {availabilityStatus === "Available" && (
                  <Check size={17} />
                )}

                {availabilityStatus === "Unavailable" && (
                  <CalendarDays size={17} />
                )}

                {availabilityStatus || "Availability information"}

              </div>

              {availabilityMessage}
            </div>
          )}

          {availabilityChecked && availabilityStatus === "Available" && (
            <p className="text-xs text-[#82776e] mt-3">
              You can now proceed to select and book a package for this date.
            </p>
          )}

        </section>

        {/* PACKAGES */}
        <section className="mt-20">

          <div className="flex items-center justify-between border-b border-[#ded3c7] pb-5">
            <div>
              <p className="text-xs tracking-[0.2em] uppercase text-[#9b7472]">
                Find what suits you
              </p>

              <h2 className="text-3xl text-[#521D32] mt-2">
                Packages & Pricing
              </h2>
            </div>

            <Package size={25} className="text-[#9b7472]" />
          </div>

          {vendor.packages?.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">

              {vendor.packages.map((item, index) => (
                <div
                  key={item.package_id}
                  className="bg-white border border-[#e8dfd4] p-7"
                >

                  <p className="text-xs uppercase tracking-wider text-[#9b7472]">
                    Package {String(index + 1).padStart(2, "0")}
                  </p>

                  <h3 className="text-2xl text-[#521D32] mt-3">
                    {item.package_name}
                  </h3>

                  <p className="text-2xl text-[#521D32] mt-5">
                    {money(item.price)}

                    {vendor.price_unit === "per_plate" && (
                      <span className="text-xs text-[#91857b]">
                        {" "}/ plate
                      </span>
                    )}
                  </p>

                  <div className="border-t border-[#eee5db] mt-6 pt-5">
                    <p className="text-xs uppercase tracking-wider text-[#9b7472] mb-3">
                      Package inclusions
                    </p>

                    <p className="text-sm text-[#746b64] leading-7">
                      {item.inclusions || "Details not provided."}
                    </p>
                  </div>

                  <button
                    onClick={() => handleMessageVendor(item.package_id)}
                    disabled={messageLoading}
                    className="mt-6 w-full flex items-center justify-center gap-2 border border-[#521D32] px-4 py-3 text-sm text-[#521D32] transition hover:bg-[#521D32] hover:text-white disabled:opacity-60"
                  >
                    <MessageCircle size={16} />
                    Ask About This Package
                  </button>

                  <button
                    onClick={() => handlePackageBooking(item.package_id)}
                    disabled={
                      !availabilityChecked ||
                      availabilityStatus !== "Available"
                    }
                    className={`mt-3 w-full px-4 py-3 text-sm transition ${
                      availabilityChecked &&
                      availabilityStatus === "Available"
                        ? "bg-[#521D32] text-white hover:bg-[#713c52]"
                        : "bg-[#e8e1da] text-[#968b82] cursor-not-allowed"
                    }`}
                  >
                    {availabilityChecked &&
                    availabilityStatus === "Available"
                      ? "Book This Package"
                      : "Check Availability First"}
                  </button>

                </div>
              ))}

            </div>
          ) : (
            <p className="text-sm text-[#82776e] mt-8">
              No packages have been added yet.
            </p>
          )}

        </section>

        {/* PORTFOLIO - MAXIMUM TWO IMAGES */}
        <section className="mt-20">

          <div className="border-b border-[#ded3c7] pb-5">
            <p className="text-xs tracking-[0.2em] uppercase text-[#9b7472]">
              A glimpse of their work
            </p>

            <h2 className="text-3xl text-[#521D32] mt-2">
              Portfolio
            </h2>
          </div>

          {portfolioImages.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-8">

              {portfolioImages.map((item, index) => (
                <div
                  key={item.portfolio_id || index}
                  className="bg-white border border-[#e8dfd4]"
                >
                  <img
                    src={getImageUrl(item.image_path)}
                    alt={`${vendor.business_name} portfolio`}
                    className="w-full h-64 object-cover"
                    loading="lazy"
                    onError={(e) => {
                      console.error(
                        "Portfolio image failed:",
                        e.currentTarget.src
                      );
                    }}
                  />

                  <p className="p-4 text-xs text-[#82776e]">
                    {item.tags || "Sample portfolio"}
                  </p>
                </div>
              ))}

            </div>
          ) : (
            <div className="mt-8 bg-[#eee5db] min-h-[190px] flex flex-col items-center justify-center text-center px-6">
              <Camera size={32} className="text-[#9b7472]" />

              <p className="text-[#521D32] mt-4">
                Portfolio images will appear here.
              </p>

              <p className="text-xs text-[#82776e] mt-2">
                This vendor has not uploaded portfolio images yet.
              </p>
            </div>
          )}

        </section>

        {/* DEMO DISCLAIMER */}
        {vendor.is_demo && (
          <div className="mt-16 bg-[#eee5db] p-6 flex gap-3 items-start">
            <Check size={18} className="text-[#8a5363] shrink-0 mt-1" />

            <p className="text-xs text-[#746b64] leading-6">
              Demo listing: This business, its packages, prices and
              portfolio information are sample data created for the
              Vowelle prototype. They are not actual vendor quotations
              or verified services.
            </p>
          </div>
        )}

      </main>

      {/* FOOTER */}
      <footer className="border-t border-[#e6ddd1] px-6 md:px-14 py-8">
        <div className="max-w-7xl mx-auto text-xs text-[#82776e]">
          © Vowelle — Your Wedding. Your Choices.
        </div>
      </footer>

    </div>
  );
}