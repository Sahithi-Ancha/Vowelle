
export default function Footer() {
  return (
    <footer className="bg-[#292522] text-[#F7F2EA] px-8 md:px-14 py-12">
      <div className="flex flex-col md:flex-row justify-between gap-8">
        <div>
          <h2 className="text-3xl font-semibold tracking-wide">vowelle.</h2>
          <p className="text-sm text-[#C8BDB0] mt-3">
            Your day. Your vision. Every detail.
          </p>
        </div>
        <div className="text-sm text-[#C8BDB0]">
          <p>Discover. Compare. Celebrate.</p>
          <p className="mt-2">© 2026 Vowelle. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
