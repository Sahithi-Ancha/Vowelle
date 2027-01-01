
import { Routes, Route } from "react-router-dom";
import Register from "./pages/Register";
import Login from "./pages/Login";
import CustomerDashboard from "./pages/CustomerDashboard";
import ExploreVendors from "./pages/ExploreVendors";
import VendorDetails from "./pages/VendorDetails";
import ShortlistedVendors from "./pages/ShortlistedVendors";
import Messages from "./pages/Messages";
import VendorDashboard from "./pages/VendorDashboard";
import VendorBusinessSetup from "./pages/VendorBusinessSetup";
import VendorPackages from "./pages/VendorPackages";
import VendorServiceAreas from "./pages/VendorServiceAreas";
import CustomerBooking from "./pages/CustomerBooking";
import MyBookings from "./pages/MyBookings";
import VendorBookings from "./pages/VendorBookings";

const categories = [
  {
    name: "Food & Catering",
    description: "Menus worth remembering",
    image:
      "https://images.unsplash.com/photo-1555244162-803834f70033?w=900",
  },
  {
    name: "Photography & Videography",
    description: "Every moment, beautifully captured",
    image:
      "https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=900",
  },
  {
    name: "Sound & Lighting",
    description: "Set the mood for your celebration",
    image:
      "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=900",
  },
  {
    name: "Decoration",
    description: "Bring your vision to life",
    image:
      "https://images.unsplash.com/photo-1519741497674-611481863552?w=900",
  },
  {
    name: "Banquet Halls",
    description: "Find the perfect setting",
    image:
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=900",
  },
];

