// FloorPlanSVG — renders the office floor plan as a clean architectural SVG.
// Props:
//   rooms          — array of room objects (from mockData)
//   selectedRoomId — highlights this room
//   onRoomClick    — callback(room)
//   mode           — "rooms" | "neutral" (default "rooms")

import { FLOOR_PLAN_ROOMS } from "../data/mockData";

// Pastel fills for each room (index-based)
const ROOM_FILLS = [
  "#EFF6FF", // blue-50
  "#F0FDF4", // green-50
  "#FEF9C3", // yellow-50
  "#F3E8FF", // purple-50
  "#FEF2F2", // red-50
  "#FFFBEB", // amber-50
  "#E0F2FE", // sky-50
  "#ECFDF5", // emerald-50
  "#F8FAFC", // slate-50
  "#F5F3FF", // violet-50
];

const ROOM_STROKES = [
  "#93C5FD", "#6EE7B7", "#FDE68A", "#D8B4FE",
  "#FCA5A5", "#FCD34D", "#7DD3FC", "#6EE7B7",
  "#CBD5E1", "#C4B5FD",
];

// Door openings: [x, y, w, h, direction]
// direction: "h" = horizontal gap (in horizontal wall), "v" = vertical gap
const DOOR_OPENINGS = [
  // Reception ↔ Board Room (vertical wall at x=180)
  { x: 180, y: 68, size: 38, dir: "v", swing: "right" },
  // Board Room ↔ Meeting Room
  { x: 420, y: 60, size: 38, dir: "v", swing: "right" },
  // Meeting Room ↔ Director
  { x: 585, y: 60, size: 38, dir: "v", swing: "right" },
  // Reception → Corridor/Server (horizontal wall at y=148)
  { x: 70, y: 148, size: 40, dir: "h", swing: "down" },
  // Pantry → Corridor
  { x: 165, y: 148, size: 40, dir: "h", swing: "down" },
  // Corridor → Conference
  { x: 305, y: 343, size: 40, dir: "h", swing: "up" },
  // Corridor → Open B
  { x: 115, y: 343, size: 40, dir: "h", swing: "down" },
  // Conference ↔ Open A (vertical wall at x=490)
  { x: 490, y: 230, size: 40, dir: "v", swing: "right" },
  // Open B — main entry from south (bottom)
  { x: 360, y: 430, size: 48, dir: "h", swing: "up" },
  // Main entry — reception north
  { x: 80, y: 0, size: 44, dir: "h", swing: "down" },
];

// Windows (cyan strips on exterior walls)
const WINDOWS = [
  // North face (y≈0) — reception, board, meeting, director
  { x: 30,  y: 0, w: 60, h: 4, side: "north" },
  { x: 105, y: 0, w: 50, h: 4, side: "north" },
  { x: 215, y: 0, w: 70, h: 4, side: "north" },
  { x: 305, y: 0, w: 70, h: 4, side: "north" },
  { x: 380, y: 0, w: 28, h: 4, side: "north" },
  { x: 444, y: 0, w: 55, h: 4, side: "north" },
  { x: 517, y: 0, w: 44, h: 4, side: "north" },
  { x: 620, y: 0, w: 38, h: 4, side: "north" },
  { x: 688, y: 0, w: 38, h: 4, side: "north" },
  // East face (x=750) — open office A + director
  { x: 746, y: 20,  w: 4, h: 50, side: "east" },
  { x: 746, y: 90,  w: 4, h: 40, side: "east" },
  { x: 746, y: 175, w: 4, h: 60, side: "east" },
  { x: 746, y: 260, w: 4, h: 60, side: "east" },
  // South face (y=430) — open office B
  { x: 50,  y: 427, w: 55, h: 4, side: "south" },
  { x: 155, y: 427, w: 55, h: 4, side: "south" },
  { x: 260, y: 427, w: 55, h: 4, side: "south" },
  { x: 430, y: 427, w: 55, h: 4, side: "south" },
  { x: 535, y: 427, w: 55, h: 4, side: "south" },
  { x: 640, y: 427, w: 55, h: 4, side: "south" },
  // West face (x=0) — reception + corridor
  { x: 0, y: 30,  w: 4, h: 55, side: "west" },
  { x: 0, y: 105, w: 4, h: 30, side: "west" },
];

