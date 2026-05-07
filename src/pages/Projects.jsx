// import MainLayout from "../layout/MainLayout";
// import { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import { getStoredProjects, deleteStoredProject } from "../data/mockData";

// const STEP_LABELS = ["Upload","Layers","Rooms","Heat Load","TR/CFM","Ducting","Completed"];
// const STEP_COLORS = [
//   "bg-gray-100 text-gray-600",
//   "bg-cyan-100 text-cyan-700",
//   "bg-indigo-100 text-indigo-700",
//   "bg-blue-100 text-blue-700",
//   "bg-purple-100 text-purple-700",
//   "bg-orange-100 text-orange-700",
//   "bg-emerald-100 text-emerald-700",
// ];

// function getStepIdx(project) {
//   return project.step === "done" ? 6 : 0;
// }

// function formatDate(d) {
//   if (!d) return "—";
//   return new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
// }

// export default function Projects() {
//   const navigate = useNavigate();
//   const [projects, setProjects] = useState([]);
//   const [search, setSearch] = useState("");

//   useEffect(() => { setProjects(getStoredProjects()); }, []);

//   const filtered = projects.filter(p =>
//     p.project_name?.toLowerCase().includes(search.toLowerCase()) ||
//     p.location?.toLowerCase().includes(search.toLowerCase())
//   );

//   const handleDelete = (id, e) => {
//     e.stopPropagation();
//     if (!window.confirm("Delete this project?")) return;
//     deleteStoredProject(id);
//     setProjects(getStoredProjects());
//   };

//   return (
//     <MainLayout>
//       <div className="max-w-screen-xl mx-auto px-6 py-8">

//         {/* Header */}
//         <div className="flex items-center justify-between mb-6">
//           <div>
//             <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
//             <p className="text-gray-500 text-sm mt-0.5">{projects.length} project{projects.length !== 1 ? "s" : ""} in workspace</p>
//           </div>
//           <button onClick={() => navigate("/new-project")} className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors flex items-center gap-1.5 shadow-sm">
//             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
//             New Project
//           </button>
//         </div>

//         {/* Search */}
//         <div className="bg-white border border-slate-100 rounded-xl p-4 mb-5 shadow-sm flex gap-3 items-center">
//           <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
//           <input
//             type="text"
//             placeholder="Search projects by name or location…"
//             value={search}
//             onChange={e => setSearch(e.target.value)}
//             className="flex-1 text-sm focus:outline-none bg-transparent text-gray-700 placeholder-gray-400"
//           />
//           {search && <button onClick={() => setSearch("")} className="text-gray-400 hover:text-gray-600 text-xs">Clear</button>}
//         </div>

