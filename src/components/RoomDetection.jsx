import { useState } from "react";
import FloorPlanSVG from "./FloorPlanSVG";

export default function RoomDetection({ rooms = [], onToggleRoom, onNext, onBack }) {
  const [selected, setSelected] = useState(null);
  const [unit, setUnit] = useState("sqft");

  const included = rooms.filter(r => r.is_included);
  const totalArea = included.reduce((s, r) => s + (unit === "sqft" ? (r.area_sqft || 0) : (r.area_m2 || 0)), 0);

  const getArea = (r) => unit === "sqft"
    ? `${r.area_sqft?.toFixed(0)} sqft`
    : `${r.area_m2?.toFixed(1)} m²`;

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">Room Detection</h2>
          <p className="text-sm text-gray-500 mt-0.5">{rooms.length} rooms detected · {included.length} included in analysis</p>
        </div>
        <button onClick={onBack} className="text-sm text-gray-400 hover:text-blue-600 transition-colors">← Back</button>
      </div>

      {/* Stats bar */}
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <div className="bg-blue-50 border border-blue-100 rounded-lg px-3.5 py-2 text-sm">
          <span className="font-bold text-blue-700">{rooms.length}</span>
          <span className="text-blue-600 ml-1">detected</span>
        </div>
        <div className="bg-emerald-50 border border-emerald-100 rounded-lg px-3.5 py-2 text-sm">
          <span className="font-bold text-emerald-700">{included.length}</span>
          <span className="text-emerald-600 ml-1">included</span>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-sm">
          <span className="font-bold text-gray-700">{rooms.length - included.length}</span>
          <span className="text-gray-500 ml-1">excluded</span>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-sm">
          <span className="font-bold text-gray-700">{totalArea.toFixed(0)}</span>
          <span className="text-gray-500 ml-1">{unit === "sqft" ? "sqft total" : "m² total"}</span>
        </div>
        {/* Unit toggle */}
        <div className="ml-auto flex gap-1 bg-slate-100 p-1 rounded-lg">
          {["sqft","m²"].map(u => (
            <button key={u} onClick={() => setUnit(u === "m²" ? "sqm" : "sqft")} className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${unit === (u === "m²" ? "sqm" : "sqft") ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-white"}`}>{u}</button>
          ))}
        </div>
      </div>

      {/* Floor plan */}
      <div className="mb-5">
        <p className="text-xs text-gray-400 mb-2 flex items-center gap-1">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          Click a room on the plan or in the table to select it
        </p>
        <FloorPlanSVG
          rooms={rooms}
          selectedRoomId={selected?.id || null}
          onRoomClick={r => setSelected(s => s?.id === r.id ? null : r)}
          mode="rooms"
        />
      </div>

      {/* Selected room detail */}
      {selected && (
        <div className="mb-4 bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start justify-between gap-4">
          <div className="flex-1">
            <p className="font-semibold text-blue-900">{selected.name}</p>
            <div className="flex flex-wrap gap-4 mt-2 text-sm">
              <span><span className="text-gray-500">Area:</span> <strong>{getArea(selected)}</strong></span>
              <span><span className="text-gray-500">Type:</span> <strong className="capitalize">{selected.room_type}</strong></span>
              <span><span className="text-gray-500">Glass frac:</span> <strong>{((selected.glass_frac || 0) * 100).toFixed(0)}%</strong></span>
              <span><span className="text-gray-500">Occupancy:</span> <strong>{selected.occupancy} pax</strong></span>
              {selected.note && <span className="text-xs text-blue-700 bg-blue-100 rounded px-2 py-0.5">{selected.note}</span>}
            </div>
          </div>
          <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>
      )}

      {/* Room table */}
      <div className="bg-white border border-slate-100 rounded-xl overflow-hidden mb-5">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr className="text-xs text-gray-400 uppercase tracking-wider">
              <th className="px-4 py-3 text-left font-medium">Room</th>
              <th className="px-4 py-3 text-center font-medium">Type</th>
              <th className="px-4 py-3 text-center font-medium">Area</th>
              <th className="px-4 py-3 text-center font-medium">Occupancy</th>
              <th className="px-4 py-3 text-center font-medium">Glass</th>
              <th className="px-4 py-3 text-center font-medium">Include</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {rooms.map(r => {
              const isSelected = selected?.id === r.id;
              const typeColors = { wall: "bg-blue-50 text-blue-700", glass: "bg-cyan-50 text-cyan-700" };
              return (
                <tr
                  key={r.id}
                  className={`cursor-pointer transition-colors ${isSelected ? "bg-blue-50 border-l-2 border-l-blue-500" : "hover:bg-slate-50 border-l-2 border-l-transparent"} ${!r.is_included ? "opacity-50" : ""}`}
                  onClick={() => setSelected(s => s?.id === r.id ? null : r)}
                >
                  <td className="px-4 py-3 font-medium text-gray-800">
                    {isSelected && <span className="text-blue-500 mr-1.5">●</span>}
                    {r.name}
                    {r.note && <span className="ml-2 text-xs text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-full">note</span>}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${typeColors[r.room_type] || "bg-slate-100 text-gray-600"}`}>{r.room_type}</span>
                  </td>
                  <td className="px-4 py-3 text-center tabular-nums text-gray-700">{getArea(r)}</td>
                  <td className="px-4 py-3 text-center text-gray-600">{r.occupancy} pax</td>
                  <td className="px-4 py-3 text-center text-gray-600">{((r.glass_frac || 0) * 100).toFixed(0)}%</td>
                  <td className="px-4 py-3 text-center" onClick={e => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={r.is_included}
                      onChange={() => onToggleRoom(r.id, !r.is_included)}
                      className="w-4 h-4 text-blue-600 rounded cursor-pointer"
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex justify-between items-center">
        <p className="text-xs text-blue-600 bg-blue-50 border border-blue-100 rounded-lg px-3 py-2">
          Uncheck rooms to exclude them from heat load calculation
        </p>
        <button
          onClick={onNext}
          disabled={included.length === 0}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Calculate Heat Load ({included.length} rooms) →
        </button>
      </div>
    </div>
  );
}
