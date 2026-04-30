import { CALC_CONSTANTS } from "../data/mockData";

export default function TRCFMTable({ rooms = [], onNext, onBack }) {
  const included = rooms.filter(r => r.is_included);
  const totalTR  = included.reduce((s, r) => s + (r.tr || 0), 0);
  const totalCFM = included.reduce((s, r) => s + (r.cfm || 0), 0);
  const totalSqft = included.reduce((s, r) => s + (r.area_sqft || 0), 0);
  const totalHeat = included.reduce((s, r) => s + (r.q_total_w || 0), 0);

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">TR / CFM Results</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Equipment sizing for {included.length} rooms · 1 TR = {CALC_CONSTANTS.TR_FACTOR} W · 1 TR = {CALC_CONSTANTS.CFM_PER_TR} CFM
          </p>
        </div>
        <button onClick={onBack} className="text-sm text-gray-400 hover:text-blue-600 transition-colors">← Back</button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5">
        <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-center">
          <p className="text-xs text-blue-600 font-semibold uppercase tracking-wider mb-1">Total TR</p>
          <p className="text-2xl font-bold text-blue-700">{totalTR.toFixed(2)}</p>
          <p className="text-xs text-blue-500 mt-0.5">Heat load method</p>
        </div>
        <div className="bg-violet-50 border border-violet-100 rounded-xl p-4 text-center">
          <p className="text-xs text-violet-600 font-semibold uppercase tracking-wider mb-1">Total CFM</p>
          <p className="text-2xl font-bold text-violet-700">{Math.round(totalCFM).toLocaleString()}</p>
          <p className="text-xs text-violet-500 mt-0.5">Supply air volume</p>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-center">
          <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-1">Floor Area</p>
          <p className="text-2xl font-bold text-gray-700">{totalSqft.toLocaleString()}</p>
          <p className="text-xs text-gray-400 mt-0.5">sqft · {included.length} rooms</p>
        </div>
        <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 text-center">
          <p className="text-xs text-amber-600 font-semibold uppercase tracking-wider mb-1">Total Heat Load</p>
          <p className="text-2xl font-bold text-amber-700">{(totalHeat / 1000).toFixed(1)} kW</p>
          <p className="text-xs text-amber-500 mt-0.5">{Math.round(totalHeat).toLocaleString()} W</p>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-100 rounded-xl overflow-hidden mb-5 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr className="text-xs text-gray-400 uppercase tracking-wider">
              <th className="px-4 py-3 text-left font-medium">Room</th>
              <th className="px-4 py-3 text-center font-medium">Area (sqft)</th>
              <th className="px-4 py-3 text-center font-medium">Area (m²)</th>
              <th className="px-4 py-3 text-center font-medium text-amber-600">Heat Load (W)</th>
              <th className="px-4 py-3 text-center font-medium text-blue-700">TR</th>
              <th className="px-4 py-3 text-center font-medium text-violet-700">CFM</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {included.map(r => {
              const isHighLoad = r.id === "room-5" || (r.q_total_w / (r.area_m2 || 1)) > 400;
              return (
                <tr key={r.id} className={`hover:bg-slate-50 transition-colors ${isHighLoad ? "bg-red-50" : ""}`}>
                  <td className="px-4 py-3 font-medium text-gray-800">
                    {r.name}
                    {isHighLoad && (
                      <span className="ml-2 text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full">High load</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center tabular-nums text-gray-600">{r.area_sqft}</td>
                  <td className="px-4 py-3 text-center tabular-nums text-gray-500">{r.area_m2?.toFixed(1)}</td>
                  <td className="px-4 py-3 text-center tabular-nums text-amber-700 font-medium">{Math.round(r.q_total_w).toLocaleString()}</td>
                  <td className="px-4 py-3 text-center tabular-nums font-bold text-blue-700">{r.tr?.toFixed(3)}</td>
                  <td className="px-4 py-3 text-center tabular-nums font-semibold text-violet-700">{Math.round(r.cfm).toLocaleString()}</td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="bg-blue-50 font-semibold border-t border-blue-100">
              <td className="px-4 py-3 text-gray-800">TOTAL</td>
              <td className="px-4 py-3 text-center text-gray-600">{totalSqft.toLocaleString()}</td>
              <td className="px-4 py-3 text-center text-gray-500">—</td>
              <td className="px-4 py-3 text-center text-amber-700">{Math.round(totalHeat).toLocaleString()}</td>
              <td className="px-4 py-3 text-center text-blue-700">{totalTR.toFixed(2)}</td>
              <td className="px-4 py-3 text-center text-violet-700">{Math.round(totalCFM).toLocaleString()}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="flex justify-end">
        <button onClick={onNext} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition-colors flex items-center gap-2">
          View Duct Layout →
        </button>
      </div>
    </div>
  );
}
