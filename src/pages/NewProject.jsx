import MainLayout from "../layout/MainLayout";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createMockProject, saveProject } from "../data/mockData";

const ASHRAE_ZONES = [
  { value: "1A", label: "1A — Very Hot, Humid (Mumbai, Chennai)" },
  { value: "1B", label: "1B — Very Hot, Dry (Jaisalmer)" },
  { value: "2A", label: "2A — Hot, Humid (Hyderabad, Kolkata)" },
  { value: "2B", label: "2B — Hot, Dry (Ahmedabad, Nagpur)" },
  { value: "3A", label: "3A — Warm, Humid (Bhopal, Pune)" },
  { value: "3B", label: "3B — Warm, Dry (Jodhpur)" },
  { value: "4A", label: "4A — Mixed, Humid (Delhi, Lucknow)" },
  { value: "5A", label: "5A — Cool, Humid (Shimla, Srinagar)" },
];

const CLIMATE_PRESETS = {
  "1A": { summer: 34.2, winter: 24.8, monsoon: 29.5 },
  "1B": { summer: 40.5, winter: 22.0, monsoon: 35.0 },
  "2A": { summer: 36.0, winter: 22.5, monsoon: 30.0 },
  "2B": { summer: 42.0, winter: 18.0, monsoon: 32.0 },
  "3A": { summer: 36.5, winter: 19.0, monsoon: 28.0 },
  "3B": { summer: 40.0, winter: 16.0, monsoon: 33.0 },
  "4A": { summer: 40.0, winter: 10.0, monsoon: 30.0 },
  "5A": { summer: 25.0, winter: 4.0, monsoon: 18.0 },
};

