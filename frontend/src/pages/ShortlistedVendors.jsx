
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Heart,
  MapPin,
  ArrowRight,
  Trash2,
  LoaderCircle,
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
  "Decoration": "🌸",
  "Banquet Halls": "🏛️",
};

export default function ShortlistedVendors() {
  const navigate = useNavigate();

  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = JSON.parse(
    localStorage.getItem("vowelle_user") || "null"
  );

  async function loadShortlist() {
    if (!user?.user_id || user.role !== "customer") {
      navigate("/login");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API}/api/shortlist/${user.user_id}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load shortlist.");
      }

      setVendors(data.shortlist || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadShortlist();
  }, []);

  async function removeVendor(vendorId) {
    try {
      const response = await fetch(
        `${API}/api/shortlist/${user.user_id}/${vendorId}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not remove vendor.");
      }

      setVendors((previous) =>
        previous.filter((item) => item.vendor_id !== vendorId)
      );
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F2EA] text-[#292522]">

      {/* NAVBAR */}
      <nav className="border-b border-[#e6ddd1] px-6 md:px-14 py-5">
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

      <main className="max-w-7xl mx-auto px-6 md:px-14 py-12">

        <button
          onClick={() => navigate("/customer-dashboard")}
          className="flex items-center gap-2 text-sm text-[#8a5363] hover:underline mb-10"
        >
          <ArrowLeft size={16} />
          Back to dashboard
        </button>

        <div className="mb-10">
          <p className="text-xs tracking-[0.25em] uppercase text-[#9b7472]">
            Your wedding selections
          </p>

          <h1 className="text-4xl md:text-5xl text-[#521D32] mt-3">
            Your Shortlist
          </h1>

          <p className="text-sm text-[#82776e] mt-4">
            Keep your favourite wedding professionals together
            while you decide.
          </p>
        </div>

        {loading && (
          <div className="py-20 text-center">
            <LoaderCircle
              className="animate-spin mx-auto text-[#521D32]"
              size={35}
            />
            <p className="text-sm text-[#82776e] mt-4">
              Loading your saved vendors...
            </p>
          </div>
        )}

        {!loading && error && (
          <div className="bg-white border border-[#e8dfd4] p-8 text-center">
            <p className="text-[#521D32]">{error}</p>
            <button
              onClick={loadShortlist}
              className="mt-5 bg-[#521D32] text-white px-6 py-3 text-sm"
            >
              Try again
            </button>
          </div>
        )}

        {!loading && !error && vendors.length === 0 && (
          <div className="bg-white border border-[#e8dfd4] py-20 px-6 text-center">
            <Heart
              size={38}
              className="mx-auto text-[#C58E91]"
            />

            <h2 className="text-2xl text-[#521D32] mt-5">
              Your shortlist is waiting
            </h2>

            <p className="text-sm text-[#82776e] mt-3">
              Save vendors you love and they will appear here.
            </p>

            <button
              onClick={() => navigate("/explore-vendors")}
              className="mt-7 bg-[#521D32] text-white px-7 py-3 text-sm"
            >
              Explore vendors
            </button>
          </div>
        )}

        {!loading && !error && vendors.length > 0 && (
          <>
            <p className="text-sm text-[#82776e] mb-6">
              {vendors.length} saved vendor
              {vendors.length !== 1 ? "s" : ""}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {vendors.map((vendor) => (
                <article
                  key={vendor.vendor_id}
                  className="bg-white border border-[#e8dfd4]"
                >
                  <div className="h-44 bg-[#eee5db] flex items-center justify-center relative">
                    <span className="text-6xl">
                      {categoryEmoji[vendor.category] || "💍"}
                    </span>

                    <span className="absolute top-3 left-3 bg-[#F7F2EA] text-[#795363] text-[10px] uppercase tracking-wider px-3 py-2">
                      Demo listing
                    </span>
                  </div>

                  <div className="p-5">
                    <p className="text-[10px] uppercase tracking-wider text-[#9b7472]">
                      {vendor.category}
                    </p>

                    <h3 className="text-xl text-[#521D32] mt-2">
                      {vendor.business_name}
                    </h3>

                    <p className="flex items-center gap-2 text-xs text-[#82776e] mt-3">
                      <MapPin size={14} />
                      {vendor.location}
                    </p>

                    <p className="text-lg text-[#521D32] mt-5">
                      {money(vendor.starting_price)}
                    </p>

                    {vendor.price_unit === "per_plate" && (
                      <p className="text-xs text-[#91857b]">
                        Per plate
                      </p>
                    )}

                    <div className="border-t border-[#eee5db] mt-5 pt-4 flex items-center justify-between gap-3">
                      <button
                        onClick={() =>
                          navigate(`/vendor/${vendor.vendor_id}`)
                        }
                        className="flex items-center gap-2 text-sm text-[#521D32]"
                      >
                        View details
                        <ArrowRight size={15} />
                      </button>

                      <button
                        onClick={() => removeVendor(vendor.vendor_id)}
                        className="flex items-center gap-2 text-xs text-[#9b7472] hover:text-red-700"
                      >
                        <Trash2 size={15} />
                        Remove
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </main>

      <footer className="border-t border-[#e6ddd1] px-6 md:px-14 py-8">
        <div className="max-w-7xl mx-auto text-xs text-[#82776e]">
          © Vowelle — Your Wedding. Your Choices.
        </div>
      </footer>
    </div>
  );
}
