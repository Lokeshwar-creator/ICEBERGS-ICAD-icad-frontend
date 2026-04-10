// TRCFMTable — TR/CFM summary table using backend-calculated results.
// Thumb rule reference columns shown alongside backend results.
// Props:
//   rooms  — array from GET /projects/{id}/rooms (with tr, cfm after step 3)
//   onNext — callback to advance to Export step

import { useState } from "react";

// Thumb rule: 140 sqft = 1 TR, 1 TR = 400 CFM
const thumbRuleTR = (areaSqft) => (areaSqft / 140).toFixed(2);
const thumbRuleCFM = (areaSqft) => Math.round((areaSqft / 140) * 400);

export default function TRCFMTable({ rooms = [], onNext }) {
    const [showThumbRule, setShowThumbRule] = useState(false);

    const included = rooms.filter(r => r.is_included);
    const hasResults = included.some(r => r.tr !== null && r.tr !== undefined);

    const totalTR = included.reduce((s, r) => s + (r.tr || 0), 0);
    const totalCFM = included.reduce((s, r) => s + (r.cfm || 0), 0);
    const totalAreaSqft = included.reduce((s, r) => s + (r.area_sqft || 0), 0);
    const thumbTotalTR = totalAreaSqft / 140;
    const thumbTotalCFM = thumbTotalTR * 400;

    return (
        <div className="p-2">
            <div className="flex justify-between items-center mb-4 flex-wrap gap-3">
                <div>
                    <h2 className="text-xl font-bold">TR / CFM Results</h2>
                    <p className="text-sm text-gray-500 mt-1">
                        Backend HVAC calculation results for {included.length} included rooms
                    </p>
                </div>
                <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                    <input
                        type="checkbox"
                        checked={showThumbRule}
                        onChange={e => setShowThumbRule(e.target.checked)}
                        className="w-4 h-4 text-blue-600 rounded"
                    />
                    Show thumb-rule comparison (140 sqft = 1 TR)
                </label>
            </div>

            {!hasResults ? (
                <div className="text-center py-12 text-gray-500">
                    <p className="text-4xl mb-4">📐</p>
                    <p className="font-medium">No calculation results available.</p>
                    <p className="text-sm mt-1 text-gray-400">Complete the heat load calculation step first.</p>
                </div>
            ) : (
                <div className="bg-white rounded-xl shadow overflow-hidden">
                    <table className="w-full text-center text-sm">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="p-3 text-left">Room Name</th>
                                <th className="p-3">Type</th>
                                <th className="p-3">Area (sqft)</th>
                                <th className="p-3 text-blue-700">TR (Calculated)</th>
                                <th className="p-3 text-purple-700">CFM (Calculated)</th>
                                {showThumbRule && (
                                    <>
                                        <th className="p-3 text-gray-500">TR (Thumb Rule)</th>
                                        <th className="p-3 text-gray-500">CFM (Thumb Rule)</th>
                                    </>
                                )}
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
                                    {showThumbRule && (
                                        <>
                                            <td className="p-3 text-gray-500">
                                                {thumbRuleTR(r.area_sqft || 0)}
                                            </td>
                                            <td className="p-3 text-gray-500">
                                                {thumbRuleCFM(r.area_sqft || 0).toLocaleString()}
                                            </td>
                                        </>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                        <tfoot className="bg-gray-50 font-semibold border-t-2">
                            <tr>
                                <td colSpan="2" className="p-3 text-right">TOTAL:</td>
                                <td className="p-3">{totalAreaSqft.toFixed(0)}</td>
                                <td className="p-3 text-blue-600">{totalTR.toFixed(2)}</td>
                                <td className="p-3 text-purple-600">{Math.round(totalCFM).toLocaleString()}</td>
                                {showThumbRule && (
                                    <>
                                        <td className="p-3 text-gray-500">{thumbTotalTR.toFixed(2)}</td>
                                        <td className="p-3 text-gray-500">{Math.round(thumbTotalCFM).toLocaleString()}</td>
                                    </>
                                )}
                            </tr>
                        </tfoot>
                    </table>
                </div>
            )}

            <div className="flex justify-end mt-6">
                <button
                    onClick={onNext}
                    disabled={!hasResults}
                    className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Proceed to Export →
                </button>
            </div>
        </div>
    );
}
