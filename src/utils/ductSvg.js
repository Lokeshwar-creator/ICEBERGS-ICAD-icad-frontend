// ductSvg.js — generates the HVAC duct layout SVG as a string.
// Used by DuctingView (rendered in UI) and by exportToPDF (static string).
// Single source of truth — update here, both places update automatically.

const SC  = "#BF3800";  // supply main
const SBR = "#E06010";  // supply branch
const RC  = "#0D47A1";  // return main
const RBR = "#1565C0";  // return branch
const OA  = "#424242";  // ODU-AHU

const TY    = 190;   // supply trunk Y
const RY    = 260;   // return trunk Y
const AHU_X = 30;
const ODU_X = -90;

export const DUCT_VIEWBOX = "-100 0 870 500";

const FP = [
  { id:"room-1",  x:0,   y:0,   w:180, h:148, name:"Reception Hall",  cfm:784,  area:26.5 },
  { id:"room-2",  x:180, y:0,   w:240, h:148, name:"Board Room",       cfm:1171, area:39.5 },
  { id:"room-3",  x:420, y:0,   w:165, h:148, name:"Meeting Room",     cfm:740,  area:22.8 },
  { id:"room-4",  x:585, y:0,   w:165, h:148, name:"Director Cabin",   cfm:579,  area:21.2 },
  { id:"room-5",  x:0,   y:148, w:95,  h:115, name:"Server Room",      cfm:945,  area:8.8,  high:true },
  { id:"room-6",  x:95,  y:148, w:140, h:115, name:"Pantry",           cfm:573,  area:13.0 },
  { id:"room-7",  x:235, y:148, w:255, h:195, name:"Conference Room",  cfm:927,  area:38.0 },
  { id:"room-8",  x:490, y:148, w:260, h:195, name:"Open Office A",    cfm:1995, area:63.2 },
  { id:"room-9",  x:0,   y:263, w:235, h:80,  name:"Corridor",         cfm:528,  area:19.5 },
  { id:"room-10", x:0,   y:343, w:750, h:87,  name:"Open Office B",    cfm:1661, area:63.2 },
];

export const DUCT_BRANCHES = [
  { roomId:"room-1",  stx:88,  ss:"150×150", rs:"100×150" },
  { roomId:"room-2",  stx:295, ss:"200×150", rs:"150×150" },
  { roomId:"room-3",  stx:497, ss:"150×150", rs:"100×150" },
  { roomId:"room-4",  stx:655, ss:"150×150", rs:"100×150" },
  { roomId:"room-5",  stx:42,  ss:"150×150", rs:"100×150", high:true },
  { roomId:"room-6",  stx:160, ss:"150×150", rs:"100×150" },
  { roomId:"room-7",  stx:355, ss:"180×150", rs:"125×150" },
  { roomId:"room-8",  stx:615, ss:"200×150", rs:"150×150" },
  { roomId:"room-10", stx:370, ss:"350×150", rs:"250×150" },
];

// ── SVG string helpers ────────────────────────────────────────────────────────

function svgArrow(x, y, dir, color, r = 5) {
  const pts = dir === "up"
    ? `${x},${y - r} ${x - r + 1},${y + 1} ${x + r - 1},${y + 1}`
    : `${x},${y + r} ${x - r + 1},${y - 1} ${x + r - 1},${y - 1}`;
  return `<polygon points="${pts}" fill="${color}"/>`;
}

function svgDiffuser(x, y, color, r = 4) {
  return `<rect x="${x-r}" y="${y-r}" width="${r*2}" height="${r*2}" rx="1"
    fill="${color}22" stroke="${color}" stroke-width="1.1"/>
  <line x1="${x-r+1}" y1="${y}" x2="${x+r-1}" y2="${y}" stroke="${color}" stroke-width="0.8"/>
  <line x1="${x}" y1="${y-r+1}" x2="${x}" y2="${y+r-1}" stroke="${color}" stroke-width="0.8"/>`;
}

function svgTag(x, y, label, color, anchor = "start") {
  const pad = 3;
  const w   = label.length * 5.2 + pad * 2;
  const rx  = anchor === "middle" ? x - w / 2 : x - pad;
  return `<rect x="${rx.toFixed(1)}" y="${y - 8}" width="${w.toFixed(1)}" height="11" rx="2"
    fill="white" stroke="${color}" stroke-width="0.7" opacity="0.95"/>
  <text x="${x}" y="${y}" text-anchor="${anchor}" font-size="6.5"
    font-family="monospace" fill="${color}" font-weight="700">${label}</text>`;
}

