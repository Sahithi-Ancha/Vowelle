
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Store, MapPin, IndianRupee } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

const categories = [
  "Food & Catering",
  "Photography & Videography",
  "Sound & Lighting",
  "Decoration",
  "Banquet Halls",
];

export default function VendorBusinessSetup() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [business, setBusiness] = useState({
    business_name: "",
    category: "",
    location: "",
    description: "",
    starting_price: "",
    price_unit: "event",
    contact_phone: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [businessExists, setBusinessExists] = useState(false);

  useEffect(() => {
    const savedUser = JSON.parse(
      localStorage.getItem("vowelle_user") || "null"
    );

    if (!savedUser || savedUser.role !== "vendor") {
      navigate("/login");
      return;
    }

    setUser(savedUser);
    loadBusiness(savedUser.user_id);
  }, [navigate]);

  const loadBusiness = async (userId) => {
    try {
      const response = await fetch(
        `${API}/api/vendor/business/${userId}`
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Unable to load business.");
        return;
      }

      if (data.business_created) {
        setBusinessExists(true);
        setBusiness({
          business_name: data.business.business_name || "",
          category: data.business.category || "",
          location: data.business.location || "",
          description: data.business.description || "",
          starting_price: data.business.starting_price ?? "",
          price_unit: data.business.price_unit || "event",
          contact_phone: data.business.contact_phone || "",
        });
      }
    } catch {
      setMessage("Cannot connect to Vowelle server.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setBusiness((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!user) return;

    setSaving(true);

    try {
      const response = await fetch(
        businessExists
          ? `${API}/api/vendor/business/${user.user_id}`
          : `${API}/api/vendor/business`,
        {
          method: businessExists ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...business,
            user_id: user.user_id,
            starting_price: Number(business.starting_price),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Unable to save business.");
        return;
      }

      setBusinessExists(true);
      setMessage(
        businessExists
          ? "Business details updated successfully!"
          : "Business created successfully!"
      );
    } catch {
      setMessage("Cannot connect to Vowelle server.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F2EA] flex items-center justify-center">
        Loading your business details...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F2EA] text-[#292522] px-6 py-10 md:px-16">

      <Link
        to="/vendor-dashboard"
        className="inline-flex items-center gap-2 text-sm text-[#756D66] mb-10"
      >
        <ArrowLeft size={17} /> Back to dashboard
      </Link>

      <div className="max-w-3xl mx-auto">

        <p className="uppercase tracking-[0.25em] text-xs text-[#9B5869] mb-3">
          Vendor workspace
        </p>

        <h1 className="font-serif text-4xl md:text-5xl text-[#521D32]">
          {businessExists ? "Your business." : "Introduce your business."}
        </h1>

        <p className="text-sm text-[#756D66] mt-4 leading-7">
          Tell couples about your services. Add your business details
          so they can discover and connect with you.
        </p>

        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#e9dfd4] p-6 md:p-10 mt-10 space-y-7"
        >

          <div>
            <label className="flex items-center gap-2 text-sm mb-3">
              <Store size={17} /> Business name
            </label>

            <input
              required
              name="business_name"
              value={business.business_name}
              onChange={handleChange}
              placeholder="e.g. Kiran Photography Studio"
              className="w-full border-b border-[#D8CFC4] py-3 outline-none focus:border-[#521D32]"
            />
          </div>

          <div>
            <label className="block text-sm mb-3">
              Service category
            </label>

            <select
              required
              name="category"
              value={business.category}
              onChange={handleChange}
              className="w-full border-b border-[#D8CFC4] py-3 bg-transparent outline-none focus:border-[#521D32]"
            >
              <option value="">Select your category</option>

              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm mb-3">
              <MapPin size={17} /> Business location
            </label>

            <input
              required
              name="location"
              value={business.location}
              onChange={handleChange}
              placeholder="e.g. Madhapur, Hyderabad"
              className="w-full border-b border-[#D8CFC4] py-3 outline-none focus:border-[#521D32]"
            />
          </div>

          <div>
            <label className="block text-sm mb-3">
              About your business
            </label>

            <textarea
              name="description"
              rows="4"
              value={business.description}
              onChange={handleChange}
              placeholder="Describe your services and experience..."
              className="w-full border border-[#D8CFC4] p-4 outline-none focus:border-[#521D32] resize-none"
            />
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm mb-3">
              <IndianRupee size={17} /> Starting price
            </label>

            <input
              required
              type="number"
              min="0"
              name="starting_price"
              value={business.starting_price}
              onChange={handleChange}
              placeholder="Enter starting price"
              className="w-full border-b border-[#D8CFC4] py-3 outline-none focus:border-[#521D32]"
            />
          </div>

          <div>
            <label className="block text-sm mb-3">
              Price unit
            </label>

            <select
              name="price_unit"
              value={business.price_unit}
              onChange={handleChange}
              className="w-full border-b border-[#D8CFC4] py-3 bg-transparent outline-none"
            >
              <option value="event">Per event</option>
              <option value="plate">Per plate</option>
              <option value="hour">Per hour</option>
              <option value="day">Per day</option>
            </select>
          </div>

          <div>
            <label className="block text-sm mb-3">
              Contact phone
            </label>

            <input
              required
              type="tel"
              name="contact_phone"
              value={business.contact_phone}
              onChange={handleChange}
              placeholder="Enter business contact number"
              className="w-full border-b border-[#D8CFC4] py-3 outline-none focus:border-[#521D32]"
            />
          </div>

          {message && (
            <p className="text-sm text-[#521D32]">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-[#521D32] text-white py-4 text-sm hover:bg-[#71364b] disabled:opacity-60"
          >
            {saving
              ? "Saving..."
              : businessExists
                ? "Update Business"
                : "Create Business"}
          </button>

        </form>
      </div>
    </div>
  );
}
