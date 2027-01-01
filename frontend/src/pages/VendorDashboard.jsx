
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Store,
  Package,
  MapPin,
  MessageSquare,
  CalendarDays,
  LayoutDashboard,
  LogOut,
  ArrowUpRight,
  Bell,
  CheckCheck,
  Clock,
  RefreshCw,
  Image,
  Images,
  Upload,
  Trash2,
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

const sections = [
  {
    title: "Business Profile",
    description: "Set up your business details and tell customers about your services.",
    icon: Store,
    link: "/vendor-business-setup",
  },
  {
    title: "My Packages",
    description: "Create packages, set prices and list what each package includes.",
    icon: Package,
    link: "/vendor-packages",
  },
  {
    title: "Service Areas",
    description: "Manage the locations where you offer your services.",
    icon: MapPin,
    link: "/vendor-service-areas",
  },
  {
    title: "Customer Enquiries",
    description: "View messages and respond to potential customers.",
    icon: MessageSquare,
    link: "/messages",
  },
  {
    title: "Bookings",
    description: "Review and manage customer booking requests.",
    icon: CalendarDays,
    link: "/vendor-bookings",
  },
];

function getToday() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDate(dateValue) {
  if (!dateValue) return "";

  return new Date(`${dateValue}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function VendorDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("vowelle_user") || "null");

  // ---------------- NOTIFICATIONS ----------------

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationError, setNotificationError] = useState("");

  // ---------------- AVAILABILITY ----------------

  const [availability, setAvailability] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("Available");
  const [availabilityLoading, setAvailabilityLoading] = useState(true);
  const [availabilitySaving, setAvailabilitySaving] = useState(false);
  const [availabilityError, setAvailabilityError] = useState("");
  const [availabilityMessage, setAvailabilityMessage] = useState("");
  const [businessNotFound, setBusinessNotFound] = useState(false);

  // ---------------- BUSINESS INFORMATION ----------------

  const [businessInfo, setBusinessInfo] = useState({
    business_email: "",
    contact_phone: "",
    whatsapp_number: "",
    full_address: "",
    city: "",
    state: "",
    pincode: "",
    google_maps_url: "",
    years_experience: "",
    instagram_url: "",
    website_url: "",
  });

  const [businessInfoLoading, setBusinessInfoLoading] = useState(true);
  const [businessExists, setBusinessExists] = useState(false);
  const [businessInfoSaving, setBusinessInfoSaving] = useState(false);
  const [businessInfoError, setBusinessInfoError] = useState("");
  const [businessInfoMessage, setBusinessInfoMessage] = useState("");

  // ---------------- VENDOR IMAGE MANAGEMENT ----------------

  const [vendorMedia, setVendorMedia] = useState({
    cover_image: "",
    portfolio: [],
    packages: [],
  });

  const [mediaLoading, setMediaLoading] = useState(true);
  const [mediaError, setMediaError] = useState("");
  const [mediaMessage, setMediaMessage] = useState("");
  const [uploadingType, setUploadingType] = useState("");
  const [deletingImage, setDeletingImage] = useState("");

  // ---------------- INITIAL LOAD ----------------

  useEffect(() => {
    if (!user || !user.user_id || user.role !== "vendor") {
      navigate("/login");
      return;
    }

    fetchNotifications();
    fetchAvailability();
    fetchVendorMedia();
    fetchBusinessInfo();

    const interval = setInterval(fetchNotifications, 30000);

    return () => clearInterval(interval);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------------- NOTIFICATIONS ----------------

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

  // ---------------- AVAILABILITY ----------------

  async function fetchAvailability() {
    setAvailabilityLoading(true);
    setAvailabilityError("");
    setBusinessNotFound(false);

    try {
      const response = await fetch(
        `${API}/api/vendor/availability/${user.user_id}`
      );

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 404) {
          setBusinessNotFound(true);
          return;
        }

        throw new Error(data.message || "Unable to load availability.");
      }

      setAvailability(data.availability || []);
    } catch (err) {
      setAvailabilityError(err.message);
    } finally {
      setAvailabilityLoading(false);
    }
  }

  async function saveAvailability(event) {
    event.preventDefault();

    setAvailabilityError("");
    setAvailabilityMessage("");

    if (!selectedDate) {
      setAvailabilityError("Please select a date.");
      return;
    }

    if (selectedDate < getToday()) {
      setAvailabilityError("You cannot update availability for a past date.");
      return;
    }

    setAvailabilitySaving(true);

    try {
      const response = await fetch(`${API}/api/vendor/availability`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: user.user_id,
          available_date: selectedDate,
          status: selectedStatus,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save availability.");
      }

      setAvailabilityMessage(
        data.message || "Availability updated successfully."
      );

      await fetchAvailability();
    } catch (err) {
      setAvailabilityError(err.message);
    } finally {
      setAvailabilitySaving(false);
    }
  }

  // ---------------- IMAGE MANAGEMENT ----------------

  function getImageUrl(imagePath) {
    if (!imagePath) return "";

    if (imagePath.startsWith("http")) {
      return imagePath;
    }

    const cleanPath = imagePath
      .replace(/^\/+/, "")
      .replace(/^uploads\//, "");

    return `${API}/uploads/${cleanPath}`;
  }

  async function fetchVendorMedia() {
    setMediaLoading(true);
    setMediaError("");

    try {
      const response = await fetch(
        `${API}/api/vendor/media/${user.user_id}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load business images.");
      }

      setVendorMedia({
        cover_image: data.cover_image || "",
        portfolio: (data.portfolio || []).slice(0, 2),
        packages: data.packages || [],
      });
    } catch (err) {
      setMediaError(err.message);
    } finally {
      setMediaLoading(false);
    }
  }

  async function uploadVendorImage(file, imageType) {
    if (!file) return;

    setMediaError("");
    setMediaMessage("");

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setMediaError("Please select a JPG, PNG or WEBP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMediaError("Image size must be below 5 MB.");
      return;
    }

    if (
      imageType === "portfolio" &&
      vendorMedia.portfolio.length >= 2
    ) {
      setMediaError("You can upload a maximum of 2 portfolio images.");
      return;
    }

    setUploadingType(imageType);

    try {
      const formData = new FormData();

      formData.append("user_id", user.user_id);
      formData.append("image_type", imageType);
      formData.append("image", file);

      const response = await fetch(`${API}/api/vendor/media`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Image upload failed.");
      }

      setMediaMessage(
        imageType === "cover"
          ? "Cover image updated successfully!"
          : "Portfolio image uploaded successfully!"
      );

      await fetchVendorMedia();
    } catch (err) {
      setMediaError(err.message);
    } finally {
      setUploadingType("");
    }
  }

  async function deleteVendorImage(imageType, imageId = null) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this image?"
    );

    if (!confirmDelete) return;

    const deleteKey = imageId || "cover";

    setDeletingImage(deleteKey);
    setMediaError("");
    setMediaMessage("");

    try {
      const url =
        imageType === "cover"
          ? `${API}/api/vendor/media/cover/${user.user_id}`
          : `${API}/api/vendor/portfolio/${imageId}/${user.user_id}`;

      const response = await fetch(url, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete image.");
      }

      setMediaMessage("Image deleted successfully!");

      await fetchVendorMedia();
    } catch (err) {
      setMediaError(err.message);
    } finally {
      setDeletingImage("");
    }
  }

  // ---------------- BUSINESS INFORMATION ----------------

  async function fetchBusinessInfo() {
    setBusinessInfoLoading(true);
    setBusinessInfoError("");

    try {
      const response = await fetch(
        `${API}/api/vendor/business/${user.user_id}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load business information."
        );
      }

      setBusinessExists(Boolean(data.business_created && data.business));

      if (data.business_created && data.business) {
        const business = data.business;

        setBusinessInfo({
          business_email: business.business_email || "",
          contact_phone: business.contact_phone || "",
          whatsapp_number: business.whatsapp_number || "",
          full_address: business.full_address || "",
          city: business.city || "",
          state: business.state || "",
          pincode: business.pincode || "",
          google_maps_url: business.google_maps_url || "",
          years_experience: business.years_experience ?? "",
          instagram_url: business.instagram_url || "",
          website_url: business.website_url || "",
        });
      }
    } catch (err) {
      setBusinessInfoError(err.message);
    } finally {
      setBusinessInfoLoading(false);
    }
  }

  function handleBusinessInfoChange(event) {
    const { name, value } = event.target;

    setBusinessInfo((previous) => ({
      ...previous,
      [name]: value,
    }));

    setBusinessInfoMessage("");
  }

  async function saveBusinessInfo(event) {
    event.preventDefault();

    setBusinessInfoError("");
    setBusinessInfoMessage("");

    if (!businessExists) {
      setBusinessInfoError(
        "Please create your business profile before adding business information."
      );
      return;
    }

    const email = businessInfo.business_email.trim();
    const phone = businessInfo.contact_phone.trim();
    const whatsapp = businessInfo.whatsapp_number.trim();
    const pincode = businessInfo.pincode.trim();
    const experience = businessInfo.years_experience;

    if (
      email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      setBusinessInfoError("Please enter a valid business email.");
      return;
    }

    const phoneDigits = phone.replace(/\D/g, "");
    const whatsappDigits = whatsapp.replace(/\D/g, "");

    if (phone && (phoneDigits.length < 7 || phoneDigits.length > 15)) {
      setBusinessInfoError("Please enter a valid contact phone number.");
      return;
    }

    if (
      whatsapp &&
      (whatsappDigits.length < 7 || whatsappDigits.length > 15)
    ) {
      setBusinessInfoError("Please enter a valid WhatsApp number.");
      return;
    }

    if (pincode && !/^\d{6}$/.test(pincode)) {
      setBusinessInfoError("Please enter a valid 6-digit PIN code.");
      return;
    }

    if (
      experience !== "" &&
      (!Number.isInteger(Number(experience)) || Number(experience) < 0)
    ) {
      setBusinessInfoError(
        "Years of experience must be a non-negative whole number."
      );
      return;
    }

    setBusinessInfoSaving(true);

    try {
      const payload = {
        ...businessInfo,
        business_email: email,
        contact_phone: phone,
        whatsapp_number: whatsapp,
        pincode,
        years_experience:
          experience === "" ? null : Number(experience),
      };

      const response = await fetch(
        `${API}/api/vendor/business/${user.user_id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to save business information."
        );
      }

      setBusinessInfoMessage(
        data.message || "Business information saved successfully."
      );

      await fetchBusinessInfo();
    } catch (err) {
      setBusinessInfoError(err.message);
    } finally {
      setBusinessInfoSaving(false);
    }
  }

  // ---------------- MAIN UI ----------------

  return (
    <div className="min-h-screen bg-[#F7F2EA] text-[#292522] flex">

      {/* SIDEBAR */}

      <aside className="hidden md:flex w-64 bg-[#292522] text-white flex-col p-7">
        <Link to="/" className="font-serif text-3xl text-[#F7F2EA]">
          Vowelle<span className="text-[#C58E91]">.</span>
        </Link>

        <p className="uppercase tracking-[0.2em] text-xs text-white/40 mt-12 mb-5">
          Workspace
        </p>

        <div className="space-y-2">
          <div className="flex items-center gap-3 bg-white/10 px-4 py-3 text-sm">
            <LayoutDashboard size={18} />
            Dashboard
          </div>

          <Link
            to="/vendor-business-setup"
            className="flex items-center gap-3 px-4 py-3 text-sm text-white/65 hover:bg-white/10"
          >
            <Store size={18} />
            Business Setup
          </Link>

          <Link
            to="/vendor-packages"
            className="flex items-center gap-3 px-4 py-3 text-sm text-white/65 hover:bg-white/10"
          >
            <Package size={18} />
            My Packages
          </Link>

          <Link
            to="/messages"
            className="flex items-center gap-3 px-4 py-3 text-sm text-white/65 hover:bg-white/10"
          >
            <MessageSquare size={18} />
            Messages
          </Link>
        </div>

        <div className="mt-auto">
          <Link
            to="/"
            className="flex items-center gap-3 text-sm text-white/60 hover:text-white"
          >
            <LogOut size={18} />
            Back to website
          </Link>
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="flex-1 min-w-0 p-6 md:p-12">

        {/* HEADER */}

        <header className="relative z-20 flex justify-between items-center mb-12 gap-5">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-[#9B5869] mb-2">
              Vendor workspace
            </p>

            <h1 className="font-serif text-4xl md:text-5xl">
              Welcome{user?.name ? `, ${user.name}` : ""}.
            </h1>

            <p className="text-sm text-[#756D66] mt-3">
              Manage your wedding business from one place.
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">

            {/* NOTIFICATION BELL */}

            <div className="relative">
              <button
                onClick={() => {
                  setShowNotifications((previous) => !previous);

                  if (!showNotifications) {
                    fetchNotifications();
                  }
                }}
                className="relative p-3 text-[#521D32] hover:bg-[#eee5dc] transition"
                aria-label="Notifications"
              >
                <Bell size={23} />

                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-[#a33e4d] text-white text-[10px] flex items-center justify-center font-semibold">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>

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
                            No notifications yet
                          </p>

                          <p className="text-xs text-[#9b7472] mt-1">
                            New booking requests will appear here.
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
                              navigate("/vendor-bookings");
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
                        navigate("/vendor-bookings");
                      }}
                      className="w-full p-3 text-xs text-[#8a5363] hover:bg-[#faf7f3]"
                    >
                      View all bookings
                    </button>
                  </div>
                </>
              )}
            </div>

            <Link
              to="/vendor-business-setup"
              className="hidden sm:flex items-center gap-2 bg-[#521D32] text-white px-5 py-3 text-sm hover:bg-[#71364b]"
            >
              Set up business <ArrowUpRight size={16} />
            </Link>
          </div>
        </header>

        {/* SETUP NOTICE */}

        <section className="bg-[#521D32] text-white p-7 md:p-10 mb-12">
          <p className="uppercase tracking-[0.2em] text-xs text-[#D8C5A5] mb-4">
            Your Vowelle workspace
          </p>

          <h2 className="font-serif text-3xl md:text-4xl max-w-xl">
            Your business deserves to be discovered.
          </h2>

          <p className="text-white/70 text-sm leading-7 max-w-xl mt-4">
            Add your business information, showcase your packages
            and help couples find the services they're looking for.
          </p>

          <Link
            to="/vendor-business-setup"
            className="inline-flex items-center gap-3 mt-7 bg-[#F7F2EA] text-[#521D32] px-6 py-3 text-sm"
          >
            Manage your business <ArrowUpRight size={16} />
          </Link>
        </section>

        {/* BUSINESS IMAGE MANAGEMENT */}

        <section className="mb-14">
          <div className="mb-7">
            <p className="uppercase tracking-[0.2em] text-xs text-[#9B5869] mb-2">
              Visual showcase
            </p>

            <h2 className="font-serif text-3xl">
              Manage your business images
            </h2>

            <p className="text-sm text-[#756D66] mt-2 max-w-2xl leading-6">
              Showcase your work to couples browsing Vowelle.
              Add one cover image and up to two portfolio images.
            </p>
          </div>

          {mediaError && (
            <p className="bg-red-50 text-red-700 p-4 text-sm mb-5">
              {mediaError}
            </p>
          )}

          {mediaMessage && (
            <p className="bg-green-50 text-green-700 p-4 text-sm mb-5">
              {mediaMessage}
            </p>
          )}

          {mediaLoading ? (
            <div className="bg-white border border-[#e9dfd4] p-8 text-center">
              Loading your images...
            </div>
          ) : (
            <div className="grid lg:grid-cols-2 gap-6">

              {/* COVER IMAGE */}

              <div className="bg-white border border-[#e9dfd4] p-6">
                <div className="flex items-center gap-3 mb-5">
                  <Image className="text-[#9B5869]" size={22} />

                  <div>
                    <h3 className="font-serif text-2xl">
                      Cover image
                    </h3>

                    <p className="text-xs text-[#9b9188]">
                      One main image for your business
                    </p>
                  </div>
                </div>

                {vendorMedia.cover_image ? (
                  <div className="relative">
                    <img
                      src={getImageUrl(vendorMedia.cover_image)}
                      alt="Business cover"
                      className="w-full h-56 object-cover"
                    />

                    <button
                      type="button"
                      onClick={() => deleteVendorImage("cover")}
                      disabled={deletingImage === "cover"}
                      className="absolute top-3 right-3 bg-white text-red-600 p-3 shadow hover:bg-red-50 disabled:opacity-50"
                      title="Delete cover image"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ) : (
                  <div className="h-56 border-2 border-dashed border-[#e5dcd0] flex flex-col items-center justify-center text-[#9b9188]">
                    <Image size={35} />

                    <p className="text-sm mt-3">
                      No cover image uploaded
                    </p>
                  </div>
                )}

                <label className="mt-5 flex items-center justify-center gap-2 bg-[#521D32] text-white px-5 py-3 text-sm cursor-pointer hover:bg-[#71364b]">
                  <Upload size={17} />

                  {uploadingType === "cover"
                    ? "Uploading..."
                    : vendorMedia.cover_image
                      ? "Replace cover image"
                      : "Upload cover image"}

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    disabled={uploadingType !== ""}
                    onChange={(event) => {
                      uploadVendorImage(event.target.files[0], "cover");
                      event.target.value = "";
                    }}
                  />
                </label>

                <p className="text-xs text-[#9b9188] mt-3">
                  JPG, PNG or WEBP. Maximum size: 5 MB.
                </p>
              </div>

              {/* PORTFOLIO IMAGES */}

              <div className="bg-white border border-[#e9dfd4] p-6">
                <div className="flex items-center gap-3 mb-5">
                  <Images className="text-[#9B5869]" size={22} />

                  <div>
                    <h3 className="font-serif text-2xl">
                      Portfolio images
                    </h3>

                    <p className="text-xs text-[#9b9188]">
                      {vendorMedia.portfolio.length}/2 images uploaded
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {[0, 1].map((index) => {
                    const item = vendorMedia.portfolio[index];

                    return (
                      <div
                        key={item?.image_id || `empty-${index}`}
                        className="relative"
                      >
                        {item ? (
                          <>
                            <img
                              src={getImageUrl(item.image_path)}
                              alt={item.caption || `Portfolio ${index + 1}`}
                              className="w-full h-40 object-cover"
                            />

                            <button
                              type="button"
                              onClick={() =>
                                deleteVendorImage("portfolio", item.image_id)
                              }
                              disabled={deletingImage === item.image_id}
                              className="absolute top-2 right-2 bg-white text-red-600 p-2 shadow hover:bg-red-50 disabled:opacity-50"
                              title="Delete portfolio image"
                            >
                              <Trash2 size={16} />
                            </button>
                          </>
                        ) : (
                          <div className="h-40 border-2 border-dashed border-[#e5dcd0] flex flex-col items-center justify-center text-[#b5a69c]">
                            <Image size={25} />

                            <p className="text-xs mt-2">
                              Empty slot
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {vendorMedia.portfolio.length < 2 && (
                  <label className="mt-5 flex items-center justify-center gap-2 border border-[#521D32] text-[#521D32] px-5 py-3 text-sm cursor-pointer hover:bg-[#f7f2ea]">
                    <Upload size={17} />

                    {uploadingType === "portfolio"
                      ? "Uploading..."
                      : "Add portfolio image"}

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      disabled={uploadingType !== ""}
                      onChange={(event) => {
                        uploadVendorImage(event.target.files[0], "portfolio");
                        event.target.value = "";
                      }}
                    />
                  </label>
                )}

                <p className="text-xs text-[#9b9188] mt-3">
                  You can showcase a maximum of two portfolio images.
                </p>
              </div>
            </div>
          )}
        </section>

        {/* BUSINESS INFORMATION */}

        <section className="mb-14">
          <div className="mb-7">
            <p className="uppercase tracking-[0.2em] text-xs text-[#9B5869] mb-2">
              Help customers connect with you
            </p>

            <h2 className="font-serif text-3xl">
              Business information
            </h2>

            <p className="text-sm text-[#756D66] mt-2 max-w-2xl leading-6">
              Add your public business contact details and location.
              Your login email will not be displayed here.
            </p>
          </div>

          {businessInfoError && (
            <p className="bg-red-50 text-red-700 p-4 text-sm mb-5">
              {businessInfoError}
            </p>
          )}

          {businessInfoMessage && (
            <p className="bg-green-50 text-green-700 p-4 text-sm mb-5">
              {businessInfoMessage}
            </p>
          )}

          {businessInfoLoading ? (
            <div className="bg-white border border-[#e9dfd4] p-8 text-center text-sm">
              Loading business information...
            </div>
          ) : !businessExists ? (
            <div className="bg-white border border-[#e9dfd4] p-7">
              <Store size={28} className="text-[#9B5869] mb-4" />

              <h3 className="font-serif text-2xl mb-2">
                Create your business profile first
              </h3>

              <p className="text-sm text-[#756D66] leading-6 mb-5">
                Once your business profile is created, you can add your
                public contact information, address and social media links here.
              </p>

              <Link
                to="/vendor-business-setup"
                className="inline-flex items-center gap-2 bg-[#521D32] text-white px-5 py-3 text-sm"
              >
                Set up your business <ArrowUpRight size={16} />
              </Link>
            </div>
          ) : (
            <form
              onSubmit={saveBusinessInfo}
              className="bg-white border border-[#e9dfd4] p-6 md:p-8"
            >
              <div className="grid md:grid-cols-2 gap-5">

                {[
                  {
                    name: "business_email",
                    label: "Business email",
                    type: "email",
                    placeholder: "Business contact email",
                  },
                  {
                    name: "contact_phone",
                    label: "Contact phone",
                    type: "tel",
                    placeholder: "Public contact number",
                  },
                  {
                    name: "whatsapp_number",
                    label: "WhatsApp number",
                    type: "tel",
                    placeholder: "Include country code, e.g. +91",
                  },
                  {
                    name: "years_experience",
                    label: "Years of experience",
                    type: "number",
                    placeholder: "e.g. 5",
                  },
                  {
                    name: "city",
                    label: "City",
                    type: "text",
                    placeholder: "Your business city",
                  },
                  {
                    name: "state",
                    label: "State",
                    type: "text",
                    placeholder: "Your state",
                  },
                  {
                    name: "pincode",
                    label: "PIN code",
                    type: "text",
                    placeholder: "6-digit PIN code",
                  },
                  {
                    name: "google_maps_url",
                    label: "Google Maps URL",
                    type: "url",
                    placeholder: "https://maps.google.com/...",
                  },
                  {
                    name: "instagram_url",
                    label: "Instagram URL",
                    type: "url",
                    placeholder: "https://instagram.com/yourbusiness",
                  },
                  {
                    name: "website_url",
                    label: "Website URL",
                    type: "url",
                    placeholder: "https://yourwebsite.com",
                  },
                ].map((field) => (
                  <div key={field.name}>
                    <label
                      htmlFor={field.name}
                      className="block text-sm text-[#521D32] mb-2"
                    >
                      {field.label}
                    </label>

                    <input
                      id={field.name}
                      name={field.name}
                      type={field.type}
                      min={
                        field.name === "years_experience"
                          ? "0"
                          : undefined
                      }
                      value={businessInfo[field.name]}
                      onChange={handleBusinessInfoChange}
                      placeholder={field.placeholder}
                      className="w-full border border-[#e5dcd0] bg-[#FDFBF8] px-4 py-3 text-sm outline-none focus:border-[#9B5869]"
                    />
                  </div>
                ))}

                {/* FULL BUSINESS ADDRESS */}

                <div className="md:col-span-2">
                  <label
                    htmlFor="full_address"
                    className="block text-sm text-[#521D32] mb-2"
                  >
                    Full business address
                  </label>

                  <textarea
                    id="full_address"
                    name="full_address"
                    rows={3}
                    value={businessInfo.full_address}
                    onChange={handleBusinessInfoChange}
                    placeholder="Building, street, area and landmark (optional)"
                    className="w-full border border-[#e5dcd0] bg-[#FDFBF8] px-4 py-3 text-sm outline-none focus:border-[#9B5869]"
                  />
                </div>
              </div>

              <p className="text-xs text-[#9b9188] mt-4">
                All these fields are optional. Only the details you provide
                will be shown to customers.
              </p>

              <button
                type="submit"
                disabled={businessInfoSaving}
                className="mt-6 bg-[#521D32] text-white px-7 py-3 text-sm hover:bg-[#71364b] disabled:opacity-60"
              >
                {businessInfoSaving
                  ? "Saving..."
                  : "Save business information"}
              </button>
            </form>
          )}
        </section>

        {/* AVAILABILITY MANAGEMENT */}

        <section className="mb-14">
          <div className="mb-7">
            <p className="uppercase tracking-[0.2em] text-xs text-[#9B5869] mb-2">
              Booking calendar
            </p>

            <h2 className="font-serif text-3xl">
              Manage your availability
            </h2>

            <p className="text-sm text-[#756D66] mt-2 max-w-2xl leading-6">
              Let couples know which dates you are available for their events.
              You can update your availability whenever your schedule changes.
            </p>
          </div>

          {businessNotFound ? (
            <div className="bg-white border border-[#e9dfd4] p-7">
              <CalendarDays size={28} className="text-[#9B5869] mb-4" />

              <h3 className="font-serif text-2xl mb-2">
                Set up your business first
              </h3>

              <p className="text-sm text-[#756D66] leading-6 mb-5">
                Your availability calendar will be enabled once your vendor
                account is linked to a business profile.
              </p>

              <Link
                to="/vendor-business-setup"
                className="inline-flex items-center gap-2 bg-[#521D32] text-white px-5 py-3 text-sm"
              >
                Set up business <ArrowUpRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-6">

              {/* UPDATE AVAILABILITY */}

              <div className="bg-white border border-[#e9dfd4] p-6 md:p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-11 h-11 bg-[#f5e9e8] flex items-center justify-center text-[#8a5363]">
                    <CalendarDays size={21} />
                  </div>

                  <div>
                    <h3 className="font-serif text-2xl">
                      Update a date
                    </h3>

                    <p className="text-xs text-[#9b9188] mt-1">
                      Set your booking status
                    </p>
                  </div>
                </div>

                <form onSubmit={saveAvailability} className="space-y-5">
                  <div>
                    <label className="block text-sm text-[#521D32] mb-2">
                      Select event date
                    </label>

                    <input
                      type="date"
                      min={getToday()}
                      value={selectedDate}
                      onChange={(event) => {
                        setSelectedDate(event.target.value);
                        setAvailabilityError("");
                        setAvailabilityMessage("");
                      }}
                      required
                      className="w-full border border-[#e5dcd0] bg-[#FDFBF8] px-4 py-3 text-sm outline-none focus:border-[#9B5869]"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-[#521D32] mb-2">
                      Availability status
                    </label>

                    <select
                      value={selectedStatus}
                      onChange={(event) => {
                        setSelectedStatus(event.target.value);
                        setAvailabilityMessage("");
                      }}
                      className="w-full border border-[#e5dcd0] bg-[#FDFBF8] px-4 py-3 text-sm outline-none focus:border-[#9B5869]"
                    >
                      <option value="Available">Available</option>
                      <option value="Unavailable">Unavailable</option>
                    </select>
                  </div>

                  {availabilityError && (
                    <p className="text-sm text-red-600">
                      {availabilityError}
                    </p>
                  )}

                  {availabilityMessage && (
                    <p className="text-sm text-green-700">
                      {availabilityMessage}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={availabilitySaving || businessNotFound}
                    className="w-full bg-[#521D32] text-white py-3 text-sm hover:bg-[#71364b] disabled:opacity-60 transition"
                  >
                    {availabilitySaving
                      ? "Saving..."
                      : "Save availability"}
                  </button>
                </form>

                <p className="text-xs text-[#9b9188] leading-5 mt-5">
                  Note: Dates with pending or accepted bookings cannot be
                  booked again, even if you mark them as available.
                </p>
              </div>

              {/* SAVED AVAILABILITY */}

              <div className="bg-white border border-[#e9dfd4] p-6 md:p-8">
                <div className="flex justify-between items-center gap-3 mb-6">
                  <div>
                    <h3 className="font-serif text-2xl">
                      Your calendar
                    </h3>

                    <p className="text-xs text-[#9b9188] mt-1">
                      Your saved availability dates
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={fetchAvailability}
                    disabled={availabilityLoading}
                    className="p-2 text-[#8a5363] hover:bg-[#f7f2ea] disabled:opacity-50"
                    title="Refresh availability"
                  >
                    <RefreshCw
                      size={18}
                      className={availabilityLoading ? "animate-spin" : ""}
                    />
                  </button>
                </div>

                {availabilityLoading ? (
                  <p className="text-sm text-[#756D66] py-8 text-center">
                    Loading your calendar...
                  </p>
                ) : availabilityError && !availability.length ? (
                  <p className="text-sm text-red-600 py-5">
                    {availabilityError}
                  </p>
                ) : availability.length === 0 ? (
                  <div className="text-center py-10">
                    <CalendarDays
                      size={32}
                      className="mx-auto text-[#c8b8b0]"
                    />

                    <p className="text-sm text-[#521D32] mt-3">
                      No dates updated yet
                    </p>

                    <p className="text-xs text-[#9b9188] mt-1">
                      Select a date and save your availability to get started.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                    {[...availability]
                      .sort((a, b) =>
                        a.available_date.localeCompare(b.available_date)
                      )
                      .map((item) => (
                        <div
                          key={item.availability_id}
                          className="flex items-center justify-between gap-3 border border-[#eee5dc] p-4"
                        >
                          <div>
                            <p className="text-sm font-medium text-[#521D32]">
                              {formatDate(item.available_date)}
                            </p>

                            <p className="text-xs text-[#9b9188] mt-1">
                              {item.available_date}
                            </p>
                          </div>

                          <span
                            className={`text-xs px-3 py-2 ${
                              item.status === "Available"
                                ? "bg-green-50 text-green-700"
                                : "bg-red-50 text-red-700"
                            }`}
                          >
                            {item.status}
                          </span>
                        </div>
                      ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-4 mt-6 pt-5 border-t border-[#eee5dc] text-xs">
                  <span className="flex items-center gap-2 text-[#756D66]">
                    <span className="w-2.5 h-2.5 rounded-full bg-green-600" />
                    Available
                  </span>

                  <span className="flex items-center gap-2 text-[#756D66]">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-600" />
                    Unavailable
                  </span>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* DASHBOARD SECTIONS */}

        <div className="mb-7">
          <p className="uppercase tracking-[0.2em] text-xs text-[#9B5869] mb-2">
            Manage your business
          </p>

          <h2 className="font-serif text-3xl">
            Your workspace
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {sections.map((section) => {
            const Icon = section.icon;

            return (
              <Link
                to={section.link}
                key={section.title}
                className="bg-white border border-[#e9dfd4] p-7 hover:border-[#C58E91] transition group"
              >
                <Icon size={25} className="text-[#9B5869] mb-6" />

                <h3 className="font-serif text-2xl mb-3">
                  {section.title}
                </h3>

                <p className="text-sm text-[#756D66] leading-6">
                  {section.description}
                </p>

                <div className="flex justify-end mt-5 text-[#9B5869] group-hover:translate-x-1 transition">
                  <ArrowUpRight size={20} />
                </div>
              </Link>
            );
          })}
        </div>

        {/* FOOTER */}

        <footer className="mt-16 border-t border-[#e5dcd0] pt-6 text-xs text-[#9B9189]">
          © 2026 Vowelle. Your Wedding. Your Choices. One Place.
        </footer>
      </main>
    </div>
  );
}
