// DuctingView — renders the shared duct SVG from ductSvg.js
import { buildDuctSVG, DUCT_BRANCHES, DUCT_VIEWBOX } from "../utils/ductSvg";
import { DUCT_SCHEDULE } from "../data/mockData";

const FP_MAP = {
  "room-1":  { name:"Reception Hall",  area:26.5 },
  "room-2":  { name:"Board Room",      area:39.5 },
  "room-3":  { name:"Meeting Room",    area:22.8 },
  "room-4":  { name:"Director Cabin",  area:21.2 },
  "room-5":  { name:"Server Room",     area:8.8  },
  "room-6":  { name:"Pantry",          area:13.0 },
  "room-7":  { name:"Conference Room", area:38.0 },
  "room-8":  { name:"Open Office A",   area:63.2 },
  "room-9":  { name:"Corridor",        area:19.5 },
  "room-10": { name:"Open Office B",   area:63.2 },
};

const CFM_MAP = {
  "room-1":784,"room-2":1171,"room-3":740,"room-4":579,
  "room-5":945,"room-6":573,"room-7":927,"room-8":1995,
  "room-9":528,"room-10":1661,
};

export default function DuctingView() {
  const svgMarkup = buildDuctSVG("max-height:560px;");

  return (
    <div className="w-full">
      <div className="rounded-xl overflow-hidden border border-slate-200 shadow-sm bg-white">
        {/* Header */}
        <div className="bg-slate-50 border-b border-slate-200 px-4 py-2.5 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
            HVAC Supply &amp; Return Duct Layout
          </span>
          <div className="flex gap-3 text-xs text-slate-400 font-mono">
            <span>Scale 1:100</span>
            <span>|</span>
            <span>600 FPM</span>
            <span>|</span>
            <span>AHU-1 · 9,903 CFM · 24.8 TR</span>
          </div>
        </div>
        {/* SVG rendered from shared utility */}
        <div dangerouslySetInnerHTML={{ __html: svgMarkup }} />
      </div>

      {/* Duct schedule */}
      <div className="mt-4 bg-white border border-slate-100 rounded-xl overflow-hidden">
        <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-gray-700">Duct Schedule — Supply &amp; Return</h3>
            <p className="text-xs text-gray-400 mt-0.5">Sized at 600 FPM · AHU-1 · S 500×200 main / R 450×200 return</p>
          </div>
          <div className="flex gap-2 text-xs">
            <span className="bg-orange-50 text-orange-700 px-2.5 py-1 rounded-full font-medium">9,903 CFM supply</span>
            <span className="bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full font-medium">24.8 TR</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-gray-500 uppercase tracking-wider bg-slate-50">
                <th className="px-4 py-2.5 text-left font-medium">#</th>
                <th className="px-4 py-2.5 text-left font-medium">Room</th>
                <th className="px-4 py-2.5 text-center font-medium">Area m²</th>
                <th className="px-4 py-2.5 text-center font-medium">CFM</th>
                <th className="px-4 py-2.5 text-center font-medium">Supply Duct</th>
                <th className="px-4 py-2.5 text-center font-medium">Return Duct</th>
                <th className="px-4 py-2.5 text-center font-medium">Vel. FPM</th>
                <th className="px-4 py-2.5 text-center font-medium">Diffusers</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {DUCT_BRANCHES.map((b, i) => {
                const room = FP_MAP[b.roomId];
                const ds   = DUCT_SCHEDULE.find(d => d.roomId === b.roomId);
                return (
                  <tr key={b.roomId}
                    className={`hover:bg-slate-50 transition-colors ${b.high ? "bg-red-50" : ""}`}>
                    <td className="px-4 py-2.5 text-gray-400 text-xs">{i + 1}</td>
                    <td className="px-4 py-2.5 font-medium text-gray-800">
                      {room?.name}
                      {b.high && (
                        <span className="ml-2 text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full">
                          High load
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-center text-gray-600">{room?.area}</td>
                    <td className="px-4 py-2.5 text-center font-semibold text-blue-700">
                      {CFM_MAP[b.roomId]}
                    </td>
                    <td className="px-4 py-2.5 text-center font-mono text-xs">
                      <span className="bg-orange-50 text-orange-700 px-2 py-0.5 rounded-full">S {b.ss}</span>
                    </td>
                    <td className="px-4 py-2.5 text-center font-mono text-xs">
                      <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">R {b.rs}</span>
                    </td>
                    <td className="px-4 py-2.5 text-center text-gray-600">600</td>
                    <td className="px-4 py-2.5 text-center text-gray-700">{ds?.diffusers ?? 2}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-slate-50 font-semibold border-t border-slate-200">
                <td className="px-4 py-3 text-gray-400" colSpan={3}></td>
                <td className="px-4 py-3 text-center text-blue-700">9,903</td>
                <td className="px-4 py-3 text-center font-mono text-xs">
                  <span className="text-orange-700">S 500×200 main</span>
                </td>
                <td className="px-4 py-3 text-center font-mono text-xs">
                  <span className="text-blue-700">R 450×200 main</span>
                </td>
                <td className="px-4 py-3 text-center text-gray-700">600</td>
                <td className="px-4 py-3 text-center text-gray-700">
                  {DUCT_SCHEDULE.reduce((s, d) => s + d.diffusers, 0)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
