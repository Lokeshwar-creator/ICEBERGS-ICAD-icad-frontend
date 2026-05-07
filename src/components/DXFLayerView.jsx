// // // DXFLayerView — mimics a real DXF/CAD file display with colored layers.
// // // Visible layers can be toggled via the `visibleLayers` prop.
// // // Props:
// // //   visibleLayers — Set of layer names to show (default: all)
// // //   highlightLayer — single layer name to emphasize

// // export default function DXFLayerView({ visibleLayers = null, highlightLayer = null }) {
// //   const show = (layer) => !visibleLayers || visibleLayers.has(layer);
// //   const dim = (layer) => highlightLayer && highlightLayer !== layer ? 0.15 : 1;

// //   return (
// //     <div className="w-full">
// //       <svg
// //         viewBox="0 0 750 430"
// //         className="w-full h-auto border border-slate-200 rounded-xl bg-white shadow-sm"
// //         style={{ maxHeight: 480 }}
// //       >
// //         {/* Faint grid (A-GRID layer) */}
// //         {show("A-GRID") && (
// //           <g opacity={dim("A-GRID") * 0.5} stroke="#E2E8F0" strokeWidth="0.5" strokeDasharray="4,4">
// //             {[150, 300, 450, 600].map(x => <line key={x} x1={x} y1="0" x2={x} y2="430" />)}
// //             {[107, 215, 322, 430].map(y => <line key={y} x1="0" y1={y} x2="750" y2={y} />)}
// //             {/* Grid labels */}
// //             {["A","B","C","D"].map((l, i) => (
// //               <text key={l} x={i * 150 + 75} y="14" textAnchor="middle" fontSize="9" fill="#94A3B8">{l}</text>
// //             ))}
// //             {[1,2,3,4].map((n, i) => (
// //               <text key={n} x="8" y={i * 107 + 60} textAnchor="middle" fontSize="9" fill="#94A3B8">{n}</text>
// //             ))}
// //           </g>
// //         )}

// //         {/* Dimension strings (A-DIMS layer) */}
// //         {show("A-DIMS") && (
// //           <g opacity={dim("A-DIMS")} stroke="#94A3B8" strokeWidth="0.8" fill="#6B7280" fontSize="7">
// //             {/* Overall width */}
// //             <line x1="0" y1="445" x2="750" y2="445" />
// //             <line x1="0" y1="440" x2="0" y2="450" />
// //             <line x1="750" y1="440" x2="750" y2="450" />
// //             <text x="375" y="458" textAnchor="middle" fontSize="8" fill="#6B7280">26.8 m</text>
// //             {/* Overall height */}
// //             <line x1="-15" y1="0" x2="-15" y2="430" />
// //             <line x1="-20" y1="0" x2="-10" y2="0" />
// //             <line x1="-20" y1="430" x2="-10" y2="430" />
// //             <text x="-25" y="220" textAnchor="middle" fontSize="8" fill="#6B7280" transform="rotate(-90,-25,220)">15.4 m</text>
// //             {/* Room widths */}
// //             <text x="90"  y="420" textAnchor="middle" fontSize="7" fill="#94A3B8">6.4m</text>
// //             <text x="300" y="420" textAnchor="middle" fontSize="7" fill="#94A3B8">8.6m</text>
// //             <text x="502" y="420" textAnchor="middle" fontSize="7" fill="#94A3B8">5.9m</text>
// //             <text x="667" y="420" textAnchor="middle" fontSize="7" fill="#94A3B8">5.9m</text>
// //           </g>
// //         )}

// //         {/* A-WALL layer — structural walls (dark blue) */}
// //         {show("A-WALL") && (
// //           <g opacity={dim("A-WALL")} stroke="#1E3A8A" strokeWidth="2.5" fill="none">
// //             {/* Outer boundary */}
// //             <rect x="0" y="0" width="750" height="430" />
// //             {/* Interior walls */}
// //             <line x1="180" y1="0"   x2="180" y2="148" />
// //             <line x1="420" y1="0"   x2="420" y2="148" />
// //             <line x1="585" y1="0"   x2="585" y2="148" />
// //             <line x1="0"   y1="148" x2="750" y2="148" />
// //             <line x1="95"  y1="148" x2="95"  y2="343" />
// //             <line x1="235" y1="148" x2="235" y2="430" />
// //             <line x1="490" y1="148" x2="490" y2="343" />
// //             <line x1="0"   y1="263" x2="235" y2="263" />
// //             <line x1="0"   y1="343" x2="750" y2="343" />
// //           </g>
// //         )}

