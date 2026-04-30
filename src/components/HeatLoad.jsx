import { useState } from "react";
import { CALC_CONSTANTS } from "../data/mockData";

const HEAT_COMPONENTS = [
  { key: "q_wall_w",      label: "Wall Heat Gain",      color: "bg-orange-100 text-orange-700", icon: "🧱" },
  { key: "q_glass_w",     label: "Glass / Solar Gain",  color: "bg-cyan-100 text-cyan-700",    icon: "🪟" },
  { key: "q_roof_w",      label: "Roof Solar Gain",     color: "bg-amber-100 text-amber-700",  icon: "☀️" },
  { key: "q_equipment_w", label: "Equipment Load",      color: "bg-purple-100 text-purple-700",icon: "💻" },
  { key: "q_lighting_w",  label: "Lighting Load",       color: "bg-yellow-100 text-yellow-700",icon: "💡" },
  { key: "q_people_w",    label: "Occupant Heat",       color: "bg-pink-100 text-pink-700",    icon: "👥" },
];

function HeatBar({ components, total }) {
  return (
    <div className="w-full h-3 rounded-full overflow-hidden flex">
      {components.map(({ key, color }) => {
        const pct = total > 0 ? (components.find(c => c.key === key)?.val || 0) / total * 100 : 0;
        const bg = color.split(" ")[0].replace("bg-", "bg-");
        return <div key={key} style={{ width: `${pct}%` }} className={`${bg} transition-all`} />;
      })}
    </div>
  );
}