function svgRoomBranch(b) {
  const room = FP.find(r => r.id === b.roomId);
  if (!room) return "";

  const rtx         = b.stx + 22;
  const aboveTrunk  = room.y + room.h <= TY;
  const sEdgeY      = aboveTrunk ? room.y + room.h : room.y;
  const sArrowDir   = aboveTrunk ? "up" : "down";
  const belowReturn = room.y >= RY;
  const rEdgeY      = (room.y + room.h <= RY) ? room.y + room.h
                    : belowReturn               ? room.y
                    : room.y + room.h;
  const rArrowDir   = rEdgeY > RY ? "up" : "down";
  const sBarY       = aboveTrunk ? room.y + room.h - 22 : room.y + 22;
  const rBarY       = aboveTrunk ? room.y + 14           : room.y + room.h - 14;
  const nDiff       = Math.max(1, Math.round(room.w / 80));
  const dSpan       = (room.w - 20) / nDiff;
  const sLabelY     = aboveTrunk ? TY + 14 : TY - 14;
  const rLabelY     = rEdgeY > RY ? RY + 14 : RY - 14;
  const col         = b.high ? "#C0392B" : SBR;

  // info box
  const bx = Math.min(Math.max(room.x + room.w / 2 - 38, 2), 662);
  const by = Math.round((sBarY + rBarY) / 2) - 18;

  const diffs = Array.from({length: nDiff}, (_, i) => {
    const dx = room.x + 10 + dSpan * (i + 0.5);
    return svgDiffuser(dx, sBarY, col, 3.5) + svgDiffuser(dx, rBarY, RBR, 3.5);
  }).join("\n");

  return `
  <!-- ${room.name} -->
  <line x1="${b.stx}" y1="${TY}" x2="${b.stx}" y2="${sEdgeY}"
    stroke="${col}" stroke-width="3.5" stroke-linecap="round"/>
  <circle cx="${b.stx}" cy="${TY}" r="5" fill="${SC}" stroke="white" stroke-width="1.2"/>
  ${svgArrow(b.stx, sEdgeY + (sArrowDir === "down" ? 3 : -3), sArrowDir, col, 5)}
  ${svgTag(b.stx + 4, sLabelY, `S ${b.ss}`, col)}
  <line x1="${room.x+6}" y1="${sBarY}" x2="${room.x+room.w-6}" y2="${sBarY}"
    stroke="${col}" stroke-width="2" stroke-linecap="round" opacity="0.55"/>
  <line x1="${b.stx}" y1="${sEdgeY}" x2="${b.stx}" y2="${sBarY}"
    stroke="${col}" stroke-width="1.8" stroke-dasharray="3,2" stroke-linecap="round" opacity="0.6"/>

  <line x1="${rtx}" y1="${rEdgeY}" x2="${rtx}" y2="${RY}"
    stroke="${RBR}" stroke-width="3" stroke-linecap="round" stroke-dasharray="7,3"/>
  <circle cx="${rtx}" cy="${RY}" r="4.5" fill="${RC}" stroke="white" stroke-width="1.2"/>
  ${svgArrow(rtx, RY + (rArrowDir === "down" ? -5 : 5), rArrowDir === "down" ? "up" : "down", RBR, 4)}
  ${svgTag(rtx + 4, rLabelY, `R ${b.rs}`, RC)}
  <line x1="${room.x+6}" y1="${rBarY}" x2="${room.x+room.w-6}" y2="${rBarY}"
    stroke="${RBR}" stroke-width="2" stroke-dasharray="5,3" stroke-linecap="round" opacity="0.55"/>
  <line x1="${rtx}" y1="${rEdgeY}" x2="${rtx}" y2="${rBarY}"
    stroke="${RBR}" stroke-width="1.8" stroke-dasharray="3,2" stroke-linecap="round" opacity="0.6"/>

  ${diffs}

  <rect x="${bx}" y="${by}" width="76" height="36" rx="3"
    fill="white" stroke="${b.high ? "#C0392B" : "#00ACC1"}" stroke-width="1.3" opacity="0.96"/>
  <text x="${bx+38}" y="${by+10}" text-anchor="middle" font-size="6"
    fill="${b.high ? "#922B21" : "#006064"}" font-weight="700" font-family="sans-serif">${room.name}</text>
  <text x="${bx+38}" y="${by+19}" text-anchor="middle" font-size="5.5"
    fill="#0D47A1" font-family="monospace">${room.cfm} CFM · ${room.area} m²</text>
  <text x="${bx+38}" y="${by+28}" text-anchor="middle" font-size="5.5"
    fill="${SBR}" font-family="monospace">S ${b.ss}</text>
  <text x="${bx+38}" y="${by+34}" text-anchor="middle" font-size="5"
    fill="${RC}" font-family="monospace">R ${b.rs}</text>`;
}