// //         {/* A-COLS layer — columns (purple-blue filled squares) */}
// //         {show("A-COLS") && (
// //           <g opacity={dim("A-COLS")}>
// //             {[
// //               [0,0],[180,0],[420,0],[585,0],[750,0],
// //               [0,148],[235,148],[490,148],[750,148],
// //               [0,263],[235,263],[490,263],[750,263],
// //               [0,343],[235,343],[490,343],[750,343],
// //               [0,430],[750,430],
// //             ].map(([cx,cy],i) => (
// //               <rect key={i} x={cx-5} y={cy-5} width="10" height="10" fill="#3730A3" />
// //             ))}
// //           </g>
// //         )}

// //         {/* A-GLAZ layer — glazing / windows (cyan) */}
// //         {show("A-GLAZ") && (
// //           <g opacity={dim("A-GLAZ")}>
// //             {/* North face windows */}
// //             {[30,105,215,305,380,444,517,620,688].map((x,i) => (
// //               <rect key={i} x={x} y={-1} width={i%2===0?60:50} height={6} fill="#06B6D4" />
// //             ))}
// //             {/* East face */}
// //             {[20,90,175,260].map((y,i) => (
// //               <rect key={i} x={745} y={y} width={6} height={i<2?50:60} fill="#06B6D4" />
// //             ))}
// //             {/* South face */}
// //             {[50,155,260,430,535,640].map((x,i) => (
// //               <rect key={i} x={x} y={426} width={55} height={6} fill="#06B6D4" />
// //             ))}
// //             {/* West face */}
// //             <rect x={-1} y={30} width={6} height={55} fill="#06B6D4" />
// //             <rect x={-1} y={105} width={6} height={30} fill="#06B6D4" />
// //           </g>
// //         )}

// //         {/* A-DOOR layer — doors (green arcs) */}
// //         {show("A-DOOR") && (
// //           <g opacity={dim("A-DOOR")} stroke="#059669" strokeWidth="1" fill="none">
// //             {/* Door gaps (white rectangles first) */}
// //             <rect x="178" y="68" width="5" height="38" fill="white" />
// //             <rect x="418" y="55" width="5" height="38" fill="white" />
// //             <rect x="583" y="55" width="5" height="38" fill="white" />
// //             <rect x="55"  y="146" width="38" height="5" fill="white" />
// //             <rect x="150" y="146" width="38" height="5" fill="white" />
// //             <rect x="290" y="341" width="38" height="5" fill="white" />
// //             <rect x="100" y="341" width="38" height="5" fill="white" />
// //             <rect x="488" y="225" width="5" height="38" fill="white" />
// //             <rect x="340" y="428" width="44" height="5" fill="white" />
// //             <rect x="62"  y="-2" width="44" height="5" fill="white" />
// //             {/* Door panels */}
// //             <line x1="180" y1="68" x2="180" y2="106" strokeDasharray="none" />
// //             <path d="M 180 68 A 38 38 0 0 1 142 106" />
// //             <line x1="420" y1="55" x2="420" y2="93" />
// //             <path d="M 420 55 A 38 38 0 0 1 382 93" />
// //             <line x1="585" y1="55" x2="585" y2="93" />
// //             <path d="M 585 55 A 38 38 0 0 1 547 93" />
// //             <line x1="55" y1="148" x2="93" y2="148" />
// //             <path d="M 55 148 A 38 38 0 0 0 93 110" />
// //             <line x1="150" y1="148" x2="188" y2="148" />
// //             <path d="M 150 148 A 38 38 0 0 0 188 110" />
// //             <line x1="290" y1="343" x2="328" y2="343" />
// //             <path d="M 290 343 A 38 38 0 0 1 328 381" />
// //             <line x1="100" y1="343" x2="138" y2="343" />
// //             <path d="M 100 343 A 38 38 0 0 1 138 381" />
// //             <line x1="490" y1="225" x2="490" y2="263" />
// //             <path d="M 490 225 A 38 38 0 0 0 452 263" />
// //             <line x1="62" y1="0" x2="62" y2="38" />
// //             <path d="M 62 0 A 44 44 0 0 0 106 0" strokeDasharray="3,2" />
// //           </g>
// //         )}

