
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(import.meta.env.VITE_API_URL || "http://127.0.0.1:5000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Login failed.");
        return;
      }

      localStorage.setItem("vowelle_user", JSON.stringify(data));

      navigate(data.role === "vendor" ? "/vendor-dashboard" : "/customer-dashboard");
    } catch {
      setMessage("Cannot connect to Vowelle server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F2EA] flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-[#756B63] mb-12">
          <ArrowLeft size={16} /> Back to home
        </Link>

        <p className="text-[#9B6C69] uppercase tracking-[0.25em] text-xs">
          Welcome back
        </p>
        <h1 className="text-5xl text-[#521D32] mt-4">Sign in.</h1>
        <p className="text-[#756B63] mt-4 text-sm">
          Your wedding plans are waiting.
        </p>

        <form onSubmit={handleSubmit} className="mt-10 space-y-6">
          <div>
            <label className="block text-sm mb-2">Email address</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-transparent border-b border-[#CBBEAE] py-3 outline-none focus:border-[#521D32]"
            />
          </div>

          <div>
            <label className="block text-sm mb-2">Password</label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-transparent border-b border-[#CBBEAE] py-3 outline-none focus:border-[#521D32]"
            />
          </div>

          {message && (
            <p className="text-sm text-[#521D32]">{message}</p>
          )}

          <button
            disabled={loading}
            className="w-full bg-[#521D32] text-white py-4 text-sm hover:bg-[#6B2941] transition disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="text-sm text-center text-[#756B63] mt-8">
          New to Vowelle?{" "}
          <Link to="/register" className="text-[#521D32] underline">
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
}