// ── Main export ───────────────────────────────────────────────────────────────

export function buildDuctSVG(style = "") {
  const roomFills = FP.map(r =>
    `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}"
      fill="${r.high ? "#FFF0EE" : ["room-7","room-8","room-10"].includes(r.id) ? "#EAF4F1" : "#EFF2F7"}"
      stroke="#8896A8" stroke-width="1.4"/>`
  ).join("\n");

  const branches = DUCT_BRANCHES.map(svgRoomBranch).join("\n");

  return `<svg viewBox="${DUCT_VIEWBOX}" xmlns="http://www.w3.org/2000/svg"
    style="width:100%;background:#F8FAFC;${style}">
  <defs>
    <pattern id="dg" width="25" height="25" patternUnits="userSpaceOnUse">
      <path d="M 25 0 L 0 0 0 25" fill="none" stroke="#E8EDF2" stroke-width="0.5"/>
    </pattern>
  </defs>
  <rect x="-100" y="0" width="970" height="500" fill="url(#dg)"/>

  <!-- Floor plan -->
  ${roomFills}
  <rect x="0" y="0" width="750" height="430" fill="none" stroke="#4A5568" stroke-width="2.2"/>
  <g stroke="#8896A8" stroke-width="1.2" fill="none">
    <line x1="180" y1="0"   x2="180" y2="148"/>
    <line x1="420" y1="0"   x2="420" y2="148"/>
    <line x1="585" y1="0"   x2="585" y2="148"/>
    <line x1="0"   y1="148" x2="750" y2="148"/>
    <line x1="95"  y1="148" x2="95"  y2="343"/>
    <line x1="235" y1="148" x2="235" y2="430"/>
    <line x1="490" y1="148" x2="490" y2="343"/>
    <line x1="0"   y1="263" x2="235" y2="263"/>
    <line x1="0"   y1="343" x2="750" y2="343"/>
  </g>

  <!-- ODU -->
  <rect x="${ODU_X}" y="188" width="58" height="38" rx="4"
    fill="white" stroke="${OA}" stroke-width="1.8"/>
  <text x="${ODU_X+29}" y="202" text-anchor="middle" font-size="7.5"
    font-weight="700" fill="${OA}" font-family="monospace">ODU</text>
  <text x="${ODU_X+29}" y="212" text-anchor="middle" font-size="5.5"
    fill="#555" font-family="monospace">Outdoor Unit</text>
  <text x="${ODU_X+29}" y="221" text-anchor="middle" font-size="5.5"
    fill="#555" font-family="monospace">24.8 TR</text>
  <line x1="${ODU_X+58}" y1="207" x2="${AHU_X}" y2="207"
    stroke="${OA}" stroke-width="2.5" stroke-dasharray="5,3"/>
  <text x="${(ODU_X+58+AHU_X)/2}" y="203" text-anchor="middle"
    font-size="5.5" fill="${OA}" font-family="monospace">ODU-AHU</text>

  <!-- AHU -->
  <rect x="${AHU_X}" y="180" width="68" height="50" rx="4"
    fill="#EFF6FF" stroke="#1D4ED8" stroke-width="2"/>
  <text x="${AHU_X+34}" y="194" text-anchor="middle" font-size="8.5"
    font-weight="700" fill="#1D4ED8" font-family="monospace">AHU</text>
  <text x="${AHU_X+34}" y="204" text-anchor="middle" font-size="6"
    fill="#2563EB" font-family="monospace">9,903 CFM</text>
  <text x="${AHU_X+34}" y="213" text-anchor="middle" font-size="6"
    fill="#1D4ED8" font-family="monospace">500×200</text>
  <text x="${AHU_X+34}" y="222" text-anchor="middle" font-size="5.5"
    fill="#6B7280" font-family="monospace">24.8 TR</text>
  <text x="${AHU_X+34}" y="178" text-anchor="middle" font-size="5"
    fill="${SC}" font-family="monospace" font-weight="700">SUPPLY OUT →</text>
  <text x="${AHU_X+34}" y="237" text-anchor="middle" font-size="5"
    fill="${RC}" font-family="monospace" font-weight="700">← RETURN IN</text>

  <!-- Return main -->
  <line x1="${AHU_X+34}" y1="${RY}" x2="748" y2="${RY}"
    stroke="${RC}" stroke-width="7" stroke-dasharray="16,5" stroke-linecap="round" opacity="0.9"/>
  <line x1="${AHU_X+34}" y1="230" x2="${AHU_X+34}" y2="${RY}"
    stroke="${RC}" stroke-width="3" stroke-dasharray="6,3" stroke-linecap="round"/>
  ${svgTag(420, RY - 10, "RETURN MAIN  R 450×200  ← toward AHU", RC, "middle")}
  <polygon points="145,${RY-4} 130,${RY} 145,${RY+4}" fill="${RC}" opacity="0.8"/>
  <polygon points="80,${RY-4} 65,${RY} 80,${RY+4}"   fill="${RC}" opacity="0.8"/>

  <!-- Supply main -->
  <line x1="${AHU_X+68}" y1="${TY}" x2="748" y2="${TY}"
    stroke="${SC}" stroke-width="9" stroke-linecap="round"/>
  <line x1="${AHU_X+34}" y1="180" x2="${AHU_X+34}" y2="${TY}"
    stroke="${SC}" stroke-width="5" stroke-linecap="round"/>
  ${svgTag(400, TY - 12, "SUPPLY MAIN  S 500×200  9,903 CFM →", SC, "middle")}
  <polygon points="200,${TY-4} 215,${TY} 200,${TY+4}" fill="white" opacity="0.7"/>
  <polygon points="380,${TY-4} 395,${TY} 380,${TY+4}" fill="white" opacity="0.7"/>
  <polygon points="560,${TY-4} 575,${TY} 560,${TY+4}" fill="white" opacity="0.7"/>
  <polygon points="700,${TY-4} 715,${TY} 700,${TY+4}" fill="white" opacity="0.7"/>

  <!-- Per-room branches -->
  ${branches}

  <!-- Legend -->
  <rect x="630" y="4" width="128" height="108" rx="4"
    fill="white" stroke="#CBD5E1" stroke-width="1" opacity="0.97"/>
  <text x="694" y="16" text-anchor="middle" font-size="7.5"
    font-weight="700" fill="#1E293B" font-family="sans-serif">LEGEND</text>
  <line x1="638" y1="27" x2="662" y2="27" stroke="${SC}" stroke-width="5" stroke-linecap="round"/>
  <text x="668" y="30" font-size="7" fill="#374151" font-family="sans-serif">Supply main</text>
  <line x1="638" y1="40" x2="662" y2="40" stroke="${SBR}" stroke-width="3" stroke-linecap="round"/>
  <text x="668" y="43" font-size="7" fill="#374151" font-family="sans-serif">Supply branch</text>
  <line x1="638" y1="53" x2="662" y2="53" stroke="${RC}" stroke-width="5"
    stroke-dasharray="7,3" stroke-linecap="round"/>
  <text x="668" y="56" font-size="7" fill="#374151" font-family="sans-serif">Return main</text>
  <line x1="638" y1="66" x2="662" y2="66" stroke="${RBR}" stroke-width="3"
    stroke-dasharray="6,3" stroke-linecap="round"/>
  <text x="668" y="69" font-size="7" fill="#374151" font-family="sans-serif">Return branch</text>
  <line x1="638" y1="79" x2="662" y2="79" stroke="${OA}" stroke-width="2.5"
    stroke-dasharray="4,2" stroke-linecap="round"/>
  <text x="668" y="82" font-size="7" fill="#374151" font-family="sans-serif">ODU → AHU</text>
  ${svgDiffuser(649, 93, SBR, 4)}
  <text x="668" y="96" font-size="7" fill="#374151" font-family="sans-serif">Supply diffuser</text>
  ${svgDiffuser(649, 106, RBR, 4)}
  <text x="668" y="109" font-size="7" fill="#374151" font-family="sans-serif">Return grille</text>
</svg>`;
}