// Structural column positions
const COLUMNS = [
  [0, 0], [180, 0], [420, 0], [585, 0], [750, 0],
  [0, 148], [235, 148], [490, 148], [750, 148],
  [0, 343], [235, 343], [490, 343], [750, 343],
  [0, 430], [750, 430],
];

function DoorArc({ x, y, size, dir, swing }) {
  if (dir === "v") {
    // Vertical wall (wall runs up-down), door opens horizontally
    const x1 = x, y1 = y, x2 = x, y2 = y + size;
    const cx = x + (swing === "right" ? size : -size);
    const cy = y;
    return (
      <g stroke="#94A3B8" strokeWidth="1" fill="none">
        <line x1={x1} y1={y1} x2={x1} y2={y2} stroke="none" />
        <line x1={x} y1={y} x2={cx} y2={cy} strokeWidth="1" />
        <path d={`M ${x} ${y} A ${size} ${size} 0 0 ${swing === "right" ? 1 : 0} ${cx} ${y + size}`} strokeDasharray="3,2" />
      </g>
    );
  } else {
    // Horizontal wall, door opens vertically
    const dy = swing === "down" ? size : -size;
    return (
      <g stroke="#94A3B8" strokeWidth="1" fill="none">
        <line x1={x} y1={y} x2={x} y2={y + dy} strokeWidth="1" />
        <path d={`M ${x} ${y} A ${size} ${size} 0 0 ${swing === "down" ? 1 : 0} ${x + size} ${y}`} strokeDasharray="3,2" />
      </g>
    );
  }
}