// //         {/* A-FURN layer — furniture (orange outlines) */}
// //         {show("A-FURN") && (
// //           <g opacity={dim("A-FURN")} stroke="#D97706" strokeWidth="1" fill="#FEF3C7" fillOpacity="0.5">
// //             {/* Board Room — conference table */}
// //             <rect x="215" y="40" width="150" height="80" rx="8" />
// //             {[230,250,270,290,310,340].map((x,i) => (
// //               <rect key={i} x={x} y={i<3?22:130} width="16" height="10" rx="2" fill="#D97706" fillOpacity="0.4" stroke="#D97706" />
// //             ))}
// //             {/* Conference Room — oval table */}
// //             <ellipse cx="362" cy="245" rx="85" ry="60" />
// //             {[240,262,284,306,328,350,372,394,416,438,460].map((x,i) => (
// //               <rect key={i} x={x} y={i<6?175:305} width="14" height="10" rx="2" fill="#D97706" fillOpacity="0.4" stroke="#D97706" />
// //             ))}
// //             {/* Reception — front desk */}
// //             <rect x="15" y="60" width="100" height="25" rx="3" />
// //             <rect x="15" y="90" width="40" height="45" rx="3" />
// //             {/* Director — desk */}
// //             <rect x="610" y="30" width="100" height="50" rx="3" />
// //             <rect x="610" y="85" width="50" height="50" rx="3" />
// //             {/* Meeting Room — small table */}
// //             <ellipse cx="502" cy="74" rx="45" ry="28" />
// //             {/* Open Office A — workstations grid */}
// //             {[510,550,590,630,670,710].map(x =>
// //               [165,195,225,255,285].map(y => (
// //                 <rect key={`${x}-${y}`} x={x} y={y} width="28" height="22" rx="2" strokeWidth="0.8" />
// //               ))
// //             )}
// //             {/* Open Office B — workstations grid */}
// //             {[20,80,140,200,260,330,400,470,540,610,670].map(x =>
// //               [360,395].map(y => (
// //                 <rect key={`${x}-${y}`} x={x} y={y} width="45" height="26" rx="2" strokeWidth="0.8" />
// //               ))
// //             )}
// //             {/* Server Room — server racks */}
// //             {[10,30,50,70].map((x,i) => (
// //               <rect key={i} x={x} y={162} width="16" height="105" rx="2" fill="#FCA5A5" fillOpacity="0.5" stroke="#DC2626" />
// //             ))}
// //             {/* Pantry — counters */}
// //             <rect x="100" y="155" width="130" height="18" rx="2" />
// //             <rect x="100" y="238" width="130" height="18" rx="2" />
// //             <circle cx="130" cy="215" r="12" fill="none" stroke="#D97706" />
// //             <circle cx="165" cy="215" r="12" fill="none" stroke="#D97706" />
// //           </g>
// //         )}

// //         {/* A-ANNO layer — room labels (gray text) */}
// //         {show("A-ANNO") && (
// //           <g opacity={dim("A-ANNO")}>
// //             {[
// //               ["Reception Hall",   "285 sqft",  90,  85],
// //               ["Board Room",       "425 sqft", 300,  80],
// //               ["Meeting Room",     "245 sqft", 502,  80],
// //               ["Director's Cabin", "195 sqft", 668,  80],
// //               ["Server Room",      "125 sqft",  47, 215],
// //               ["Pantry",           "165 sqft", 165, 215],
// //               ["Conference Room",  "350 sqft", 362, 255],
// //               ["Open Office A",    "820 sqft", 620, 255],
// //               ["Corridor",         "210 sqft", 117, 310],
// //               ["Open Office B",    "680 sqft", 375, 392],
// //             ].map(([name, area, x, y]) => (
// //               <g key={name} fill="#475569" textAnchor="middle">
// //                 <text x={x} y={y}   fontSize="8.5" fontWeight="600">{name}</text>
// //                 <text x={x} y={y+11} fontSize="7.5" fill="#6B7280">{area}</text>
// //               </g>
// //             ))}
// //           </g>
// //         )}

