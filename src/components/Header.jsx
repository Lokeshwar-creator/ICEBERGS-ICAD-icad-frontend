import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";



export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(sessionStorage.getItem("user"));
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    sessionStorage.removeItem("auth");
    sessionStorage.removeItem("user");
    window.location.href = "/login";
  };

  const nav = [
    { label: "Dashboard", path: "/dashboard" },
    { label: "Projects", path: "/projects" },
  ];
  const initials = user?.name
    ? user.name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase()
    : "U";

  return (
    <header className="bg-white border-b border-slate-100 fixed top-0 w-full z-50">
      <div className="max-w-screen-xl mx-auto px-6 h-14 flex items-center justify-between">

        {/* Logo */}
        <button onClick={() => navigate("/dashboard")} className="flex items-center gap-2.5 hover:opacity-80 transition-opacity">
          <img src="/logo.jpg" alt="ICAD" className="h-8 w-8 rounded-lg object-contain" onError={e => { e.target.style.display = "none"; }} />
          <div className="text-left">
            <span className="font-bold text-gray-900 text-sm leading-none block">ICAD</span>
            <span className="text-xs text-blue-600 leading-none">HVAC Platform</span>
          </div>
        </button>

        {/* Nav */}
        <nav className="flex items-center gap-1">
          {nav.map(({ label, path }) => (
            <button
              key={path}
              onClick={() => navigate(path)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${location.pathname === path
                ? "bg-blue-50 text-blue-700"
                : "text-gray-600 hover:bg-slate-50 hover:text-gray-900"
                }`}
            >
              {label}
            </button>
          ))}
        </nav>

        {/* User */}
        <div className="relative flex items-center gap-3">
          <button
            onClick={() => navigate("/new-project")}
            className="hidden sm:flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-1.5 rounded-lg transition-colors shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            New Project
          </button>

          <div className="relative">
            <button
              onClick={() => setOpen(!open)}
              className="flex items-center gap-2 pl-2 pr-3 py-1 rounded-xl hover:bg-slate-50 transition-colors"
            >
              <div className="w-8 h-8 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-xs font-bold">
                {initials}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-semibold text-gray-800 leading-none">
                  {user?.first_name || user?.username || "User"}
                </p>
                <p className="text-xs text-gray-400 leading-none mt-0.5">{user?.role_department || "Engineer"}</p>
              </div>
              <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
            </button>

            {open && (
              <div className="absolute right-0 top-11 w-48 bg-white border border-slate-100 rounded-xl shadow-lg py-1 z-50">
                <div className="px-3 py-2 border-b border-slate-50">
                  <p className="text-xs font-semibold text-gray-800">{user?.name}</p>
                  <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                </div>
                <button onClick={() => { navigate("/profile"); setOpen(false); }} className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-slate-50 transition-colors">
                  View Profile
                </button>
                <button onClick={handleLogout} className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors">
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
