import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

import { buildDuctSVG } from "../utils/ductSvg";
import LayerConfig from "../components/LayerConfig";
import RoomDetection from "../components/RoomDetection";
import HeatLoad from "../components/HeatLoad";
import TRCFMTable from "../components/TRCFMTable";
import DuctingView from "../components/DuctingView";
import Header from "../components/Header";
import api from "../api/client";
import DXFLayerView from "../components/DXFLayerView";

const STEPS = [
  { id: 0, label: "Project Details", icon: "📋" },
  { id: 1, label: "Layer Config", icon: "🗂" },
  { id: 2, label: "Room Detection", icon: "🏠" },
  { id: 3, label: "Heat Load", icon: "🌡" },
  { id: 4, label: "TR / CFM", icon: "❄️" },
  { id: 5, label: "Duct Layout", icon: "💨" },
  { id: 6, label: "Export", icon: "📄" },
];


const CALC_CONSTANTS = {
  H: 3.2,
  U_WALL: 2.0,
  U_GLASS: 5.7,
  DT: 14,
  Q_SOLAR_ROOF: 150,
  Q_PERSON: 130,
  TR_FACTOR: 3517,
};

function StepNav({ current, maxStep, onStepClick }) {
  return (
    <nav className="flex items-center overflow-x-auto gap-1 pb-1">
      {STEPS.map(s => {
        const done = s.id < current;
        const active = s.id === current;
        const locked = s.id > maxStep;
        return (
          <button
            key={s.id}
            disabled={locked}
            onClick={() => !locked && onStepClick(s.id)}
            className={`
                flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all
                ${active ? "bg-blue-600 text-white shadow-sm" : ""}
                ${done ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100" : ""}
                ${locked ? "bg-slate-50 text-gray-300 cursor-not-allowed" : ""}
                ${!active && !done && !locked ? "bg-slate-100 text-gray-600 hover:bg-slate-200" : ""}
              `}
          >
            {done ? <span className="text-emerald-500">✓</span> : <span>{s.icon}</span>}
            {s.label}
          </button>
        );
      })}
    </nav>
  );
}

function ProcessingOverlay({ message }) {
  return (
    <div className="fixed inset-0 bg-white bg-opacity-80 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-white border border-slate-100 rounded-2xl p-8 shadow-2xl flex flex-col items-center gap-4 max-w-sm text-center">
        <div className="relative">
          <div className="w-14 h-14 rounded-full border-4 border-blue-100 border-t-blue-600 animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center text-xl">🤖</div>
        </div>
        <p className="font-semibold text-gray-800">{message}</p>
        <p className="text-xs text-gray-400">Powered by ICAD AI Engine</p>
        <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
          <div className="h-full bg-blue-600 rounded-full animate-[grow_2s_ease-in-out_forwards]" style={{ animation: "width 2s ease-in-out" }} />
        </div>
      </div>
    </div>
  );
}

function InfoBadge({ label, value, sub, color = "blue" }) {
  const colors = {
    blue: "bg-blue-50 text-blue-700",
    green: "bg-emerald-50 text-emerald-700",
    purple: "bg-violet-50 text-violet-700",
    orange: "bg-orange-50 text-orange-700",
  };
  return (
    <div className={`rounded-xl px-4 py-3 text-center ${colors[color]}`}>
      <p className="text-xs opacity-70 mb-0.5">{label}</p>
      <p className="text-xl font-bold">{value}</p>
      {sub && <p className="text-xs opacity-60 mt-0.5">{sub}</p>}
    </div>
  );
}

// Delegates to shared ductSvg.js — identical to what DuctingView renders
function getDuctDiagramSVG() {
  return buildDuctSVG("max-height:480px;border:1px solid #e2e8f0;border-radius:8px;");
}