// //         {/* Outer boundary (on top) */}
// //         <rect x="0" y="0" width="750" height="430" fill="none" stroke="#1E3A8A" strokeWidth="3" />
// //       </svg>

// //       {/* Layer legend */}
// //       <div className="flex flex-wrap gap-x-5 gap-y-1.5 mt-3 text-xs px-1">
// //         {[
// //           { id: "A-WALL",  color: "#1E3A8A", label: "A-WALL — Walls",       type: "line"  },
// //           { id: "A-GLAZ",  color: "#06B6D4", label: "A-GLAZ — Glazing",     type: "rect"  },
// //           { id: "A-DOOR",  color: "#059669", label: "A-DOOR — Doors",       type: "arc"   },
// //           { id: "A-FURN",  color: "#D97706", label: "A-FURN — Furniture",   type: "rect"  },
// //           { id: "A-COLS",  color: "#3730A3", label: "A-COLS — Columns",     type: "sq"    },
// //           { id: "A-ANNO",  color: "#475569", label: "A-ANNO — Annotations", type: "text"  },
// //           { id: "A-DIMS",  color: "#94A3B8", label: "A-DIMS — Dimensions",  type: "line"  },
// //           { id: "A-GRID",  color: "#CBD5E1", label: "A-GRID — Grid",        type: "dash"  },
// //         ].map(({ id, color, label }) => {
// //           const isHighlighted = highlightLayer === id;
// //           const isVisible = !visibleLayers || visibleLayers.has(id);
// //           return (
// //             <span key={id} className={`flex items-center gap-1.5 ${!isVisible ? "opacity-30" : isHighlighted ? "font-semibold" : ""}`}>
// //               <span style={{ background: color }} className="w-3 h-3 rounded-sm inline-block flex-shrink-0" />
// //               <span className="text-gray-600">{label}</span>
// //             </span>
// //           );
// //         })}
// //       </div>
// //     </div>
// //   );
// // }

// import { useEffect, useRef } from "react";
// import api from "../api/client";

// export default function DXFLayerView({
//   projectId,
//   visibleLayers = [],
//   highlightLayer = null,
// }) {

//   const canvasRef = useRef(null);

//   useEffect(() => {

//     if (!projectId) return;

//     const loadGeometry = async () => {

//       try {

//         const res = await api.get(
//           `/projects/${projectId}/geometry`
//         );

//         let entities = res.data.entities || [];
//         const texts = res.data.texts || [];

//         // 🔥 Filter visible layers
//         if (visibleLayers.length > 0) {

//           entities = entities.filter(entity =>
//             visibleLayers.includes(entity.layer)
//           );

//         }

//         const canvas = canvasRef.current;

//         const ctx = canvas.getContext("2d");

//         ctx.clearRect(
//           0,
//           0,
//           canvas.width,
//           canvas.height
//         );

//         if (!entities.length) {

//           console.warn("No visible geometry");

//           return;
//         }

//         // 🔥 Compute bounds
//         let minX = Infinity;
//         let minY = Infinity;
//         let maxX = -Infinity;
//         let maxY = -Infinity;

//         entities.forEach(entity => {

//           if (!entity.vertices) return;

//           entity.vertices.forEach(v => {

//             minX = Math.min(minX, v.x);
//             minY = Math.min(minY, v.y);

//             maxX = Math.max(maxX, v.x);
//             maxY = Math.max(maxY, v.y);

//           });

//         });

//         const width = maxX - minX;
//         const height = maxY - minY;

//         if (!width || !height) {

//           console.warn("Invalid geometry bounds");

//           return;
//         }

//         // 🔥 Auto scale
//         const scale = Math.min(
//           canvas.width / width,
//           canvas.height / height
//         ) * 0.9;

//         // 🔥 Centering
//         const offsetX =
//           (canvas.width - width * scale) / 2;

//         const offsetY =
//           (canvas.height - height * scale) / 2;

//         // 🔥 Draw entities
//         entities.forEach(entity => {

//           if (
//             !entity.vertices ||
//             entity.vertices.length < 2
//           ) return;

