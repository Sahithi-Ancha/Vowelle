
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Plus, Trash2, Package } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

export default function VendorPackages() {
  const user = JSON.parse(localStorage.getItem("vowelle_user") || "null");

  const [vendorId, setVendorId] = useState(null);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    package_name: "",
    price: "",
    inclusions: "",
  });

  useEffect(() => {
    if (!user || user.role !== "vendor") {
      window.location.href = "/login";
      return;
    }
    loadPackages();
  }, []);

  async function loadPackages() {
    try {
      setLoading(true);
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

      setPackages(vendorData.packages || []);
    } catch {
      setError("Unable to load packages. Check whether the backend is running.");
    } finally {
      setLoading(false);
    }
  }

  async function addPackage(e) {
    e.preventDefault();
    setError("");

    if (!form.package_name.trim() || !form.price || !form.inclusions.trim()) {
      setError("Please fill in all package details.");
      return;
    }

    try {
      setSaving(true);

      const res = await fetch(`${API}/api/vendor/packages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: user.user_id,
          package_name: form.package_name,
          price: Number(form.price),
          inclusions: form.inclusions,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Could not add package.");
        return;
      }

      setForm({ package_name: "", price: "", inclusions: "" });
      await loadPackages();
    } catch {
      setError("Something went wrong while adding the package.");
    } finally {
      setSaving(false);
    }
  }

  async function deletePackage(packageId) {
    if (!window.confirm("Are you sure you want to delete this package?")) {
      return;
    }

    try {
      const res = await fetch(
        `${API}/api/vendor/packages/${packageId}/${user.user_id}`,
        { method: "DELETE" }
      );
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Could not delete package.");
        return;
      }

      await loadPackages();
    } catch {
      setError("Unable to delete package.");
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
            My Packages
          </h1>
          <p className="mt-2 text-gray-600">
            Create packages that customers can explore and compare.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-[1fr_1.2fr]">
          <form
            onSubmit={addPackage}
            className="h-fit rounded-2xl border border-[#E7DCCF] bg-white p-6 shadow-sm"
          >
            <h2 className="mb-5 text-xl font-semibold text-[#521D32]">
              Add New Package
            </h2>

            <label className="mb-2 block text-sm font-medium">Package Name</label>
            <input
              value={form.package_name}
              onChange={(e) =>
                setForm({ ...form, package_name: e.target.value })
              }
              placeholder="e.g. Premium Wedding Package"
              className="mb-4 w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-[#521D32]"
            />

            <label className="mb-2 block text-sm font-medium">Price (₹)</label>
            <input
              type="number"
              min="1"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              placeholder="Enter package price"
              className="mb-4 w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-[#521D32]"
            />

            <label className="mb-2 block text-sm font-medium">
              Package Inclusions
            </label>
            <textarea
              rows="5"
              value={form.inclusions}
              onChange={(e) =>
                setForm({ ...form, inclusions: e.target.value })
              }
              placeholder="List the services included in this package..."
              className="mb-5 w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-[#521D32]"
            />

            {error && (
              <p className="mb-4 text-sm text-red-600">{error}</p>
            )}

            <button
              type="submit"
              disabled={saving || !vendorId}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#521D32] px-5 py-3 font-medium text-white hover:bg-[#3E1425] disabled:opacity-50"
            >
              <Plus size={18} />
              {saving ? "Adding..." : "Add Package"}
            </button>
          </form>

          <section>
            <h2 className="mb-5 text-xl font-semibold text-[#521D32]">
              Your Packages ({packages.length})
            </h2>

            {loading ? (
              <p className="text-gray-500">Loading packages...</p>
            ) : packages.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#CDBBAF] bg-white p-10 text-center">
                <Package className="mx-auto mb-3 text-[#C58E91]" size={36} />
                <p className="font-medium text-[#521D32]">
                  No packages added yet
                </p>
                <p className="mt-2 text-sm text-gray-500">
                  Add your first package to show customers what you offer.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {packages.map((item) => (
                  <div
                    key={item.package_id}
                    className="rounded-xl border border-[#E7DCCF] bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-semibold text-[#521D32]">
                          {item.package_name}
                        </h3>
                        <p className="mt-2 text-xl font-bold text-[#292522]">
                          ₹{Number(item.price).toLocaleString("en-IN")}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => deletePackage(item.package_id)}
                        className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                        title="Delete package"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>

                    <p className="mt-3 whitespace-pre-line text-sm leading-6 text-gray-600">
                      {item.inclusions}
                    </p>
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
