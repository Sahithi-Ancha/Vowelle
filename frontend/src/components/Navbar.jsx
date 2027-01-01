
import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <nav className="absolute top-0 left-0 z-20 w-full px-6 md:px-14 py-6 flex items-center justify-between text-white">
      <Link to="/" className="text-3xl tracking-wide font-semibold">
        vowelle<span className="text-[#D8C5A5]">.</span>
      </Link>

      <div className="hidden md:flex items-center gap-10 text-sm tracking-wide">
        <a href="#services" className="hover:text-[#D8C5A5] transition">Explore</a>
        <a href="#how-it-works" className="hover:text-[#D8C5A5] transition">How it works</a>
        <a href="#about" className="hover:text-[#D8C5A5] transition">About</a>
      </div>

      <div className="flex items-center gap-3">
        <Link to="/login" className="text-sm hover:text-[#D8C5A5]">
          Sign in
        </Link>
        <Link
          to="/register"
          className="hidden sm:inline-block bg-[#F7F2EA] text-[#521D32] px-5 py-3 text-sm hover:bg-[#D8C5A5] transition"
        >
          Get started
        </Link>
      </div>
    </nav>
  );
}