//           ctx.beginPath();

//           entity.vertices.forEach((v, i) => {

//             const x =
//               (v.x - minX) * scale + offsetX;

//             // 🔥 Flip Y-axis
//             const y =
//               canvas.height -
//               (
//                 (v.y - minY) * scale + offsetY
//               );

//             if (i === 0) {

//               ctx.moveTo(x, y);

//             } else {

//               ctx.lineTo(x, y);

//             }

//           });

//           // 🔥 Highlight selected layer
//           if (
//             highlightLayer &&
//             entity.layer === highlightLayer
//           ) {

//             ctx.strokeStyle = "#EF4444";
//             ctx.lineWidth = 2;

//           }

//           // 🔥 Glass layers
//           else if (
//             entity.layer &&
//             entity.layer.toLowerCase().includes("glass")
//           ) {

//             ctx.strokeStyle = "#06B6D4";
//             ctx.lineWidth = 1;

//           }

//           // 🔥 Wall layers
//           else if (
//             entity.layer &&
//             entity.layer.toLowerCase().includes("wall")
//           ) {

//             ctx.strokeStyle = "#111827";
//             ctx.lineWidth = 1;

//           }

//           // 🔥 Other layers
//           else {

//             ctx.strokeStyle = "#6B7280";
//             ctx.lineWidth = 1;

//           }

//           ctx.stroke();

//         });



//         // 🔥 ADD THIS EXACTLY HERE
// ctx.save();

// ctx.scale(1, -1);

// ctx.font = "10px Arial";

// ctx.fillStyle = "#DC2626";

// texts.forEach(t => {

//   const x =
//     (t.x - minX) * scale + offsetX;

//   const y =
//     -(
//       canvas.height -
//       (
//         (t.y - minY) * scale + offsetY
//       )
//     );

//   ctx.fillText(
//     t.text,
//     x,
//     y
//   );

// });

// ctx.restore();

//       } 
//       catch (err) {

//         console.error(
//           "Geometry render error:",
//           err
//         );

//       }

//     };

//     loadGeometry();

//   }, [
//     projectId,
//     visibleLayers,
//     highlightLayer
//   ]);

//   return (
//     <canvas
//       ref={canvasRef}
//       width={900}
//       height={600}
//       style={{
//         border: "1px solid #ccc",
//         background: "white",
//         borderRadius: "10px",
//         width: "100%",
//       }}
//     />
//   );
// } 

import { useEffect, useRef } from "react";
import api from "../api/client";

