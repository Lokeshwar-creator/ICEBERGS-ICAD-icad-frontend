import { useState } from "react";
import DXFLayerView from "./DXFLayerView";

const TYPE_COLORS = {
  wall: "bg-blue-100 text-blue-700",
  glass: "bg-cyan-100 text-cyan-700",
  furniture: "bg-amber-100 text-amber-700",
  other: "bg-slate-100 text-gray-500",
};

const TYPE_ICONS = { wall: "🧱", glass: "🪟", furniture: "🪑", other: "⚙️" };

export default function LayerConfig({ layerConfig, onRunDetection, onBack }) {
  const initial = buildLayers(layerConfig);
  const [layers, setLayers] = useState(initial);
  const [highlightLayer, setHighlightLayer] = useState(null);
  const [error, setError] = useState("");

  function buildLayers(cfg) {
    if (!cfg) return [];
    const wallSet = new Set(cfg.suggested_wall_layers || []);
    const glassSet = new Set(cfg.suggested_glass_layers || []);
    const furnSet = new Set(cfg.suggested_furn_layers || []);
    const counts = cfg.entity_counts || {};
    return Object.entries(counts)
      .sort(([, a], [, b]) => b - a)
      .map(([name, entities]) => ({
        name,
        entities,
        type: wallSet.has(name) ? "wall" : glassSet.has(name) ? "glass" : furnSet.has(name) ? "furniture" : "other",
        include: wallSet.has(name) || glassSet.has(name) || furnSet.has(name),
        description: cfg.layer_descriptions?.[name] || "",
      }));
  }

  const toggle = (i) => setLayers(prev => prev.map((l, j) => j === i ? { ...l, include: !l.include } : l));
  const setType = (i, type) => setLayers(prev => prev.map((l, j) => j === i ? { ...l, type } : l));

  const handleNext = () => {
    const selected = layers.filter(l => l.include);
    if (!selected.length) { setError("Select at least one layer."); return; }
    if (!selected.some(l => l.type === "wall")) { setError("At least one WALL layer is required for room detection."); return; }
    setError("");
    const wall = layers.filter(l => l.include && l.type === "wall").map(l => l.name);
    const glass = layers.filter(l => l.include && l.type === "glass").map(l => l.name);
    const furn = layers.filter(l => l.include && l.type === "furniture").map(l => l.name);
    onRunDetection({
      wall_layers: wall,
      glass_layers: glass,
      furn_layers: furn,
    });
  };

  const visibleSet = new Set(layers.filter(l => l.include).map(l => l.name));

  const grouped = {
    wall: layers.filter(l => l.type === "wall" && l.include),
    glass: layers.filter(l => l.type === "glass" && l.include),
    furniture: layers.filter(l => l.type === "furniture" && l.include),
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">Layer Configuration</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {layerConfig?.total_layers} layers detected via {layerConfig?.suggestion_method}
          </p>
        </div>
        <button onClick={onBack} className="text-sm text-gray-400 hover:text-blue-600 transition-colors">← Back</button>
      </div>

      {/* AI detection banner */}
      <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-100 rounded-xl p-3 mb-5 text-sm">
        <span className="text-xl">🤖</span>
        <div>
          <p className="font-semibold text-emerald-800">AI layer classification complete</p>
          <p className="text-emerald-600 text-xs mt-0.5">
            {grouped.wall.length} wall · {grouped.glass.length} glass · {grouped.furniture.length} furniture layers auto-assigned
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-5">
        {/* Layer table */}
        <div className="bg-slate-50 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold text-gray-700">DXF Layers</p>
            <div className="flex gap-1.5">
              <button onClick={() => setLayers(l => l.map(x => ({ ...x, include: true })))} className="text-xs border border-slate-200 bg-white px-2.5 py-1 rounded-lg hover:bg-slate-50 transition-colors">All</button>
              <button onClick={() => setLayers(l => l.map(x => ({ ...x, include: false })))} className="text-xs border border-slate-200 bg-white px-2.5 py-1 rounded-lg hover:bg-slate-50 transition-colors">None</button>
            </div>
          </div>
          <div className="overflow-y-auto max-h-72 rounded-lg">
            <table className="w-full text-sm">
              <thead className="text-xs text-gray-400 uppercase tracking-wider sticky top-0 bg-slate-100">
                <tr>
                  <th className="px-3 py-2 text-left">Layer</th>
                  <th className="px-3 py-2 text-center">Entities</th>
                  <th className="px-3 py-2 text-center">Type</th>
                  <th className="px-3 py-2 text-center">Use</th>
                </tr>
              </thead>
              <tbody>
                {layers.map((l, i) => (
                  <tr
                    key={l.name}
                    className={`border-t border-slate-100 hover:bg-white cursor-pointer transition-colors ${highlightLayer === l.name ? "bg-blue-50" : ""}`}
                    onClick={() => setHighlightLayer(h => h === l.name ? null : l.name)}
                  >
                    <td className="px-3 py-2.5 font-mono font-medium text-gray-800">{l.name}</td>
                    <td className="px-3 py-2.5 text-center text-gray-500">{l.entities}</td>
                    <td className="px-3 py-2.5 text-center">
                      <select
                        value={l.type}
                        onChange={e => { e.stopPropagation(); setType(i, e.target.value); }}
                        onClick={e => e.stopPropagation()}
                        className={`text-xs rounded-lg px-2 py-0.5 border-0 font-medium cursor-pointer ${TYPE_COLORS[l.type]}`}
                      >
                        <option value="wall">wall</option>
                        <option value="glass">glass</option>
                        <option value="furniture">furniture</option>
                        <option value="other">other</option>
                      </select>
                    </td>
                    <td className="px-3 py-2.5 text-center" onClick={e => e.stopPropagation()}>
                      <input type="checkbox" checked={l.include} onChange={() => toggle(i)} className="w-4 h-4 text-blue-600 rounded cursor-pointer" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-gray-400 mt-2 text-right">
            {layers.filter(l => l.include).length} of {layers.length} layers selected · click row to highlight
          </p>
        </div>

        {/* Right panel */}
        <div className="space-y-3">
          {[
            { key: "wall", label: "Wall / Structure Layers", icon: "🧱", bg: "bg-blue-50 border-blue-100" },
            { key: "glass", label: "Glazing Layers", icon: "🪟", bg: "bg-cyan-50 border-cyan-100" },
            { key: "furniture", label: "Furniture / Door Layers", icon: "🪑", bg: "bg-amber-50 border-amber-100" },
          ].map(({ key, label, icon, bg }) => (
            <div key={key} className={`border rounded-xl p-3.5 ${bg}`}>
              <p className="text-xs font-semibold text-gray-600 mb-2">{icon} {label}</p>
              <div className="flex flex-wrap gap-1.5">
                {grouped[key].length > 0
                  ? grouped[key].map(l => (
                    <span key={l.name} className={`text-xs px-2.5 py-1 rounded-full font-mono font-medium ${TYPE_COLORS[key]}`}>{l.name}</span>
                  ))
                  : <span className="text-xs text-gray-400">No layers assigned</span>
                }
              </div>
            </div>
          ))}

          <div className="bg-blue-50 border border-blue-100 rounded-xl p-3.5 text-sm">
            <p className="font-semibold text-blue-800 mb-1.5">Detection Parameters</p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[["Min room area", "2.0 m²"], ["Max room area", "300 m²"], ["Snap tolerance", "10 mm"], ["Bridge gap", "80 mm"]].map(([l, v]) => (
                <div key={l} className="bg-white rounded-lg p-2">
                  <p className="text-gray-400">{l}</p>
                  <p className="font-semibold text-gray-800 mt-0.5">{v}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* DXF Preview */}
      <div className="mb-5">
        <p className="text-sm font-medium text-gray-600 mb-2">DXF Preview — hover to highlight layer</p>
        <DXFLayerView
          projectId={layerConfig?.project_id}
          visibleLayers={visibleSet}
          highlightLayer={highlightLayer}
        />
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-xl text-red-700 text-sm">{error}</div>
      )}

      <div className="flex justify-end">
        <button onClick={handleNext} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition-colors flex items-center gap-2">
          Run Room Detection →
        </button>
      </div>
    </div>
  );
}
