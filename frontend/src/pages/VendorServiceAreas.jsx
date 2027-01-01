
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, MapPin, Plus, Trash2, MapPinned } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

export default function VendorServiceAreas() {
  const user = JSON.parse(localStorage.getItem("vowelle_user") || "null");

  const [vendorId, setVendorId] = useState(null);
  const [areas, setAreas] = useState([]);
  const [areaName, setAreaName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!user || user.role !== "vendor") {
      window.location.href = "/login";
      return;
    }
    loadAreas();
  }, []);

  async function loadAreas() {
    try {
      setLoading(true);
      setError("");

      const businessRes = await fetch(
        `${API}/api/vendor/business/${user.user_id}`
      );
      const businessData = await businessRes.json();

      if (!businessRes.ok || !businessData.business_created) {
        setError("Please set up your business profile first.");
        return;
      }

      const id =
        businessData.business?.vendor_id || businessData.vendor_id;

      if (!id) {
        setError("Could not find your business ID.");
        return;
      }

      setVendorId(id);

      const vendorRes = await fetch(`${API}/api/vendors/${id}`);
      const vendorData = await vendorRes.json();

      if (!vendorRes.ok) {
        setError(vendorData.message || "Unable to load service areas.");
        return;
      }

      setAreas(vendorData.service_areas || []);
    } catch {
      setError("Unable to connect to the server. Check whether the backend is running.");
    } finally {
      setLoading(false);
    }
  }

  async function addArea(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    const cleanedName = areaName.trim();

    if (!cleanedName) {
      setError("Please enter a location.");
      return;
    }

    try {
      setSaving(true);

      const res = await fetch(`${API}/api/vendor/service-areas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: user.user_id,
          area_name: cleanedName,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Could not add this service area.");
        return;
      }

      setAreaName("");
      setSuccess("Service area added successfully!");
      await loadAreas();
    } catch {
      setError("Something went wrong while adding the location.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteArea(areaId) {
    if (!window.confirm("Remove this service area?")) return;

    setError("");
    setSuccess("");

    try {
      const res = await fetch(
        `${API}/api/vendor/service-areas/${areaId}/${user.user_id}`,
        { method: "DELETE" }
      );

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Could not remove this service area.");
        return;
      }

      setSuccess("Service area removed.");
      await loadAreas();
    } catch {
      setError("Unable to remove this location.");
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F2EA] px-5 py-8 md:px-12">
      <div className="mx-auto max-w-5xl">

        <Link
          to="/vendor-dashboard"
          className="mb-8 inline-flex items-center gap-2 text-sm text-[#521D32] hover:underline"
        >
          <ArrowLeft size={18} /> Back to Dashboard
        </Link>

        <div className="mb-8">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-[#C58E91]">
            Vendor Workspace
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-[#521D32]">
            Service Areas
          </h1>
          <p className="mt-2 text-gray-600">
            Tell couples which locations you serve.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-[1fr_1.2fr]">

          {/* ADD SERVICE AREA */}
          <form
            onSubmit={addArea}
            className="h-fit rounded-2xl border border-[#E7DCCF] bg-white p-6 shadow-sm"
          >
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-lg bg-[#F7F2EA] p-3 text-[#9B5869]">
                <MapPinned size={24} />
              </div>
              <h2 className="text-xl font-semibold text-[#521D32]">
                Add a Location
              </h2>
            </div>

            <label className="mb-2 block text-sm font-medium">
              Area / City / Locality
            </label>

            <input
              value={areaName}
              onChange={(e) => setAreaName(e.target.value)}
              placeholder="e.g. Kukatpally, Hyderabad"
              className="mb-5 w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-[#521D32]"
            />

            {error && (
              <p className="mb-3 text-sm text-red-600">{error}</p>
            )}

            {success && (
              <p className="mb-3 text-sm text-green-700">{success}</p>
            )}

            <button
              type="submit"
              disabled={saving || !vendorId}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#521D32] px-5 py-3 font-medium text-white hover:bg-[#3E1425] disabled:opacity-50"
            >
              <Plus size={18} />
              {saving ? "Adding..." : "Add Service Area"}
            </button>

            <p className="mt-4 text-xs leading-5 text-gray-500">
              Add individual localities or cities where your business
              is available to serve customers.
            </p>
          </form>

          {/* EXISTING SERVICE AREAS */}
          <section>
            <h2 className="mb-5 text-xl font-semibold text-[#521D32]">
              Locations You Serve ({areas.length})
            </h2>

            {loading ? (
              <p className="text-gray-500">Loading service areas...</p>
            ) : areas.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#CDBBAF] bg-white p-10 text-center">
                <MapPin className="mx-auto mb-3 text-[#C58E91]" size={36} />
                <p className="font-medium text-[#521D32]">
                  No service areas added yet
                </p>
                <p className="mt-2 text-sm text-gray-500">
                  Add the locations where you provide your services.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {areas.map((area) => (
                  <div
                    key={area.area_id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#E7DCCF] bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-[#F7F2EA] p-3 text-[#9B5869]">
                        <MapPin size={20} />
                      </div>
                      <span className="font-medium text-[#292522]">
                        {area.area_name}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => deleteArea(area.area_id)}
                      className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                      title="Remove service area"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