export default function DXFLayerView({
  projectId,
  visibleLayers = new Set(),
  highlightLayer = null,
}) {

  const canvasRef = useRef(null);

  useEffect(() => {

    if (!projectId) return;

    const loadGeometry = async () => {

      try {

        const res = await api.get(
          `/projects/${projectId}/geometry`
        );

        let entities = res.data.entities || [];

        // 🔥 Filter visible layers
        if (visibleLayers.size > 0) {

          entities = entities.filter(entity =>
            visibleLayers.has(entity.layer)
          );

        }

        const canvas = canvasRef.current;

        if (!canvas) return;

        const ctx = canvas.getContext("2d");

        // 🔥 Clear canvas
        ctx.clearRect(
          0,
          0,
          canvas.width,
          canvas.height
        );

        if (!entities.length) {

          console.warn("No visible geometry");

          return;
        }

        // 🔥 Compute drawing bounds
        let minX = Infinity;
        let minY = Infinity;

        let maxX = -Infinity;
        let maxY = -Infinity;

        entities.forEach(entity => {

          if (!entity.vertices) return;

          entity.vertices.forEach(v => {

            minX = Math.min(minX, v.x);
            minY = Math.min(minY, v.y);

            maxX = Math.max(maxX, v.x);
            maxY = Math.max(maxY, v.y);

          });

        });

        const width = maxX - minX;
        const height = maxY - minY;

        if (!width || !height) {

          console.warn("Invalid geometry bounds");

          return;
        }

        // 🔥 Auto scale to fit canvas
        const scale = Math.min(
          canvas.width / width,
          canvas.height / height
        ) * 0.95;

        // 🔥 Center drawing
        const offsetX =
          (canvas.width - width * scale) / 2;

        const offsetY =
          (canvas.height - height * scale) / 2;

        // 🔥 Background
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(
          0,
          0,
          canvas.width,
          canvas.height
        );

        // 🔥 Optional CAD grid
        ctx.strokeStyle = "#F1F5F9";
        ctx.lineWidth = 0.5;

        for (let gx = 0; gx < canvas.width; gx += 40) {

          ctx.beginPath();

          ctx.moveTo(gx, 0);
          ctx.lineTo(gx, canvas.height);

          ctx.stroke();

        }

        for (let gy = 0; gy < canvas.height; gy += 40) {

          ctx.beginPath();

          ctx.moveTo(0, gy);
          ctx.lineTo(canvas.width, gy);

          ctx.stroke();

        }

        // 🔥 Draw geometry
        entities.forEach(entity => {

          if (
            !entity.vertices ||
            entity.vertices.length < 2
          ) return;

          ctx.beginPath();

          entity.vertices.forEach((v, i) => {

            const x =
              (v.x - minX) * scale + offsetX;

            // 🔥 Flip Y-axis
            const y =
              canvas.height -
              (
                (v.y - minY) * scale + offsetY
              );

            if (i === 0) {

              ctx.moveTo(x, y);

            } else {

              ctx.lineTo(x, y);

            }

          });

          // 🔥 Highlight selected layer
          if (
            highlightLayer &&
            entity.layer === highlightLayer
          ) {

            ctx.strokeStyle = "#EF4444";
            ctx.lineWidth = 2.2;

          }

          // 🔥 Glass layers
          else if (
            entity.layer &&
            entity.layer.toLowerCase().includes("glass")
          ) {

            ctx.strokeStyle = "#06B6D4";
            ctx.lineWidth = 1.2;

          }

          // 🔥 Wall layers
          else if (
            entity.layer &&
            (
              entity.layer.toLowerCase().includes("wall") ||
              entity.layer.toLowerCase().includes("door") ||
              entity.layer.toLowerCase().includes("window")
            )
          ) {

            ctx.strokeStyle = "#111827";
            ctx.lineWidth = 1.4;

          }

          // 🔥 Furniture layers
          else if (
            entity.layer &&
            (
              entity.layer.toLowerCase().includes("furn") ||
              entity.layer.toLowerCase().includes("text")
            )
          ) {

            ctx.strokeStyle = "#D97706";
            ctx.lineWidth = 0.9;

          }

          // 🔥 Arc entities
          else if (
            entity.type === "ARC"
          ) {

            ctx.strokeStyle = "#059669";
            ctx.lineWidth = 1.1;

          }

          // 🔥 Default geometry
          else {

            ctx.strokeStyle = "#64748B";
            ctx.lineWidth = 1;

          }

          ctx.stroke();

        });

        // 🔥 Outer border
        ctx.strokeStyle = "#CBD5E1";
        ctx.lineWidth = 1;

        ctx.strokeRect(
          0,
          0,
          canvas.width,
          canvas.height
        );

      } catch (err) {

        console.error(
          "Geometry render error:",
          err
        );

      }

    };

    loadGeometry();

  }, [
    projectId,
    visibleLayers,
    highlightLayer
  ]);

  return (
    <div className="w-full">

      <canvas
        ref={canvasRef}
        width={1200}
        height={750}
        style={{
          border: "1px solid #CBD5E1",
          background: "white",
          borderRadius: "12px",
          width: "100%",
          boxShadow:
            "0 1px 3px rgba(0,0,0,0.08)"
        }}
      />

      {/* 🔥 CAD legend */}
      <div className="flex flex-wrap gap-4 mt-3 px-1 text-xs text-gray-500">

        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 bg-gray-900 rounded-sm"></span>
          Walls / Structure
        </span>

        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 bg-cyan-500 rounded-sm"></span>
          Glass / Windows
        </span>

        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 bg-green-600 rounded-sm"></span>
          Arcs / Doors
        </span>

        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 bg-amber-500 rounded-sm"></span>
          Furniture / Text
        </span>

        <span className="ml-auto text-[10px] text-gray-400">
          AI DXF Geometry Preview
        </span>

      </div>

    </div>
  );
}