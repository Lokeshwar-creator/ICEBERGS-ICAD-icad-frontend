// HeatLoad — displays backend-calculated heat load results per room.
// Props:
//   rooms    — array from GET /projects/{id}/rooms (include tr, cfm, q_total_w after step 3)
//   onNext   — callback to advance to TR/CFM step

export default function HeatLoad({ rooms = [], onNext }) {
    const included = rooms.filter(r => r.is_included);

    const totalTR = included.reduce((s, r) => s + (r.tr || 0), 0);
    const totalCFM = included.reduce((s, r) => s + (r.cfm || 0), 0);
    const totalHeat = included.reduce((s, r) => s + (r.q_total_w || 0), 0);

    const hasResults = included.some(r => r.tr !== null && r.tr !== undefined);

    return (
        <div className="p-2">
            {!hasResults ? (
                <div className="text-center py-12 text-gray-500">
                    <p className="text-4xl mb-4">📊</p>
                    <p className="font-medium">No calculation results yet.</p>
                    <p className="text-sm mt-1 text-gray-400">
                        Heat load calculation hasn't completed or no rooms are included.
                    </p>
                </div>
            ) : (
                <>
                    {/* Summary cards */}
                    <div className="grid grid-cols-3 gap-4 mb-6">
                        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-center">
                            <p className="text-xs text-blue-600 font-medium uppercase tracking-wide">Total TR</p>
                            <p className="text-2xl font-bold text-blue-700 mt-1">{totalTR.toFixed(2)}</p>
                            <p className="text-xs text-blue-500">Tons of Refrigeration</p>
                        </div>
                        <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 text-center">
                            <p className="text-xs text-purple-600 font-medium uppercase tracking-wide">Total CFM</p>
                            <p className="text-2xl font-bold text-purple-700 mt-1">{Math.round(totalCFM).toLocaleString()}</p>
                            <p className="text-xs text-purple-500">Cubic Feet per Minute</p>
                        </div>
                        <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 text-center">
                            <p className="text-xs text-orange-600 font-medium uppercase tracking-wide">Total Heat</p>
                            <p className="text-2xl font-bold text-orange-700 mt-1">{Math.round(totalHeat).toLocaleString()}</p>
                            <p className="text-xs text-orange-500">Watts</p>
                        </div>
                    </div>

                    {/* Per-room table */}
                    <div className="bg-white rounded-xl shadow overflow-hidden">
                        <table className="w-full text-center text-sm">
                            <thead className="bg-gray-100">
                                <tr>
                                    <th className="p-3 text-left">Room Name</th>
                                    <th className="p-3">Type</th>
                                    <th className="p-3">Area (sqft)</th>
                                    <th className="p-3">TR</th>
                                    <th className="p-3">CFM</th>
                                    <th className="p-3">Total Heat (W)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {included.map(r => (
                                    <tr key={r.id} className="border-t hover:bg-gray-50">
                                        <td className="p-3 text-left font-medium">{r.name || r.id}</td>
                                        <td className="p-3">
                                            <span className={`px-2 py-1 rounded text-xs ${
                                                r.room_type === "glass"
                                                    ? "bg-blue-100 text-blue-600"
                                                    : "bg-green-100 text-green-600"
                                            }`}>
                                                {r.room_type || "wall"}
                                            </span>
                                        </td>
                                        <td className="p-3">{r.area_sqft?.toFixed(1) || "-"}</td>
                                        <td className="p-3 font-semibold text-blue-600">
                                            {r.tr?.toFixed(3) || "-"}
                                        </td>
                                        <td className="p-3 font-semibold text-purple-600">
                                            {r.cfm ? Math.round(r.cfm).toLocaleString() : "-"}
                                        </td>
                                        <td className="p-3 font-semibold">
                                            {r.q_total_w ? Math.round(r.q_total_w).toLocaleString() : "-"}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot className="bg-gray-50 font-semibold border-t-2">
                                <tr>
                                    <td colSpan="3" className="p-3 text-right">TOTAL ({included.length} rooms):</td>
                                    <td className="p-3 text-blue-600">{totalTR.toFixed(2)}</td>
                                    <td className="p-3 text-purple-600">{Math.round(totalCFM).toLocaleString()}</td>
                                    <td className="p-3">{Math.round(totalHeat).toLocaleString()}</td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </>
            )}

            <div className="flex justify-end mt-6">
                <button
                    onClick={onNext}
                    disabled={!hasResults}
                    className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    View TR / CFM Table →
                </button>
            </div>
        </div>
    );
}
