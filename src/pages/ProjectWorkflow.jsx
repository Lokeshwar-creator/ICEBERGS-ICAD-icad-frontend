import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { User, LogOut } from "lucide-react";
import LayerConfig from "../components/LayerConfig";
import RoomDetection from "../components/RoomDetection";
import TRCFMTable from "../components/TRCFMTable";
import HeatLoad from "../components/HeatLoad";
import api from "../api/client";

// Backend step string → UI step index
const BACKEND_STEP_TO_UI = {
    null: 0,
    undefined: 0,
    layer_detection: 1,
    room_detection: 2,
    calculation: 3,
    done: 3, // After calculation, land on Heat Load
};

const STEPS = [
    "Project Details",
    "Layer Configuration",
    "Room Detection",
    "Heat Load",
    "TR / CFM",
    "Export",
];

const exportToPDF = (project, rooms) => {
    const printContent = `
        <html>
        <head>
            <title>${project?.project_name} - Project Report</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 40px; }
                h1 { color: #2563eb; }
                h2 { color: #374151; margin-top: 20px; }
                table { width: 100%; border-collapse: collapse; margin: 15px 0; }
                th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                th { background-color: #f3f4f6; }
                .header { text-align: center; margin-bottom: 30px; }
                .info { margin: 20px 0; }
                .info p { margin: 5px 0; }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>${project?.project_name || "Project"} - HVAC Report</h1>
                <p>Generated on: ${new Date().toLocaleDateString()}</p>
            </div>
            <div class="info">
                <h2>Project Information</h2>
                <p><strong>Description:</strong> ${project?.project_description || "N/A"}</p>
                <p><strong>Location:</strong> ${project?.location || "N/A"}</p>
                <p><strong>ASHRAE Zone:</strong> ${project?.climate_info?.zone || "N/A"}</p>
                <p><strong>Summer Temp:</strong> ${project?.climate_info?.summer_temp || "N/A"}°C</p>
                <p><strong>Winter Temp:</strong> ${project?.climate_info?.winter_temp || "N/A"}°C</p>
            </div>
            <h2>Room Details</h2>
            <table>
                <thead>
                    <tr>
                        <th>Room Name</th><th>Type</th><th>Area (sqft)</th>
                        <th>TR</th><th>CFM</th><th>Total Heat (W)</th>
                    </tr>
                </thead>
                <tbody>
                    ${rooms.map(r => `
                        <tr>
                            <td>${r.name || "-"}</td>
                            <td>${r.room_type || "-"}</td>
                            <td>${r.area_sqft?.toFixed(1) || 0}</td>
                            <td>${r.tr?.toFixed(3) || "-"}</td>
                            <td>${r.cfm?.toFixed(0) || "-"}</td>
                            <td>${r.q_total_w?.toFixed(0) || "-"}</td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </body>
        </html>
    `;
    const printWindow = window.open("", "_blank");
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();
};

const exportToExcel = (project, rooms) => {
    const headers = ["Room Name", "Type", "Area (sqft)", "TR", "CFM", "Total Heat (W)"];
    const rows = rooms.map(r => [
        r.name || "-",
        r.room_type || "-",
        r.area_sqft?.toFixed(1) || 0,
        r.tr?.toFixed(3) || "-",
        r.cfm?.toFixed(0) || "-",
        r.q_total_w?.toFixed(0) || "-",
    ]);
    const csvContent = [headers.join(","), ...rows.map(row => row.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${project?.project_name || "project"}_report.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
};

export default function ProjectWorkflow() {
    const navigate = useNavigate();
    const { id } = useParams(); // UUID from backend

    const [project, setProject] = useState(null);
    const [rooms, setRooms] = useState([]);
    const [summary, setSummary] = useState(null);
    const [step, setStep] = useState(0);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [processingMsg, setProcessingMsg] = useState("");
    const [apiError, setApiError] = useState(null);
    const [open, setOpen] = useState(false);

    const pollRef = useRef(null);

    useEffect(() => {
        loadProject();
        return () => {
            if (pollRef.current) clearInterval(pollRef.current);
        };
    }, [id]);

    const loadProject = async () => {
        try {
            const res = await api.get(`/projects/${id}`);
            const p = res.data;
            setProject(p);

            const uiStep = BACKEND_STEP_TO_UI[p.step] ?? 0;
            setStep(uiStep);

            // If still processing a previous task, resume polling
            if (p.processing) {
                setProcessingMsg("Processing in progress...");
                setProcessing(true);
            }

            // Pre-fetch rooms/summary if work was already done
            if (p.step === "room_detection" || p.step === "calculation" || p.step === "done") {
                fetchRooms();
            }
            if (p.step === "done") {
                fetchSummary();
            }
        } catch (err) {
            setApiError("Failed to load project");
        } finally {
            setLoading(false);
        }
    };

    // Start/stop polling based on processing flag
    useEffect(() => {
        if (!processing) {
            if (pollRef.current) {
                clearInterval(pollRef.current);
                pollRef.current = null;
            }
            return;
        }
        pollRef.current = setInterval(async () => { // 10s interval to reduce server load
            try {
                const res = await api.get(`/projects/${id}`);
                const p = res.data;
                setProject(p);
                if (!p.processing) {
                    setProcessing(false);
                    const uiStep = BACKEND_STEP_TO_UI[p.step] ?? 0;
                    setStep(uiStep);
                    if (p.step === "room_detection") {
                        fetchRooms();
                    } else if (p.step === "done") {
                        fetchRooms();
                        fetchSummary();
                    }
                }
            } catch (err) {
                console.error("Polling error:", err);
            }
        }, 10000);
        return () => {
            if (pollRef.current) clearInterval(pollRef.current);
        };
    }, [processing, id]);

    const fetchRooms = async () => {
        try {
            const res = await api.get(`/projects/${id}/rooms`);
            setRooms(res.data);
        } catch (err) {
            console.error("Failed to fetch rooms:", err);
        }
    };

    const fetchSummary = async () => {
        try {
            const res = await api.get(`/projects/${id}/summary`);
            setSummary(res.data);
        } catch (err) {
            console.error("Failed to fetch summary:", err);
        }
    };

    // Step 0 → 1: Trigger AI layer detection
    const handleProceedToLayers = async () => {
        setApiError(null);
        setProcessingMsg("Scanning DXF layers with AI...");
        setProcessing(true);
        try {
            await api.post(`/projects/${id}/next/1`);
        } catch (err) {
            setApiError(err.response?.data?.detail || "Failed to start layer detection");
            setProcessing(false);
        }
    };

    // Step 1 → 2: Trigger room detection with selected layers
    const handleRunRoomDetection = async (wallLayers, glassLayers, furnLayers, thresholds) => {
        setApiError(null);
        setProcessingMsg("Detecting rooms from floor plan...");
        setProcessing(true);
        try {
            await api.post(`/projects/${id}/next/2`, {
                wall_layers: wallLayers,
                glass_layers: glassLayers,
                furn_layers: furnLayers,
                thresholds,
            });
        } catch (err) {
            setApiError(err.response?.data?.detail || "Failed to start room detection");
            setProcessing(false);
        }
    };

    // Step 2 → 3: Trigger heat load calculation
    const handleCalculate = async () => {
        setApiError(null);
        setProcessingMsg("Calculating heat load and TR/CFM for all rooms...");
        setProcessing(true);
        try {
            await api.post(`/projects/${id}/next/3`, {});
        } catch (err) {
            setApiError(err.response?.data?.detail || "Failed to start calculation");
            setProcessing(false);
        }
    };

    // Toggle room include/exclude via API
    const handleToggleRoom = async (roomId, isIncluded) => {
        try {
            await api.patch(`/projects/${id}/rooms/${roomId}`, { is_included: isIncluded });
            setRooms(prev => prev.map(r => r.id === roomId ? { ...r, is_included: isIncluded } : r));
        } catch (err) {
            console.error("Failed to update room:", err);
        }
    };

    const formatDate = (date) => {
        if (!date) return "-";
        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    // ── Loading ────────────────────────────────────────────────────────────────
    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (!project) {
        return (
            <div className="p-6 text-red-500">{apiError || "Project not found"}</div>
        );
    }

    return (
        <>
            {/* Header */}
            <header className="bg-white shadow fixed top-0 w-full z-50 flex justify-between items-center px-6 py-3">
                <div className="flex items-center gap-2">
                    <img src="/logo.jpg" alt="logo" className="h-10" />
                    <span className="font-bold text-lg text-gray-700">IcebergTech ICAD HVAC</span>
                </div>
                <div className="flex gap-8 font-medium">
                    <button onClick={() => navigate("/dashboard")}>Home</button>
                    <button onClick={() => navigate("/projects")}>Projects</button>
                </div>
                <div className="flex items-center gap-4 relative">
                    <div onClick={() => setOpen(!open)} className="cursor-pointer">
                        <User />
                    </div>
                    {open && (
                        <div className="absolute right-0 top-10 bg-white shadow rounded w-40">
                            <button
                                className="block w-full px-4 py-2 hover:bg-gray-100"
                                onClick={() => navigate("/profile")}
                            >
                                View Profile
                            </button>
                        </div>
                    )}
                    <LogOut
                        className="cursor-pointer"
                        onClick={() => {
                            localStorage.removeItem("user");
                            navigate("/login");
                        }}
                    />
                </div>
            </header>

            {/* Processing overlay */}
            {processing && (
                <div className="fixed inset-0 bg-black bg-opacity-40 z-40 flex items-center justify-center">
                    <div className="bg-white rounded-xl p-8 shadow-2xl flex flex-col items-center gap-4 max-w-sm mx-4">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                        <p className="font-semibold text-gray-800 text-center">{processingMsg}</p>
                        <p className="text-sm text-gray-500">This may take a few moments...</p>
                    </div>
                </div>
            )}

            {/* Main content */}
            <div className="p-6 pt-24">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold">Project Workflow</h1>
                    <p className="text-gray-500 text-sm mt-1">{project.project_name}</p>
                </div>

                {/* API error banner */}
                {apiError && (
                    <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded flex justify-between items-center">
                        <span>⚠ {apiError}</span>
                        <button onClick={() => setApiError(null)} className="text-red-400 hover:text-red-600">✕</button>
                    </div>
                )}

                {/* Step navigation tabs */}
                <div className="flex gap-3 mb-6 border-b pb-4 overflow-x-auto">
                    {STEPS.map((s, i) => (
                        <button
                            key={i}
                            onClick={() => {
                                if (i <= step) setStep(i);
                            }}
                            className={`
                                px-5 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-200
                                ${step === i
                                    ? "bg-blue-600 text-white shadow-md"
                                    : step > i
                                        ? "bg-green-100 text-green-700 hover:bg-green-200"
                                        : "bg-gray-100 text-gray-400 cursor-not-allowed"
                                }
                            `}
                            disabled={i > step}
                        >
                            {step > i && "✓ "}{s}
                        </button>
                    ))}
                </div>

                {/* Step content */}
                <div className="bg-white p-6 rounded-xl shadow">

                    {/* STEP 0: Project Details */}
                    {step === 0 && (
                        <div>
                            <h2 className="text-2xl font-semibold mb-6">Project Details</h2>
                            <div className="bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-200 overflow-hidden mb-8">
                                <div className="bg-gradient-to-r from-blue-600 to-blue-500 px-6 py-4">
                                    <h3 className="text-white font-semibold text-lg">📋 Project Information</h3>
                                </div>
                                <div className="p-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-4">
                                            <div>
                                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Project Name</label>
                                                <p className="text-lg font-bold text-gray-800 mt-1">{project.project_name || "-"}</p>
                                            </div>
                                            <div>
                                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Location</label>
                                                <p className="text-gray-700 mt-1">📍 {project.location || "Not specified"}</p>
                                            </div>
                                            <div>
                                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">ASHRAE Zone</label>
                                                <p className="text-gray-700 mt-1">{project.climate_info?.zone || "Not specified"}</p>
                                            </div>
                                        </div>
                                        <div className="space-y-4">
                                            <div>
                                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Summer Temp</label>
                                                <p className="text-gray-700 mt-1">
                                                    {project.climate_info?.summer_temp ? `${project.climate_info.summer_temp}°C` : "Not specified"}
                                                </p>
                                            </div>
                                            <div>
                                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Winter Temp</label>
                                                <p className="text-gray-700 mt-1">
                                                    {project.climate_info?.winter_temp ? `${project.climate_info.winter_temp}°C` : "Not specified"}
                                                </p>
                                            </div>
                                            <div>
                                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Created</label>
                                                <p className="text-gray-700 mt-1">{formatDate(project.created_at)}</p>
                                            </div>
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Description</label>
                                            <p className="text-gray-700 mt-1 leading-relaxed bg-gray-50 p-3 rounded-lg">
                                                {project.project_description || "No description provided"}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* DXF status */}
                            {project.dxf_file_path ? (
                                <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded text-sm">
                                    ✔ DXF file ready — layer detection is available
                                </div>
                            ) : (
                                <div className="mb-4 bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded text-sm">
                                    ⏳ DXF conversion in progress... Please wait before proceeding.
                                </div>
                            )}

                            <div className="flex gap-3 pt-4 border-t">
                                <button
                                    onClick={handleProceedToLayers}
                                    disabled={!project.dxf_file_path}
                                    className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-3 rounded-lg transition-colors flex items-center gap-2 text-lg font-semibold"
                                >
                                    Proceed to Layer Configuration →
                                </button>
                            </div>
                        </div>
                    )}

                    {/* STEP 1: Layer Configuration */}
                    {step === 1 && (
                        <div>
                            <div className="mb-4 flex justify-between items-center">
                                <h2 className="text-xl font-semibold">Layer Configuration</h2>
                                <button
                                    onClick={() => setStep(0)}
                                    className="text-blue-600 hover:text-blue-700 text-sm"
                                >
                                    ← Back to Project Details
                                </button>
                            </div>
                            <LayerConfig
                                layerConfig={project.layer_config}
                                onRunDetection={handleRunRoomDetection}
                            />
                        </div>
                    )}

                    {/* STEP 2: Room Detection */}
                    {step === 2 && (
                        <div>
                            <div className="mb-4 flex justify-between items-center">
                                <h2 className="text-xl font-semibold">Room Detection</h2>
                                <button
                                    onClick={() => setStep(1)}
                                    className="text-blue-600 hover:text-blue-700 text-sm"
                                >
                                    ← Back to Layer Config
                                </button>
                            </div>
                            <RoomDetection
                                rooms={rooms}
                                onToggleRoom={handleToggleRoom}
                                onNext={handleCalculate}
                            />
                        </div>
                    )}

                    {/* STEP 3: Heat Load */}
                    {step === 3 && (
                        <div>
                            <div className="mb-4 flex justify-between items-center">
                                <h2 className="text-xl font-semibold">Heat Load Analysis</h2>
                                <button
                                    onClick={() => setStep(2)}
                                    className="text-blue-600 hover:text-blue-700 text-sm"
                                >
                                    ← Back to Room Detection
                                </button>
                            </div>
                            <HeatLoad rooms={rooms} onNext={() => setStep(4)} />
                        </div>
                    )}

                    {/* STEP 4: TR / CFM */}
                    {step === 4 && (
                        <div>
                            <div className="mb-4 flex justify-between items-center">
                                <h2 className="text-xl font-semibold">TR / CFM Calculation</h2>
                                <button
                                    onClick={() => setStep(3)}
                                    className="text-blue-600 hover:text-blue-700 text-sm"
                                >
                                    ← Back to Heat Load
                                </button>
                            </div>
                            <TRCFMTable rooms={rooms} onNext={() => setStep(5)} />
                        </div>
                    )}

                    {/* STEP 5: Export */}
                    {step === 5 && (
                        <div className="text-center">
                            <h2 className="font-semibold text-xl mb-4">Export Report</h2>
                            <div className="bg-gray-50 p-6 rounded-lg mb-6">
                                <h3 className="font-medium mb-3">Project Summary</h3>
                                <div className="grid grid-cols-2 gap-4 text-left max-w-md mx-auto">
                                    <div>
                                        <p className="text-sm text-gray-500">Project Name</p>
                                        <p className="font-medium">{project.project_name}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Location</p>
                                        <p className="font-medium">{project.location || "-"}</p>
                                    </div>
                                    {summary && (
                                        <>
                                            <div>
                                                <p className="text-sm text-gray-500">Total Rooms</p>
                                                <p className="font-medium">{summary.included_rooms} included</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-500">Total TR</p>
                                                <p className="font-medium text-blue-600">{summary.total_tr?.toFixed(2)} TR</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-500">Total CFM</p>
                                                <p className="font-medium text-purple-600">{summary.total_cfm?.toFixed(0)} CFM</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-500">Total Area</p>
                                                <p className="font-medium">{summary.total_area_sqft?.toFixed(0)} sqft</p>
                                            </div>
                                        </>
                                    )}
                                    <div>
                                        <p className="text-sm text-gray-500">Status</p>
                                        <p className="text-green-600 font-medium">Completed ✓</p>
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-3 justify-center">
                                <button
                                    onClick={() => setStep(4)}
                                    className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded transition-colors"
                                >
                                    ← Back
                                </button>
                                <button
                                    onClick={() => exportToPDF(project, rooms)}
                                    className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded transition-colors"
                                >
                                    📄 Export PDF
                                </button>
                                <button
                                    onClick={() => exportToExcel(project, rooms)}
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded transition-colors"
                                >
                                    📊 Export Excel
                                </button>
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </>
    );
}
