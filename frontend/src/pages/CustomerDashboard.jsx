
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Store,
  Heart,
  CalendarDays,
  Settings,
  LogOut,
  MapPin,
  Users,
  Wallet,
  Camera,
  Utensils,
  Music,
  Flower2,
  Building2,
  Pencil,
  Save,
  X,
  ArrowRight,
  Sparkles,
  Bell,
  CheckCheck,
  Clock,
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

const categories = [
  { name: "Food & Catering", icon: Utensils },
  { name: "Photography & Videography", icon: Camera },
  { name: "Sound & Lighting", icon: Music },
  { name: "Decoration", icon: Flower2 },
  { name: "Banquet Halls", icon: Building2 },
];

const emptyProfile = {
  wedding_date: "",
  wedding_location: "",
  budget: "",
  guest_count: "",
};

const money = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

export default function CustomerDashboard() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("Overview");
  const [profile, setProfile] = useState(emptyProfile);
  const [form, setForm] = useState(emptyProfile);

  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Notifications
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationError, setNotificationError] = useState("");

  const storedUser = localStorage.getItem("vowelle_user");
  const user = storedUser ? JSON.parse(storedUser) : null;

  useEffect(() => {
    if (!user || !user.user_id || user.role !== "customer") {
      navigate("/login");
      return;
    }

    fetchProfile();
    fetchNotifications();

    const interval = setInterval(fetchNotifications, 30000);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function fetchProfile() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API}/api/customer-profile/${user.user_id}`
      );

      if (!response.ok) {
        throw new Error("Unable to load your wedding details.");
      }

      const data = await response.json();

      const updatedProfile = {
        wedding_date: data.wedding_date || "",
        wedding_location: data.wedding_location || "",
        budget: data.budget ?? "",
        guest_count: data.guest_count ?? "",
      };

      setProfile(updatedProfile);
      setForm(updatedProfile);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function fetchNotifications() {
    try {
      const response = await fetch(
        `${API}/api/notifications/${user.user_id}`
      );

      if (!response.ok) {
        throw new Error("Unable to load notifications.");
      }

      const data = await response.json();

      setNotifications(data.notifications || []);
      setUnreadCount(data.unread_count || 0);
      setNotificationError("");
    } catch (err) {
      setNotificationError(err.message);
    }
  }

  async function markAsRead(notificationId) {
    try {
      const response = await fetch(
        `${API}/api/notifications/${notificationId}/read`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            user_id: user.user_id,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Unable to update notification.");
      }

      await fetchNotifications();
    } catch (err) {
      setNotificationError(err.message);
    }
  }

  async function markAllAsRead() {
    try {
      const response = await fetch(
        `${API}/api/notifications/${user.user_id}/read-all`,
        {
          method: "PATCH",
        }
      );

      if (!response.ok) {
        throw new Error("Unable to update notifications.");
      }

      await fetchNotifications();
    } catch (err) {
      setNotificationError(err.message);
    }
  }

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSave() {
    try {
      setSaving(true);
      setMessage("");
      setError("");

      const response = await fetch(
        `${API}/api/customer-profile/${user.user_id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save details.");
      }

      setProfile({ ...form });
      setEditing(false);
      setMessage("Your wedding details have been saved successfully.");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    setForm({ ...profile });
    setEditing(false);
    setMessage("");
    setError("");
  }

  function handleLogout() {
    localStorage.removeItem("vowelle_user");
    navigate("/login");
  }

  function handleTabClick(tab) {
    if (tab === "Explore Vendors") {
      navigate("/explore-vendors");
      return;
    }

    if (tab === "Shortlisted") {
      navigate("/shortlisted-vendors");
      return;
    }

    if (tab === "My Bookings") {
      navigate("/my-bookings");
      return;
    }

    setActiveTab(tab);
    setMessage("");
    setError("");
  }

  const menuItems = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Explore Vendors", icon: Store },
    { name: "Shortlisted", icon: Heart },
    { name: "My Bookings", icon: CalendarDays },
  ];

  const weddingDate = profile.wedding_date
    ? new Date(`${profile.wedding_date}T00:00:00`).toLocaleDateString(
        "en-IN",
        {
          day: "numeric",
          month: "long",
          year: "numeric",
        }
      )
    : "Not added yet";

  function formatNotificationDate(dateValue) {
    if (!dateValue) return "";

    const parsed = new Date(dateValue);

    if (Number.isNaN(parsed.getTime())) return "";

    return parsed.toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
    });
  }

  return (
    <div className="min-h-screen bg-[#F7F2EA] text-[#292522] flex">
      {/* SIDEBAR */}
      <aside className="hidden md:flex w-64 min-h-screen bg-[#521D32] text-white flex-col px-6 py-8">
        <button
          onClick={() => navigate("/")}
          className="text-3xl text-left tracking-tight"
        >
          vowelle<span className="text-[#D8B2A9]">.</span>
        </button>

        <p className="text-[10px] tracking-[0.25em] uppercase text-[#D8B2A9] mt-2">
          Your wedding journey
        </p>

        <div className="mt-14">
          <p className="text-xs uppercase tracking-widest text-[#D8B2A9] mb-5">
            Workspace
          </p>

          <div className="space-y-2">
            {menuItems.map(({ name, icon: Icon }) => (
              <button
                key={name}
                onClick={() => handleTabClick(name)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition ${
                  activeTab === name
                    ? "bg-[#754357] text-white"
                    : "text-[#eadde1] hover:bg-[#65354a]"
                }`}
              >
                <Icon size={18} />
                {name}
                {name === "Explore Vendors" && (
                  <ArrowRight size={14} className="ml-auto" />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-auto space-y-2">
          <button
            onClick={() => setActiveTab("Settings")}
            className="w-full flex items-center gap-3 px-4 py-3 text-sm text-[#eadde1] hover:bg-[#65354a]"
          >
            <Settings size={18} />
            Settings
          </button>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-sm text-[#eadde1] hover:bg-[#65354a]"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 min-w-0">
        {/* TOP NAVIGATION */}
        <header className="relative z-20 bg-[#F7F2EA] border-b border-[#e6ddd1] px-6 md:px-12 py-5 flex items-center justify-between">
          <div>
            <button
              onClick={() => navigate("/")}
              className="md:hidden text-2xl text-[#521D32]"
            >
              vowelle.
            </button>

            <p className="hidden md:block text-xs uppercase tracking-[0.2em] text-[#9b7472]">
              Customer workspace
            </p>

            <h2 className="text-xl md:text-2xl text-[#521D32] mt-1">
              {activeTab}
            </h2>
          </div>

          <div className="flex items-center gap-5">
            {/* NOTIFICATION BELL */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowNotifications((previous) => !previous);
                  if (!showNotifications) fetchNotifications();
                }}
                className="relative p-2.5 text-[#521D32] hover:bg-[#eee5dc] transition"
                aria-label="Notifications"
              >
                <Bell size={21} />

                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-[#a33e4d] text-white text-[10px] flex items-center justify-center font-semibold">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>

              {/* NOTIFICATION DROPDOWN */}
              {showNotifications && (
                <>
                  <button
                    aria-label="Close notifications"
                    className="fixed inset-0 z-30 cursor-default"
                    onClick={() => setShowNotifications(false)}
                  />

                  <div className="absolute right-0 top-12 z-40 w-[min(90vw,380px)] bg-white border border-[#e8dfd4] shadow-xl">
                    <div className="flex items-center justify-between p-4 border-b border-[#eee5dc]">
                      <div>
                        <h3 className="text-[#521D32] font-medium">
                          Notifications
                        </h3>
                        <p className="text-xs text-[#9b7472] mt-1">
                          {unreadCount} unread
                        </p>
                      </div>

                      {unreadCount > 0 && (
                        <button
                          onClick={markAllAsRead}
                          className="text-xs text-[#8a5363] flex items-center gap-1 hover:text-[#521D32]"
                        >
                          <CheckCheck size={14} />
                          Mark all read
                        </button>
                      )}
                    </div>

                    {notificationError && (
                      <p className="px-4 py-3 text-xs text-red-600">
                        {notificationError}
                      </p>
                    )}

                    <div className="max-h-[360px] overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center">
                          <Bell
                            size={28}
                            className="mx-auto text-[#c8b8b0]"
                          />
                          <p className="text-sm text-[#521D32] mt-3">
                            You're all caught up!
                          </p>
                          <p className="text-xs text-[#9b7472] mt-1">
                            Booking updates will appear here.
                          </p>
                        </div>
                      ) : (
                        notifications.map((item) => (
                          <button
                            key={item.notification_id}
                            onClick={async () => {
                              if (!item.is_read) {
                                await markAsRead(item.notification_id);
                              }
                              setShowNotifications(false);
                              navigate("/my-bookings");
                            }}
                            className={`w-full text-left p-4 border-b border-[#f0e9e2] hover:bg-[#faf7f3] transition ${
                              !item.is_read ? "bg-[#fbf5f2]" : "bg-white"
                            }`}
                          >
                            <div className="flex gap-3">
                              <div className="w-9 h-9 shrink-0 rounded-full bg-[#f2e7e6] flex items-center justify-center text-[#8a5363]">
                                <CalendarDays size={17} />
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="flex justify-between gap-2">
                                  <p className="text-sm font-medium text-[#521D32]">
                                    {item.title}
                                  </p>

                                  {!item.is_read && (
                                    <span className="w-2 h-2 rounded-full bg-[#a33e4d] shrink-0 mt-1.5" />
                                  )}
                                </div>

                                <p className="text-xs text-[#82776e] mt-1 leading-5">
                                  {item.message}
                                </p>

                                <p className="text-[10px] text-[#a18e85] mt-2 flex items-center gap-1">
                                  <Clock size={11} />
                                  {formatNotificationDate(item.created_at)}
                                </p>
                              </div>
                            </div>
                          </button>
                        ))
                      )}
                    </div>

                    <button
                      onClick={() => {
                        setShowNotifications(false);
                        navigate("/my-bookings");
                      }}
                      className="w-full p-3 text-xs text-[#8a5363] hover:bg-[#faf7f3]"
                    >
                      View my bookings
                    </button>
                  </div>
                </>
              )}
            </div>

            <div className="text-right">
              <p className="text-xs text-[#9b7472]">Welcome back,</p>
              <p className="text-sm font-medium text-[#521D32]">
                {user?.name || "Customer"}
              </p>
            </div>
          </div>
        </header>

        {/* MOBILE MENU */}
        <div className="md:hidden flex gap-2 overflow-x-auto px-5 py-3 border-b border-[#e6ddd1]">
          {menuItems.map(({ name, icon: Icon }) => (
            <button
              key={name}
              onClick={() => handleTabClick(name)}
              className={`flex items-center gap-2 whitespace-nowrap px-4 py-2 text-xs ${
                activeTab === name
                  ? "bg-[#521D32] text-white"
                  : "border border-[#dcd0c3] text-[#625851]"
              }`}
            >
              <Icon size={15} />
              {name}
            </button>
          ))}
        </div>

        <div className="px-6 md:px-12 py-8 md:py-10 max-w-7xl mx-auto">
          {message && (
            <div className="mb-6 bg-[#e8f0e5] text-[#355a3b] px-5 py-3 text-sm">
              {message}
            </div>
          )}

          {error && (
            <div className="mb-6 bg-[#f7e7e5] text-[#963e38] px-5 py-3 text-sm">
              {error}
            </div>
          )}

          {/* OVERVIEW */}
          {activeTab === "Overview" && (
            <div className="space-y-10">
              <section>
                <p className="text-xs tracking-[0.25em] uppercase text-[#9b7472]">
                  Let's make it memorable
                </p>

                <h1 className="text-3xl md:text-5xl text-[#521D32] mt-3 leading-tight">
                  Every beautiful wedding
                  <br className="hidden md:block" />
                  begins with a plan.
                </h1>

                <p className="text-[#82776e] mt-4 max-w-xl leading-7">
                  Your wedding journey starts here. Organise your details,
                  discover talented professionals and bring your vision
                  together, one choice at a time.
                </p>

                <button
                  onClick={() => navigate("/explore-vendors")}
                  className="mt-7 bg-[#521D32] text-white px-7 py-3 text-sm flex items-center gap-3 hover:bg-[#713c52] transition"
                >
                  Explore vendors <ArrowRight size={16} />
                </button>
              </section>

              {/* WEDDING DETAILS */}
              <section className="bg-white border border-[#e8dfd4] p-6 md:p-8">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
                  <div>
                    <p className="text-xs tracking-[0.2em] uppercase text-[#9b7472]">
                      Your special day
                    </p>
                    <h2 className="text-2xl text-[#521D32] mt-2">
                      Wedding details
                    </h2>
                  </div>

                  {!loading && !editing && (
                    <button
                      onClick={() => {
                        setEditing(true);
                        setMessage("");
                        setError("");
                      }}
                      className="flex items-center gap-2 text-sm text-[#8a5363] hover:text-[#521D32]"
                    >
                      <Pencil size={15} />
                      Edit details
                    </button>
                  )}
                </div>

                {loading ? (
                  <p className="py-8 text-sm text-[#82776e]">
                    Loading your wedding details...
                  </p>
                ) : editing ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="text-xs text-[#82776e]">
                        Wedding date
                      </label>
                      <input
                        type="date"
                        name="wedding_date"
                        value={form.wedding_date}
                        onChange={handleChange}
                        className="w-full mt-2 border border-[#ded3c7] p-3 bg-[#F7F2EA] outline-none focus:border-[#521D32]"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-[#82776e]">
                        Wedding location
                      </label>
                      <input
                        type="text"
                        name="wedding_location"
                        value={form.wedding_location}
                        onChange={handleChange}
                        placeholder="Enter your wedding location"
                        className="w-full mt-2 border border-[#ded3c7] p-3 bg-[#F7F2EA] outline-none focus:border-[#521D32]"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-[#82776e]">
                        Total wedding budget (₹)
                      </label>
                      <input
                        type="number"
                        min="0"
                        name="budget"
                        value={form.budget}
                        onChange={handleChange}
                        placeholder="Enter your budget"
                        className="w-full mt-2 border border-[#ded3c7] p-3 bg-[#F7F2EA] outline-none focus:border-[#521D32]"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-[#82776e]">
                        Expected guest count
                      </label>
                      <input
                        type="number"
                        min="0"
                        name="guest_count"
                        value={form.guest_count}
                        onChange={handleChange}
                        placeholder="Number of guests"
                        className="w-full mt-2 border border-[#ded3d3] p-3 bg-[#F7F2EA] outline-none focus:border-[#521D32]"
                      />
                    </div>

                    <div className="md:col-span-2 flex flex-wrap gap-3">
                      <button
                        onClick={handleSave}
                        disabled={saving}
                        className="bg-[#521D32] text-white px-6 py-3 text-sm flex items-center gap-2 disabled:opacity-60"
                      >
                        <Save size={16} />
                        {saving ? "Saving..." : "Save details"}
                      </button>

                      <button
                        onClick={handleCancel}
                        disabled={saving}
                        className="border border-[#dcd0c3] px-6 py-3 text-sm flex items-center gap-2"
                      >
                        <X size={16} />
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="border-l-2 border-[#C58E91] pl-4">
                      <CalendarDays size={19} className="text-[#9b7472]" />
                      <p className="text-xs text-[#82776e] mt-3">Wedding date</p>
                      <p className="text-sm text-[#521D32] mt-1">
                        {weddingDate}
                      </p>
                    </div>

                    <div className="border-l-2 border-[#C58E91] pl-4">
                      <MapPin size={19} className="text-[#9b7472]" />
                      <p className="text-xs text-[#82776e] mt-3">Location</p>
                      <p className="text-sm text-[#521D32] mt-1">
                        {profile.wedding_location || "Not added yet"}
                      </p>
                    </div>

                    <div className="border-l-2 border-[#C58E91] pl-4">
                      <Wallet size={19} className="text-[#9b7472]" />
                      <p className="text-xs text-[#82776e] mt-3">Total budget</p>
                      <p className="text-sm text-[#521D32] mt-1">
                        {profile.budget ? money(profile.budget) : "Not added yet"}
                      </p>
                    </div>

                    <div className="border-l-2 border-[#C58E91] pl-4">
                      <Users size={19} className="text-[#9b7472]" />
                      <p className="text-xs text-[#82776e] mt-3">Guest count</p>
                      <p className="text-sm text-[#521D32] mt-1">
                        {profile.guest_count || "Not added yet"}
                      </p>
                    </div>
                  </div>
                )}
              </section>

              {/* CATEGORIES */}
              <section>
                <div className="flex items-end justify-between gap-4 mb-6">
                  <div>
                    <p className="text-xs tracking-[0.2em] uppercase text-[#9b7472]">
                      Find your professionals
                    </p>
                    <h2 className="text-2xl text-[#521D32] mt-2">
                      Explore wedding services
                    </h2>
                  </div>

                  <button
                    onClick={() => navigate("/explore-vendors")}
                    className="hidden sm:flex items-center gap-2 text-sm text-[#8a5363]"
                  >
                    View all <ArrowRight size={15} />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {categories.map(({ name, icon: Icon }) => (
                    <button
                      key={name}
                      onClick={() =>
                        navigate(
                          `/explore-vendors?category=${encodeURIComponent(name)}`
                        )
                      }
                      className="bg-white border border-[#e8dfd4] p-6 text-left flex items-center justify-between group hover:border-[#C58E91] transition"
                    >
                      <div>
                        <Icon size={25} className="text-[#9b7472]" />
                        <h3 className="text-[#521D32] mt-4">{name}</h3>
                        <p className="text-xs text-[#82776e] mt-2">
                          Discover professionals
                        </p>
                      </div>

                      <ArrowRight
                        size={18}
                        className="text-[#9b7472] group-hover:translate-x-1 transition"
                      />
                    </button>
                  ))}
                </div>
              </section>

              {/* IMAGE SEARCH */}
              <section className="bg-[#521D32] text-white p-7 md:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
                <div className="max-w-xl">
                  <div className="flex items-center gap-2 text-[#D8B2A9] text-xs tracking-[0.2em] uppercase">
                    <Sparkles size={16} />
                    A different way to discover
                  </div>

                  <h2 className="text-2xl md:text-3xl mt-4 leading-snug">
                    Have a picture in mind?
                    <br />
                    Let it inspire your search.
                  </h2>

                  <p className="text-sm text-[#eadde1] mt-4 leading-7">
                    Upload a wedding reference image and discover vendors
                    whose work matches the style you're looking for.
                  </p>
                </div>

                <button
                  onClick={() => navigate("/explore-vendors")}
                  className="bg-[#F7F2EA] text-[#521D32] px-6 py-4 text-sm flex items-center gap-3 whitespace-nowrap hover:bg-white transition"
                >
                  Explore image search <ArrowRight size={16} />
                </button>
              </section>
            </div>
          )}

          {/* EXPLORE VENDORS */}
          {activeTab === "Explore Vendors" && (
            <section className="bg-white border border-[#e8dfd4] p-8">
              <h2 className="text-2xl text-[#521D32]">
                Discover your wedding vendors
              </h2>
              <p className="text-sm text-[#82776e] mt-3">
                Browse services, compare professionals and find the right
                match for your celebration.
              </p>
              <button
                onClick={() => navigate("/explore-vendors")}
                className="mt-6 bg-[#521D32] text-white px-6 py-3 text-sm flex items-center gap-2"
              >
                Open vendor discovery <ArrowRight size={16} />
              </button>
            </section>
          )}

          {/* SHORTLISTED */}
          {activeTab === "Shortlisted" && (
            <section className="bg-white border border-[#e8dfd4] p-10 text-center">
              <Heart size={35} className="mx-auto text-[#C58E91]" />
              <h2 className="text-2xl text-[#521D32] mt-5">
                Your favourite vendors
              </h2>
              <p className="text-sm text-[#82776e] mt-3">
                Vendors you shortlist will appear here.
              </p>
              <button
                onClick={() => navigate("/explore-vendors")}
                className="mt-6 bg-[#521D32] text-white px-6 py-3 text-sm"
              >
                Discover vendors
              </button>
            </section>
          )}

          {/* SETTINGS */}
          {activeTab === "Settings" && (
            <section className="bg-white border border-[#e8dfd4] p-8">
              <h2 className="text-2xl text-[#521D32]">Account settings</h2>
              <p className="text-sm text-[#82776e] mt-3">
                Signed in as {user?.name || "Customer"}.
              </p>
              <button
                onClick={handleLogout}
                className="mt-6 border border-[#521D32] text-[#521D32] px-6 py-3 text-sm flex items-center gap-2"
              >
                <LogOut size={16} /> Logout
              </button>
            </section>
          )}
        </div>

        <footer className="border-t border-[#e6ddd1] px-6 md:px-12 py-6 text-xs text-[#82776e] flex flex-wrap justify-between gap-3">
          <span>© Vowelle — Your Wedding. Your Choices.</span>
          <span>Made for moments that matter.</span>
        </footer>
      </main>
    </div>
  );
}
