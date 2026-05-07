import MainLayout from "../layout/MainLayout";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import api from "../api/client";

const STEP_LABELS = ["Upload", "Layers", "Rooms", "Heat Load", "TR/CFM", "Ducting", "Completed"];

function getInitials(name) {
  return (name || "U").split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
}

function formatDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export default function Profile() {
  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem("user"));
  const [projects, setProjects] = useState([]);

  useEffect(() => {

    if (!user) {
      navigate("/login");
    }

  }, [user, navigate]);

  if (!user) return null;



  useEffect(() => {

    fetchProjects();

  }, []);

  //Fetch Real Projects
  const fetchProjects = async () => {

    try {

      const res = await api.get("/projects/");

      setProjects(res.data);

    } catch (err) {

      console.error(err);

    }
  };

  const completed = projects.filter(p => p.step === "done").length;
  const inProgress = projects.length - completed;
  const totalTR = projects.reduce((s, p) => s + (p.summary?.calc_total_tr || 0), 0);

  const handleLogout = async () => {

    try {

      await api.post("/auth/logout");

    } catch (err) {

      console.error(err);

    }

    sessionStorage.clear();

    window.location.href = "/login";
  };

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto px-6 py-8">

        {/* Profile header */}
        <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6 mb-6 flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
            {getInitials(`${user.first_name} ${user.last_name}`)}
          </div>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-gray-900">{`${user.first_name} ${user.last_name}` || "User"}</h1>
            <p className="text-gray-500 text-sm mt-0.5">{user.work_email}</p>
            <p className="text-xs text-gray-400 mt-0.5">{user.organization || "HVAC Engineer"}</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleLogout}
              className="text-sm text-red-500 hover:text-red-700 border border-red-100 hover:border-red-300 px-4 py-2 rounded-xl transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: "Total Projects", value: projects.length, color: "text-gray-900", bg: "bg-white" },
            { label: "Completed", value: completed, color: "text-emerald-700", bg: "bg-emerald-50" },
            { label: "In Progress", value: inProgress, color: "text-blue-700", bg: "bg-blue-50" },
            { label: "Total Capacity", value: `${totalTR.toFixed(1)} TR`, color: "text-violet-700", bg: "bg-violet-50" },
          ].map(s => (
            <div key={s.label} className={`${s.bg} border border-slate-100 rounded-xl p-4 text-center`}>
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-1">{s.label}</p>
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Account details */}
        <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6 mb-6">
          <h2 className="text-base font-semibold text-gray-800 mb-4">Account Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                label: "Full Name",
                value: `${user.first_name} ${user.last_name}`
              },
              {
                label: "Email Address",
                value: user.work_email
              },
              { label: "Organization", value: user.organization || "—" },
              {
                label: "Role",
                value: user.role_department || "Engineer"
              },
              { label: "Plan", value: "Professional (Demo)" },
              { label: "Member Since", value: formatDate(new Date().toISOString()) },
            ].map(f => (
              <div key={f.label} className="bg-slate-50 rounded-xl p-3.5">
                <p className="text-xs text-gray-400 font-medium mb-0.5">{f.label}</p>
                <p className="text-sm font-semibold text-gray-800">{f.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Projects list */}
        <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-base font-semibold text-gray-800">Your Projects</h2>
            <button onClick={() => navigate("/projects")} className="text-sm text-blue-600 hover:text-blue-800">View all →</button>
          </div>
          {projects.length === 0 ? (
            <div className="py-12 text-center text-gray-400 text-sm">No projects yet</div>
          ) : (
            <div className="divide-y divide-slate-50">
              {projects.slice(0, 5).map(p => {
                const stepIdx = p.step === "done" ? 6 : 0;
                const totalTRp = p.summary?.calc_total_tr?.toFixed(2) || "—";
                return (
                  <div
                    key={p.id}
                    className="px-6 py-4 flex items-center gap-4 hover:bg-slate-50 cursor-pointer transition-colors"
                    onClick={() => navigate(`/project/${p.id}`)}
                  >
                    <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
                      <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 text-sm truncate">{p.project_name}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{p.location || "—"} · {formatDate(p.created_at)}</p>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className="text-xs font-bold text-blue-700">{totalTRp} TR</span>
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${stepIdx === 6 ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-500"}`}>
                        {STEP_LABELS[stepIdx]}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </MainLayout>
  );
}