function exportToPDF(project, rooms) {
  const included = rooms.filter(r => r.is_included);
  const totalTR = included.reduce((s, r) => s + (r.tr || 0), 0);
  const totalCFM = included.reduce((s, r) => s + (r.cfm || 0), 0);
  const totalSqft = included.reduce((s, r) => s + (r.area_sqft || 0), 0);

  const html = `<!DOCTYPE html><html><head><title>${project.project_name} — HVAC Report</title>
  <style>
    body{font-family:Arial,sans-serif;margin:40px;color:#1e293b;font-size:13px}
    h1{color:#1d4ed8;margin-bottom:4px}
    h2{color:#374151;border-bottom:2px solid #e2e8f0;padding-bottom:6px;margin-top:28px}
    .meta{display:grid;grid-template-columns:1fr 1fr;gap:12px;background:#f8fafc;padding:16px;border-radius:8px;margin:16px 0}
    .meta div{padding:4px 0}
    .label{font-size:11px;color:#6b7280;text-transform:uppercase;letter-spacing:.05em}
    .value{font-weight:600;margin-top:2px}
    table{width:100%;border-collapse:collapse;margin:12px 0;font-size:12px}
    th{background:#f1f5f9;padding:8px 10px;text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:.04em;color:#475569}
    td{padding:8px 10px;border-bottom:1px solid #f1f5f9}
    tfoot td{background:#eff6ff;font-weight:700;color:#1d4ed8}
    .summary{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:16px 0}
    .stat{background:#eff6ff;border-radius:8px;padding:14px;text-align:center}
    .stat .n{font-size:22px;font-weight:700;color:#1d4ed8}
    .stat .l{font-size:10px;color:#6b7280;margin-top:2px}
    .duct-wrap{background:#f8fafc;border-radius:8px;padding:12px;margin:12px 0;page-break-inside:avoid}
    .duct-wrap p{font-size:10px;color:#6b7280;margin-top:6px}
    .footer{margin-top:40px;font-size:10px;color:#9ca3af;text-align:center;border-top:1px solid #e2e8f0;padding-top:12px}
    @media print{body{margin:24px}.duct-wrap{page-break-before:always}}
  </style></head><body>
    <h1>${project.project_name}</h1>
    <p style="color:#6b7280">HVAC Load Calculation Report · Generated ${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })} · ICAD v2.1</p>

    <div class="meta">
      <div><p class="label">Location</p><p class="value">${project.location || "—"}</p></div>
      <div><p class="label">ASHRAE Climate Zone</p><p class="value">${project.climate_info?.zone || "—"}</p></div>
      <div><p class="label">Summer Design Temp</p><p class="value">${project.climate_info?.summer_temp || "—"}°C</p></div>
      <div><p class="label">Winter Design Temp</p><p class="value">${project.climate_info?.winter_temp || "—"}°C</p></div>
      <div><p class="label">Indoor Setpoint</p><p class="value">26°C (ASHRAE 55)</p></div>
      <div><p class="label">Ceiling Height</p><p class="value">${CALC_CONSTANTS.H} m</p></div>
    </div>

    <h2>Project Summary</h2>
    <div class="summary">
      <div class="stat"><p class="n">${totalTR.toFixed(2)}</p><p class="l">Total TR</p></div>
      <div class="stat"><p class="n">${Math.round(totalCFM).toLocaleString()}</p><p class="l">Total CFM</p></div>
      <div class="stat"><p class="n">${Math.round(totalSqft).toLocaleString()}</p><p class="l">Total sqft</p></div>
      <div class="stat"><p class="n">${included.length}</p><p class="l">Rooms</p></div>
    </div>

    <h2>Room-wise Heat Load & Equipment Sizing</h2>
    <table>
      <thead><tr><th>Room</th><th>Area (sqft)</th><th>Area (m²)</th><th>Heat Load (W)</th><th>TR</th><th>CFM</th><th>Duct Size</th></tr></thead>
      <tbody>${included.map(r => {
    const ds = [
      { roomId: "room-1", ductSize: 'S 150×150' }, { roomId: "room-2", ductSize: 'S 200×150' },
      { roomId: "room-3", ductSize: 'S 150×150' }, { roomId: "room-4", ductSize: 'S 150×150' },
      { roomId: "room-5", ductSize: 'S 150×150' }, { roomId: "room-6", ductSize: 'S 150×150' },
      { roomId: "room-7", ductSize: 'S 180×150' }, { roomId: "room-8", ductSize: 'S 200×150' },
      { roomId: "room-9", ductSize: 'S 150×150' }, { roomId: "room-10", ductSize: 'S 350×150' },
    ];
    const duct = ds.find(d => d.roomId === r.id)?.ductSize || "—";
    return `<tr><td>${r.name}${r.id === "room-5" ? ' <span style="color:#dc2626;font-size:10px">[High Load]</span>' : ""}</td><td>${r.area_sqft}</td><td>${r.area_m2?.toFixed(1)}</td><td>${Math.round(r.q_total_w).toLocaleString()}</td><td>${r.tr?.toFixed(3)}</td><td>${Math.round(r.cfm).toLocaleString()}</td><td style="font-family:monospace">${duct}</td></tr>`;
  }).join("")}
      </tbody>
      <tfoot><tr><td>TOTAL (${included.length} rooms)</td><td>${Math.round(totalSqft).toLocaleString()}</td><td>—</td><td>${Math.round(included.reduce((s, r) => s + (r.q_total_w || 0), 0)).toLocaleString()}</td><td>${totalTR.toFixed(2)}</td><td>${Math.round(totalCFM).toLocaleString()}</td><td style="font-family:monospace">S 500×200 (Main)</td></tr></tfoot>
    </table>

    <h2>Duct Layout Diagram</h2>
    <div class="duct-wrap">
      ${getDuctDiagramSVG()}
      <p>AHU-1 single-unit system · Sized at 600 FPM supply velocity · Main trunk 36"×18" · Blue dots = T-junction tap-offs · Red = high-load server room branch</p>
    </div>

    <h2>Duct Schedule</h2>
    <table>
      <thead><tr><th>#</th><th>Zone / Room</th><th>CFM</th><th>Duct Size</th><th>Velocity (FPM)</th><th>Diffusers</th><th>CFM/Diffuser</th></tr></thead>
      <tbody>
        <tr><td>1</td><td>Reception Hall</td><td>784</td><td style="font-family:monospace">12"×8"</td><td>600</td><td>2</td><td>392</td></tr>
        <tr><td>2</td><td>Board Room</td><td>1,171</td><td style="font-family:monospace">16"×10"</td><td>600</td><td>3</td><td>390</td></tr>
        <tr><td>3</td><td>Meeting Room</td><td>740</td><td style="font-family:monospace">12"×8"</td><td>600</td><td>2</td><td>370</td></tr>
        <tr><td>4</td><td>Director's Cabin</td><td>579</td><td style="font-family:monospace">10"×8"</td><td>600</td><td>1</td><td>579</td></tr>
        <tr style="background:#fff5f5"><td>5</td><td>Server Room <span style="color:#dc2626;font-size:10px">[High Load]</span></td><td>945</td><td style="font-family:monospace">12"×10"</td><td>600</td><td>2</td><td>473</td></tr>
        <tr><td>6</td><td>Pantry</td><td>573</td><td style="font-family:monospace">10"×8"</td><td>600</td><td>2</td><td>287</td></tr>
        <tr><td>7</td><td>Conference Room</td><td>927</td><td style="font-family:monospace">14"×10"</td><td>600</td><td>3</td><td>309</td></tr>
        <tr><td>8</td><td>Open Office A</td><td>1,995</td><td style="font-family:monospace">24"×14"</td><td>600</td><td>5</td><td>399</td></tr>
        <tr><td>9</td><td>Corridor</td><td>528</td><td style="font-family:monospace">12"×8"</td><td>600</td><td>1</td><td>528</td></tr>
        <tr><td>10</td><td>Open Office B</td><td>1,661</td><td style="font-family:monospace">20"×12"</td><td>600</td><td>4</td><td>415</td></tr>
      </tbody>
      <tfoot><tr><td></td><td>Total — AHU-1</td><td>9,903</td><td style="font-family:monospace">36"×18"</td><td>600</td><td>25</td><td>~396</td></tr></tfoot>
    </table>

    <h2>Calculation Constants</h2>
    <table>
      <tbody>
        <tr><td>Wall U-value</td><td>${CALC_CONSTANTS.U_WALL} W/(m²·K)</td><td>Composite brick wall, Indian standard</td></tr>
        <tr><td>Glass U-value</td><td>${CALC_CONSTANTS.U_GLASS} W/(m²·K)</td><td>Single-glazed aluminium frame</td></tr>
        <tr><td>Design ΔT</td><td>${CALC_CONSTANTS.DT}°C</td><td>Outdoor 40°C − Indoor 26°C</td></tr>
        <tr><td>Ceiling Height</td><td>${CALC_CONSTANTS.H} m</td><td>Standard commercial</td></tr>
        <tr><td>Solar Roof Gain</td><td>${CALC_CONSTANTS.Q_SOLAR_ROOF} W/m²</td><td>Tropical flat roof</td></tr>
        <tr><td>Occupant Heat</td><td>${CALC_CONSTANTS.Q_PERSON} W/person</td><td>Sensible + latent</td></tr>
        <tr><td>1 TR</td><td>${CALC_CONSTANTS.TR_FACTOR} W</td><td>Standard conversion</td></tr>
      </tbody>
    </table>

    <div class="footer">IcebergTech ICAD — Intelligent HVAC Design Platform · v2.1 · © ${new Date().getFullYear()} IcebergTech Solutions · Generated by ICAD AI Engine</div>
  </body></html>`;

  const win = window.open("", "_blank");
  win.document.write(html);
  win.document.close();
  setTimeout(() => win.print(), 400);
}

