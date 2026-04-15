import MainLayout from "../layout/MainLayout";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";

export default function Projects() {
    const navigate = useNavigate();
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [fetchError, setFetchError] = useState("");

    // ✅ STEP MAPPING (Backend String -> UI Index)
    const STEP_MAP = {
        "layer_detection": 1,
        "room_detection": 2,
        "calculation": 3,
        "done": 5,
    };

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const res = await api.get("/projects/");
                // Map backend step strings to numerical indices for the UI
                const mapped = res.data.map(p => ({
                    ...p,
                    stepIndex: STEP_MAP[p.step] || 0
                }));
                setProjects(mapped);
            } catch (err) {
                console.error("Fetch projects error:", err);
                setFetchError("Failed to load projects. Please check your connection and try again.");
            } finally {
                setLoading(false);
            }
        };
        fetchProjects();
    }, []);

    // ✅ FILTER STATES
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [stepFilter, setStepFilter] = useState("all");

    // ✅ STEP LABELS
    const STEP_LABELS = [
        "Upload",
        "Layer",
        "Room",
        "Heat Load",
        "TR/CFM",
        "Export"
    ];

    // ✅ Get status badge color
    const getStatusColor = (status) => {
        switch (status) {
            case "completed":
                return "bg-green-100 text-green-600";
            case "open":
                return "bg-blue-100 text-blue-600";
            case "inprogress":
                return "bg-yellow-100 text-yellow-600";
            default:
                return "bg-gray-100 text-gray-600";
        }
    };

    // ✅ Get step badge color
    const getStepColor = (step) => {
        if (step >= 5) return "bg-green-100 text-green-700";
        if (step === 4) return "bg-purple-100 text-purple-700";
        if (step === 3) return "bg-blue-100 text-blue-700";
        if (step === 2) return "bg-indigo-100 text-indigo-700";
        if (step === 1) return "bg-cyan-100 text-cyan-700";
        return "bg-gray-100 text-gray-700";
    };

    // ✅ DATE FORMATTER
    const formatDate = (dateString) => {
        if (!dateString) return "-";
        const d = new Date(dateString);
        return d.toLocaleString("en-IN", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    // ✅ DELETE
    const deleteProject = async (id) => {
        if (window.confirm("Are you sure you want to delete this project?")) {
            try {
                // Assuming backend has DELETE /projects/{id}
                await api.delete(`/projects/${id}`);
                setProjects(projects.filter((p) => p.id !== id));
            } catch (err) {
                alert("Failed to delete project");
            }
        }
    };

    // ✅ FILTER LOGIC
    const filteredProjects = projects.filter((p) => {
        return (
            p.project_name.toLowerCase().includes(search.toLowerCase()) &&
            (statusFilter === "all" || p.status === statusFilter) &&
            (stepFilter === "all" || String(p.stepIndex) === stepFilter)
        );
    });

    if (loading) {
        return (
            <MainLayout>
                <div className="flex justify-center py-20">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
                </div>
            </MainLayout>
        );
    }

    if (fetchError) {
        return (
            <MainLayout>
                <div className="p-6">
                    <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
                        <p className="text-red-600 font-medium text-lg mb-2">⚠ Unable to Load Projects</p>
                        <p className="text-red-500 text-sm mb-4">{fetchError}</p>
                        <button
                            onClick={() => window.location.reload()}
                            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm transition-colors"
                        >
                            Retry
                        </button>
                    </div>
                </div>
            </MainLayout>
        );
    }

    // ✅ Get project statistics
    const totalProjects = projects.length;
    const completedProjects = projects.filter(p => p.status === "completed").length;
    const inProgressProjects = projects.filter(p => p.status === "inprogress").length;
    const openProjects = projects.filter(p => p.status === "open").length;

    return (
        <MainLayout>
            <div className="p-6">

                {/* HEADER WITH STATS */}
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold">Projects</h1>
                    <button
                        onClick={() => navigate("/new-project")}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                    >
                        <span>+</span> New Project
                    </button>
                </div>



                {/* 🔥 FILTER BAR */}
                <div className="flex gap-4 mb-4 flex-wrap">
                    {/* SEARCH */}
                    <div className="flex-1 min-w-[200px]">
                        <input
                            type="text"
                            placeholder="Search by project name..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full border px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* STATUS FILTER */}
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="border px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="all">All Status</option>
                        <option value="open">Open</option>
                        <option value="inprogress">In Progress</option>
                        <option value="completed">Completed</option>
                    </select>

                    {/* STEP FILTER */}
                    <select
                        value={stepFilter}
                        onChange={(e) => setStepFilter(e.target.value)}
                        className="border px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="all">All Steps</option>
                        {STEP_LABELS.map((label, index) => (
                            <option key={index} value={index}>
                                {index + 1}. {label}
                            </option>
                        ))}
                    </select>

                    {/* CLEAR FILTERS BUTTON */}
                    {(search || statusFilter !== "all" || stepFilter !== "all") && (
                        <button
                            onClick={() => {
                                setSearch("");
                                setStatusFilter("all");
                                setStepFilter("all");
                            }}
                            className="px-3 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg transition-colors"
                        >
                            Clear Filters
                        </button>
                    )}
                </div>

                {/* TABLE */}
                <div className="bg-white rounded-xl shadow overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-100 text-gray-600 text-sm">
                                <tr>
                                    <th className="p-3">ID</th>
                                    <th className="p-3">Name</th>
                                    <th className="p-3">Step</th>
                                    <th className="p-3">Location</th>
                                    <th className="p-3">Status</th>
                                    <th className="p-3">Created</th>
                                    <th className="p-3">Last Updated</th>
                                    <th className="p-3 text-center">Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredProjects.length === 0 ? (
                                    <tr>
                                        <td colSpan="8" className="text-center p-6 text-gray-500">
                                            No projects found
                                        </td>
                                    </tr>
                                ) : (
                                    filteredProjects.map((p) => {
                                        return (
                                            <tr
                                                key={p.id}
                                                className="border-t hover:bg-gray-50 cursor-pointer transition-colors"
                                                onClick={() => navigate(`/project/${p.id}`)}
                                            >
                                                <td className="p-3 text-sm text-gray-500 font-mono text-xs">
                                                    {String(p.id).slice(0, 8)}...
                                                </td>
                                                <td className="p-3 font-medium text-gray-800">
                                                    {p.project_name}
                                                </td>
                                                <td className="p-3">
                                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStepColor(p.stepIndex)}`}>
                                                        {STEP_LABELS[p.stepIndex] || "Upload"}
                                                    </span>
                                                </td>
                                                <td className="p-3 text-sm text-gray-600">
                                                    {p.location || "-"}
                                                </td>
                                                <td className="p-3">
                                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(p.status)}`}>
                                                        {p.status === "completed" ? "✓ Completed" :
                                                            p.status === "open" ? "○ Open" :
                                                                "⏳ In Progress"}
                                                    </span>
                                                </td>
                                                <td className="p-3 text-sm text-gray-500">
                                                    {formatDate(p.created_at)}
                                                </td>
                                                <td className="p-3 text-sm text-gray-500">
                                                    {formatDate(p.updated_at)}
                                                </td>
                                                <td
                                                    className="p-3 text-center space-x-2"
                                                    onClick={(e) => e.stopPropagation()}
                                                >
                                                    <button
                                                        onClick={() => navigate(`/project/${p.id}`)}
                                                        className="text-blue-600 hover:text-blue-800 hover:underline text-sm"
                                                    >
                                                        Open
                                                    </button>
                                                    <button
                                                        onClick={() => deleteProject(p.id)}
                                                        className="text-red-600 hover:text-red-800 hover:underline text-sm"
                                                    >
                                                        Delete
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* FOOTER WITH COUNT */}
                {filteredProjects.length > 0 && (
                    <div className="mt-4 text-sm text-gray-500 text-right">
                        Showing {filteredProjects.length} of {projects.length} projects
                    </div>
                )}
            </div>
        </MainLayout>
    );
}