//         {/* Table */}
//         {filtered.length === 0 ? (
//           <div className="bg-white border border-dashed border-slate-200 rounded-2xl py-16 text-center">
//             <p className="text-5xl mb-3">📁</p>
//             <p className="text-gray-600 font-medium mb-1">{search ? "No projects match your search" : "No projects yet"}</p>
//             {!search && (
//               <button onClick={() => navigate("/new-project")} className="mt-3 bg-blue-600 text-white text-sm px-5 py-2 rounded-xl hover:bg-blue-700 transition-colors">
//                 Create first project
//               </button>
//             )}
//           </div>
//         ) : (
//           <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
//             <table className="w-full">
//               <thead>
//                 <tr className="bg-slate-50 border-b border-slate-100 text-xs text-gray-400 uppercase tracking-wider">
//                   <th className="px-5 py-3.5 text-left font-medium">Project</th>
//                   <th className="px-5 py-3.5 text-left font-medium hidden md:table-cell">Location</th>
//                   <th className="px-5 py-3.5 text-center font-medium">Status</th>
//                   <th className="px-5 py-3.5 text-center font-medium hidden sm:table-cell">TR</th>
//                   <th className="px-5 py-3.5 text-center font-medium hidden sm:table-cell">CFM</th>
//                   <th className="px-5 py-3.5 text-center font-medium hidden lg:table-cell">Created</th>
//                   <th className="px-5 py-3.5 text-center font-medium">Actions</th>
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-slate-50">
//                 {filtered.map(p => {
//                   const stepIdx = getStepIdx(p);
//                   const totalTR  = p.summary?.calc_total_tr?.toFixed(2) || "—";
//                   const totalCFM = p.summary?.calc_total_cfm?.toLocaleString() || "—";
//                   return (
//                     <tr
//                       key={p.id}
//                       className="hover:bg-slate-50 cursor-pointer transition-colors group"
//                       onClick={() => navigate(`/project/${p.id}`)}
//                     >
//                       <td className="px-5 py-4">
//                         <p className="font-semibold text-gray-900 group-hover:text-blue-700 transition-colors text-sm">{p.project_name}</p>
//                         <p className="text-xs text-gray-400 mt-0.5 md:hidden">{p.location}</p>
//                         <p className="text-xs text-gray-400 mt-0.5">Zone {p.climate_info?.zone || "—"} · {p.rooms?.length || 10} rooms</p>
//                       </td>
//                       <td className="px-5 py-4 text-sm text-gray-600 hidden md:table-cell">
//                         <span className="flex items-center gap-1">
//                           <svg className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /></svg>
//                           {p.location || "—"}
//                         </span>
//                       </td>
//                       <td className="px-5 py-4 text-center">
//                         <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STEP_COLORS[stepIdx]}`}>
//                           {STEP_LABELS[stepIdx]}
//                         </span>
//                       </td>
//                       <td className="px-5 py-4 text-center font-bold text-blue-700 hidden sm:table-cell">{totalTR}</td>
//                       <td className="px-5 py-4 text-center font-semibold text-violet-700 hidden sm:table-cell">{totalCFM}</td>
//                       <td className="px-5 py-4 text-center text-gray-400 text-xs hidden lg:table-cell">{formatDate(p.created_at)}</td>
//                       <td className="px-5 py-4 text-center" onClick={e => e.stopPropagation()}>
//                         <div className="flex items-center justify-center gap-2">
//                           <button
//                             onClick={() => navigate(`/project/${p.id}`)}
//                             className="text-xs text-blue-600 hover:text-blue-800 font-medium hover:underline"
//                           >Open</button>
//                           <span className="text-gray-200">|</span>
//                           <button
//                             onClick={(e) => handleDelete(p.id, e)}
//                             className="text-xs text-red-400 hover:text-red-600 font-medium hover:underline"
//                           >Delete</button>
//                         </div>
//                       </td>
//                     </tr>
//                   );
//                 })}
//               </tbody>
//             </table>
//             <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 text-xs text-gray-400 text-right">
//               Showing {filtered.length} of {projects.length} projects
//             </div>
//           </div>
//         )}

//       </div>
//     </MainLayout>
//   );
// }



import MainLayout from "../layout/MainLayout";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";
import axios from "axios";

const STEP_LABELS = [
  "Upload",
  "Layers",
  "Rooms",
  "Heat Load",
  "TR/CFM",
  "Ducting",
  "Completed"
];

const STEP_COLORS = [
  "bg-gray-100 text-gray-600",
  "bg-cyan-100 text-cyan-700",
  "bg-indigo-100 text-indigo-700",
  "bg-blue-100 text-blue-700",
  "bg-purple-100 text-purple-700",
  "bg-orange-100 text-orange-700",
  "bg-emerald-100 text-emerald-700",
];

const API_BASE = "http://localhost:8000";

function getStepIdx(project) {
  if (project.status === "completed") return 6;
  return 0;
}

