export default function FloorPlanSVG({
  rooms = [],
  selectedRoomId = null,
  onRoomClick = () => { },
  showLabels = true,
}) {

  if (!rooms.length) {
    return (
      <div className="w-full h-[500px] flex items-center justify-center border rounded-xl bg-gray-50 text-gray-400">
        No rooms detected
      </div>
    );
  }

  // 🔥 Collect all polygon coordinates
  let allX = [];
  let allY = [];

  rooms.forEach(room => {

    if (!room.polygon?.length) return;

    room.polygon.forEach(p => {
      allX.push(p.x);
      allY.push(p.y);
    });

  });

  const minX = Math.min(...allX);
  const maxX = Math.max(...allX);

  const minY = Math.min(...allY);
  const maxY = Math.max(...allY);

  const width = maxX - minX;
  const height = maxY - minY;

  const viewWidth = 1000;
  const viewHeight = 700;

  const scale = Math.min(
    viewWidth / width,
    viewHeight / height
  ) * 0.9;

  const offsetX =
    (viewWidth - width * scale) / 2;

  const offsetY =
    (viewHeight - height * scale) / 2;

  const colors = [
    "#DBEAFE",
    "#DCFCE7",
    "#FEF3C7",
    "#F3E8FF",
    "#FCE7F3",
    "#E0F2FE",
    "#FAF5FF",
    "#ECFCCB",
    "#FEE2E2",
    "#E2E8F0",
  ];

  return (
    <div className="w-full">

      <svg
        viewBox={`0 0 ${viewWidth} ${viewHeight}`}
        className="w-full h-auto border border-slate-200 rounded-xl bg-white shadow-sm"
        style={{ maxHeight: 700 }}
      >

        {/* 🔥 Background grid */}
        <defs>
          <pattern
            id="grid"
            width="30"
            height="30"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 30 0 L 0 0 0 30"
              fill="none"
              stroke="#F1F5F9"
              strokeWidth="0.5"
            />
          </pattern>
        </defs>

        <rect
          width={viewWidth}
          height={viewHeight}
          fill="url(#grid)"
        />

        {/* 🔥 Room polygons */}
        {rooms.map((room, i) => {

          if (!room.polygon?.length)
            return null;

          const isSelected =
            room.id === selectedRoomId;

          const fill =
            !room.is_included
              ? "#E5E7EB"
              : isSelected
                ? "#93C5FD"
                : colors[i % colors.length];

          // 🔥 Convert polygon points to SVG coordinates
          const points = room.polygon.map(p => {

            const x =
              (p.x - minX) * scale + offsetX;

            const y =
              viewHeight -
              (
                (p.y - minY) * scale + offsetY
              );

            return `${x},${y}`;

          }).join(" ");

          // 🔥 Polygon center for labels
          const centerX =
            room.polygon.reduce((a, p) => a + p.x, 0)
            / room.polygon.length;

          const centerY =
            room.polygon.reduce((a, p) => a + p.y, 0)
            / room.polygon.length;

          const labelX =
            (centerX - minX) * scale + offsetX;

          const labelY =
            viewHeight -
            (
              (centerY - minY) * scale + offsetY
            );

          return (
            <g key={room.id}>

              {/* 🔥 Room shape */}
              <polygon
                points={points}
                fill={fill}
                stroke={
                  isSelected
                    ? "#2563EB"
                    : "#475569"
                }
                strokeWidth={isSelected ? 3 : 1.2}
                className="cursor-pointer transition-all duration-150"
                opacity={room.is_included ? 1 : 0.45}
                onClick={() => onRoomClick(room)}
              />

              {/* 🔥 Room labels */}
              {showLabels && (
                <>
                  <text
                    x={labelX}
                    y={labelY}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="700"
                    fill="#111827"
                  >
                    {room.name}
                  </text>

                  <text
                    x={labelX}
                    y={labelY + 16}
                    textAnchor="middle"
                    fontSize="10"
                    fill="#6B7280"
                  >
                    {Math.round(room.area_sqft || 0)} sqft
                  </text>

                  {!room.is_included && (
                    <text
                      x={labelX}
                      y={labelY + 30}
                      textAnchor="middle"
                      fontSize="9"
                      fill="#EF4444"
                    >
                      Excluded
                    </text>
                  )}
                </>
              )}

            </g>
          );

        })}

      </svg>

      {/* 🔥 Legend */}
      <div className="flex flex-wrap gap-4 text-xs text-gray-500 mt-3 px-1">

        <span className="flex items-center gap-2">
          <span className="w-3 h-3 bg-blue-200 rounded-sm"></span>
          Included Rooms
        </span>

        <span className="flex items-center gap-2">
          <span className="w-3 h-3 bg-gray-300 rounded-sm"></span>
          Excluded Rooms
        </span>

        <span className="ml-auto text-gray-400 text-[10px]">
          AI Room Detection · DXF Geometry
        </span>

      </div>

    </div>
  );
}