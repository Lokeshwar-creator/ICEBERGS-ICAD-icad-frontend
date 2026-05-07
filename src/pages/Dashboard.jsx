import MainLayout from "../layout/MainLayout";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../api/client";

function StatCard({ label, value, sub, color, icon }) {
  const colors = {
    blue: "bg-blue-50 border-blue-100 text-blue-700",
    green: "bg-emerald-50 border-emerald-100 text-emerald-700",
    yellow: "bg-amber-50 border-amber-100 text-amber-700",
    purple: "bg-violet-50 border-violet-100 text-violet-700",
  };
  return (
    <div className={`border rounded-xl p-5 flex items-start gap-4 ${colors[color]}`}>
      <div className="text-2xl">{icon}</div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider opacity-70 mb-1">{label}</p>
        <p className="text-3xl font-bold">{value}</p>
        <p className="text-xs opacity-60 mt-1">{sub}</p>
      </div>
    </div>
  );
}

function ProjectRow({ project, onClick, onDelete }) {
  const stepLabels = ["Upload", "Layers", "Rooms", "Heat Load", "TR/CFM", "Ducting", "Done"];
  const stepColors = [
    "bg-gray-100 text-gray-600",
    "bg-cyan-100 text-cyan-700",
    "bg-indigo-100 text-indigo-700",
    "bg-blue-100 text-blue-700",
    "bg-purple-100 text-purple-700",
    "bg-orange-100 text-orange-700",
    "bg-emerald-100 text-emerald-700",
  ];
  const stepIdx = project.step === "done" ? 6 : 0;
  const totalTR = project.summary?.calc_total_tr?.toFixed(1) || "—";
  const totalCFM = project.summary?.calc_total_cfm?.toLocaleString() || "—";

  const handleDelete = async (e) => {
    e.stopPropagation(); // Prevent triggering the project click
    if (window.confirm(`Are you sure you want to delete "${project.project_name}"? This action cannot be undone.`)) {
      await onDelete(project.id);
    }
  };

  return (
    <div
      onClick={onClick}
      className="bg-white border border-slate-100 rounded-xl p-4 hover:shadow-md hover:border-blue-100 cursor-pointer transition-all group relative"
    >
      {/* Delete button */}
      <button
        onClick={handleDelete}
        className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600"
        title="Delete project"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>

      <div className="flex items-start justify-between gap-3 mb-3 pr-8">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 text-sm truncate group-hover:text-blue-700 transition-colors">
            {project.project_name}
          </h3>
          <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            {project.location || "Location not set"}
          </p>
        </div>
        <span className={`text-xs font-medium px-2.5 py-1 rounded-full whitespace-nowrap ${stepColors[stepIdx]}`}>
          {stepLabels[stepIdx]}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-3">
        <div className="bg-slate-50 rounded-lg p-2 text-center">
          <p className="text-xs text-gray-400">Total TR</p>
          <p className="text-sm font-bold text-blue-700">{totalTR}</p>
        </div>
        <div className="bg-slate-50 rounded-lg p-2 text-center">
          <p className="text-xs text-gray-400">Total CFM</p>
          <p className="text-sm font-bold text-violet-700">{totalCFM}</p>
        </div>
        <div className="bg-slate-50 rounded-lg p-2 text-center">
          <p className="text-xs text-gray-400">Rooms</p>
          <p className="text-sm font-bold text-gray-700">{project.rooms?.length || 10}</p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          <span className="text-xs text-gray-500">
            Zone {project.climate_info?.zone || "1A"} · {project.climate_info?.summer_temp || 34.2}°C summer
          </span>
        </div>
        <svg className="w-4 h-4 text-gray-300 group-hover:text-blue-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem("user"));
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const res = await api.get("/projects/");
      setProjects(res.data);
    } catch (err) {
      console.error("Error fetching projects", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProject = async (projectId) => {
    try {
      await api.delete(`/projects/${projectId}/`);
      // Remove the deleted project from the state
      setProjects(projects.filter(p => p.id !== projectId));
      // Optional: Show success message
      console.log("Project deleted successfully");
    } catch (err) {
      console.error("Error deleting project", err);
      alert("Failed to delete project. Please try again.");
    }
  };

  const stats = {
    total: projects.length,
    completed: projects.filter(p => p.status === "completed").length,
    inprogress: projects.filter(p => p.status === "inprogress").length,
    open: projects.filter(p => p.status === "open").length,
  };

  const totalTR = projects.reduce((s, p) => s + (p.summary?.calc_total_tr || 0), 0);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <MainLayout>
      <div className="max-w-screen-xl mx-auto px-6 py-8">

        {/* Welcome */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            {greeting}, {`${user?.first_name || ""} ${user?.last_name || ""}`}
          </h1>
          <p className="text-gray-500 mt-1 text-sm">
            Here's an overview of your HVAC design projects.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard label="Total Projects" value={stats.total} sub="All projects" color="blue" icon="📁" />
          <StatCard label="Completed" value={stats.completed} sub="Ready to export" color="green" icon="✅" />
          <StatCard label="In Progress" value={stats.inprogress} sub="Active analysis" color="yellow" icon="⚙️" />
          <StatCard label="Total Capacity" value={`${totalTR.toFixed(1)} TR`} sub="Across all projects" color="purple" icon="❄️" />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-gray-800">Your Projects</h2>
          <div className="flex items-center gap-2">
            <button onClick={fetchProjects} className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-colors border border-slate-200">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
              Refresh
            </button>
            <button onClick={() => navigate("/new-project")} className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-1.5 rounded-lg transition-colors shadow-sm flex items-center gap-1.5">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
              New Project
            </button>
          </div>
        </div>

        {/* Loading state */}
        {loading && (
          <div className="bg-white border border-slate-200 rounded-2xl py-16 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
            <p className="text-gray-500">Loading projects...</p>
          </div>
        )}

        {/* Projects grid */}
        {!loading && projects.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-200 rounded-2xl py-16 text-center">
            <div className="text-5xl mb-4">📐</div>
            <p className="text-gray-600 font-medium mb-2">No projects yet</p>
            <p className="text-gray-400 text-sm mb-5">Upload a floor plan to start your first HVAC analysis</p>
            <button onClick={() => navigate("/new-project")} className="bg-blue-600 text-white px-5 py-2 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors">
              Create first project
            </button>
          </div>
        ) : (
          !loading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {projects.map(p => (
                <ProjectRow
                  key={p.id}
                  project={p}
                  onClick={() => navigate(`/project/${p.id}`)}
                  onDelete={handleDeleteProject}
                />
              ))}
            </div>
          )
        )}

        {/* Quick info banner */}
        <div className="mt-8 bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-5 text-white flex items-center justify-between gap-4">
          <div>
            <p className="font-semibold mb-1">How ICAD Works</p>
            <p className="text-blue-100 text-sm">Upload a DXF floor plan → AI detects rooms → Calculates heat loads → Sizes HVAC equipment</p>
          </div>
          <button onClick={() => navigate("/new-project")} className="bg-white text-blue-700 text-sm font-semibold px-4 py-2 rounded-xl hover:bg-blue-50 transition-colors whitespace-nowrap flex-shrink-0">
            Start Analysis
          </button>
        </div>

      </div>
    </MainLayout>
  );
}