function formatDate(d) {
  if (!d) return "—";

  return new Date(d).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function Projects() {
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // FETCH PROJECTS
  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await api.get("/projects/");
      setProjects(res.data);
    } catch (err) {
      console.error("Failed to fetch projects", err);
    } finally {
      setLoading(false);
    }
  };

  // DELETE PROJECT
  const handleDelete = async (id, e) => {
    e.stopPropagation();

    if (!window.confirm("Delete this project?")) return;

    try {
      const token = localStorage.getItem("token");

      await api.delete(`/projects/${id}/`);

      setProjects(projects.filter((p) => p.id !== id));

    } catch (err) {
      console.error("Delete failed", err);
      alert("Failed to delete project");
    }
  };

  const filtered = projects.filter(
    (p) =>
      p.project_name?.toLowerCase().includes(search.toLowerCase()) ||
      p.location?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <MainLayout>
      <div className="max-w-screen-xl mx-auto px-6 py-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Projects
            </h1>

            <p className="text-gray-500 text-sm mt-0.5">
              {projects.length} project
              {projects.length !== 1 ? "s" : ""}
              {" "}in workspace
            </p>
          </div>

          <button
            onClick={() => navigate("/new-project")}
            className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>

            New Project
          </button>
        </div>

        {/* Search */}
        <div className="bg-white border border-slate-100 rounded-xl p-4 mb-5 shadow-sm flex gap-3 items-center">

          <svg
            className="w-4 h-4 text-gray-400 flex-shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>

          <input
            type="text"
            placeholder="Search projects by name or location…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 text-sm focus:outline-none bg-transparent text-gray-700 placeholder-gray-400"
          />

          {search && (
            <button
              onClick={() => setSearch("")}
              className="text-gray-400 hover:text-gray-600 text-xs"
            >
              Clear
            </button>
          )}
        </div>

        {/* Loading */}
        {loading ? (
          <div className="text-center py-10 text-gray-500">
            Loading projects...
          </div>
        ) : filtered.length === 0 ? (

          /* Empty State */
          <div className="bg-white border border-dashed border-slate-200 rounded-2xl py-16 text-center">

            <p className="text-5xl mb-3">📁</p>

            <p className="text-gray-600 font-medium mb-1">
              {search
                ? "No projects match your search"
                : "No projects yet"}
            </p>

            {!search && (
              <button
                onClick={() => navigate("/new-project")}
                className="mt-3 bg-blue-600 text-white text-sm px-5 py-2 rounded-xl hover:bg-blue-700 transition-colors"
              >
                Create first project
              </button>
            )}
          </div>

        ) : (

          /* Projects Table */
          <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">

            <table className="w-full">

              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-xs text-gray-400 uppercase tracking-wider">

                  <th className="px-5 py-3.5 text-left font-medium">
                    Project
                  </th>

                  <th className="px-5 py-3.5 text-left font-medium hidden md:table-cell">
                    Location
                  </th>

                  <th className="px-5 py-3.5 text-center font-medium">
                    Status
                  </th>

                  <th className="px-5 py-3.5 text-center font-medium hidden sm:table-cell">
                    TR
                  </th>

                  <th className="px-5 py-3.5 text-center font-medium hidden sm:table-cell">
                    CFM
                  </th>

                  <th className="px-5 py-3.5 text-center font-medium hidden lg:table-cell">
                    Created
                  </th>

                  <th className="px-5 py-3.5 text-center font-medium">
                    Actions
                  </th>

                </tr>
              </thead>

              <tbody className="divide-y divide-slate-50">

                {filtered.map((p) => {

                  const stepIdx = getStepIdx(p);

                  return (
                    <tr
                      key={p.id}
                      className="hover:bg-slate-50 cursor-pointer transition-colors group"
                      onClick={() => navigate(`/project/${p.id}`)}
                    >

                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900 group-hover:text-blue-700 transition-colors text-sm">
                          {p.project_name}
                        </p>

                        <p className="text-xs text-gray-400 mt-0.5 md:hidden">
                          {p.location}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600 hidden md:table-cell">
                        {p.location || "—"}
                      </td>

                      <td className="px-5 py-4 text-center">
                        <span
                          className={`text-xs px-2.5 py-1 rounded-full font-medium ${STEP_COLORS[stepIdx]}`}
                        >
                          {STEP_LABELS[stepIdx]}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-center font-bold text-blue-700 hidden sm:table-cell">
                        {p.total_tr || "—"}
                      </td>

                      <td className="px-5 py-4 text-center font-semibold text-violet-700 hidden sm:table-cell">
                        {p.total_cfm || "—"}
                      </td>

                      <td className="px-5 py-4 text-center text-gray-400 text-xs hidden lg:table-cell">
                        {formatDate(p.created_at)}
                      </td>

                      <td
                        className="px-5 py-4 text-center"
                        onClick={(e) => e.stopPropagation()}
                      >

                        <div className="flex items-center justify-center gap-2">

                          <button
                            onClick={() => navigate(`/project/${p.id}`)}
                            className="text-xs text-blue-600 hover:text-blue-800 font-medium hover:underline"
                          >
                            Open
                          </button>

                          <span className="text-gray-200">|</span>

                          <button
                            onClick={(e) => handleDelete(p.id, e)}
                            className="text-xs text-red-400 hover:text-red-600 font-medium hover:underline"
                          >
                            Delete
                          </button>

                        </div>

                      </td>

                    </tr>
                  );
                })}

              </tbody>

            </table>

            <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 text-xs text-gray-400 text-right">
              Showing {filtered.length} of {projects.length} projects
            </div>

          </div>
        )}

      </div>
    </MainLayout>
  );
}
