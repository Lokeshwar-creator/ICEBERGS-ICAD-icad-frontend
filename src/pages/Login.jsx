import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { setStoredUser, DEMO_USER, DEMO_CREDENTIALS } from "../data/mockData";

import api from "../api/client";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const navigate = useNavigate();

  // const handleSubmit = async (e) => {
  //   e.preventDefault();
  //   if (!form.email || !form.password) { setError("Please enter email and password."); return; }
  //   setLoading(true);
  //   setError("");
  //   await new Promise(r => setTimeout(r, 800));
  //   const user = {
  //     ...DEMO_USER,
  //     email: form.email,
  //     name: form.email === DEMO_CREDENTIALS.email
  //       ? DEMO_USER.name
  //       : form.email.split("@")[0].replace(/[._]/g, " ").replace(/\b\w/g, c => c.toUpperCase()),
  //   };
  //   setStoredUser(user);
  //   window.location.href = "/dashboard";
  // };




  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const res = await api.post("/auth/login", {
        work_email: form.email,
        password: form.password,
      });

      // ✅ SET SESSION STORAGE AUTH
      sessionStorage.setItem("auth", "true");
      sessionStorage.setItem("user", JSON.stringify(res.data.user));

      // ✅ REDIRECT
      window.location.href = "/dashboard";

    } catch (err) {
      setError(err.response?.data?.detail || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => setForm({ email: DEMO_CREDENTIALS.email, password: DEMO_CREDENTIALS.password });

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-700 to-blue-900 flex-col justify-center items-center p-12 text-white">
        <div className="max-w-md">
          <div className="flex items-center gap-3 mb-10">
            <img src="/logo.jpg" alt="ICAD" className="h-12 w-12 rounded-xl object-contain bg-white p-1" onError={e => { e.target.style.display = "none"; }} />
            <div>
              <p className="text-2xl font-bold tracking-tight">ICAD</p>
              <p className="text-blue-200 text-sm">HVAC Design Platform</p>
            </div>
          </div>
          <h1 className="text-4xl font-bold mb-4 leading-tight">Intelligent HVAC<br />Design, Simplified.</h1>
          <p className="text-blue-200 text-lg mb-8 leading-relaxed">
            From DXF floor plans to precise heat load calculations — automated, accurate, and presentation-ready.
          </p>
          <div className="space-y-3">
            {["AI-powered room detection from DXF/DWG files", "Accurate heat load & TR/CFM calculations", "Automated duct layout & equipment sizing", "Professional PDF reports in one click"].map(f => (
              <div key={f} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-blue-400 bg-opacity-30 flex items-center justify-center flex-shrink-0">
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                </div>
                <span className="text-blue-100 text-sm">{f}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="text-center mb-8 lg:hidden">
            <img src="/logo.jpg" alt="ICAD" className="h-14 w-14 mx-auto rounded-xl object-contain mb-3" onError={e => { e.target.style.display = "none"; }} />
            <p className="text-xl font-bold text-gray-800">ICAD HVAC Platform</p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-1">Welcome!</h2>
            <p className="text-gray-500 text-sm mb-6">Sign in to your account to continue</p>

            {/* Demo credentials banner */}
            <div className="mb-5 p-3 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-blue-700 mb-0.5">Demo Access</p>
                <p className="text-xs text-blue-600">
                  <span className="font-mono">{DEMO_CREDENTIALS.email}</span>
                  {" / "}
                  <span className="font-mono">{DEMO_CREDENTIALS.password}</span>
                </p>
              </div>
              <button onClick={fillDemo} className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap">
                Use Demo
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm">{error}</div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Email address</label>
                <input
                  type="email"
                  placeholder="you@company.com"
                  value={form.email}
                  onChange={e => { setForm(p => ({ ...p, email: e.target.value })); setError(""); }}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-all bg-slate-50 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                <div className="relative">
                  <input
                    type={showPwd ? "text" : "password"}
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={e => { setForm(p => ({ ...p, password: e.target.value })); setError(""); }}
                    className="w-full px-4 py-2.5 pr-10 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-all bg-slate-50 focus:bg-white"
                  />
                  <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      {showPwd
                        ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0zM2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                      }
                    </svg>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl font-semibold transition-all shadow-sm hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                    Signing in...
                  </span>
                ) : "Sign in"}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-gray-500">
              Don't have an account?{" "}
              <Link to="/signup" className="text-blue-600 font-semibold hover:text-blue-700">Create account</Link>
            </p>
          </div>

          <p className="text-center text-xs text-gray-400 mt-6">
            © 2026 IcebergTech Solutions · HVAC Design Platform
          </p>
        </div>
      </div>
    </div>
  );
}
