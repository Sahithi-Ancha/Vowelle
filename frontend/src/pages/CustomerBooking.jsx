
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Users,
  ClipboardList,
  LoaderCircle,
  CheckCircle,
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

const EVENT_TYPES = [
  "All Events",
  "Wedding",
  "Reception",
  "Engagement",
  "Haldi",
  "Mehendi",
];

const money = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

export default function CustomerBooking() {
  const { vendorId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem("vowelle_user") || "null");
    } catch {
      return null;
    }
  })();

  const selectedPackageId = searchParams.get("package");

  const [vendor, setVendor] = useState(null);
  const [packageId, setPackageId] = useState(selectedPackageId || "");
  const [eventType, setEventType] = useState("Wedding");
  const [weddingDate, setWeddingDate] = useState("");
  const [location, setLocation] = useState("");
  const [guestCount, setGuestCount] = useState("");
  const [requirements, setRequirements] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const today = new Date().toLocaleDateString("en-CA");

  useEffect(() => {
    if (!user || user.role !== "customer") {
      navigate("/login");
      return;
    }

    async function fetchVendor() {
      try {
        const response = await fetch(`${API}/api/vendors/${vendorId}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load vendor.");
        }

        setVendor(data);

        const selected = data.packages?.find(
          (item) => String(item.package_id) === String(selectedPackageId)
        );

        if (selected) {
          setPackageId(String(selected.package_id));
        } else if (data.packages?.length > 0) {
          setPackageId(String(data.packages[0].package_id));
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchVendor();
  }, [vendorId, navigate]);

  const selectedPackage = vendor?.packages?.find(
    (item) => String(item.package_id) === String(packageId)
  );

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!user || user.role !== "customer") {
      navigate("/login");
      return;
    }

    if (!packageId) {
      setError("Please select a package.");
      return;
    }

    if (!EVENT_TYPES.includes(eventType)) {
      setError("Please select a valid event type.");
      return;
    }

    if (!weddingDate || weddingDate < today) {
      setError("Please select a valid future event date.");
      return;
    }

    if (!location.trim()) {
      setError("Please enter your event location.");
      return;
    }

    if (guestCount && Number(guestCount) <= 0) {
      setError("Guest count must be greater than zero.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(`${API}/api/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customer_id: user.user_id,
          package_id: Number(packageId),
          event_type: eventType,
          wedding_date: weddingDate,
          wedding_location: location.trim(),
          guest_count: guestCount ? Number(guestCount) : null,
          requirements: requirements.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not submit booking request.");
      }

      setSuccess(true);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F2EA] flex items-center justify-center">
        <LoaderCircle className="animate-spin text-[#521D32]" size={35} />
      </div>
    );
  }

  if (!vendor) {
    return (
      <div className="min-h-screen bg-[#F7F2EA] flex flex-col items-center justify-center">
        <p className="text-[#521D32] text-xl">
          {error || "Vendor not found."}
        </p>

        <button
          onClick={() => navigate("/explore-vendors")}
          className="mt-5 bg-[#521D32] text-white px-6 py-3"
        >
          Back to Vendors
        </button>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-[#F7F2EA] flex items-center justify-center px-6">
        <div className="max-w-lg w-full bg-white border border-[#e8dfd4] p-10 text-center">
          <CheckCircle size={55} className="text-[#8a5363] mx-auto" />

          <h1 className="text-3xl text-[#521D32] mt-6">
            Request Submitted!
          </h1>

          <p className="text-sm text-[#82776e] leading-7 mt-4">
            Your {eventType.toLowerCase()} booking request has been sent to{" "}
            {vendor.business_name}. The vendor will review your request and
            update its status.
          </p>

          <p className="text-xs text-[#9b7472] mt-5">
            This is a booking request, not a confirmed booking.
          </p>

          <button
            onClick={() => navigate("/my-bookings")}
            className="w-full bg-[#521D32] text-white py-4 mt-8"
          >
            View My Bookings
          </button>

          <button
            onClick={() => navigate("/explore-vendors")}
            className="text-sm text-[#521D32] underline mt-5"
          >
            Explore More Vendors
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F2EA] text-[#292522]">
      <nav className="border-b border-[#e6ddd1] px-6 md:px-14 py-5">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          <Link to="/" className="text-3xl text-[#521D32]">
            vowelle<span className="text-[#C58E91]">.</span>
          </Link>

          <Link
            to="/my-bookings"
            className="text-sm text-[#521D32] hover:underline"
          >
            My Bookings
          </Link>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-12">
        <button
          onClick={() => navigate(`/vendor/${vendorId}`)}
          className="flex items-center gap-2 text-sm text-[#8a5363] mb-8"
        >
          <ArrowLeft size={16} />
          Back to Vendor
        </button>

        <div className="mb-10">
          <p className="text-xs tracking-[0.25em] uppercase text-[#9b7472]">
            Make your event plans
          </p>

          <h1 className="text-4xl md:text-5xl text-[#521D32] mt-3">
            Booking Request
          </h1>

          <p className="text-sm text-[#82776e] mt-4">
            Share your event details with the vendor to get started.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-2 bg-white border border-[#e8dfd4] p-7 md:p-9"
          >
            <h2 className="text-2xl text-[#521D32] mb-7">
              Your Event Details
            </h2>

            {/* EVENT TYPE */}
            <label className="block text-sm text-[#746b64] mb-2">
              Event Type *
            </label>

            <select
              value={eventType}
              onChange={(e) => setEventType(e.target.value)}
              required
              className="w-full border border-[#ded3c7] bg-white px-4 py-4 text-sm outline-none focus:border-[#521D32]"
            >
              {EVENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>

            {/* PACKAGE */}
            <div className="mt-7">
              <label className="block text-sm text-[#746b64] mb-2">
                Select Package *
              </label>

              <select
                value={packageId}
                onChange={(e) => setPackageId(e.target.value)}
                required
                className="w-full border border-[#ded3c7] bg-white px-4 py-4 text-sm outline-none focus:border-[#521D32]"
              >
                {vendor.packages?.map((item) => (
                  <option
                    key={item.package_id}
                    value={item.package_id}
                  >
                    {item.package_name} - {money(item.price)}
                    {vendor.price_unit === "per_plate" ? " / plate" : ""}
                  </option>
                ))}
              </select>
            </div>

            {/* EVENT DATE */}
            <div className="mt-7">
              <label className="flex items-center gap-2 text-sm text-[#746b64] mb-2">
                <CalendarDays size={16} />
                Event Date *
              </label>

              <input
                type="date"
                min={today}
                value={weddingDate}
                onChange={(e) => setWeddingDate(e.target.value)}
                required
                className="w-full border border-[#ded3c7] px-4 py-4 text-sm outline-none focus:border-[#521D32]"
              />
            </div>

            {/* EVENT LOCATION */}
            <div className="mt-7">
              <label className="flex items-center gap-2 text-sm text-[#746b64] mb-2">
                <MapPin size={16} />
                Event Location *
              </label>

              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Enter venue or event location"
                required
                className="w-full border border-[#ded3c7] px-4 py-4 text-sm outline-none focus:border-[#521D32]"
              />
            </div>

            {/* GUEST COUNT */}
            <div className="mt-7">
              <label className="flex items-center gap-2 text-sm text-[#746b64] mb-2">
                <Users size={16} />
                Expected Guest Count
              </label>

              <input
                type="number"
                min="1"
                value={guestCount}
                onChange={(e) => setGuestCount(e.target.value)}
                placeholder="Example: 300"
                className="w-full border border-[#ded3c7] px-4 py-4 text-sm outline-none focus:border-[#521D32]"
              />
            </div>

            {/* REQUIREMENTS */}
            <div className="mt-7">
              <label className="flex items-center gap-2 text-sm text-[#746b64] mb-2">
                <ClipboardList size={16} />
                Additional Requirements
              </label>

              <textarea
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                rows="4"
                placeholder="If your need for All Events then mention all dates and timings of each event..."
                className="w-full border border-[#ded3c7] px-4 py-4 text-sm outline-none focus:border-[#521D32] resize-none"
              />
            </div>

            {error && (
              <p className="bg-red-50 text-red-700 text-sm p-4 mt-6">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || !vendor.packages?.length}
              className="w-full bg-[#521D32] text-white py-4 mt-8 hover:bg-[#713c52] transition disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Submitting Request...
                </>
              ) : (
                "Submit Booking Request"
              )}
            </button>

            <p className="text-xs text-center text-[#91857b] mt-4">
              No payment is collected through Vowelle.
            </p>
          </form>

          {/* VENDOR SUMMARY */}
          <aside className="bg-[#eee5db] p-7 h-fit">
            <p className="text-xs uppercase tracking-[0.2em] text-[#9b7472]">
              Your selected vendor
            </p>

            <h2 className="text-2xl text-[#521D32] mt-4">
              {vendor.business_name}
            </h2>

            <p className="flex gap-2 items-center text-sm text-[#82776e] mt-4">
              <MapPin size={15} />
              {vendor.location}
            </p>

            <div className="border-t border-[#d9cbbd] mt-7 pt-6">
              <p className="text-xs text-[#91857b]">
                Event Type
              </p>

              <p className="text-lg text-[#521D32] mt-2">
                {eventType}
              </p>
            </div>

            <div className="border-t border-[#d9cbbd] mt-6 pt-6">
              <p className="text-xs text-[#91857b]">
                Selected Package
              </p>

              <p className="text-lg text-[#521D32] mt-2">
                {selectedPackage?.package_name || "Choose a package"}
              </p>

              <p className="text-2xl text-[#521D32] mt-3">
                {selectedPackage ? money(selectedPackage.price) : "—"}
              </p>

              {vendor.price_unit === "per_plate" && (
                <p className="text-xs text-[#91857b] mt-1">
                  Per plate
                </p>
              )}
            </div>

            <div className="border-t border-[#d9cbbd] mt-6 pt-5">
              <p className="text-xs text-[#746b64] leading-6">
                Your request will be sent to the vendor. The booking
                becomes confirmed only after the vendor accepts it.
              </p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
