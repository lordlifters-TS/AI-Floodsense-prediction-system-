import { useState } from "react";
import { api } from "../api/client";
import { getRiskMeta } from "../utils";

const DEFAULTS = {
  rainfall_mm: 60, river_level_m: 4.2,
  soil_saturation: 0.75, drainage_capacity: 0.35, urban_cover: 0.5,
};

const PRESETS = [
  { name: "🌧 Moderate Rain", values: { rainfall_mm: 40, river_level_m: 3, soil_saturation: 0.5, drainage_capacity: 0.6, urban_cover: 0.3 } },
  { name: "⛈ Heavy Storm", values: { rainfall_mm: 90, river_level_m: 5.5, soil_saturation: 0.85, drainage_capacity: 0.2, urban_cover: 0.5 } },
  { name: "🚨 Flash Flood", values: { rainfall_mm: 150, river_level_m: 7.0, soil_saturation: 0.95, drainage_capacity: 0.1, urban_cover: 0.7 } },
  { name: "☀ Dry Season", values: { rainfall_mm: 5, river_level_m: 1.5, soil_saturation: 0.2, drainage_capacity: 0.9, urban_cover: 0.3 } },
];

export default function Predict() {
  const [form, setForm] = useState(DEFAULTS);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);

  const handlePredict = async () => {
    setLoading(true);
    try {
      const res = await api.predict({
        rainfall_mm: parseFloat(form.rainfall_mm),
        river_level_m: parseFloat(form.river_level_m),
        soil_saturation: parseFloat(form.soil_saturation),
        drainage_capacity: parseFloat(form.drainage_capacity),
        urban_cover: parseFloat(form.urban_cover),
      });
      setResult(res);
      setHistory(prev => [{ ...res, time: new Date().toLocaleTimeString(), inputs: { ...form } }, ...prev.slice(0, 9)]);
    } catch (e) {
      setResult({ error: e.message });
    }
    setLoading(false);
  };

  const r = result && !result.error ? getRiskMeta(result.flood_probability) : null;

  return (
    <div style={{ padding: "20px 24px" }}>
      <div style={{ display: "grid", gridTemplateColumns: "340px 1fr", gap: 20 }}>

        {/* Form */}
        <div>
          <div style={{
            background: "#f316bc", border: "1px solid #d9ec2b", borderRadius: 12, padding: 18,
          }}>
            <div style={{ color: "#fff", fontWeight: 800, fontSize: 14, marginBottom: 4, fontFamily: "'Syne', sans-serif" }}>
              Flood Prediction
            </div>
            <div style={{ color: "rgb(236, 236, 247)", fontSize: 9, letterSpacing: 1, marginBottom: 16 }}>
              POST → /predict/
            </div>

            {/* Presets */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ color: "#82eb51", fontSize: 9, letterSpacing: 1, marginBottom: 8 }}>SCENARIO PRESETS</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => setForm(p.values)} style={{
                    background: "#101099", border: "1px solid #6d6db8", borderRadius: 6,
                    padding: "6px 8px", color: "#aaa", fontSize: 10, cursor: "pointer",
                    textAlign: "left", transition: "border-color 0.2s",
                  }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = "#0088ff"}
                  onMouseLeave={e => e.currentTarget.style.borderColor = "#1a1a22"}
                  >{p.name}</button>
                ))}
              </div>
            </div>

            {/* Sliders */}
            {[
              { key: "rainfall_mm", label: "Rainfall Intensity", unit: " mm/h", min: 0, max: 200 },
              { key: "river_level_m", label: "River Level", unit: " m", min: 0, max: 10 },
              { key: "soil_saturation", label: "Soil Saturation", unit: "%", min: 0, max: 1, step: 0.01, scale: 100 },
              { key: "drainage_capacity", label: "Drainage Capacity", unit: "%", min: 0, max: 1, step: 0.01, scale: 100 },
              { key: "urban_cover", label: "Urban Cover", unit: "%", min: 0, max: 1, step: 0.01, scale: 100 },
            ].map(field => {
              const displayVal = field.scale ? (parseFloat(form[field.key]) * field.scale).toFixed(0) : parseFloat(form[field.key]).toFixed(1);
              return (
                <div key={field.key} style={{ marginBottom: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                    <span style={{ color: "#444", fontSize: 10 }}>{field.label}</span>
                    <span style={{ color: "#0088ff", fontSize: 11, fontFamily: "monospace", fontWeight: 700 }}>
                      {displayVal}{field.unit}
                    </span>
                  </div>
                  <input
                    type="range" min={field.min} max={field.max} step={field.step || 0.5}
                    value={form[field.key]}
                    onChange={e => setForm(p => ({ ...p, [field.key]: e.target.value }))}
                    style={{ width: "100%", accentColor: "#0088ff" }}
                  />
                </div>
              );
            })}

            <button
              onClick={handlePredict}
              disabled={loading}
              style={{
                width: "100%", background: loading ? "#111" : "linear-gradient(135deg, #0044cc, #0088ff)",
                border: "none", borderRadius: 8, padding: "12px",
                color: "#fff", fontSize: 13, fontWeight: 800, cursor: loading ? "not-allowed" : "pointer",
                fontFamily: "'Syne', sans-serif", letterSpacing: 0.5,
              }}
            >
              {loading ? "Running Model..." : "Run Prediction →"}
            </button>
          </div>
        </div>

        {/* Result + History */}
        <div>
          {/* Result card */}
          {result && !result.error && r && (
            <div style={{
              background: "#0c0c14", border: `1px solid ${r.color}44`,
              borderRadius: 12, padding: 20, marginBottom: 16,
              boxShadow: `0 0 40px ${r.color}18`,
              animation: "slideIn 0.3s ease",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                <div>
                  <div style={{ color: "#555", fontSize: 10, letterSpacing: 1, marginBottom: 4 }}>FLOOD PROBABILITY</div>
                  <div style={{ color: r.color, fontSize: 52, fontWeight: 800, fontFamily: "'Space Mono', monospace", lineHeight: 1 }}>
                    {Math.round(result.flood_probability * 100)}%
                  </div>
                </div>
                <div style={{
                  background: r.bg, border: `1px solid ${r.color}`, borderRadius: 10,
                  padding: "10px 16px", textAlign: "center",
                }}>
                  <div style={{ color: r.color, fontSize: 16, fontWeight: 800, letterSpacing: 2 }}>{r.label}</div>
                  <div style={{ color: "#333", fontSize: 9, marginTop: 3 }}>Confidence: {result.confidence}</div>
                </div>
              </div>

              {/* Big prob bar */}
              <div style={{ marginBottom: 16 }}>
                <div style={{ height: 10, background: "#111", borderRadius: 5, overflow: "hidden" }}>
                  <div style={{
                    width: `${result.flood_probability * 100}%`, height: "100%",
                    background: `linear-gradient(90deg, #0044cc, ${r.color})`,
                    borderRadius: 5, transition: "width 0.8s ease",
                    boxShadow: `0 0 12px ${r.color}`,
                  }} />
                </div>
              </div>

              <div style={{
                background: r.bg, borderRadius: 8, padding: "10px 14px",
                color: r.color, fontSize: 12, lineHeight: 1.5,
              }}>
                💡 {result.recommendation}
              </div>
            </div>
          )}

          {result?.error && (
            <div style={{
              background: "#1a0810", border: "1px solid #ff2d5544",
              borderRadius: 12, padding: 16, marginBottom: 16, color: "#ff2d55", fontSize: 12,
            }}>❌ {result.error}</div>
          )}

          {/* Prediction history */}
          {history.length > 0 && (
            <div style={{ background: "#0c0c14", border: "1px solid #1a1a22", borderRadius: 12, padding: 16 }}>
              <div style={{ color: "#2a2a3a", fontSize: 9, letterSpacing: 1, marginBottom: 12 }}>PREDICTION HISTORY (SESSION)</div>
              {history.map((h, i) => {
                const hr = getRiskMeta(h.flood_probability);
                return (
                  <div key={i} style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    padding: "8px 0", borderBottom: "1px solid #0f0f18",
                  }}>
                    <div style={{ color: "#555", fontSize: 10 }}>{h.time}</div>
                    <div style={{ fontSize: 10, color: "#333" }}>
                      rain:{parseFloat(h.inputs.rainfall_mm).toFixed(0)} · river:{parseFloat(h.inputs.river_level_m).toFixed(1)}m
                    </div>
                    <div style={{
                      color: hr.color, fontFamily: "monospace", fontWeight: 700,
                      fontSize: 14,
                    }}>
                      {Math.round(h.flood_probability * 100)}%
                    </div>
                    <span style={{
                      background: hr.bg, color: hr.color, fontSize: 8,
                      padding: "2px 7px", borderRadius: 4, fontWeight: 700, letterSpacing: 1,
                    }}>{hr.label}</span>
                  </div>
                );
              })}
            </div>
          )}

          {!result && (
            <div style={{
              background: "#0c0c14", border: "1px solid #1a1a22", borderRadius: 12,
              padding: "80px 0", textAlign: "center", color: "#2a2a3a",
            }}>
              Adjust sliders and click Run Prediction
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