export default function NewProject() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1=info, 2=climate, 3=upload
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [file, setFile] = useState(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
    location: "",
    zone: "1A",
    summer: "34.2",
    winter: "24.8",
    monsoon: "29.5",
  });

  const set = (field, val) => {
    setForm(p => ({ ...p, [field]: val }));
    setErrors(p => ({ ...p, [field]: null }));
  };

  const onZoneChange = (zone) => {
    const preset = CLIMATE_PRESETS[zone] || {};
    setForm(p => ({
      ...p, zone,
      summer: String(preset.summer || ""),
      winter: String(preset.winter || ""),
      monsoon: String(preset.monsoon || ""),
    }));
  };

  const validateStep1 = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Project name is required";
    if (!form.location.trim()) e.location = "Location is required";
    setErrors(e);
    return !Object.keys(e).length;
  };

  const validateStep3 = () => {
    const e = {};
    if (!file) e.file = "Please upload a DWG or DXF file";
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleCreate = async () => {
    if (!validateStep3()) return;
    setSubmitting(true);
    await new Promise(r => setTimeout(r, 1500));
    const project = createMockProject({
      project_name: form.name,
      project_description: form.description,
      location: form.location,
      climate_info: {
        summer_temp: parseFloat(form.summer),
        winter_temp: parseFloat(form.winter),
        monsoon_temp: parseFloat(form.monsoon),
        zone: form.zone,
      },
    });
    saveProject(project);
    navigate(`/project/${project.id}`);
  };

  const StepIndicator = () => (
    <div className="flex items-center justify-center gap-2 mb-8">
      {[1, 2, 3].map((s, i) => (
        <div key={s} className="flex items-center gap-2">
          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
            step > s ? "bg-emerald-500 text-white" :
            step === s ? "bg-blue-600 text-white" :
            "bg-slate-100 text-gray-400"
          }`}>
            {step > s ? "✓" : s}
          </div>
          {i < 2 && <div className={`w-10 h-0.5 rounded ${step > s ? "bg-emerald-300" : "bg-slate-200"}`} />}
        </div>
      ))}
    </div>
  );

  return (
    <MainLayout>
      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">New HVAC Project</h1>
          <p className="text-gray-500 text-sm mt-1">Set up your project to begin automated analysis</p>
        </div>

        <StepIndicator />

        <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-8">

          {/* ── Step 1: Project Info ─────────────────────────────────────── */}
          {step === 1 && (
            <div className="space-y-5">
              <h2 className="font-semibold text-gray-800 text-lg">Project Information</h2>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Project Name *</label>
                <input
                  placeholder="e.g. Iceberg Tower — Office Block A"
                  value={form.name}
                  onChange={e => set("name", e.target.value)}
                  className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 focus:bg-white transition-all ${errors.name ? "border-red-300" : "border-slate-200"}`}
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
                <textarea
                  rows={3}
                  placeholder="Brief description of the building / scope of work"
                  value={form.description}
                  onChange={e => set("description", e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 focus:bg-white transition-all resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Location / City *</label>
                <input
                  placeholder="e.g. Bandra Kurla Complex, Mumbai"
                  value={form.location}
                  onChange={e => set("location", e.target.value)}
                  className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 focus:bg-white transition-all ${errors.location ? "border-red-300" : "border-slate-200"}`}
                />
                {errors.location && <p className="text-red-500 text-xs mt-1">{errors.location}</p>}
              </div>

              <div className="flex justify-end pt-2">
                <button onClick={() => validateStep1() && setStep(2)} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition-colors">
                  Next: Climate Data →
                </button>
              </div>
            </div>
          )}

          {/* ── Step 2: Climate ──────────────────────────────────────────── */}
          {step === 2 && (
            <div className="space-y-5">
              <h2 className="font-semibold text-gray-800 text-lg">Climate Information</h2>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">ASHRAE Climate Zone</label>
                <select
                  value={form.zone}
                  onChange={e => onZoneChange(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 focus:bg-white transition-all"
                >
                  {ASHRAE_ZONES.map(z => (
                    <option key={z.value} value={z.value}>{z.label}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-4">
                {[["summer", "Summer Temp (°C)", "☀️"], ["winter", "Winter Temp (°C)", "❄️"], ["monsoon", "Monsoon Temp (°C)", "🌧️"]].map(([field, label, icon]) => (
                  <div key={field}>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">{icon} {label}</label>
                    <input
                      type="number"
                      step="0.1"
                      value={form[field]}
                      onChange={e => set(field, e.target.value)}
                      className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 focus:bg-white text-center font-semibold"
                    />
                  </div>
                ))}
              </div>

              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm">
                <p className="font-semibold text-blue-800 mb-1">Design Temperature Difference</p>
                <p className="text-blue-700">
                  ΔT = {(parseFloat(form.summer) - 26).toFixed(1)}°C
                  <span className="text-blue-500 ml-2 text-xs">(Outdoor {form.summer}°C − Indoor setpoint 26°C)</span>
                </p>
              </div>

              <div className="flex justify-between pt-2">
                <button onClick={() => setStep(1)} className="text-sm text-gray-500 hover:text-gray-700 px-4 py-2 rounded-xl hover:bg-slate-50 transition-colors">
                  ← Back
                </button>
                <button onClick={() => setStep(3)} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition-colors">
                  Next: Upload Floor Plan →
                </button>
              </div>
            </div>
          )}

          {/* ── Step 3: Upload ───────────────────────────────────────────── */}
          {step === 3 && (
            <div className="space-y-5">
              <h2 className="font-semibold text-gray-800 text-lg">Upload Floor Plan</h2>

              <div
                className={`border-2 border-dashed rounded-2xl p-10 text-center transition-all ${
                  file ? "border-emerald-300 bg-emerald-50" : "border-slate-200 bg-slate-50 hover:border-blue-300 hover:bg-blue-50"
                }`}
                onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) setFile(f); }}
                onDragOver={e => e.preventDefault()}
              >
                {file ? (
                  <div className="flex flex-col items-center gap-2">
                    <div className="text-4xl">✅</div>
                    <p className="font-semibold text-emerald-700">{file.name}</p>
                    <p className="text-sm text-emerald-600">{(file.size / 1024).toFixed(1)} KB — Ready to process</p>
                    <button onClick={() => setFile(null)} className="text-xs text-gray-400 hover:text-gray-600 mt-1">Remove file</button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center text-2xl">📐</div>
                    <div>
                      <p className="font-semibold text-gray-700">Drop your DWG or DXF file here</p>
                      <p className="text-sm text-gray-400 mt-1">or click to browse</p>
                    </div>
                    <label className="cursor-pointer bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-5 py-2 rounded-xl transition-colors">
                      Browse Files
                      <input type="file" accept=".dwg,.dxf" className="hidden" onChange={e => { if (e.target.files[0]) setFile(e.target.files[0]); }} />
                    </label>
                    <p className="text-xs text-gray-400">Supported: .dwg, .dxf — Max 50 MB</p>
                  </div>
                )}
              </div>
              {errors.file && <p className="text-red-500 text-sm">{errors.file}</p>}

              <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 text-sm text-amber-800">
                <p className="font-semibold mb-1">Prototype Note</p>
                <p>The system will analyse <strong>Iceberg Office Tower — Block A</strong> (our pre-loaded reference project). AI layer detection, room extraction, and heat load calculation will run automatically.</p>
              </div>

              <div className="flex justify-between pt-2">
                <button onClick={() => setStep(2)} className="text-sm text-gray-500 hover:text-gray-700 px-4 py-2 rounded-xl hover:bg-slate-50 transition-colors">
                  ← Back
                </button>
                <button
                  onClick={handleCreate}
                  disabled={submitting}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-7 py-2.5 rounded-xl font-semibold text-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {submitting ? (
                    <>
                      <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                      Creating project...
                    </>
                  ) : "Create Project & Analyse →"}
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </MainLayout>
  );
}
