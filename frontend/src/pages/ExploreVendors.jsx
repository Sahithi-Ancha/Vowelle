
import { useEffect, useState } from "react";
import {
  Link,
  useSearchParams,
  useNavigate,
} from "react-router-dom";

import {
  Search,
  MapPin,
  SlidersHorizontal,
  ArrowRight,
  Camera,
  Utensils,
  Music,
  Flower2,
  Building2,
  X,
  Wallet,
  Package,
  ChevronDown,
  Sparkles,
  Heart,
  ArrowLeft,
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

const categories = [
  { name: "All Services", icon: SlidersHorizontal },
  { name: "Food & Catering", icon: Utensils },
  { name: "Photography & Videography", icon: Camera },
  { name: "Sound & Lighting", icon: Music },
  { name: "Decoration", icon: Flower2 },
  { name: "Banquet Halls", icon: Building2 },
];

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

export default function ExploreVendors() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialCategory = categories.some(
    (item) => item.name === searchParams.get("category")
  )
    ? searchParams.get("category")
    : "All Services";

  const [vendors, setVendors] = useState([]);
  const [category, setCategory] = useState(initialCategory);

  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedVendor, setSelectedVendor] = useState(null);
  // VISUAL VENDOR SEARCH
  const [showImageSearch, setShowImageSearch] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageSearchCategory, setImageSearchCategory] = useState(
    initialCategory === "All Services" ? "" : initialCategory
  );
  const [imageSearchLoading, setImageSearchLoading] = useState(false);
  const [imageSearchError, setImageSearchError] = useState("");
  const [imageSearchResults, setImageSearchResults] = useState([]);

  // FETCH VENDORS FROM FLASK API
  useEffect(() => {
    const controller = new AbortController();

    async function fetchVendors() {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();

      if (category !== "All Services") {
        params.set("category", category);
      }

      if (location.trim()) {
        params.set("location", location.trim());
      }

      if (maxPrice) {
        params.set("max_price", maxPrice);
      }

      if (search.trim()) {
        params.set("search", search.trim());
      }

      try {
        const response = await fetch(
          `${API}/api/vendors?${params.toString()}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Could not load vendors.");
        }

        const data = await response.json();
        setVendors(data.vendors || []);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(
            "Unable to load vendors. Please check whether your backend is running."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchVendors();

    return () => controller.abort();
  }, [category, location, maxPrice, search]);

  // UPDATE CATEGORY AND URL
  function handleCategoryChange(name) {
    setCategory(name);

    const nextParams = new URLSearchParams(searchParams);

    if (name === "All Services") {
      nextParams.delete("category");
    } else {
      nextParams.set("category", name);
    }

    setSearchParams(nextParams, { replace: true });
  }

  // RESET FILTERS
  function resetFilters() {
    setCategory("All Services");
    setSearch("");
    setLocation("");
    setMaxPrice("");
    setSelectedVendor(null);
    setSearchParams({}, { replace: true });
  }


  // OPEN VISUAL SEARCH
  function openImageSearch() {
    setShowImageSearch(true);
    setImageSearchError("");
    setImageSearchResults([]);
    setImageFile(null);
    setImagePreview("");
    setImageSearchCategory(category === "All Services" ? "" : category);
  }

  // SELECT INSPIRATION IMAGE
  function handleImageSelect(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setImageSearchError("Please select a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setImageSearchError("Image size must be less than 5 MB.");
      return;
    }

    if (imagePreview) URL.revokeObjectURL(imagePreview);

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setImageSearchError("");
    setImageSearchResults([]);
  }

  // SEARCH VENDOR PORTFOLIOS USING THE IMAGE
  async function handleVisualSearch() {
    if (!imageFile) {
      setImageSearchError("Please upload an inspiration image.");
      return;
    }

    if (!imageSearchCategory) {
      setImageSearchError("Please select a service category.");
      return;
    }

    setImageSearchLoading(true);
    setImageSearchError("");
    setImageSearchResults([]);

    try {
      const formData = new FormData();
      formData.append("image", imageFile);
      formData.append("category", imageSearchCategory);

      const response = await fetch(`${API}/api/vendors/visual-search`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to search for similar vendors.");
      }

      setImageSearchResults(data.vendors || []);

      if (!data.vendors?.length) {
        setImageSearchError(
          "No matching portfolio images were found in this category. Try another image or category."
        );
      }
    } catch (err) {
      setImageSearchError(
        err.message || "Something went wrong. Please try again."
      );
    } finally {
      setImageSearchLoading(false);
    }
  }

  // CLOSE VISUAL SEARCH
  function closeImageSearch() {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setShowImageSearch(false);
    setImageFile(null);
    setImagePreview("");
    setImageSearchResults([]);
    setImageSearchError("");
    setImageSearchLoading(false);
  }

  return (
    <div className="min-h-screen bg-[#F7F2EA] text-[#292522]">

      {/* NAVBAR */}
      <nav className="sticky top-0 z-30 bg-[#F7F2EA]/95 backdrop-blur border-b border-[#e6ddd1] px-6 md:px-14 py-5">

        <div className="max-w-7xl mx-auto flex items-center justify-between">

          <Link
            to="/"
            className="text-3xl tracking-tight text-[#521D32]"
          >
            vowelle<span className="text-[#C58E91]">.</span>
          </Link>

          <div className="hidden md:flex items-center gap-8 text-sm text-[#625851]">
            <Link
              to="/customer-dashboard"
              className="hover:text-[#521D32]"
            >
              Dashboard
            </Link>

            <a href="#vendors" className="hover:text-[#521D32]">
              Explore
            </a>
          </div>

          <button
            onClick={() => navigate("/customer-dashboard")}
            className="text-sm text-[#521D32] border border-[#dcd0c3] px-5 py-2 hover:bg-white transition"
          >
            My Dashboard
          </button>

        </div>
      </nav>

      {/* HERO */}
      <section className="px-6 md:px-14 pt-14 md:pt-20 pb-10">

        <div className="max-w-7xl mx-auto">

          <button
            onClick={() => navigate("/customer-dashboard")}
            className="flex items-center gap-2 text-xs text-[#8a5363] mb-8 hover:underline"
          >
            <ArrowLeft size={15} />
            Back to dashboard
          </button>

          <p className="text-xs tracking-[0.3em] uppercase text-[#9b7472]">
            Find your perfect match
          </p>

          <h1 className="text-4xl md:text-6xl mt-4 text-[#521D32] max-w-4xl leading-tight">
            The right people make every moment unforgettable.
          </h1>

          <p className="mt-5 text-[#746b64] max-w-2xl leading-7">
            From the first flower to the final celebration,
            discover wedding professionals who understand your vision.
            Compare services, explore packages and choose your favourites.
          </p>

        </div>
      </section>

      {/* SEARCH AND FILTERS */}
      <section className="px-6 md:px-14 py-7">

        <div className="max-w-7xl mx-auto">

          <div className="bg-white border border-[#e8dfd4] p-4 md:p-5 grid grid-cols-1 md:grid-cols-3 gap-4">

            {/* SEARCH */}
            <div className="flex items-center gap-3 px-3 border-b md:border-b-0 md:border-r border-[#eee5db]">
              <Search size={19} className="text-[#9b7472]" />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search vendors or services..."
                className="w-full py-3 outline-none bg-transparent text-sm"
              />
            </div>

            {/* LOCATION */}
            <div className="flex items-center gap-3 px-3 border-b md:border-b-0 md:border-r border-[#eee5db]">
              <MapPin size={19} className="text-[#9b7472]" />

              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Enter locality or city..."
                className="w-full py-3 outline-none bg-transparent text-sm"
              />
            </div>

            {/* PRICE */}
            <div className="flex items-center gap-3 px-3">
              <Wallet size={19} className="text-[#9b7472]" />

              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="Maximum budget (₹)"
                className="w-full py-3 outline-none bg-transparent text-sm"
              />
            </div>

          </div>

          <div className="flex items-center justify-between mt-4">

            <p className="text-xs text-[#91857b]">
              Refine your search to find the right professionals.
            </p>

            <button
              onClick={resetFilters}
              className="flex items-center gap-2 text-xs text-[#8a5363] hover:underline"
            >
              <X size={14} />
              Clear all filters
            </button>

          </div>

        </div>
      </section>

      {/* CATEGORIES */}
      <section className="px-6 md:px-14 py-5">

        <div className="max-w-7xl mx-auto">

          <p className="text-xs uppercase tracking-[0.2em] text-[#9b7472] mb-5">
            Browse by category
          </p>

          <div className="flex gap-3 overflow-x-auto pb-3">

            {categories.map(({ name, icon: Icon }) => (

              <button
                key={name}
                onClick={() => handleCategoryChange(name)}
                className={`flex items-center gap-2 whitespace-nowrap px-5 py-3 text-sm border transition ${
                  category === name
                    ? "bg-[#521D32] text-white border-[#521D32]"
                    : "bg-transparent text-[#625851] border-[#dcd0c3] hover:border-[#521D32]"
                }`}
              >
                <Icon size={16} />
                {name}
              </button>

            ))}

          </div>

        </div>
      </section>

      {/* VENDOR LIST */}
      <section
        id="vendors"
        className="px-6 md:px-14 pt-10 pb-20"
      >

        <div className="max-w-7xl mx-auto">

          {/* HEADING */}
          <div className="flex flex-wrap items-end justify-between gap-5 mb-8">

            <div>

              <p className="text-xs tracking-[0.2em] uppercase text-[#9b7472]">
                Curated for your celebration
              </p>

              <h2 className="text-2xl md:text-3xl text-[#521D32] mt-2">
                {category === "All Services"
                  ? "Explore all vendors"
                  : category}
              </h2>

              <p className="text-sm text-[#82776e] mt-2">
                {loading
                  ? "Finding vendors..."
                  : `${vendors.length} vendors found`}
              </p>

            </div>

            <div className="flex items-center gap-2 text-xs text-[#82776e]">
              <Sparkles size={15} className="text-[#C58E91]" />
              Sample vendor listings
            </div>

          </div>

          {/* LOADING */}
          {loading && (

            <div className="py-20 text-center">

              <div className="w-9 h-9 border-2 border-[#C58E91] border-t-[#521D32] rounded-full animate-spin mx-auto" />

              <p className="text-sm text-[#82776e] mt-5">
                Finding the right vendors for you...
              </p>

            </div>

          )}

          {/* ERROR */}
          {!loading && error && (

            <div className="bg-white border border-[#e8dfd4] p-12 text-center">

              <h3 className="text-xl text-[#521D32]">
                Something went wrong
              </h3>

              <p className="text-sm text-[#82776e] mt-3">
                {error}
              </p>

              <button
                onClick={resetFilters}
                className="mt-6 bg-[#521D32] text-white px-6 py-3 text-sm"
              >
                Reset filters
              </button>

            </div>

          )}

          {/* EMPTY STATE */}
          {!loading && !error && vendors.length === 0 && (

            <div className="bg-white border border-[#e8dfd4] py-20 px-6 text-center">

              <Search
                size={35}
                className="mx-auto text-[#C58E91]"
              />

              <h3 className="text-2xl text-[#521D32] mt-5">
                No vendors found
              </h3>

              <p className="text-sm text-[#82776e] mt-3">
                We couldn't find a match. Try changing your category,
                location or budget.
              </p>

              <button
                onClick={resetFilters}
                className="mt-6 bg-[#521D32] text-white px-6 py-3 text-sm"
              >
                Clear filters
              </button>

            </div>

          )}

          {/* VENDOR CARDS */}
          {!loading && !error && vendors.length > 0 && (

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

              {vendors.map((vendor) => (

                <article
                  key={vendor.vendor_id}
                  className="bg-white border border-[#e8dfd4] group hover:shadow-lg transition-shadow"
                >

                  {/* IMAGE PLACEHOLDER */}
                  
{/* VENDOR COVER IMAGE */}
<div className="h-48 bg-[#eee5db] flex items-center justify-center relative overflow-hidden">

  {vendor.cover_image ? (
    <>
      <img
        src={`${API}/uploads/${vendor.cover_image}`}
        alt={vendor.business_name}
        className="w-full h-full object-cover"
        onError={(e) => {
          e.currentTarget.style.display = "none";
          e.currentTarget.nextElementSibling.classList.remove("hidden");
        }}
      />

      <span className="hidden text-6xl opacity-80">
        {categoryEmoji[vendor.category] || "💍"}
      </span>
    </>
  ) : (
    <span className="text-6xl opacity-80">
      {categoryEmoji[vendor.category] || "💍"}
    </span>
  )}

  <span className="absolute top-3 left-3 bg-[#F7F2EA] text-[#795363] text-[10px] tracking-wider uppercase px-3 py-2">
    Demo listing
  </span>

  <button
    onClick={() => navigate(`/vendor/${vendor.vendor_id}`)}
    aria-label={`View ${vendor.business_name}`}
    className="absolute bottom-3 right-3 bg-white p-2 text-[#521D32] opacity-0 group-hover:opacity-100 transition"
  >
    <ArrowRight size={17} />
  </button>

</div>


                  {/* DETAILS */}
                  <div className="p-5">

                    <p className="text-[10px] tracking-[0.18em] uppercase text-[#a17d7b]">
                      {vendor.category}
                    </p>

                    <h3 className="text-xl text-[#521D32] mt-2 leading-snug">
                      {vendor.business_name}
                    </h3>

                    <p className="flex items-center gap-1 text-xs text-[#82776e] mt-3">
                      <MapPin size={13} />
                      {vendor.location}
                    </p>

                    <p className="text-sm text-[#746b64] leading-6 mt-4 line-clamp-2 min-h-12">
                      {vendor.description}
                    </p>

                    <div className="border-t border-[#eee5db] mt-5 pt-4 flex items-end justify-between gap-2">

                      <div>
                        <p className="text-xs text-[#91857b]">
                          Starting from
                        </p>

                        <p className="text-lg text-[#521D32] mt-1">
                          {money(vendor.starting_price)}
                        </p>

                        {vendor.price_unit === "per_plate" && (
                          <p className="text-xs text-[#91857b]">
                            Per plate
                          </p>
                        )}
                      </div>

                      <button
                       onClick={() =>
  navigate(`/vendor/${vendor.vendor_id}`)
}
                        className="flex items-center gap-2 text-sm text-[#8a5363] hover:text-[#521D32]"
                      >
                        View details
                        <ArrowRight size={15} />
                      </button>

                    </div>

                  </div>

                </article>

              ))}

            </div>

          )}

        </div>

      </section>

      {/* IMAGE SEARCH PROMOTION */}
      <section className="bg-[#521D32] text-white px-6 md:px-14 py-14">

        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">

          <div className="max-w-2xl">

            <p className="flex items-center gap-2 text-xs tracking-[0.2em] uppercase text-[#D8B2A9]">
              <Sparkles size={15} />
              Discover something different
            </p>

            <h2 className="text-3xl md:text-4xl mt-5 leading-snug">
              Have a picture in mind?
              <br />
              Let your inspiration lead the way.
            </h2>

            <p className="text-sm text-[#eadde1] mt-5 leading-7">
              Upload your favourite wedding reference and discover
              professionals whose portfolio work is visually similar.
            </p>

          </div>

          <button
            onClick={openImageSearch}
            className="bg-[#F7F2EA] text-[#521D32] px-7 py-4 text-sm flex items-center gap-3 whitespace-nowrap hover:bg-white transition"
          >
            <Camera size={17} />
            Try image search
            <ArrowRight size={16} />
          </button>

        </div>

      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#e6ddd1] px-6 md:px-14 py-8">

        <div className="max-w-7xl mx-auto flex flex-wrap justify-between gap-4 text-xs text-[#82776e]">

          <span>
            © Vowelle — Your Wedding. Your Choices.
          </span>

          <div className="flex gap-5">
            <Link to="/" className="hover:text-[#521D32]">
              Home
            </Link>

            <Link
              to="/customer-dashboard"
              className="hover:text-[#521D32]"
            >
              Dashboard
            </Link>
          </div>

        </div>

      </footer>


      {/* VISUAL VENDOR SEARCH MODAL */}
      {showImageSearch && (
        <div
          className="fixed inset-0 z-[60] bg-black/60 flex items-center justify-center p-4"
          onClick={closeImageSearch}
        >
          <div
            className="bg-[#F7F2EA] w-full max-w-5xl max-h-[92vh] overflow-y-auto shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="bg-[#521D32] text-white p-6 md:p-8 relative">
              <button
                onClick={closeImageSearch}
                aria-label="Close image search"
                className="absolute top-5 right-5 text-white/80 hover:text-white"
              >
                <X size={23} />
              </button>

              <p className="flex items-center gap-2 text-xs tracking-[0.2em] uppercase text-[#D8B2A9]">
                <Sparkles size={15} />
                Visual vendor search
              </p>
              <h2 className="text-2xl md:text-3xl mt-3 pr-8">
                Find work that matches your inspiration.
              </h2>
              <p className="text-sm text-[#eadde1] mt-3 leading-6 max-w-2xl">
                Upload a wedding inspiration photo. We’ll compare it with
                portfolio images from vendors in your selected category.
              </p>
            </div>

            <div className="p-6 md:p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
                <div>
                  <label
                    htmlFor="visual-search-category"
                    className="block text-xs uppercase tracking-wider text-[#795363] mb-3"
                  >
                    Select service category
                  </label>
                  <select
                    id="visual-search-category"
                    value={imageSearchCategory}
                    onChange={(event) => setImageSearchCategory(event.target.value)}
                    className="w-full bg-white border border-[#dcd0c3] px-4 py-3 text-sm outline-none focus:border-[#521D32]"
                  >
                    <option value="">Choose a category</option>
                    {categories
                      .filter((item) => item.name !== "All Services")
                      .map((item) => (
                        <option key={item.name} value={item.name}>
                          {item.name}
                        </option>
                      ))}
                  </select>

                  <p className="text-xs text-[#91857b] mt-2 leading-5">
                    Search is limited to the category you select.
                  </p>

                  <div className="mt-7">
                    <p className="block text-xs uppercase tracking-wider text-[#795363] mb-3">
                      Upload inspiration image
                    </p>
                    <label className="min-h-56 border-2 border-dashed border-[#cdbab4] bg-white flex flex-col items-center justify-center text-center p-5 cursor-pointer hover:border-[#521D32] transition">
                      {imagePreview ? (
                        <img
                          src={imagePreview}
                          alt="Selected wedding inspiration"
                          className="max-h-64 max-w-full object-contain"
                        />
                      ) : (
                        <>
                          <Camera size={34} className="text-[#9b7472]" />
                          <span className="text-sm text-[#521D32] mt-4">
                            Click to choose an image
                          </span>
                          <span className="text-xs text-[#91857b] mt-2">
                            JPG, PNG or other image formats · Max 5 MB
                          </span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageSelect}
                        className="hidden"
                      />
                    </label>

                    {imageFile && (
                      <p className="text-xs text-[#82776e] mt-2 break-all">
                        Selected: {imageFile.name}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <div className="bg-white border border-[#e8dfd4] p-5 h-full">
                    <h3 className="text-lg text-[#521D32]">
                      Similar vendor portfolios
                    </h3>
                    <p className="text-xs text-[#91857b] mt-2 leading-5">
                      Results are ranked by visual similarity between your
                      uploaded image and vendors’ portfolio images.
                    </p>

                    {imageSearchLoading && (
                      <div className="py-14 text-center">
                        <div className="w-9 h-9 border-2 border-[#C58E91] border-t-[#521D32] rounded-full animate-spin mx-auto" />
                        <p className="text-sm text-[#82776e] mt-4">
                          Comparing portfolio images...
                        </p>
                        <p className="text-xs text-[#a09287] mt-2">
                          The first search may take a little longer.
                        </p>
                      </div>
                    )}

                    {!imageSearchLoading && imageSearchResults.length === 0 && (
                      <div className="py-14 text-center">
                        <Sparkles size={30} className="mx-auto text-[#C58E91]" />
                        <p className="text-sm text-[#82776e] mt-4">
                          Your matching vendors will appear here.
                        </p>
                      </div>
                    )}

                    {imageSearchResults.length > 0 && (
                      <div className="space-y-4 mt-5">
                        {imageSearchResults.map((vendor) => (
                          <article
                            key={vendor.vendor_id}
                            className="border border-[#eee5db] p-3 flex gap-4"
                          >
                            {vendor.matched_image?.image_path ? (
                              <img
                                src={`${API}/uploads/${vendor.matched_image.image_path}`}
                                alt={`Matching portfolio work by ${vendor.business_name}`}
                                className="w-24 h-24 object-cover shrink-0 bg-[#eee5db]"
                              />
                            ) : (
                              <div className="w-24 h-24 shrink-0 bg-[#eee5db] flex items-center justify-center">
                                <Camera className="text-[#9b7472]" />
                              </div>
                            )}

                            <div className="min-w-0 flex-1">
                              <p className="text-[10px] uppercase tracking-wider text-[#9b7472]">
                                {vendor.category}
                              </p>
                              <h4 className="text-base text-[#521D32] mt-1">
                                {vendor.business_name}
                              </h4>
                              <p className="text-xs text-[#82776e] mt-1">
                                <MapPin size={12} className="inline mr-1" />
                                {vendor.location}
                              </p>
                              <button
                                onClick={() => {
                                  closeImageSearch();
                                  navigate(`/vendor/${vendor.vendor_id}`);
                                }}
                                className="text-xs text-[#8a5363] hover:text-[#521D32] mt-3 underline underline-offset-4"
                              >
                                View vendor details
                              </button>
                            </div>
                          </article>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {imageSearchError && (
                <div className="mt-5 bg-[#f6e9e7] border border-[#e5c8c3] text-[#8a3e43] px-4 py-3 text-sm">
                  {imageSearchError}
                </div>
              )}

              <div className="flex flex-wrap justify-end gap-3 mt-7">
                <button
                  onClick={closeImageSearch}
                  className="border border-[#dcd0c3] text-[#625851] px-6 py-3 text-sm hover:bg-white"
                >
                  Close
                </button>
                <button
                  onClick={handleVisualSearch}
                  disabled={imageSearchLoading}
                  className="bg-[#521D32] text-white px-7 py-3 text-sm flex items-center gap-2 hover:bg-[#713c52] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {imageSearchLoading ? "Searching..." : "Find similar vendors"}
                  {!imageSearchLoading && <ArrowRight size={16} />}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VENDOR DETAILS MODAL */}
      {selectedVendor && (

        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setSelectedVendor(null)}
        >

          <div
            className="bg-[#F7F2EA] w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >

            {/* MODAL HEADER */}
            <div className="bg-[#521D32] text-white p-7 relative">

              <button
                onClick={() => setSelectedVendor(null)}
                className="absolute top-5 right-5 text-white/80 hover:text-white"
              >
                <X size={22} />
              </button>

              <p className="text-xs tracking-[0.2em] uppercase text-[#D8B2A9]">
                {selectedVendor.category}
              </p>

              <h2 className="text-3xl mt-3 pr-8">
                {selectedVendor.business_name}
              </h2>

              <p className="flex items-center gap-2 text-sm text-[#eadde1] mt-4">
                <MapPin size={15} />
                {selectedVendor.location}
              </p>

              <span className="inline-block mt-5 bg-[#754357] px-3 py-2 text-[10px] uppercase tracking-wider">
                Demo vendor
              </span>

            </div>

            {/* MODAL CONTENT */}
            <div className="p-7 space-y-7">

              <div>

                <h3 className="text-lg text-[#521D32]">
                  About this service
                </h3>

                <p className="text-sm text-[#746b64] leading-7 mt-3">
                  {selectedVendor.description}
                </p>

              </div>

              <div className="border-t border-[#ded3c7] pt-6">

                <div className="flex justify-between items-center">

                  <h3 className="text-lg text-[#521D32]">
                    Available packages
                  </h3>

                  <Package size={19} className="text-[#9b7472]" />

                </div>

                <div className="space-y-4 mt-5">

                  {selectedVendor.packages?.length > 0 ? (

                    selectedVendor.packages.map((item) => (

                      <div
                        key={item.package_id}
                        className="bg-white border border-[#e8dfd4] p-5"
                      >

                        <div className="flex flex-wrap justify-between gap-3">

                          <h4 className="text-[#521D32] font-medium">
                            {item.package_name}
                          </h4>

                          <p className="text-[#521D32] font-medium">
                            {money(item.price)}
                            {selectedVendor.price_unit === "per_plate" && (
                              <span className="text-xs text-[#91857b]">
                                /plate
                              </span>
                            )}
                          </p>

                        </div>

                        <p className="text-sm text-[#82776e] mt-3 leading-6">
                          {item.inclusions}
                        </p>

                      </div>

                    ))

                  ) : (

                    <p className="text-sm text-[#82776e]">
                      No packages added yet.
                    </p>

                  )}

                </div>

              </div>

              <div className="bg-[#eee5db] p-5">

                <p className="text-xs text-[#82776e]">
                  Starting price
                </p>

                <p className="text-2xl text-[#521D32] mt-1">
                  {money(selectedVendor.starting_price)}
                </p>

                {selectedVendor.price_unit === "per_plate" && (
                  <p className="text-xs text-[#82776e] mt-1">
                    Per plate
                  </p>
                )}

              </div>

              <p className="text-xs text-[#91857b] leading-5">
                This is a demonstration listing. Business details,
                packages and prices are sample data and are not actual
                vendor quotations.
              </p>

              <button
                onClick={() => setSelectedVendor(null)}
                className="w-full bg-[#521D32] text-white py-4 text-sm hover:bg-[#713c52] transition"
              >
                Close details
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}