export default function HeatLoad({ rooms = [], onNext, onBack }) {
  const [expandedRoom, setExpandedRoom] = useState(null);

  const included = rooms.filter(r => r.is_included);
  const totalTR   = included.reduce((s, r) => s + (r.tr || 0), 0);
  const totalCFM  = included.reduce((s, r) => s + (r.cfm || 0), 0);
  const totalHeat = included.reduce((s, r) => s + (r.q_total_w || 0), 0);

  const componentTotals = HEAT_COMPONENTS.reduce((acc, c) => {
    acc[c.key] = included.reduce((s, r) => s + (r[c.key] || 0), 0);
    return acc;
  }, {});

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">Heat Load Analysis</h2>
          <p className="text-sm text-gray-500 mt-0.5">Thermal breakdown across {included.length} included rooms</p>
        </div>
        <button onClick={onBack} className="text-sm text-gray-400 hover:text-blue-600 transition-colors">← Back</button>
      </div>

      {/* Summary row */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-center">
          <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider mb-1">Total TR</p>
          <p className="text-2xl font-bold text-blue-700">{totalTR.toFixed(2)}</p>
          <p className="text-xs text-blue-500 mt-0.5">Tons of Refrigeration</p>
        </div>
        <div className="bg-violet-50 border border-violet-100 rounded-xl p-4 text-center">
          <p className="text-xs font-semibold text-violet-600 uppercase tracking-wider mb-1">Total CFM</p>
          <p className="text-2xl font-bold text-violet-700">{Math.round(totalCFM).toLocaleString()}</p>
          <p className="text-xs text-violet-500 mt-0.5">Cubic Feet per Minute</p>
        </div>
        <div className="bg-orange-50 border border-orange-100 rounded-xl p-4 text-center">
          <p className="text-xs font-semibold text-orange-600 uppercase tracking-wider mb-1">Total Heat</p>
          <p className="text-2xl font-bold text-orange-700">{Math.round(totalHeat).toLocaleString()}</p>
          <p className="text-xs text-orange-500 mt-0.5">Watts</p>
        </div>
      </div>

      {/* Heat component breakdown (stacked bar) */}
      <div className="bg-slate-50 rounded-xl p-4 mb-5">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Building Heat Load Composition</p>
        <div className="space-y-2.5">
          {HEAT_COMPONENTS.map(c => {
            const val = componentTotals[c.key] || 0;
            const pct = totalHeat > 0 ? (val / totalHeat * 100) : 0;
            return (
              <div key={c.key} className="flex items-center gap-3">
                <span className="text-sm w-5">{c.icon}</span>
                <span className="text-xs text-gray-600 w-36">{c.label}</span>
                <div className="flex-1 bg-white rounded-full h-2 overflow-hidden border border-slate-100">
                  <div className={`h-full rounded-full ${c.color.split(" ")[0]}`} style={{ width: `${pct}%` }} />
                </div>
                <span className="text-xs font-semibold text-gray-700 w-16 text-right">{Math.round(val).toLocaleString()} W</span>
                <span className="text-xs text-gray-400 w-10 text-right">{pct.toFixed(1)}%</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Calculation constants reminder */}
      <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 mb-5 flex flex-wrap gap-x-6 gap-y-1 text-xs text-gray-500">
        <span><strong className="text-gray-700">U_wall</strong> = {CALC_CONSTANTS.U_WALL} W/m²K</span>
        <span><strong className="text-gray-700">U_glass</strong> = {CALC_CONSTANTS.U_GLASS} W/m²K</span>
        <span><strong className="text-gray-700">ΔT</strong> = {CALC_CONSTANTS.DT}°C</span>
        <span><strong className="text-gray-700">H</strong> = {CALC_CONSTANTS.H} m</span>
        <span><strong className="text-gray-700">Q/person</strong> = {CALC_CONSTANTS.Q_PERSON} W</span>
        <span><strong className="text-gray-700">1 TR</strong> = {CALC_CONSTANTS.TR_FACTOR} W</span>
      </div>

      {/* Per-room table */}
      <div className="bg-white border border-slate-100 rounded-xl overflow-hidden mb-5">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr className="text-xs text-gray-400 uppercase tracking-wider">
              <th className="px-4 py-3 text-left font-medium">Room</th>
              <th className="px-4 py-3 text-center font-medium">Area</th>
              <th className="px-4 py-3 text-center font-medium">Q Wall</th>
              <th className="px-4 py-3 text-center font-medium">Q Glass</th>
              <th className="px-4 py-3 text-center font-medium">Q Roof</th>
              <th className="px-4 py-3 text-center font-medium">Q Equip</th>
              <th className="px-4 py-3 text-center font-medium">Q People</th>
              <th className="px-4 py-3 text-center font-medium">Q Total (W)</th>
              <th className="px-4 py-3 text-center font-medium">TR</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {included.map(r => {
              const isHigh = r.id === "room-5"; // server room
              return (
                <tr
                  key={r.id}
                  className={`hover:bg-slate-50 cursor-pointer transition-colors ${isHigh ? "bg-red-50" : ""}`}
                  onClick={() => setExpandedRoom(e => e === r.id ? null : r.id)}
                >
                  <td className="px-4 py-3 font-medium text-gray-800">
                    {r.name}
                    {isHigh && <span className="ml-2 text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full">High load</span>}
                    {r.note && expandedRoom === r.id && (
                      <p className="text-xs text-amber-700 mt-1 font-normal">{r.note}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center text-gray-600 tabular-nums">{r.area_sqft} sqft</td>
                  <td className="px-4 py-3 text-center tabular-nums text-gray-600">{r.q_wall_w?.toLocaleString()}</td>
                  <td className="px-4 py-3 text-center tabular-nums text-cyan-700">{r.q_glass_w?.toLocaleString()}</td>
                  <td className="px-4 py-3 text-center tabular-nums text-amber-700">{r.q_roof_w?.toLocaleString()}</td>
                  <td className="px-4 py-3 text-center tabular-nums text-purple-700">{r.q_equipment_w?.toLocaleString()}</td>
                  <td className="px-4 py-3 text-center tabular-nums text-pink-700">{r.q_people_w?.toLocaleString()}</td>
                  <td className="px-4 py-3 text-center tabular-nums font-semibold text-gray-800">{r.q_total_w?.toLocaleString()}</td>
                  <td className="px-4 py-3 text-center tabular-nums font-bold text-blue-700">{r.tr?.toFixed(3)}</td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="bg-blue-50 font-semibold">
              <td className="px-4 py-3 text-gray-800">TOTAL ({included.length} rooms)</td>
              <td className="px-4 py-3 text-center text-gray-600">{included.reduce((s,r)=>s+(r.area_sqft||0),0).toLocaleString()} sqft</td>
              <td className="px-4 py-3 text-center text-gray-600">{Math.round(componentTotals.q_wall_w).toLocaleString()}</td>
              <td className="px-4 py-3 text-center text-cyan-700">{Math.round(componentTotals.q_glass_w).toLocaleString()}</td>
              <td className="px-4 py-3 text-center text-amber-700">{Math.round(componentTotals.q_roof_w).toLocaleString()}</td>
              <td className="px-4 py-3 text-center text-purple-700">{Math.round(componentTotals.q_equipment_w).toLocaleString()}</td>
              <td className="px-4 py-3 text-center text-pink-700">{Math.round(componentTotals.q_people_w).toLocaleString()}</td>
              <td className="px-4 py-3 text-center text-gray-800">{Math.round(totalHeat).toLocaleString()}</td>
              <td className="px-4 py-3 text-center text-blue-700">{totalTR.toFixed(2)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="flex justify-end">
        <button onClick={onNext} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition-colors">
          View TR / CFM Table →
        </button>
      </div>
    </div>
  );
}
