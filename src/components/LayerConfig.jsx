import { useState, useMemo } from "react";

const typeColors = {
    wall: "bg-green-100 text-green-700",
    glass: "bg-blue-100 text-blue-700",
    furniture: "bg-yellow-100 text-yellow-700",
    other: "bg-gray-100 text-gray-500",
};

// Fallback hardcoded layers when backend hasn't run layer detection yet
const FALLBACK_LAYERS = [
    { name: "MAIN", entities: 0, type: "wall", include: true },
    { name: "A-WALL", entities: 0, type: "wall", include: true },
    { name: "GLASS", entities: 0, type: "glass", include: true },
    { name: "FURNITURE", entities: 0, type: "furniture", include: true },
];

function buildLayersFromConfig(layerConfig) {
    if (!layerConfig) return FALLBACK_LAYERS;

    const wallSet = new Set(layerConfig.suggested_wall_layers || []);
    const glassSet = new Set(layerConfig.suggested_glass_layers || []);
    const furnSet = new Set(layerConfig.suggested_furn_layers || []);
    const counts = layerConfig.entity_counts || {};

    const allNames = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
    if (allNames.length === 0) return FALLBACK_LAYERS;

    return allNames.map(name => ({
        name,
        entities: counts[name] || 0,
        type: wallSet.has(name) ? "wall"
            : glassSet.has(name) ? "glass"
            : furnSet.has(name) ? "furniture"
            : "other",
        include: wallSet.has(name) || glassSet.has(name) || furnSet.has(name),
    }));
}