function Home() {
  return (
    <div className="min-h-screen bg-[#F7F2EA] text-[#292522]">

      {/* NAVBAR */}
      <nav className="flex items-center justify-between px-6 md:px-16 py-6 border-b border-[#e5dcd0]">
        <a
          href="/"
          className="text-3xl font-serif tracking-wide text-[#521D32]"
        >
          Vowelle<span className="text-[#C58E91]">.</span>
        </a>

        <div className="hidden md:flex items-center gap-10 text-sm">
          <a href="#explore" className="hover:text-[#9B5869]">
            Explore
          </a>
          <a href="#how-it-works" className="hover:text-[#9B5869]">
            How it works
          </a>
          <a href="#about" className="hover:text-[#9B5869]">
            About
          </a>
        </div>

        <div className="flex items-center gap-4">
          <a href="/login" className="text-sm">
            Sign in
          </a>

          <a
            href="/register"
            className="bg-[#521D32] text-white px-5 py-3 text-sm hover:bg-[#71364b]"
          >
            Get started
          </a>
        </div>
      </nav>

      {/* HERO */}
      <section className="px-6 md:px-16 pt-12 pb-16">
        <div className="relative min-h-[480px] md:min-h-[590px] flex items-center overflow-hidden">

          <img
            src="https://images.unsplash.com/photo-1519741497674-611481863552?w=1800"
            alt="Beautiful wedding celebration"
            className="absolute inset-0 w-full h-full object-cover"
          />

          <div className="absolute inset-0 bg-black/40" />

          <div className="relative z-10 max-w-2xl px-8 md:px-16 py-20 text-white">
            <p className="uppercase tracking-[0.3em] text-xs mb-6">
              A better way to plan your wedding
            </p>

            <h1 className="font-serif text-5xl md:text-7xl leading-tight mb-6">
              Your day.
              <br />
              Your vision.
              <br />
              Every detail.
            </h1>

            <p className="text-base md:text-lg text-white/90 max-w-lg mb-9">
              Discover, compare and book wedding services that feel just
              right for your celebration.
            </p>

            <a
              href="/register"
              className="inline-block bg-[#F7F2EA] text-[#521D32] px-8 py-4 text-sm"
            >
              Start planning →
            </a>
          </div>
        </div>
      </section>

      {/* INTRO */}
      <section
        className="px-6 md:px-16 py-16 text-center"
        id="about"
      >
        <p className="uppercase tracking-[0.25em] text-xs text-[#9B5869] mb-5">
          Wedding planning, reimagined
        </p>

        <h2 className="font-serif text-4xl md:text-5xl max-w-3xl mx-auto leading-tight">
          One wedding. Many choices.
          <span className="text-[#9B5869]"> All yours.</span>
        </h2>

        <p className="max-w-2xl mx-auto mt-6 text-[#756D66] leading-7">
          From the first idea to the final celebration, find the right
          professionals for every part of your wedding. Choose each service
          independently, compare your options and plan your day your way.
        </p>
      </section>

      {/* CATEGORIES */}
      <section id="explore" className="px-6 md:px-16 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <p className="uppercase tracking-[0.25em] text-xs text-[#9B5869] mb-3">
              Find your people
            </p>

            <h2 className="font-serif text-4xl">
              Explore wedding services
            </h2>
          </div>

          <p className="text-sm text-[#756D66]">
            Everything you need, in one place.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category) => (
            <a
              href="/register"
              key={category.name}
              className="group block"
            >
              <div className="overflow-hidden aspect-[4/3] bg-[#e5dcd0]">
                <img
                  src={category.image}
                  alt={category.name}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              <div className="pt-4">
                <h3 className="font-serif text-2xl">
                  {category.name}
                </h3>

                <p className="text-sm text-[#756D66] mt-1">
                  {category.description}
                </p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* IMAGE SEARCH */}
      <section className="mx-6 md:mx-16 my-16 bg-[#521D32] text-[#F7F2EA]">
        <div className="grid md:grid-cols-2 items-center">

          <div className="p-8 md:p-16">
            <p className="uppercase tracking-[0.25em] text-xs text-[#D8C5A5] mb-5">
              Have something in mind?
            </p>

            <h2 className="font-serif text-4xl md:text-5xl leading-tight">
              A picture can say it all.
            </h2>

            <p className="mt-6 text-white/75 leading-7">
              Upload a wedding inspiration photo and discover vendors
              whose work matches the style you're looking for.
            </p>

            <a
              href="/register"
              className="inline-block mt-8 bg-[#F7F2EA] text-[#521D32] px-7 py-4 text-sm"
            >
              Discover by image →
            </a>
          </div>

          <div className="h-72 md:h-full min-h-[350px]">
            <img
              src="https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=1000"
              alt="Wedding inspiration decoration"
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>

        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="px-6 md:px-16 py-20">
        <div className="text-center mb-14">
          <p className="uppercase tracking-[0.25em] text-xs text-[#9B5869] mb-4">
            Simple by design
          </p>

          <h2 className="font-serif text-4xl md:text-5xl">
            Your wedding, your way.
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-12 text-center">
          {[
            [
              "01",
              "Discover",
              "Explore wedding professionals across different services.",
            ],
            [
              "02",
              "Compare",
              "Review their work, packages and availability.",
            ],
            [
              "03",
              "Book",
              "Send booking requests and manage your choices in one place.",
            ],
          ].map(([number, title, description]) => (
            <div key={number}>
              <p className="font-serif text-4xl text-[#C58E91] mb-5">
                {number}
              </p>

              <h3 className="font-serif text-2xl mb-3">
                {title}
              </h3>

              <p className="text-sm text-[#756D66] leading-6 max-w-xs mx-auto">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#292522] text-[#F7F2EA] px-6 md:px-16 py-12">
        <div className="flex flex-col md:flex-row justify-between gap-8">

          <div>
            <h2 className="font-serif text-3xl">
              Vowelle.
            </h2>

            <p className="text-sm text-white/60 mt-3">
              Your Wedding. Your Choices. One Place.
            </p>
          </div>

          <div className="flex gap-8 text-sm text-white/75">
            <a href="#explore">Explore</a>
            <a href="/login">Sign in</a>
            <a href="/register">Join Vowelle</a>
          </div>

        </div>

        <div className="border-t border-white/20 mt-10 pt-6 text-xs text-white/50">
          © 2026 Vowelle. Made for celebrations that matter.
        </div>
      </footer>

    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
      <Route
        path="*"
        element={<div className="p-10">Page not found</div>}
      />
<Route
  path="/customer-dashboard"
  element={<CustomerDashboard />}
/>
<Route path="/explore-vendors" element={<ExploreVendors />} />
<Route
  path="/vendor/:vendorId"
  element={<VendorDetails />}
/>
<Route
  path="/shortlisted-vendors"
  element={<ShortlistedVendors />}
/>
<Route path="/messages" element={<Messages />} />
<Route
  path="/vendor-dashboard"
  element={<VendorDashboard />}
/>
<Route
  path="/vendor-business-setup"
  element={<VendorBusinessSetup />}
/>
<Route path="/vendor-packages" element={<VendorPackages />} />
<Route path="/vendor-service-areas" element={<VendorServiceAreas />} />
<Route
  path="/book-vendor/:vendorId"
  element={<CustomerBooking />}
/>
<Route path="/my-bookings" element={<MyBookings />} />
<Route
  path="/vendor-bookings"
  element={<VendorBookings />}
/>
<Route
  path="/vendor-bookings"
  element={<VendorBookings />}
/>
    </Routes>
  );
}
