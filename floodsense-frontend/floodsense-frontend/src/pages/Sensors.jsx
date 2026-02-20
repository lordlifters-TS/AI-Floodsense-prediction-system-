import { useState, useEffect } from "react";
import { api } from "../api/client";
import { getRiskMeta, fmtPct, fmtTime } from "../utils";
import { Sparkline } from "../components/Sparkline";
import { useApp } from "../context/AppContext";

export default function Sensors() {
  const { wardSummary, historyMap, refreshHistory, setSelectedWardId } = useApp();
  const [ingestForm, setIngestForm] = useState({
    ward_id: "W1", rainfall_mm: 45, river_level_m: 3.5,
    soil_saturation: 0.6, drainage_capacity: 0.5, urban_cover: 0.4, source: "manual",
  });
  const [ingestResult, setIngestResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    wardSummary.forEach(w => refreshHistory(w.ward_id));
  }, [wardSummary, refreshHistory]);

  const handleIngest = async () => {
    setLoading(true);
    setIngestResult(null);
    try {
      const res = await api.ingestSensor({
        ...ingestForm,
        rainfall_mm: parseFloat(ingestForm.rainfall_mm),
        river_level_m: parseFloat(ingestForm.river_level_m),
        soil_saturation: parseFloat(ingestForm.soil_saturation),
        drainage_capacity: parseFloat(ingestForm.drainage_capacity),
        urban_cover: parseFloat(ingestForm.urban_cover),
      });
      setIngestResult(res);
      refreshHistory(ingestForm.ward_id);
    } catch (e) {
      setIngestResult({ error: e.message });
    }
    setLoading(false);
  };

  return (
    <div style={{ padding: "20px 24px" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 16 }}>

        {/* ── Sensor Table ── */}
        <div>
          <div style={{ color: "#2a2a3a", fontSize: 9, letterSpacing: 1, marginBottom: 12 }}>
            LIVE SENSOR MATRIX — UPDATES EVERY 3s
          </div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
              <thead>
                <tr style={{ borderBottom: "1px solid #1a1a22" }}>
                  {["Ward", "Risk", "Trend", "Alerts"].map(h => (
                    <th key={h} style={{
                      color: "#2a2a3a", fontSize: 9, letterSpacing: 1, fontWeight: 700,
                      padding: "8px 10px", textAlign: "left",
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {wardSummary.map((ward) => {
                  const r = getRiskMeta(ward.latest_probability);
                  const hist = historyMap[ward.ward_id] || [];
                  return (
                    <tr key={ward.ward_id}
                      onClick={() => setSelectedWardId(ward.ward_id)}
                      style={{
                        borderBottom: "1px solid #0f0f18",
                        cursor: "pointer", transition: "background 0.15s",
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = "#0e0e1a"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                    >
                      <td style={{ padding: "10px 10px" }}>
                        <div style={{ color: "#ddd", fontWeight: 700 }}>{ward.ward_name}</div>
                        <div style={{ color: "#2a2a3a", fontSize: 9 }}>{ward.county}</div>
                      </td>
                      <td style={{ padding: "10px 10px" }}>
                        <span style={{
                          background: r.bg, color: r.color, fontSize: 9,
                          padding: "3px 8px", borderRadius: 4, fontWeight: 700, letterSpacing: 1,
                        }}>{r.label}</span>
                        <div style={{ color: r.color, fontFamily: "monospace", fontSize: 12, fontWeight: 700, marginTop: 3 }}>
                          {fmtPct(ward.latest_probability)}
                        </div>
                      </td>
                      <td style={{ padding: "10px 10px" }}>
                        <Sparkline data={hist.map(h => h.flood_probability)} color={r.color} width={90} height={30} />
                      </td>
                      <td style={{ padding: "10px 10px" }}>
                        {ward.unacknowledged_alerts > 0
                          ? <span style={{ color: "#ff2d55", fontSize: 10 }}>⚠ {ward.unacknowledged_alerts}</span>
                          : <span style={{ color: "#2a2a3a", fontSize: 10 }}>—</span>
                        }
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* History charts grid */}
          <div style={{ marginTop: 24 }}>
            <div style={{ color: "#2a2a3a", fontSize: 9, letterSpacing: 1, marginBottom: 12 }}>PROBABILITY TRENDS</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
              {wardSummary.map(ward => {
                const r = getRiskMeta(ward.latest_probability);
                const hist = historyMap[ward.ward_id] || [];
                return (
                  <div key={ward.ward_id} style={{
                    background: "#0c0c14", border: "1px solid #1a1a22", borderRadius: 10, padding: 12,
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                      <span style={{ color: "#aaa", fontSize: 10 }}>{ward.ward_name}</span>
                      <span style={{ color: r.color, fontSize: 11, fontWeight: 700, fontFamily: "monospace" }}>
                        {fmtPct(ward.latest_probability)}
                      </span>
                    </div>
                    <Sparkline data={hist.map(h => h.flood_probability)} color={r.color} width="100%" height={36} />
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── Manual Sensor Ingest Form ── */}
        <div>
          <div style={{
            background: "#0c0c14", border: "1px solid #1a1a22",
            borderRadius: 12, padding: 16,
          }}>
            <div style={{ color: "#fff", fontWeight: 700, fontSize: 13, marginBottom: 4, fontFamily: "'Syne', sans-serif" }}>
              Manual Sensor Input
            </div>
            <div style={{ color: "#2a2a3a", fontSize: 10, marginBottom: 16 }}>
              POST → /predict/sensor
            </div>

            {[
              { key: "ward_id", label: "Ward ID", type: "select", options: ["W1","W2","W3","W4","W5","W6"] },
              { key: "rainfall_mm", label: "Rainfall (mm/h)", type: "number", min: 0, max: 200 },
              { key: "river_level_m", label: "River Level (m)", type: "number", min: 0, max: 10 },
              { key: "soil_saturation", label: "Soil Saturation (0-1)", type: "number", min: 0, max: 1, step: 0.01 },
              { key: "drainage_capacity", label: "Drainage (0-1)", type: "number", min: 0, max: 1, step: 0.01 },
              { key: "urban_cover", label: "Urban Cover (0-1)", type: "number", min: 0, max: 1, step: 0.01 },
            ].map(field => (
              <div key={field.key} style={{ marginBottom: 10 }}>
                <div style={{ color: "#444", fontSize: 9, letterSpacing: 0.5, marginBottom: 4 }}>{field.label}</div>
                {field.type === "select" ? (
                  <select
                    value={ingestForm[field.key]}
                    onChange={e => setIngestForm(p => ({ ...p, [field.key]: e.target.value }))}
                    style={{
                      width: "100%", background: "#080810", border: "1px solid #1a1a22",
                      borderRadius: 6, padding: "6px 8px", color: "#ddd", fontSize: 11,
                    }}
                  >
                    {field.options.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                ) : (
                  <input
                    type="number"
                    min={field.min} max={field.max} step={field.step || 0.1}
                    value={ingestForm[field.key]}
                    onChange={e => setIngestForm(p => ({ ...p, [field.key]: e.target.value }))}
                    style={{
                      width: "100%", background: "#080810", border: "1px solid #1a1a22",
                      borderRadius: 6, padding: "6px 8px", color: "#ddd", fontSize: 11,
                    }}
                  />
                )}
              </div>
            ))}

            <button
              onClick={handleIngest}
              disabled={loading}
              style={{
                width: "100%", background: loading ? "#111" : "#0055ff",
                border: "none", borderRadius: 8, padding: "10px",
                color: "#fff", fontSize: 12, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer",
                transition: "background 0.2s",
              }}
            >
              {loading ? "Sending..." : "Send Reading →"}
            </button>

            {/* Result */}
            {ingestResult && (
              <div style={{
                marginTop: 12, background: "#080810", border: "1px solid #1a1a22",
                borderRadius: 8, padding: 10,
              }}>
                {ingestResult.error ? (
                  <div style={{ color: "#ff2d55", fontSize: 11 }}>❌ {ingestResult.error}</div>
                ) : (
                  <>
                    <div style={{ color: "#30d158", fontSize: 10, marginBottom: 6 }}>✅ Reading saved</div>
                    <div style={{ color: "#555", fontSize: 9, marginBottom: 2 }}>Flood Probability</div>
                    <div style={{
                      color: getRiskMeta(ingestResult.flood_probability).color,
                      fontSize: 22, fontWeight: 800, fontFamily: "monospace",
                    }}>{fmtPct(ingestResult.flood_probability)}</div>
                    <div style={{
                      color: getRiskMeta(ingestResult.flood_probability).color,
                      fontSize: 9, letterSpacing: 1,
                    }}>{ingestResult.risk_label}</div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
