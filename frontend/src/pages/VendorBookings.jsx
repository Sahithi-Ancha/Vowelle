
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Users,
  IndianRupee,
  CheckCircle,
  XCircle,
  Clock,
  RefreshCw,
  ClipboardList,
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

export default function VendorBookings() {
  const user = JSON.parse(localStorage.getItem("vowelle_user") || "null");

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [activeTab, setActiveTab] = useState("Pending");
  const [error, setError] = useState("");

  const fetchBookings = async () => {
    if (!user?.user_id) {
      setError("Please log in to view your bookings.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API}/api/bookings/vendor/${user.user_id}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load bookings.");
      }

      setBookings(Array.isArray(data) ? data : data.bookings || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const updateStatus = async (bookingId, status) => {
    const action = status === "Accepted" ? "accept" : "reject";

    if (!window.confirm(`Are you sure you want to ${action} this booking?`)) {
      return;
    }

    try {
      setUpdatingId(bookingId);

      const response = await fetch(
        `${API}/api/bookings/${bookingId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            user_id: user.user_id,
            status,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update booking.");
      }

      await fetchBookings();
    } catch (err) {
      alert(err.message || "Unable to update booking.");
    } finally {
      setUpdatingId(null);
    }
  };

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "Pending"
  );

  const confirmedBookings = bookings.filter(
    (booking) => booking.status === "Accepted"
  );

  const rejectedBookings = bookings.filter(
    (booking) => booking.status === "Rejected"
  );

  const filteredBookings =
    activeTab === "Pending"
      ? pendingBookings
      : activeTab === "Confirmed"
      ? confirmedBookings
      : rejectedBookings;

  const formatDate = (date) => {
    if (!date) return "Not specified";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN");

  const statusStyle = (status) => {
    if (status === "Accepted") {
      return "bg-green-100 text-green-800";
    }

    if (status === "Rejected") {
      return "bg-red-100 text-red-800";
    }

    return "bg-amber-100 text-amber-800";
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F7F2EA] flex items-center justify-center p-6">
        <div className="bg-white p-8 text-center max-w-md w-full">
          <h2 className="font-serif text-3xl text-[#521D32] mb-3">
            Login Required
          </h2>
          <p className="text-gray-500 mb-6">
            Please log in to manage your vendor bookings.
          </p>
          <Link
            to="/login"
            className="inline-block bg-[#521D32] text-white px-6 py-3"
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F2EA] text-[#292522]">
      <header className="bg-white border-b border-[#e5dcd0] px-6 md:px-12 py-5">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div>
            <Link
              to="/vendor-dashboard"
              className="flex items-center gap-2 text-sm text-[#756D66] hover:text-[#521D32] mb-3"
            >
              <ArrowLeft size={16} />
              Back to dashboard
            </Link>

            <h1 className="font-serif text-3xl md:text-4xl text-[#521D32]">
              Booking Requests
            </h1>

            <p className="text-sm text-[#756D66] mt-2">
              Manage your customer bookings and confirmations.
            </p>
          </div>

          <button
            onClick={fetchBookings}
            disabled={loading}
            className="flex items-center gap-2 border border-[#d8c5a5] px-4 py-3 text-sm hover:bg-[#F7F2EA] disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 md:px-12 py-10">
        {/* SUMMARY */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-10">
          <div className="bg-white p-6 border border-[#eee5da]">
            <div className="flex justify-between items-center">
              <p className="text-sm text-[#756D66]">Pending Requests</p>
              <Clock className="text-amber-600" size={20} />
            </div>
            <p className="text-3xl font-serif mt-4">{pendingBookings.length}</p>
          </div>

          <div className="bg-white p-6 border border-[#eee5da]">
            <div className="flex justify-between items-center">
              <p className="text-sm text-[#756D66]">Confirmed Bookings</p>
              <CheckCircle className="text-green-700" size={20} />
            </div>
            <p className="text-3xl font-serif mt-4">{confirmedBookings.length}</p>
          </div>

          <div className="bg-white p-6 border border-[#eee5da]">
            <div className="flex justify-between items-center">
              <p className="text-sm text-[#756D66]">Rejected Requests</p>
              <XCircle className="text-red-600" size={20} />
            </div>
            <p className="text-3xl font-serif mt-4">{rejectedBookings.length}</p>
          </div>
        </div>

        {/* TABS */}
        <div className="flex gap-3 overflow-x-auto border-b border-[#dfd5c9] mb-8">
          {[
            { name: "Pending", count: pendingBookings.length },
            { name: "Confirmed", count: confirmedBookings.length },
            { name: "Rejected", count: rejectedBookings.length },
          ].map((tab) => (
            <button
              key={tab.name}
              onClick={() => setActiveTab(tab.name)}
              className={`pb-4 px-3 text-sm whitespace-nowrap border-b-2 transition ${
                activeTab === tab.name
                  ? "border-[#521D32] text-[#521D32] font-semibold"
                  : "border-transparent text-[#756D66]"
              }`}
            >
              {tab.name} ({tab.count})
            </button>
          ))}
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 p-4 mb-6 text-sm">
            {error}
          </div>
        )}

        {/* BOOKING LIST */}
        {loading ? (
          <div className="text-center py-20 text-[#756D66]">
            Loading bookings...
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="bg-white border border-[#eee5da] text-center py-16 px-6">
            <ClipboardList
              size={42}
              className="mx-auto text-[#C58E91] mb-5"
            />

            <h3 className="font-serif text-2xl text-[#521D32]">
              No {activeTab.toLowerCase()} bookings
            </h3>

            <p className="text-sm text-[#756D66] mt-3">
              {activeTab === "Pending"
                ? "New customer booking requests will appear here."
                : `You don't have any ${activeTab.toLowerCase()} bookings yet.`}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredBookings.map((booking) => (
              <div
                key={booking.booking_id}
                className="bg-white border border-[#eee5da] p-6 md:p-8"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6">
                  <div>
                    <p className="text-xs uppercase tracking-widest text-[#9B5869] mb-2">
                      Booking #{booking.booking_id}
                    </p>

                    <h3 className="font-serif text-2xl text-[#521D32]">
                      {booking.package_name}
                    </h3>

                    <p className="text-sm text-[#756D66] mt-2">
                      Requested by {booking.customer_name || "Customer"}
                    </p>
                  </div>

                  <span
                    className={`px-4 py-2 text-xs font-semibold w-fit ${statusStyle(
                      booking.status
                    )}`}
                  >
                    {booking.status === "Accepted"
                      ? "CONFIRMED"
                      : booking.status.toUpperCase()}
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 border-y border-[#eee5da] py-6">
                  <div className="flex gap-3">
                    <CalendarDays className="text-[#9B5869] shrink-0" size={19} />
                    <div>
                      <p className="text-xs text-[#756D66]">Event Date</p>
                      <p className="text-sm font-medium mt-1">
                        {formatDate(booking.wedding_date)}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <MapPin className="text-[#9B5869] shrink-0" size={19} />
                    <div>
                      <p className="text-xs text-[#756D66]">Location</p>
                      <p className="text-sm font-medium mt-1">
                        {booking.wedding_location}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Users className="text-[#9B5869] shrink-0" size={19} />
                    <div>
                      <p className="text-xs text-[#756D66]">Guest Count</p>
                      <p className="text-sm font-medium mt-1">
                        {booking.guest_count || "Not specified"}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <IndianRupee className="text-[#9B5869] shrink-0" size={19} />
                    <div>
                      <p className="text-xs text-[#756D66]">Agreed Price</p>
                      <p className="text-sm font-medium mt-1">
                        ₹{formatPrice(booking.agreed_price)}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-[#756D66]">Event Type</p>
                    <p className="text-sm font-medium mt-1">
                      {booking.event_type || "Wedding"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[#756D66]">Customer</p>
                    <p className="text-sm font-medium mt-1">
                      {booking.customer_name || "Customer"}
                    </p>
                  </div>
                </div>

                {booking.requirements && (
                  <div className="bg-[#F7F2EA] p-4 mt-5">
                    <p className="text-xs uppercase tracking-wider text-[#9B5869] mb-2">
                      Customer Requirements
                    </p>
                    <p className="text-sm text-[#5e554e] leading-6 whitespace-pre-wrap">
                      {booking.requirements}
                    </p>
                  </div>
                )}

                {booking.status === "Pending" && (
                  <div className="flex flex-col sm:flex-row gap-3 mt-6">
                    <button
                      onClick={() =>
                        updateStatus(booking.booking_id, "Accepted")
                      }
                      disabled={updatingId === booking.booking_id}
                      className="flex items-center justify-center gap-2 bg-[#521D32] text-white px-6 py-3 text-sm hover:bg-[#71364b] disabled:opacity-50"
                    >
                      <CheckCircle size={17} />
                      {updatingId === booking.booking_id
                        ? "Updating..."
                        : "Accept Booking"}
                    </button>

                    <button
                      onClick={() =>
                        updateStatus(booking.booking_id, "Rejected")
                      }
                      disabled={updatingId === booking.booking_id}
                      className="flex items-center justify-center gap-2 border border-red-300 text-red-700 px-6 py-3 text-sm hover:bg-red-50 disabled:opacity-50"
                    >
                      <XCircle size={17} />
                      Reject Request
                    </button>
                  </div>
                )}

                {booking.status === "Accepted" && (
                  <div className="mt-6 bg-green-50 border border-green-200 p-4 flex items-start gap-3">
                    <CheckCircle className="text-green-700 shrink-0" size={20} />
                    <div>
                      <p className="text-sm font-semibold text-green-800">
                        Booking confirmed
                      </p>
                      <p className="text-xs text-green-700 mt-1">
                        Confirmation ID: VOW-{booking.booking_id}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
