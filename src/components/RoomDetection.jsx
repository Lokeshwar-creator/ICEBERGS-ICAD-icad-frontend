import { useState } from "react";

const toSqm = (sqft) => (sqft / 10.764).toFixed(2);

export default function RoomDetection({ rooms = [], onToggleRoom, onNext }) {
    const [unit, setUnit] = useState("sqft"); // backend stores sqft
    const [selected, setSelected] = useState(null);

    const includedCount = rooms.filter(r => r.is_included).length;

    const getArea = (r) => {
        const sqft = r.area_sqft || 0;
        return unit === "sqft" ? sqft.toFixed(1) : toSqm(sqft);
    };

    const getAreaLabel = () => unit === "sqft" ? "Area (sqft)" : "Area (m²)";

    return (
        <div>
            {rooms.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                    <p className="text-4xl mb-4">🏠</p>
                    <p className="font-medium">No rooms detected yet.</p>
                    <p className="text-sm mt-1">Room detection is still processing or returned no results.</p>
                </div>
            ) : (
                <>
                    {/* Stats bar */}
                    <div className="flex gap-4 mb-4 flex-wrap">
                        <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-2 text-sm">
                            <span className="font-semibold text-blue-700">{rooms.length}</span>
                            <span className="text-blue-600 ml-1">rooms detected</span>
                        </div>
                        <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-2 text-sm">
                            <span className="font-semibold text-green-700">{includedCount}</span>
                            <span className="text-green-600 ml-1">included in calculation</span>
                        </div>
                        <div className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 text-sm">
                            <span className="font-semibold text-gray-700">{rooms.length - includedCount}</span>
                            <span className="text-gray-600 ml-1">excluded</span>
                        </div>

                        {/* Unit toggle */}
                        <div className="ml-auto flex gap-1 bg-gray-100 p-1 rounded-lg">
                            <button
                                onClick={() => setUnit("sqft")}
                                className={`px-3 py-1 rounded text-sm font-medium transition-all ${unit === "sqft" ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-200"}`}
                            >
                                sqft
                            </button>
                            <button
                                onClick={() => setUnit("sqm")}
                                className={`px-3 py-1 rounded text-sm font-medium transition-all ${unit === "sqm" ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-200"}`}
                            >
                                m²
                            </button>
                        </div>
                    </div>

                    {/* Two-column layout */}
                    <div className="grid grid-cols-3 gap-4">
                        {/* Room table — spans 2 cols */}
                        <div className="col-span-2 bg-white rounded-xl shadow overflow-hidden">
                            <table className="w-full text-sm text-center">
                                <thead className="bg-gray-100">
                                    <tr>
                                        <th className="p-3 text-left">Room Name</th>
                                        <th className="p-3">Type</th>
                                        <th className="p-3">{getAreaLabel()}</th>
                                        <th className="p-3">Is Room</th>
                                        <th className="p-3">Include</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rooms.map(r => (
                                        <tr
                                            key={r.id}
                                            className={`border-t cursor-pointer transition-colors ${selected?.id === r.id ? "bg-blue-50" : "hover:bg-gray-50"}`}
                                            onClick={() => setSelected(r)}
                                        >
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
                                            <td className="p-3">{getArea(r)}</td>
                                            <td className="p-3">
                                                <span className={`text-xs font-medium ${r.is_room ? "text-green-600" : "text-gray-400"}`}>
                                                    {r.is_room ? "Yes" : "No"}
                                                </span>
                                            </td>
                                            <td className="p-3" onClick={e => e.stopPropagation()}>
                                                <input
                                                    type="checkbox"
                                                    checked={r.is_included}
                                                    onChange={() => onToggleRoom(r.id, !r.is_included)}
                                                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Room detail panel */}
                        <div className="bg-white rounded-xl shadow p-4">
                            {selected ? (
                                <>
                                    <h3 className="font-semibold mb-3 text-gray-800">Room Details</h3>
                                    <div className="space-y-3">
                                        <div>
                                            <p className="text-xs text-gray-500">Name</p>
                                            <p className="font-medium">{selected.name || selected.id}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500">Type</p>
                                            <p className="font-medium capitalize">{selected.room_type || "wall"}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500">Area (sqft)</p>
                                            <p className="font-medium">{selected.area_sqft?.toFixed(1) || "-"}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500">Area (m²)</p>
                                            <p className="font-medium">{toSqm(selected.area_sqft || 0)}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500">Included in Calculation</p>
                                            <p className={`font-medium ${selected.is_included ? "text-green-600" : "text-red-500"}`}>
                                                {selected.is_included ? "Yes" : "No"}
                                            </p>
                                        </div>
                                        {selected.calculation_params && (
                                            <div>
                                                <p className="text-xs text-gray-500">Custom Params</p>
                                                <pre className="text-xs bg-gray-50 p-2 rounded overflow-auto">
                                                    {JSON.stringify(selected.calculation_params, null, 2)}
                                                </pre>
                                            </div>
                                        )}
                                    </div>
                                </>
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full text-gray-400 py-8">
                                    <span className="text-3xl mb-2">👆</span>
                                    <p className="text-sm text-center">Click a room to see details</p>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="mt-2 p-3 bg-blue-50 rounded text-xs text-blue-700">
                        💡 Uncheck rooms to exclude them from heat load calculation. Click a row to see room details.
                    </div>
                </>
            )}

            <div className="flex justify-end mt-6">
                <button
                    onClick={onNext}
                    disabled={includedCount === 0}
                    className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {rooms.length === 0
                        ? "Waiting for rooms..."
                        : includedCount === 0
                            ? "Include at least one room"
                            : `Calculate Heat Load (${includedCount} rooms) →`}
                </button>
            </div>
        </div>
    );
}
