export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-100 py-4">
      <div className="max-w-screen-xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-2">
        <p className="text-xs text-gray-400">
          © {new Date().getFullYear()} IcebergTech Solutions — HVAC Design Platform
        </p>
        <div className="flex items-center gap-4 text-xs text-gray-400">
          <span>ICAD v2.1</span>
          <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
          <span>AI-Powered HVAC Analysis</span>
        </div>
      </div>
    </footer>
  );
}