function exportToCSV(project, rooms) {
  const included = rooms.filter(r => r.is_included);
  const headers = ["Room Name", "Area (sqft)", "Area (m²)", "TR", "CFM", "Duct Size (mm)", "Q Wall (W)", "Q Glass (W)", "Q Roof (W)", "Q Equipment (W)", "Q Lighting (W)", "Q People (W)", "Q Total (W)", "Occupancy"];
  const ductSizes = { "room-1": 'S 150x150', "room-2": 'S 200x150', "room-3": 'S 150x150', "room-4": 'S 150x150', "room-5": 'S 150x150', "room-6": 'S 150x150', "room-7": 'S 180x150', "room-8": 'S 200x150', "room-9": 'S 150x150', "room-10": 'S 350x150' };
  const rows = included.map(r => [
    `"${r.name}"`, r.area_sqft, r.area_m2?.toFixed(1), r.tr?.toFixed(3),
    Math.round(r.cfm), ductSizes[r.id] || "—",
    r.q_wall_w, r.q_glass_w, r.q_roof_w, r.q_equipment_w, r.q_lighting_w,
    r.q_people_w, r.q_total_w, r.occupancy,
  ]);
  const csv = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = `${project.project_name.replace(/\s+/g, "_")}_ICAD_heat_load.csv`;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function exportToDXF(project, rooms) {
  // Scale: 1 SVG px = 25 mm (so coords are in mm, standard for HVAC CAD)
  const S = 25;
  const TY = 205; // trunk Y (matches DuctingView)
  const RY = 235; // return duct Y

  const ln = (layer, x1, y1, x2, y2) =>
    `  0\nLINE\n  8\n${layer}\n 10\n${(x1 * S).toFixed(1)}\n 20\n${(-y1 * S).toFixed(1)}\n 30\n0.0\n 11\n${(x2 * S).toFixed(1)}\n 21\n${(-y2 * S).toFixed(1)}\n 31\n0.0\n`;

  const circ = (layer, cx, cy, r) =>
    `  0\nCIRCLE\n  8\n${layer}\n 10\n${(cx * S).toFixed(1)}\n 20\n${(-cy * S).toFixed(1)}\n 30\n0.0\n 40\n${(r * S).toFixed(1)}\n`;

  const txt = (layer, x, y, t, h = 80) =>
    `  0\nTEXT\n  8\n${layer}\n 10\n${(x * S).toFixed(1)}\n 20\n${(-y * S).toFixed(1)}\n 30\n0.0\n 40\n${h}\n  1\n${t}\n`;

  let e = "";

  // ── A-WALLS: floor plan partitions ────────────────────────────────────────
  [[0, 0, 750, 0], [750, 0, 750, 430], [750, 430, 0, 430], [0, 430, 0, 0],
  [180, 0, 180, 148], [420, 0, 420, 148], [585, 0, 585, 148],
  [0, 148, 750, 148], [95, 148, 95, 343], [235, 148, 235, 430],
  [490, 148, 490, 343], [0, 263, 235, 263], [0, 343, 750, 343],
  ].forEach(([x1, y1, x2, y2]) => { e += ln("A-WALLS", x1, y1, x2, y2); });

  // ── ODU-AHU pipe ──────────────────────────────────────────────────────────
  e += ln("EQUIP-ODU-AHU", -33, 211, 30, 211);
  e += txt("EQUIP-ODU-AHU", -88, 218, "ODU - Outdoor Unit 24.8TR");
  e += txt("EQUIP-ODU-AHU", 30, 218, "AHU-1 500x200 9903CFM 24.8TR");

  // ── DUCT-RETURN (main return, dashed layer) ────────────────────────────────
  e += ln("DUCT-RETURN", 63, RY, 748, RY);
  e += txt("DUCT-RETURN", 200, RY + 10, "MAIN RETURN DUCT R 450x200");

  // ── DUCT-SUPPLY-MAIN (supply trunk) ───────────────────────────────────────
  e += ln("DUCT-SUPPLY-MAIN", 96, TY, 748, TY);
  e += txt("DUCT-SUPPLY-MAIN", 350, TY - 12, "SUPPLY MAIN S 500x200  9903 CFM");

  // ── DUCT-SUPPLY-BRANCH + annotations ──────────────────────────────────────
  // [tap_x, dir, size, name, cfm, endY, barY, distBarX1, distBarX2]
  const branches = [
    [90, "up", "S 150x150", "RECEPTION HALL", 784, 0, 18, 8, 172],
    [300, "up", "S 200x150", "BOARD ROOM", 1171, 0, 18, 188, 412],
    [502, "up", "S 150x150", "MEETING ROOM", 740, 0, 18, 428, 577],
    [660, "up", "S 150x150", "DIRECTOR CABIN", 579, 0, 18, 593, 742],
    [47, "down", "S 150x150", "SERVER ROOM", 945, 263, 238, 8, 87],
    [165, "down", "S 150x150", "PANTRY", 573, 263, 238, 103, 227],
    [362, "down", "S 180x150", "CONFERENCE ROOM", 927, 343, 318, 243, 482],
    [620, "down", "S 200x150", "OPEN OFFICE A", 1995, 343, 318, 498, 742],
    [375, "down", "S 350x150", "OPEN OFFICE B", 1661, 430, 405, 8, 742],
  ];
  branches.forEach(([tx, dir, sz, name, cfm, endY, barY, bx1, bx2]) => {
    const isUp = dir === "up";
    e += ln("DUCT-SUPPLY-BRANCH", tx, TY, tx, endY);
    e += ln("DUCT-SUPPLY-BRANCH", bx1, barY, bx2, barY);
    e += circ("DUCT-SUPPLY-MAIN", tx, TY, 5);
    e += txt("A-ANNO", tx + 6, isUp ? TY - 30 : TY + 30, `${sz} ${cfm}CFM`, 70);
    e += txt("A-ANNO", tx + 6, isUp ? TY - 44 : TY + 44, name, 70);
  });

  // ── Diffuser symbols ──────────────────────────────────────────────────────
  const diff = [
    [46, 18], [134, 18], [218, 18], [300, 18], [382, 18], [454, 18], [550, 18], [660, 18],
    [20, 180], [20, 230], [120, 165], [165, 232], [270, 165], [362, 165], [454, 165],
    [270, 318], [454, 318], [520, 165], [580, 165], [660, 165], [720, 165],
    [510, 318], [620, 318], [730, 318], [90, 408], [200, 408], [315, 408], [430, 408], [545, 408], [655, 408],
  ];
  diff.forEach(([cx, cy]) => { e += circ("DUCT-DIFFUSER", cx, cy, 4); });

  const layers = [
    ["A-WALLS", 7, "CONTINUOUS"],
    ["EQUIP-ODU-AHU", 5, "CONTINUOUS"],
    ["DUCT-SUPPLY-MAIN", 30, "CONTINUOUS"],
    ["DUCT-SUPPLY-BRANCH", 2, "CONTINUOUS"],
    ["DUCT-RETURN", 5, "DASHED"],
    ["DUCT-DIFFUSER", 4, "CONTINUOUS"],
    ["A-ANNO", 3, "CONTINUOUS"],
  ];
  const layerDefs = layers.map(([n, c, lt]) =>
    `  0\nLAYER\n  2\n${n}\n 70\n0\n 62\n${c}\n  6\n${lt}\n`
  ).join("");

  const dxf = `  0\nSECTION\n  2\nHEADER\n  9\n$ACADVER\n  1\nAC1009\n  9\n$INSUNITS\n 70\n4\n  0\nENDSEC\n  0\nSECTION\n  2\nTABLES\n  0\nTABLE\n  2\nLAYER\n 70\n${layers.length}\n${layerDefs}  0\nENDTAB\n  0\nENDSEC\n  0\nSECTION\n  2\nENTITIES\n${e}  0\nENDSEC\n  0\nEOF\n`;

  const blob = new Blob([dxf], { type: "application/dxf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${project.project_name.replace(/\s+/g, "_")}_ICAD_duct_layout.dxf`;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ─── Main Component ────────────────────────────────────────────────────────────
export default function ProjectWorkflow() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [step, setStep] = useState(0);
  const [maxStep, setMaxStep] = useState(6);
  const [processing, setProcessing] = useState(false);
  const [processingMsg, setProcessingMsg] = useState("");

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const res = await api.get(`/projects/${id}`);
        setProject(res.data);
      } catch (err) {
        console.error(err);
        navigate("/projects");
      }
    };

    fetchProject();
  }, [id]);


  // useEffect(() => {
  //   const interval = setInterval(async () => {
  //     try {
  //       const res = await api.get(`/projects/${id}`);
  //       const data = res.data;

  //       setProject(data);

  //       // ✅ When conversion finished
  //       if (!data.processing && data.dxf_file_path) {
  //         console.log("DXF READY:", data.dxf_file_path);
  //         clearInterval(interval);
  //       }

  //     } catch (err) {
  //       console.error("Polling error", err);
  //     }
  //   }, 2000);

  //   return () => clearInterval(interval);
  // }, [id]);



  useEffect(() => {
    if (!project?.id) return;

    const interval = setInterval(async () => {
      try {
        const res = await api.get(`/projects/${project.id}`);
        const data = res.data;

        setProject(data);

        if (data.layer_config) {
          console.log("✅ Layers ready");
          clearInterval(interval);
        }

      } catch (err) {
        console.error(err);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [project?.id]);


  // ✅ AFTER polling useEffect
  useEffect(() => {
    if (!project?.dxf_file_path) return;

    // ✅ WAIT until conversion fully complete
    if (project?.processing) return;

    const detectLayers = async () => {
      try {

        console.log("Starting layer detection...");

        await api.post(`/projects/${project.id}/next/1`);

        console.log("✅ Layer detection started");

      } catch (err) {
        console.error("Layer detection failed:", err);
      }
    };

    detectLayers();

  }, [project?.dxf_file_path, project?.processing]);







  if (!project) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
    </div>
  );

  const simulate = async (msg, ms = 1800) => {
    setProcessingMsg(msg);
    setProcessing(true);
    await new Promise(r => setTimeout(r, ms));
    setProcessing(false);
  };

  // const handleLayerNext = async () => {
  //   await simulate("Detecting rooms from floor plan geometry…", 2000);
  //   setStep(2);
  //   setMaxStep(m => Math.max(m, 2));
  // };


  const handleLayerNext = async (selectedLayers) => {

    try {

      setProcessingMsg(
        "Detecting rooms from DXF geometry..."
      );

      setProcessing(true);

      console.log(
        "ROOM DETECTION PAYLOAD:",
        selectedLayers
      );

      // ✅ START ROOM DETECTION
      await api.post(
        `/projects/${project.id}/next/2`,
        selectedLayers
      );

      // ✅ POLL FOR ROOMS
      const interval = setInterval(async () => {

        try {

          const res = await api.get(
            `/projects/${project.id}`
          );

          const data = res.data;

          setProject(data);

          // ✅ WHEN ROOM DETECTION FINISHED
          if (!data.processing) {

            clearInterval(interval);

            // ✅ FETCH ROOMS
            const roomRes = await api.get(
              `/projects/${project.id}/rooms`
            );

            console.log(
              "ROOMS:",
              roomRes.data
            );

            setRooms(roomRes.data);

            setStep(2);

            setMaxStep(m =>
              Math.max(m, 2)
            );

            setProcessing(false);
          }

        } catch (err) {

          console.error(
            "Polling error:",
            err
          );

          clearInterval(interval);

          setProcessing(false);
        }

      }, 2000);

    } catch (err) {

      console.error(
        "Room detection failed:",
        err.response?.data || err
      );

      setProcessing(false);
    }
  };

  // const handleRoomNext = async () => {
  //   await simulate("Calculating heat loads for all rooms…", 1600);
  //   setStep(3);
  //   setMaxStep(m => Math.max(m, 3));
  // };


  const handleRoomNext = async () => {

    try {

      setProcessingMsg(
        "Calculating HVAC heat loads..."
      );

      setProcessing(true);

      // ✅ START BACKEND CALCULATION
      await api.post(
        `/projects/${project.id}/next/3`,
        {
          H: 3.2,
          U_wall: 2.0,
          U_glass: 5.7,
          DT: 14,
          people_per_room: 2,
          Q_person: 130,
        }
      );

      // ✅ POLL PROJECT STATUS
      const interval = setInterval(async () => {

        try {

          const res = await api.get(
            `/projects/${project.id}`
          );

          const data = res.data;

          setProject(data);

          // ✅ WHEN CALCULATION FINISHED
          if (!data.processing) {

            clearInterval(interval);

            // ✅ FETCH UPDATED ROOMS
            const roomRes = await api.get(
              `/projects/${project.id}/rooms`
            );

            console.log(
              "UPDATED ROOMS:",
              roomRes.data
            );

            setRooms(roomRes.data);

            // ✅ MOVE TO HEAT LOAD STEP
            setStep(3);

            setMaxStep(m =>
              Math.max(m, 3)
            );

            setProcessing(false);
          }

        } catch (err) {

          console.error(
            "Calculation polling error:",
            err
          );

          clearInterval(interval);

          setProcessing(false);
        }

      }, 2000);

    } catch (err) {

      console.error(
        "Heat load calculation failed:",
        err.response?.data || err
      );

      setProcessing(false);
    }
  };

  const handleHeatNext = () => { setStep(4); setMaxStep(m => Math.max(m, 4)); };
  const handleTRNext = async () => {
    await simulate("Generating duct layout…", 1200);
    setStep(5); setMaxStep(m => Math.max(m, 5));
  };
  const handleDuctNext = () => { setStep(6); setMaxStep(m => Math.max(m, 6)); };

  const handleToggleRoom = (roomId, isIncluded) => {
    const updated = rooms.map(r => r.id === roomId ? { ...r, is_included: isIncluded } : r);
    setRooms(updated);
    const proj = { ...project, rooms: updated };
    setProject(proj);
    // saveProject(proj);
  };

  const fmt = d => d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";
  const included = rooms.filter(r => r.is_included);
  const totalTR = included.reduce((s, r) => s + (r.tr || 0), 0);
  const totalCFM = included.reduce((s, r) => s + (r.cfm || 0), 0);
  const totalSqft = included.reduce((s, r) => s + (r.area_sqft || 0), 0);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Header />
      {processing && <ProcessingOverlay message={processingMsg} />}

      <main className="flex-1 max-w-screen-xl mx-auto w-full px-6 pt-20 pb-10">

        {/* Project header */}
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-gray-400 mb-1">
              <button onClick={() => navigate("/projects")} className="hover:text-blue-600 transition-colors">Projects</button>
              <span>/</span>
              <span className="text-gray-600">{project.project_name}</span>
            </div>
            <h1 className="text-xl font-bold text-gray-900">{project.project_name}</h1>
            <p className="text-gray-500 text-sm flex items-center gap-1 mt-0.5">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /></svg>
              {project.location}
            </p>
          </div>
          <div className="hidden sm:flex gap-3">
            <InfoBadge label="Total TR" value={totalTR.toFixed(2)} sub="Cooling load" color="blue" />
            <InfoBadge label="Total CFM" value={Math.round(totalCFM).toLocaleString()} sub="Supply air" color="purple" />
            <InfoBadge label="Floor Area" value={`${Math.round(totalSqft).toLocaleString()} ft²`} sub={`${included.length} rooms`} color="green" />
          </div>
        </div>

        {/* Step nav */}
        <div className="bg-white border border-slate-100 rounded-xl px-4 py-3 mb-5 shadow-sm">
          <StepNav current={step} maxStep={maxStep} onStepClick={setStep} />
        </div>

        {/* Step content */}
        <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6">

          {/* ── STEP 0: Project Details ─────────────────────────────────────── */}
          {step === 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-5">Project Details</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                {/* Left */}
                <div className="space-y-4">
                  {[
                    ["Project Name", project.project_name],
                    ["Location", project.location],
                    ["ASHRAE Zone", project.climate_info?.zone],
                    ["Created", fmt(project.created_at)],
                  ].map(([l, v]) => (
                    <div key={l}>
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-0.5">{l}</p>
                      <p className="text-gray-800 font-medium">{v || "—"}</p>
                    </div>
                  ))}
                </div>
                {/* Right */}
                <div className="space-y-4">
                  {[
                    ["Summer Design Temp", `${project.climate_info?.summer_temp || "—"}°C`],
                    ["Winter Design Temp", `${project.climate_info?.winter_temp || "—"}°C`],
                    ["Monsoon Design Temp", `${project.climate_info?.monsoon_temp || "—"}°C`],
                    ["Indoor Setpoint", "26°C (ASHRAE 55)"],
                  ].map(([l, v]) => (
                    <div key={l}>
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-0.5">{l}</p>
                      <p className="text-gray-800 font-medium">{v}</p>
                    </div>
                  ))}
                </div>
                <div className="md:col-span-2">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Description</p>
                  <p className="text-gray-700 bg-slate-50 rounded-xl p-3 text-sm leading-relaxed">{project.project_description || "—"}</p>
                </div>
              </div>

              {/* DXF ready banner
                <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-100 rounded-xl p-4 mb-6">
                  <span className="text-2xl">✅</span>
                  <div>
                    <p className="font-semibold text-emerald-800 text-sm">DXF file ready — 8 layers detected</p>
                    <p className="text-emerald-600 text-xs mt-0.5">office_block_a.dxf · 3,500 sqft floor plate · 10 spaces identified</p>
                  </div>
                </div> */}

              {project?.processing ? (
                <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-xl mb-6">
                  <p className="text-yellow-700 text-sm">
                    ⏳ Converting DWG → DXF... Please wait
                  </p>
                </div>

              ) : project?.dxf_file_path ? (   // ✅ FIX HERE

                <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl mb-6">

                  <p className="text-emerald-700 text-sm mb-3">
                    ✅ DXF Loaded — Rendered as CAD Preview
                  </p>

                  <DXFLayerView projectId={project.id} />

                </div>

              ) : (
                <div className="text-gray-400 text-sm">
                  No DXF available
                </div>
              )}
              {/* Calculation constants */}
              <div className="bg-slate-50 rounded-xl p-4 mb-6">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Calculation Parameters (Indian Tropical Conditions)</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                  {[
                    ["U-wall", `${CALC_CONSTANTS.U_WALL} W/m²K`],
                    ["U-glass", `${CALC_CONSTANTS.U_GLASS} W/m²K`],
                    ["ΔT Design", `${CALC_CONSTANTS.DT}°C`],
                    ["Ceiling H", `${CALC_CONSTANTS.H} m`],
                    ["Roof solar", `${CALC_CONSTANTS.Q_SOLAR_ROOF} W/m²`],
                    ["Per person", `${CALC_CONSTANTS.Q_PERSON} W`],
                    ["1 TR", `${CALC_CONSTANTS.TR_FACTOR} W`],
                  ].map(([l, v]) => (
                    <div key={l} className="bg-white rounded-lg p-2.5">
                      <p className="text-xs text-gray-400">{l}</p>
                      <p className="font-semibold text-gray-800">{v}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end">
                <button onClick={() => { setStep(1); setMaxStep(m => Math.max(m, 1)); }} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition-colors flex items-center gap-2">
                  Configure DXF Layers →
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 1: Layer Configuration ─────────────────────────────────── */}
          {step === 1 && (
            <LayerConfig
              layerConfig={project.layer_config}
              onRunDetection={handleLayerNext}
              onBack={() => setStep(0)}
            />
          )}

          {/* ── STEP 2: Room Detection ───────────────────────────────────────── */}
          {step === 2 && (
            <RoomDetection
              rooms={rooms}
              onToggleRoom={handleToggleRoom}
              onNext={handleRoomNext}
              onBack={() => setStep(1)}
            />
          )}

          {/* ── STEP 3: Heat Load ────────────────────────────────────────────── */}
          {step === 3 && (
            <HeatLoad rooms={rooms} onNext={handleHeatNext} onBack={() => setStep(2)} />
          )}

          {/* ── STEP 4: TR / CFM ─────────────────────────────────────────────── */}
          {step === 4 && (
            <TRCFMTable rooms={rooms} onNext={handleTRNext} onBack={() => setStep(3)} />
          )}

          {/* ── STEP 5: Duct Layout ──────────────────────────────────────────── */}
          {step === 5 && (
            <div>
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-lg font-semibold text-gray-800">Duct Layout</h2>
                  <p className="text-sm text-gray-500 mt-0.5">Supply air distribution — sized at 600 FPM · AHU-1 single-unit system</p>
                </div>
                <button onClick={() => setStep(4)} className="text-sm text-gray-500 hover:text-blue-600 transition-colors">← Back</button>
              </div>
              <DuctingView />
              <div className="flex justify-end mt-6">
                <button onClick={handleDuctNext} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition-colors">
                  Proceed to Export →
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 6: Export ───────────────────────────────────────────────── */}
          {step === 6 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-5">Export Report</h2>

              {/* Summary cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <InfoBadge label="Total TR" value={totalTR.toFixed(2)} sub="Heat load method" color="blue" />
                <InfoBadge label="Total CFM" value={Math.round(totalCFM).toLocaleString()} sub="Supply air" color="purple" />
                <InfoBadge label="Floor Area" value={`${Math.round(totalSqft).toLocaleString()} sqft`} sub={`${included.length} rooms`} color="green" />
                <InfoBadge label="Heat Load" value={`${(included.reduce((s, r) => s + (r.q_total_w || 0), 0) / 1000).toFixed(1)} kW`} sub="Total sensible+latent" color="orange" />
              </div>

              {/* Project metadata summary */}
              <div className="bg-slate-50 rounded-xl p-5 mb-6 grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                {[
                  ["Project", project.project_name],
                  ["Location", project.location],
                  ["Climate Zone", project.climate_info?.zone],
                  ["Rooms Analysed", `${included.length} of ${rooms.length}`],
                  ["Floor Area", `${Math.round(totalSqft).toLocaleString()} sqft`],
                  ["Report Date", new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })],
                ].map(([l, v]) => (
                  <div key={l}>
                    <p className="text-xs text-gray-400 mb-0.5">{l}</p>
                    <p className="font-semibold text-gray-800">{v}</p>
                  </div>
                ))}
              </div>

              {/* Key insight */}
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-6 text-sm">
                <p className="font-semibold text-blue-800 mb-1">Heat Load Analysis</p>
                <p className="text-blue-700">
                  Total calculated heat load: <strong>{(included.reduce((s, r) => s + (r.q_total_w || 0), 0) / 1000).toFixed(1)} kW</strong> across {included.length} rooms,
                  resulting in <strong>{totalTR.toFixed(2)} TR</strong> and <strong>{Math.round(totalCFM).toLocaleString()} CFM</strong> supply air.
                  Per-room analysis ensures each zone is correctly sized based on actual envelope, occupancy, and equipment loads.
                </p>
              </div>

              {/* Export buttons */}
              <div className="bg-slate-50 rounded-2xl p-5 mb-4">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Download Deliverables</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

                  {/* PDF */}
                  <button
                    onClick={() => exportToPDF(project, rooms)}
                    className="flex items-center gap-3 bg-white border border-slate-200 hover:border-red-300 hover:bg-red-50 px-5 py-4 rounded-xl font-medium text-sm transition-all shadow-sm group"
                  >
                    <div className="w-9 h-9 rounded-xl bg-red-100 group-hover:bg-red-200 flex items-center justify-center flex-shrink-0 transition-colors">
                      <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-gray-900">PDF Report</p>
                      <p className="text-xs text-gray-400 mt-0.5">Heat load + duct diagram</p>
                    </div>
                  </button>

                  {/* CSV */}
                  <button
                    onClick={() => exportToCSV(project, rooms)}
                    className="flex items-center gap-3 bg-white border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50 px-5 py-4 rounded-xl font-medium text-sm transition-all shadow-sm group"
                  >
                    <div className="w-9 h-9 rounded-xl bg-emerald-100 group-hover:bg-emerald-200 flex items-center justify-center flex-shrink-0 transition-colors">
                      <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-gray-900">Excel / CSV</p>
                      <p className="text-xs text-gray-400 mt-0.5">Full heat load schedule</p>
                    </div>
                  </button>

                  {/* DXF */}
                  <button
                    onClick={() => exportToDXF(project, rooms)}
                    className="flex items-center gap-3 bg-white border border-slate-200 hover:border-violet-300 hover:bg-violet-50 px-5 py-4 rounded-xl font-medium text-sm transition-all shadow-sm group"
                  >
                    <div className="w-9 h-9 rounded-xl bg-violet-100 group-hover:bg-violet-200 flex items-center justify-center flex-shrink-0 transition-colors">
                      <svg className="w-5 h-5 text-violet-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" /></svg>
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-gray-900">DXF / DWG</p>
                      <p className="text-xs text-gray-400 mt-0.5">Duct layout for AutoCAD</p>
                    </div>
                  </button>

                </div>

                <p className="text-xs text-gray-400 mt-3 text-center">
                  PDF includes duct layout diagram · DXF opens in AutoCAD, FreeCAD, LibreCAD (scale: 1 unit = 25 mm)
                </p>
              </div>

              <div className="flex items-center justify-between">
                <button onClick={() => setStep(5)} className="px-5 py-2.5 rounded-xl border border-slate-200 text-gray-600 text-sm hover:bg-slate-50 transition-colors">
                  ← Back to Duct Layout
                </button>
                <button
                  onClick={() => navigate("/dashboard")}
                  className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition-colors shadow-sm"
                >
                  Back to Dashboard →
                </button>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
