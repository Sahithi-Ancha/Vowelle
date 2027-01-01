
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { jsPDF } from "jspdf";
import {
  CalendarDays,
  MapPin,
  Users,
  IndianRupee,
  Package,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  FileText,
  RefreshCw,
  Download
} from "lucide-react";
const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

export default function MyBookings() {
  const user = JSON.parse(localStorage.getItem("vowelle_user") || "null");

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBookings = async () => {
    if (!user?.user_id || user.role !== "customer") {
      setError("Please log in with your customer account.");
      setLoading(false);
      return;
    }

    try {
      setError("");

      const response = await fetch(
        `${API}/api/bookings/customer/${user.user_id}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load bookings");
      }

      setBookings(data.bookings || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const formatDate = (value) => {
    if (!value) return "Not specified";

    const date = new Date(
      value.length === 10 ? `${value}T00:00:00` : value
    );

    if (Number.isNaN(date.getTime())) return "Not specified";

    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  };

  const formatPrice = (value) =>
    Number(value || 0).toLocaleString("en-IN");

  // Generate and download the booking confirmation PDF
  const downloadConfirmation = (booking) => {
    const pdf = new jsPDF();
    const pageWidth = pdf.internal.pageSize.getWidth();
    const margin = 20;
    const contentWidth = pageWidth - margin * 2;
    let y = 20;

    const wine = [82, 29, 50];
    const muted = [110, 100, 95];

    const addLine = () => {
      pdf.setDrawColor(232, 222, 210);
      pdf.line(margin, y, pageWidth - margin, y);
      y += 10;
    };

    const addField = (label, value) => {
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(10);
      pdf.setTextColor(...muted);
      pdf.text(label, margin, y);

      y += 6;

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(11);
      pdf.setTextColor(41, 37, 34);

      const lines = pdf.splitTextToSize(
        String(value || "Not specified"),
        contentWidth
      );

      pdf.text(lines, margin, y);
      y += lines.length * 6 + 5;
    };

    // Header
    pdf.setFillColor(...wine);
    pdf.rect(0, 0, pageWidth, 48, "F");

    pdf.setFont("times", "bold");
    pdf.setFontSize(26);
    pdf.setTextColor(255, 255, 255);
    pdf.text("Vowelle", margin, 23);

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.text("BOOKING CONFIRMATION", margin, 34);

    pdf.setFontSize(9);
    pdf.text(
      `Confirmation ID: VOW-${booking.booking_id}`,
      pageWidth - margin,
      34,
      { align: "right" }
    );

    y = 62;

    // Confirmation status
    pdf.setFillColor(235, 247, 238);
    pdf.roundedRect(margin, y - 6, contentWidth, 19, 3, 3, "F");

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(12);
    pdf.setTextColor(35, 110, 60);
    pdf.text("BOOKING CONFIRMED", margin + 6, y + 6);

    y += 25;

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.setTextColor(...muted);
    pdf.text(
      "This document records the booking details accepted by the vendor.",
      margin,
      y
    );

    y += 14;
    addLine();

    // Customer and vendor details
    pdf.setFont("times", "bold");
    pdf.setFontSize(15);
    pdf.setTextColor(...wine);
    pdf.text("Booking Details", margin, y);
    y += 12;

    addField("Customer Name", user?.name || "Customer");
    addField("Vendor / Business", booking.business_name);
    addField("Service Category", booking.category);
    addField("Booking ID", `#${booking.booking_id}`);

    addLine();

    pdf.setFont("times", "bold");
    pdf.setFontSize(15);
    pdf.setTextColor(...wine);
    pdf.text("Event Information", margin, y);
    y += 12;

    addField("Event Type", booking.event_type);
    addField("Event Date", formatDate(booking.wedding_date));
    addField("Event Location", booking.wedding_location);
    addField("Guest Count", booking.guest_count || "Not specified");

    addLine();

    pdf.setFont("times", "bold");
    pdf.setFontSize(15);
    pdf.setTextColor(...wine);
    pdf.text("Package & Pricing", margin, y);
    y += 12;

    addField("Selected Package", booking.package_name);

    pdf.setFillColor(250, 247, 242);
    pdf.roundedRect(margin, y - 3, contentWidth, 20, 3, 3, "F");

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(11);
    pdf.setTextColor(...wine);
    pdf.text("Agreed Booking Price", margin + 6, y + 9);

    pdf.setFontSize(14);
    pdf.text(
      `Rs. ${formatPrice(booking.agreed_price)}`,
      pageWidth - margin - 6,
      y + 9,
      { align: "right" }
    );

    y += 29;

    if (booking.requirements) {
      addField("Additional Requirements", booking.requirements);
    }

    addLine();

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.setTextColor(...muted);
    pdf.text(
      `Booking requested on: ${formatDate(booking.created_at)}`,
      margin,
      y
    );

    y += 7;

    pdf.text(
      `Document generated on: ${new Date().toLocaleDateString("en-IN")}`,
      margin,
      y
    );

    // Footer
    const pageHeight = pdf.internal.pageSize.getHeight();

    pdf.setFontSize(8);
    pdf.setTextColor(...muted);
    pdf.text(
      "This is a booking confirmation document, not a payment receipt.",
      pageWidth / 2,
      pageHeight - 15,
      { align: "center" }
    );

    pdf.save(`Vowelle_Confirmation_VOW-${booking.booking_id}.pdf`);
  };

  const statusStyle = {
    Pending: "bg-amber-50 text-amber-700 border-amber-200",
    Accepted: "bg-green-50 text-green-700 border-green-200",
    Rejected: "bg-red-50 text-red-700 border-red-200",
    Cancelled: "bg-gray-100 text-gray-600 border-gray-200",
    Completed: "bg-blue-50 text-blue-700 border-blue-200"
  };

  const StatusIcon = ({ status }) => {
    if (status === "Accepted") return <CheckCircle2 size={16} />;
    if (status === "Rejected") return <XCircle size={16} />;
    return <Clock size={16} />;
  };

  return (
    <div className="min-h-screen bg-[#F7F2EA] text-[#292522]">
      <header className="border-b border-[#E8DED2] bg-[#F7F2EA]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
          <Link
            to="/customer-dashboard"
            className="text-2xl font-serif font-bold text-[#521D32]"
          >
            Vowelle
          </Link>

          <Link
            to="/explore-vendors"
            className="text-sm font-medium text-[#521D32] hover:underline"
          >
            Explore Vendors
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-10">
        <Link
          to="/customer-dashboard"
          className="mb-7 inline-flex items-center gap-2 text-sm text-gray-600 hover:text-[#521D32]"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#A36D75]">
              Your wedding arrangements
            </p>
            <h1 className="font-serif text-4xl font-bold text-[#521D32]">
              My Bookings
            </h1>
            <p className="mt-2 text-sm text-gray-600">
              Keep track of your requests and confirmed vendors.
            </p>
          </div>

          <button
            onClick={fetchBookings}
            className="inline-flex items-center gap-2 rounded-lg border border-[#D8C5A5] px-4 py-2 text-sm hover:bg-white"
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="rounded-2xl bg-white p-12 text-center">
            Loading your bookings...
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-700">
            {error}
            <button
              onClick={fetchBookings}
              className="mt-4 block mx-auto underline"
            >
              Try again
            </button>
          </div>
        ) : bookings.length === 0 ? (
          <div className="rounded-2xl border border-[#E8DED2] bg-white px-6 py-16 text-center">
            <CalendarDays size={42} className="mx-auto mb-4 text-[#C58E91]" />
            <h2 className="font-serif text-2xl font-bold text-[#521D32]">
              No bookings yet
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-gray-600">
              Once you choose a vendor and submit a booking request, it will appear here.
            </p>
            <Link
              to="/explore-vendors"
              className="mt-6 inline-block rounded-lg bg-[#521D32] px-6 py-3 text-sm font-semibold text-white hover:bg-[#3E1525]"
            >
              Explore Vendors
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            <p className="text-sm text-gray-500">
              {bookings.length} booking request{bookings.length !== 1 ? "s" : ""}
            </p>

            {bookings.map((booking) => (
              <article
                key={booking.booking_id}
                className="overflow-hidden rounded-2xl border border-[#E8DED2] bg-white shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0EAE2] px-6 py-5">
                  <div>
                    <p className="text-xs text-gray-500">
                      Booking ID: #{booking.booking_id}
                    </p>
                    <h2 className="mt-1 font-serif text-xl font-bold text-[#521D32]">
                      {booking.business_name}
                    </h2>
                    <p className="mt-1 text-xs text-gray-500">
                      {booking.category}
                    </p>
                  </div>

                  <span
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                      statusStyle[booking.status] ||
                      "bg-gray-100 text-gray-600 border-gray-200"
                    }`}
                  >
                    <StatusIcon status={booking.status} />
                    {booking.status}
                  </span>
                </div>

                <div className="grid gap-5 px-6 py-6 sm:grid-cols-2">
                  <div className="flex gap-3">
                    <Package className="mt-1 text-[#A36D75]" size={19} />
                    <div>
                      <p className="text-xs text-gray-500">Selected Package</p>
                      <p className="mt-1 text-sm font-semibold">
                        {booking.package_name}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <CalendarDays className="mt-1 text-[#A36D75]" size={19} />
                    <div>
                      <p className="text-xs text-gray-500">Event Type</p>
                      <p className="mt-1 text-sm font-semibold">
                        {booking.event_type}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <CalendarDays className="mt-1 text-[#A36D75]" size={19} />
                    <div>
                      <p className="text-xs text-gray-500">Event Date</p>
                      <p className="mt-1 text-sm font-semibold">
                        {formatDate(booking.wedding_date)}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <MapPin className="mt-1 text-[#A36D75]" size={19} />
                    <div>
                      <p className="text-xs text-gray-500">Event Location</p>
                      <p className="mt-1 text-sm font-semibold">
                        {booking.wedding_location}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Users className="mt-1 text-[#A36D75]" size={19} />
                    <div>
                      <p className="text-xs text-gray-500">Guest Count</p>
                      <p className="mt-1 text-sm font-semibold">
                        {booking.guest_count || "Not specified"}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <IndianRupee className="mt-1 text-[#A36D75]" size={19} />
                    <div>
                      <p className="text-xs text-gray-500">Agreed Price</p>
                      <p className="mt-1 text-sm font-bold text-[#521D32]">
                        ₹{formatPrice(booking.agreed_price)}
                      </p>
                    </div>
                  </div>
                </div>

                {booking.requirements && (
                  <div className="mx-6 mb-5 rounded-xl bg-[#FAF7F2] p-4">
                    <p className="text-xs font-semibold text-gray-500">
                      Additional Requirements
                    </p>
                    <p className="mt-2 whitespace-pre-wrap text-sm text-gray-700">
                      {booking.requirements}
                    </p>
                  </div>
                )}

                {booking.status === "Accepted" && (
                  <div className="mx-6 mb-5 rounded-xl border border-green-200 bg-green-50 p-4">
                    <div className="flex items-center gap-2 font-semibold text-green-800">
                      <CheckCircle2 size={19} />
                      Booking Confirmed
                    </div>

                    <p className="mt-2 text-sm text-green-700">
                      Your vendor has accepted this booking request. Keep this
                      confirmation as a record of your agreed booking details.
                    </p>

                    <div className="mt-3 flex items-center gap-2 text-xs text-green-800">
                      <FileText size={15} />
                      Confirmation ID: VOW-{booking.booking_id}
                    </div>

                    <button
                      onClick={() => downloadConfirmation(booking)}
                      className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#521D32] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3E1525]"
                    >
                      <Download size={16} />
                      Download Confirmation PDF
                    </button>
                  </div>
                )}

                {booking.status === "Rejected" && (
                  <div className="mx-6 mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                    This vendor could not accept your request. You can explore
                    other vendors for this service.
                  </div>
                )}

                <div className="border-t border-[#F0EAE2] px-6 py-4 text-xs text-gray-400">
                  Requested on:{" "}
                  {booking.created_at
                    ? new Date(booking.created_at).toLocaleDateString("en-IN")
                    : "—"}
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