export default function LayerConfig({ layerConfig, onRunDetection }) {
    const initialLayers = useMemo(() => buildLayersFromConfig(layerConfig), [layerConfig]);
    const [layers, setLayers] = useState(initialLayers);
    const [error, setError] = useState("");

    const [thresholds, setThresholds] = useState({
        min_area_m2: 2.0,
        max_area_m2: 300.0,
        snap_tol: 10.0,
        bridge_tol: 80.0,
    });

    const toggleInclude = (index) => {
        const updated = [...layers];
        updated[index] = { ...updated[index], include: !updated[index].include };
        setLayers(updated);
    };

    const selectAll = () => setLayers(layers.map(l => ({ ...l, include: true })));
    const clearAll = () => setLayers(layers.map(l => ({ ...l, include: false })));

    const handleThresholdChange = (field, value) => {
        setThresholds(prev => ({ ...prev, [field]: parseFloat(value) || 0 }));
    };

    const validate = () => {
        const selected = layers.filter(l => l.include);
        if (selected.length === 0) return "At least one layer must be selected";
        if (!selected.some(l => l.type === "wall")) return "At least one WALL layer must be selected";
        if (thresholds.min_area_m2 >= thresholds.max_area_m2) return "Minimum area must be less than maximum area";
        return "";
    };

    const handleNext = () => {
        const validationError = validate();
        if (validationError) { setError(validationError); return; }
        setError("");

        const wallLayers = layers.filter(l => l.type === "wall" && l.include).map(l => l.name);
        const glassLayers = layers.filter(l => l.type === "glass" && l.include).map(l => l.name);
        const furnLayers = layers.filter(l => l.type === "furniture" && l.include).map(l => l.name);

        onRunDetection(wallLayers, glassLayers, furnLayers, thresholds);
    };

    const grouped = {
        wall: layers.filter(l => l.type === "wall" && l.include),
        glass: layers.filter(l => l.type === "glass" && l.include),
        furniture: layers.filter(l => l.type === "furniture" && l.include),
    };

    const isFromBackend = !!layerConfig;

    return (
        <div>
            {/* Source indicator */}
            <div className={`border p-3 rounded mb-4 text-sm ${isFromBackend
                ? "bg-green-50 border-green-300 text-green-700"
                : "bg-yellow-50 border-yellow-300 text-yellow-700"
            }`}>
                {isFromBackend
                    ? `✔ ${layerConfig.total_layers} layers detected from DXF — method: ${layerConfig.suggestion_method || "keyword"}`
                    : "⚠ Layer detection not yet run. Showing defaults — click \"Run Room Detection\" to trigger AI analysis."}
            </div>

            <div className="grid grid-cols-2 gap-6">
                {/* Layer table */}
                <div className="bg-white p-4 rounded-xl shadow">
                    <div className="flex justify-between mb-3">
                        <p className="font-semibold text-sm">Layers in File</p>
                        <div className="flex gap-2">
                            <button onClick={selectAll} className="text-xs border px-2 py-1 rounded hover:bg-gray-50">
                                Select All
                            </button>
                            <button onClick={clearAll} className="text-xs border px-2 py-1 rounded hover:bg-gray-50">
                                Clear
                            </button>
                        </div>
                    </div>
                    <div className="overflow-x-auto max-h-80 overflow-y-auto">
                        <table className="w-full text-sm">
                            <thead className="text-gray-500 text-xs border-b sticky top-0 bg-white">
                                <tr>
                                    <th className="text-left p-2">Layer</th>
                                    <th className="text-center">Entities</th>
                                    <th className="text-center">Type</th>
                                    <th className="text-center">Include</th>
                                </tr>
                            </thead>
                            <tbody>
                                {layers.map((layer, i) => (
                                    <tr key={layer.name} className="border-t hover:bg-gray-50">
                                        <td className="p-2 font-medium">{layer.name}</td>
                                        <td className="text-center text-gray-500">{layer.entities || "-"}</td>
                                        <td className="text-center">
                                            <span className={`px-2 py-1 rounded text-xs ${typeColors[layer.type]}`}>
                                                {layer.type}
                                            </span>
                                        </td>
                                        <td className="text-center">
                                            <input
                                                type="checkbox"
                                                checked={layer.include}
                                                onChange={() => toggleInclude(i)}
                                                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Right side: grouped + thresholds */}
                <div className="space-y-4">
                    <div className="bg-white p-4 rounded-xl shadow">
                        <p className="text-sm font-semibold mb-2">Wall / Base Layers</p>
                        <div className="flex flex-wrap gap-2">
                            {grouped.wall.length > 0 ? grouped.wall.map(l => (
                                <span key={l.name} className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs">{l.name}</span>
                            )) : <p className="text-xs text-gray-400">No wall layers selected</p>}
                        </div>
                    </div>

                    <div className="bg-white p-4 rounded-xl shadow">
                        <p className="text-sm font-semibold mb-2">Glass Layers</p>
                        <div className="flex flex-wrap gap-2">
                            {grouped.glass.length > 0 ? grouped.glass.map(l => (
                                <span key={l.name} className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs">{l.name}</span>
                            )) : <p className="text-xs text-gray-400">No glass layers selected</p>}
                        </div>
                    </div>

                    <div className="bg-white p-4 rounded-xl shadow">
                        <p className="text-sm font-semibold mb-2">Furniture / Door Layers</p>
                        <div className="flex flex-wrap gap-2">
                            {grouped.furniture.length > 0 ? grouped.furniture.map(l => (
                                <span key={l.name} className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs">{l.name}</span>
                            )) : <p className="text-xs text-gray-400">No furniture layers selected</p>}
                        </div>
                    </div>

                    {/* Detection thresholds */}
                    <div className="bg-white p-4 rounded-xl shadow">
                        <div className="flex items-center gap-2 mb-3">
                            <span className="text-lg">🎯</span>
                            <p className="text-sm font-semibold">Detection Thresholds</p>
                        </div>
                        <div className="space-y-3">
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Room Area (m²)</label>
                                <div className="flex gap-3">
                                    <div className="flex-1">
                                        <input
                                            type="number" step="0.1" min="0"
                                            value={thresholds.min_area_m2}
                                            onChange={e => handleThresholdChange("min_area_m2", e.target.value)}
                                            className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                        <p className="text-xs text-gray-400 mt-1">Minimum</p>
                                    </div>
                                    <div className="flex-1">
                                        <input
                                            type="number" step="1" min="0"
                                            value={thresholds.max_area_m2}
                                            onChange={e => handleThresholdChange("max_area_m2", e.target.value)}
                                            className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                        <p className="text-xs text-gray-400 mt-1">Maximum</p>
                                    </div>
                                </div>
                            </div>
                            <div className="p-2 bg-blue-50 rounded text-xs text-blue-600">
                                💡 Rooms outside the area range will be filtered out during detection
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {error && (
                <div className="mt-4 text-red-600 text-sm bg-red-50 border border-red-200 p-3 rounded">
                    ⚠ {error}
                </div>
            )}

            <div className="mt-6 flex justify-between items-center">
                <div className="text-xs text-gray-400">
                    Selected {layers.filter(l => l.include).length} of {layers.length} layers
                </div>
                <button
                    onClick={handleNext}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded transition-colors"
                >
                    Run Room Detection →
                </button>
            </div>
        </div>
    );
}
