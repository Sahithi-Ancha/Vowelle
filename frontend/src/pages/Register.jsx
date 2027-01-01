
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, UserRound, Store } from "lucide-react";

export default function Register() {
  const navigate = useNavigate();

  const [role, setRole] = useState("customer");
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(import.meta.env.VITE_API_URL || "http://127.0.0.1:5000api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, role }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Registration failed.");
        return;
      }

      setMessage("Registration successful! Redirecting to login...");
      setTimeout(() => navigate("/login"), 1200);
    } catch {
      setMessage("Cannot connect to Vowelle server. Is Flask running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F2EA] grid md:grid-cols-2">
      <div className="hidden md:block relative min-h-screen">
        <img
          src="https://images.unsplash.com/photo-1519741497674-611481863552?w=1200"
          alt="Wedding celebration"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-[#321421]/45" />
        <div className="relative z-10 p-14 h-full flex flex-col justify-between text-white">
          <Link to="/" className="text-3xl">vowelle.</Link>
          <div>
            <p className="uppercase tracking-[0.3em] text-xs text-[#E4CBAE] mb-5">
              Every detail begins somewhere
            </p>
            <h1 className="text-5xl leading-tight">
              Your story deserves
              <br />
              <span className="italic text-[#E4CBAE]">a beautiful beginning.</span>
            </h1>
          </div>
          <p className="text-white/70 text-sm">Your day. Your vision. Every detail.</p>
        </div>
      </div>

      <div className="flex items-center justify-center px-6 py-12 md:px-14">
        <div className="w-full max-w-md">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-[#756B63] mb-12">
            <ArrowLeft size={16} /> Back to home
          </Link>

          <p className="text-[#9B6C69] uppercase tracking-[0.25em] text-xs">
            Join Vowelle
          </p>
          <h2 className="text-4xl text-[#521D32] mt-4">Create your account.</h2>
          <p className="text-[#756B63] mt-3 text-sm">
            Start discovering possibilities for your celebration.
          </p>

          <div className="grid grid-cols-2 gap-3 mt-9">
            <button
              type="button"
              onClick={() => setRole("customer")}
              className={`border p-4 text-left transition ${
                role === "customer"
                  ? "border-[#521D32] bg-[#521D32] text-white"
                  : "border-[#D8CDBE] text-[#51463F]"
              }`}
            >
              <UserRound size={20} />
              <p className="mt-3 text-sm font-medium">Customer</p>
              <p className="text-xs mt-1 opacity-70">Plan your wedding</p>
            </button>

            <button
              type="button"
              onClick={() => setRole("vendor")}
              className={`border p-4 text-left transition ${
                role === "vendor"
                  ? "border-[#521D32] bg-[#521D32] text-white"
                  : "border-[#D8CDBE] text-[#51463F]"
              }`}
            >
              <Store size={20} />
              <p className="mt-3 text-sm font-medium">Vendor</p>
              <p className="text-xs mt-1 opacity-70">List your business</p>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            {[
              ["name", "Full name", "text"],
              ["email", "Email address", "email"],
              ["phone", "Phone number", "tel"],
              ["password", "Password", "password"],
            ].map(([name, label, type]) => (
              <div key={name}>
                <label className="block text-sm text-[#51463F] mb-2">
                  {label}
                </label>
                <input
                  required
                  type={type}
                  name={name}
                  value={form[name]}
                  onChange={handleChange}
                  className="w-full bg-transparent border-b border-[#CBBEAE] py-3 outline-none focus:border-[#521D32] text-[#292522]"
                  placeholder={label}
                />
              </div>
            ))}

            {message && (
              <p className="text-sm text-[#521D32]">{message}</p>
            )}

            <button
              disabled={loading}
              className="w-full bg-[#521D32] text-white py-4 text-sm hover:bg-[#6B2941] disabled:opacity-60 transition"
            >
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="text-sm text-center text-[#756B63] mt-7">
            Already have an account?{" "}
            <Link to="/login" className="text-[#521D32] underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