export default function FloorPlanSVG({
  rooms = [],
  selectedRoomId = null,
  onRoomClick = () => {},
  mode = "rooms",
  showLabels = true,
}) {
  const roomById = Object.fromEntries(rooms.map(r => [r.id, r]));

  return (
    <div className="w-full">
      <svg
        viewBox="0 0 750 430"
        className="w-full h-auto border border-slate-200 rounded-xl bg-white shadow-sm"
        style={{ maxHeight: 480 }}
      >
        {/* Grid (very faint) */}
        <defs>
          <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
            <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#F1F5F9" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="750" height="430" fill="url(#grid)" />

        {/* Room fills */}
        {FLOOR_PLAN_ROOMS.map((fp, i) => {
          const room = roomById[fp.id];
          const isSelected = fp.id === selectedRoomId;
          const isExcluded = room && !room.is_included;

          let fill = mode === "rooms" ? ROOM_FILLS[i] : "#F8FAFC";
          if (isExcluded) fill = "#F1F5F9";
          if (isSelected) fill = "#DBEAFE";

          return (
            <rect
              key={fp.id}
              x={fp.x + 1} y={fp.y + 1}
              width={fp.w - 2} height={fp.h - 2}
              fill={fill}
              opacity={isExcluded ? 0.5 : 1}
              className="cursor-pointer transition-all duration-150"
              onClick={() => room && onRoomClick(room)}
            />
          );
        })}

        {/* Door openings (white gap over wall) */}
        {DOOR_OPENINGS.map((d, i) => (
          <rect
            key={i}
            x={d.dir === "v" ? d.x - 2 : d.x}
            y={d.dir === "h" ? d.y - 2 : d.y}
            width={d.dir === "v" ? 5 : d.size}
            height={d.dir === "h" ? 5 : d.size}
            fill="white"
          />
        ))}

        {/* Interior walls */}
        <g stroke="#94A3B8" strokeWidth="1.5" fill="none">
          <line x1="180" y1="0"   x2="180" y2="148" />
          <line x1="420" y1="0"   x2="420" y2="148" />
          <line x1="585" y1="0"   x2="585" y2="148" />
          <line x1="0"   y1="148" x2="235" y2="148" />
          <line x1="235" y1="148" x2="490" y2="148" />
          <line x1="490" y1="148" x2="750" y2="148" />
          <line x1="95"  y1="148" x2="95"  y2="343" />
          <line x1="235" y1="148" x2="235" y2="430" />
          <line x1="490" y1="148" x2="490" y2="343" />
          <line x1="0"   y1="263" x2="235" y2="263" />
          <line x1="0"   y1="343" x2="750" y2="343" />
        </g>

        {/* Door arcs */}
        {DOOR_OPENINGS.map((d, i) => (
          <DoorArc key={i} {...d} />
        ))}

        {/* Windows */}
        {WINDOWS.map((w, i) => (
          <rect key={i} x={w.x} y={w.y} width={w.w} height={w.h} fill="#67E8F9" opacity="0.8" rx="1" />
        ))}

        {/* Outer boundary */}
        <rect x="0" y="0" width="750" height="430" fill="none" stroke="#475569" strokeWidth="3" />

        {/* Structural columns */}
        {COLUMNS.map(([cx, cy], i) => (
          <rect key={i} x={cx - 4} y={cy - 4} width="8" height="8" fill="#1E3A5F" opacity="0.7" />
        ))}

        {/* Selected highlight ring */}
        {selectedRoomId && (() => {
          const fp = FLOOR_PLAN_ROOMS.find(r => r.id === selectedRoomId);
          if (!fp) return null;
          return (
            <rect
              x={fp.x} y={fp.y} width={fp.w} height={fp.h}
              fill="none" stroke="#2563EB" strokeWidth="2.5"
              strokeDasharray="6,3"
            />
          );
        })()}

        {/* Room labels */}
        {showLabels && FLOOR_PLAN_ROOMS.map((fp, i) => {
          const room = roomById[fp.id];
          const cx = fp.x + fp.w / 2;
          const cy = fp.y + fp.h / 2;
          const name = room?.name || "";
          const area = room ? `${room.area_sqft} sqft` : "";
          const isSelected = fp.id === selectedRoomId;
          const isExcluded = room && !room.is_included;
          const fontSize = fp.w < 110 ? 7 : 8.5;

          // Split long names
          const words = name.split(" ");
          const line1 = words.slice(0, 2).join(" ");
          const line2 = words.slice(2).join(" ");

          return (
            <g key={fp.id} className="pointer-events-none">
              <text
                x={cx} y={line2 ? cy - 9 : cy - 5}
                textAnchor="middle"
                fontSize={fontSize}
                fontWeight={isSelected ? "700" : "600"}
                fill={isExcluded ? "#9CA3AF" : isSelected ? "#1D4ED8" : "#374151"}
              >
                {line1}
              </text>
              {line2 && (
                <text x={cx} y={cy + 1} textAnchor="middle" fontSize={fontSize} fontWeight={isSelected ? "700" : "600"} fill={isExcluded ? "#9CA3AF" : isSelected ? "#1D4ED8" : "#374151"}>
                  {line2}
                </text>
              )}
              <text x={cx} y={line2 ? cy + 12 : cy + 8} textAnchor="middle" fontSize={7} fill={isExcluded ? "#D1D5DB" : "#6B7280"}>
                {area}
              </text>
              {isExcluded && (
                <text x={cx} y={cy + 20} textAnchor="middle" fontSize={6.5} fill="#EF4444">excluded</text>
              )}
            </g>
          );
        })}

        {/* North indicator */}
        <g transform="translate(720,20)">
          <circle cx="0" cy="0" r="12" fill="white" stroke="#CBD5E1" strokeWidth="1" />
          <text x="0" y="4" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#374151">N</text>
          <path d="M 0 -10 L 3 -2 L 0 0 L -3 -2 Z" fill="#2563EB" />
        </g>

        {/* Scale bar */}
        <g transform="translate(20,412)">
          <line x1="0" y1="0" x2="84" y2="0" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="0" y1="-4" x2="0" y2="4" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="84" y1="-4" x2="84" y2="4" stroke="#94A3B8" strokeWidth="1.5" />
          <text x="42" y="-6" textAnchor="middle" fontSize="7" fill="#6B7280">3m</text>
        </g>
      </svg>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-2 text-xs text-gray-500 flex-wrap px-1">
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm border border-slate-300 bg-blue-50 inline-block"></span> Rooms</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-1.5 bg-cyan-400 inline-block rounded"></span> Glazing</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-slate-700 opacity-70 inline-block"></span> Columns</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 border-b border-dashed border-slate-400 inline-block"></span> Door swing</span>
        <span className="ml-auto text-gray-400 text-[10px]">Floor Plan · Block A · Not to scale</span>
      </div>
    </div>
  );
}
