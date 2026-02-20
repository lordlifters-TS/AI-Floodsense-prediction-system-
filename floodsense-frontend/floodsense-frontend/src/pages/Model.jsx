import { useState } from "react";

const features = [
  { name: "Soil Saturation",    weight: 0.250,  color: "#ff9500", icon: "🟤", desc: "How wet the ground already is — key amplifier" },
  { name: "River Level",        weight: 0.180,  color: "#0088ff", icon: "🌊", desc: "Metres above normal river level" },
  { name: "Urban Cover",        weight: 0.150,  color: "#bf5af2", icon: "🏙", desc: "Concrete surfaces that block absorption" },
  { name: "Rainfall Intensity", weight: 0.035,  color: "#00ccff", icon: "🌧", desc: "Current mm per hour" },
  { name: "Drainage Capacity",  weight: -0.220, color: "#ff2d55", icon: "🔻", desc: "Negative weight — good drainage reduces risk" },
];

const thresholds = [
  { label: "CRITICAL", range: "≥ 75%",   action: "Auto-evacuate + SMS blast to all residents",    color: "#ff2d55", tier: 4 },
  { label: "HIGH",     range: "55–74%",  action: "Warning SMS + prepare evacuation routes",        color: "#ff9500", tier: 3 },
  { label: "MODERATE", range: "35–54%",  action: "Activate monitoring + brief response teams",     color: "#ffd60a", tier: 2 },
  { label: "LOW",      range: "< 35%",   action: "Standard monitoring only",                       color: "#30d158", tier: 1 },
];

const sources = [
  { name: "Kenya Meteorological Dept",  url: "https://www.meteo.go.ke",              desc: "Rainfall & weather data",             icon: "🌦" },
  { name: "Water Resources Authority",  url: "https://www.wra.go.ke",               desc: "River level monitoring",              icon: "🌊" },
  { name: "CHIRPS Rainfall Data",       url: "https://www.chc.ucsb.edu/data/chirps", desc: "Satellite rainfall estimates",        icon: "🛰" },
];

// Simulate sigmoid output for demo slider
function sigmoid(z) { return 1 / (1 + Math.exp(-z)); }

function computeP(vals) {
  const z = -2.1
    + 0.035  * vals.rain
    + 0.180  * vals.river
    + 0.250  * vals.soil
    - 0.220  * vals.drain
    + 0.150  * vals.urban;
  return sigmoid(z);
}

function getRisk(p) {
  if (p >= 0.75) return { label: "CRITICAL", color: "#ff2d55", bg: "rgba(255,45,85,0.12)" };
  if (p >= 0.55) return { label: "HIGH",     color: "#ff9500", bg: "rgba(255,149,0,0.12)" };
  if (p >= 0.35) return { label: "MODERATE", color: "#ffd60a", bg: "rgba(255,214,10,0.12)" };
  return                { label: "LOW",      color: "#30d158", bg: "rgba(48,209,88,0.12)" };
}

// Tiny arc/gauge component
function Gauge({ value, color, size = 88 }) {
  const r = (size / 2) - 8;
  const circ = Math.PI * r;
  const dash = circ * value;
  return (
    <svg width={size} height={size / 2 + 10} viewBox={`0 0 ${size} ${size / 2 + 10}`}>
      <path d={`M8,${size/2} A${r},${r} 0 0,1 ${size-8},${size/2}`}
        fill="none" stroke="#111" strokeWidth="7" strokeLinecap="round"/>
      <path d={`M8,${size/2} A${r},${r} 0 0,1 ${size-8},${size/2}`}
        fill="none" stroke={color} strokeWidth="7" strokeLinecap="round"
        strokeDasharray={`${dash} ${circ}`}
        style={{ filter: `drop-shadow(0 0 4px ${color}88)`, transition: "stroke-dasharray 0.5s ease" }}
      />
      <text x={size/2} y={size/2 + 6} textAnchor="middle" fill={color}
        fontSize="13" fontWeight="800" fontFamily="monospace">{Math.round(value*100)}%</text>
    </svg>
  );
}

export default function Model() {
  const [tab, setTab] = useState("overview"); // overview | simulator | thresholds | sources
  const [hoveredFeature, setHoveredFeature] = useState(null);
  const [sim, setSim] = useState({ rain: 45, river: 3.5, soil: 0.6, drain: 0.4, urban: 0.4 });

  const simP  = computeP(sim);
  const simR  = getRisk(simP);
  const maxW  = Math.max(...features.map(f => Math.abs(f.weight)));

  const tabs = [
    { id: "overview",    label: "📊 Overview" },
    { id: "simulator",  label: "🎛 Simulator" },
    { id: "thresholds", label: "⚡ Thresholds" },
    { id: "sources",    label: "🗄 Data Sources" },
  ];

  return (
    <div style={{ padding: "22px 26px", maxWidth: 800, fontFamily: "'Syne', sans-serif" }}>
      <style>{`
        @keyframes pulse  { 0%,100%{opacity:1} 50%{opacity:0.2} }
        @keyframes fadeIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        @keyframes barGrow{ from{width:0} to{width:var(--w)} }
        .model-tab:hover { background:#0d0d1c !important; color:#aaa !important; }
        .src-card:hover  { border-color:#0088ff55 !important; background:#0a0a14 !important; }
        .sim-slider { -webkit-appearance:none; appearance:none; width:100%; height:4px; border-radius:2px; background:#111; outline:none; cursor:pointer; }
        .sim-slider::-webkit-slider-thumb { -webkit-appearance:none; width:14px; height:14px; border-radius:50%; background:var(--thumb); border:2px solid #000; cursor:pointer; box-shadow:0 0 6px var(--thumb); }
        .feature-row:hover .feature-desc { opacity:1 !important; max-height:30px !important; }
        ::-webkit-scrollbar { width:3px; }
        ::-webkit-scrollbar-thumb { background:#1a1a2a; }
        code { font-family: 'JetBrains Mono', monospace; }
      `}</style>

      {/* ── Page header ── */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ color: "#fff", fontWeight: 800, fontSize: 18, letterSpacing: -0.5 }}>
          ML <span style={{ color: "#0088ff" }}>Model</span>
        </div>
        <div style={{ color: "#2a2a4a", fontSize: 9, letterSpacing: 2, marginTop: 2 }}>
          GRADIENT BOOSTING CLASSIFIER · KENYAN HYDROLOGICAL PATTERNS
        </div>
      </div>

      {/* ── Model summary pills ── */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {[
          ["Training samples", "8,000"],
          ["Features",         "5"],
          ["Algorithm",        "Gradient Boosting"],
          ["Output",           "Flood Probability"],
        ].map(([k, v]) => (
          <div key={k} style={{
            background: "#0a0a14", border: "1px solid #1a1a2a", borderRadius: 8,
            padding: "6px 14px", display: "flex", gap: 8, alignItems: "center",
          }}>
            <span style={{ color: "#2a2a4a", fontSize: 9 }}>{k}</span>
            <span style={{ color: "#ccc", fontSize: 11, fontWeight: 700 }}>{v}</span>
          </div>
        ))}
      </div>

      {/* ── Tab nav ── */}
      <div style={{ display: "flex", gap: 4, marginBottom: 18, background: "#080810", borderRadius: 10, padding: 3, border: "1px solid #1a1a2a" }}>
        {tabs.map(t => (
          <button key={t.id} className="model-tab" onClick={() => setTab(t.id)} style={{
            flex: 1, padding: "8px 6px", borderRadius: 8, border: "none", cursor: "pointer",
            background: tab === t.id ? "linear-gradient(135deg,#0a0a1f,#0d0d2a)" : "transparent",
            color: tab === t.id ? "#fff" : "#2a2a4a",
            fontSize: 10, fontWeight: 800, letterSpacing: 0.3,
            boxShadow: tab === t.id ? "0 2px 10px #00000044, 0 0 0 1px #0044ff22" : "none",
            transition: "all 0.2s",
          }}>{t.label}</button>
        ))}
      </div>

      {/* ══════════════ OVERVIEW TAB ══════════════ */}
      {tab === "overview" && (
        <div style={{ animation: "fadeIn 0.3s ease" }}>

          {/* Formula card */}
          <div style={{ background: "#09090f", border: "1px solid #1a1a22", borderRadius: 14, padding: 20, marginBottom: 14 }}>
            <div style={{ color: "#2a2a4a", fontSize: 8, letterSpacing: 2, marginBottom: 12 }}>LOGISTIC REGRESSION FORMULA (APPROXIMATION)</div>
            <div style={{
              background: "#060610", borderRadius: 10, padding: "16px 18px",
              fontFamily: "monospace", fontSize: 11, border: "1px solid #12121e", lineHeight: 2,
            }}>
              <div><span style={{ color: "#555" }}>P(flood) = σ(z)</span><span style={{ color: "#2a2a4a" }}>   where   </span><span style={{ color: "#555" }}>σ(z) = 1 / (1 + e⁻ᶻ)</span></div>
              <div style={{ marginTop: 4 }}><span style={{ color: "#30d158" }}>z</span><span style={{ color: "#444" }}> = </span><span style={{ color: "#666" }}>-2.1</span><span style={{ color: "#2a2a4a" }}> (bias)</span></div>
              {[
                ["+", "0.035", "#00ccff", "× rainfall_mm"],
                ["+", "0.180", "#0088ff", "× river_level_m"],
                ["+", "0.250", "#ff9500", "× soil_saturation"],
                ["−", "0.220", "#ff2d55", "× drainage_capacity"],
                ["+", "0.150", "#bf5af2", "× urban_cover"],
              ].map(([op, coef, c, rest]) => (
                <div key={rest} style={{ marginLeft: 20 }}>
                  <span style={{ color: "#333" }}>{op} </span>
                  <span style={{ color: c, fontWeight: 700 }}>{coef}</span>
                  <span style={{ color: "#444" }}> {rest}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Feature importance */}
          <div style={{ background: "#09090f", border: "1px solid #1a1a22", borderRadius: 14, padding: 20 }}>
            <div style={{ color: "#2a2a4a", fontSize: 8, letterSpacing: 2, marginBottom: 16 }}>FEATURE IMPORTANCE (ABSOLUTE WEIGHT)</div>
            {features
              .slice()
              .sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight))
              .map((f, i) => {
                const abs = Math.abs(f.weight);
                const barW = (abs / maxW) * 100;
                const isHov = hoveredFeature === f.name;
                return (
                  <div key={f.name} className="feature-row"
                    onMouseEnter={() => setHoveredFeature(f.name)}
                    onMouseLeave={() => setHoveredFeature(null)}
                    style={{ marginBottom: 14, cursor: "default" }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontSize: 14 }}>{f.icon}</span>
                        <span style={{ color: isHov ? "#fff" : "#ccc", fontSize: 12, fontWeight: 700, transition: "color 0.15s" }}>{f.name}</span>
                        <span style={{ color: f.weight < 0 ? "#ff2d5566" : "#30d15844", fontSize: 9, background: f.weight < 0 ? "rgba(255,45,85,0.08)" : "rgba(48,209,88,0.08)", padding: "1px 6px", borderRadius: 4, fontWeight: 700 }}>
                          {f.weight < 0 ? "REDUCES RISK" : "INCREASES RISK"}
                        </span>
                      </div>
                      <span style={{ color: f.color, fontFamily: "monospace", fontWeight: 800, fontSize: 13 }}>
                        {f.weight > 0 ? "+" : ""}{f.weight.toFixed(3)}
                      </span>
                    </div>
                    {/* Bar */}
                    <div style={{ height: 6, background: "#0d0d14", borderRadius: 3, overflow: "hidden", position: "relative" }}>
                      <div style={{
                        width: `${barW}%`, height: "100%", background: f.color, borderRadius: 3,
                        boxShadow: `0 0 8px ${f.color}66`, transition: "width 0.5s ease",
                      }}/>
                    </div>
                    {/* Desc — shown on hover */}
                    <div className="feature-desc" style={{
                      color: "#444", fontSize: 9, marginTop: 4,
                      opacity: isHov ? 1 : 0, maxHeight: isHov ? 30 : 0,
                      overflow: "hidden", transition: "all 0.2s",
                    }}>{f.desc}</div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* ══════════════ SIMULATOR TAB ══════════════ */}
      {tab === "simulator" && (
        <div style={{ animation: "fadeIn 0.3s ease" }}>
          <div style={{ background: "#09090f", border: `1px solid ${simR.color}33`, borderRadius: 14, padding: 20 }}>
            <div style={{ color: "#2a2a4a", fontSize: 8, letterSpacing: 2, marginBottom: 18 }}>
              INTERACTIVE MODEL SIMULATOR — ADJUST INPUTS TO SEE PREDICTION
            </div>

            {/* Output display */}
            <div style={{
              background: simR.bg, border: `1px solid ${simR.color}44`,
              borderRadius: 12, padding: "18px 20px", marginBottom: 22,
              display: "flex", alignItems: "center", justifyContent: "space-between",
            }}>
              <div>
                <div style={{ color: "#444", fontSize: 9, letterSpacing: 2, marginBottom: 6 }}>MODEL OUTPUT</div>
                <div style={{ color: simR.color, fontSize: 48, fontWeight: 800, fontFamily: "monospace", lineHeight: 1, textShadow: `0 0 24px ${simR.color}66` }}>
                  {Math.round(simP * 100)}%
                </div>
                <div style={{ color: simR.color, fontSize: 10, fontWeight: 800, letterSpacing: 3, marginTop: 4, animation: simP >= 0.75 ? "pulse 1s infinite" : "none" }}>
                  {simR.label}
                </div>
              </div>
              <Gauge value={simP} color={simR.color} size={100}/>
            </div>

            {/* Sliders */}
            {[
              { key: "rain",  label: "Rainfall Intensity", unit: "mm/h",  min: 0,   max: 120, step: 1,    color: "#00ccff" },
              { key: "river", label: "River Level",        unit: "m",     min: 0.3, max: 8,   step: 0.1,  color: "#0088ff" },
              { key: "soil",  label: "Soil Saturation",    unit: "%",     min: 0,   max: 1,   step: 0.01, color: "#ff9500", fmt: v => `${Math.round(v*100)}%` },
              { key: "drain", label: "Drainage Capacity",  unit: "%",     min: 0.05,max: 1,   step: 0.01, color: "#30d158", fmt: v => `${Math.round(v*100)}%` },
              { key: "urban", label: "Urban Cover",        unit: "%",     min: 0,   max: 1,   step: 0.01, color: "#bf5af2", fmt: v => `${Math.round(v*100)}%` },
            ].map(s => {
              const val = sim[s.key];
              const fmt = s.fmt ? s.fmt(val) : `${typeof val === "number" && val < 2 ? val.toFixed(2) : Math.round(val)} ${s.unit}`;
              const pct = ((val - s.min) / (s.max - s.min)) * 100;
              return (
                <div key={s.key} style={{ marginBottom: 18 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <span style={{ color: "#666", fontSize: 11 }}>{s.label}</span>
                    <span style={{ color: s.color, fontFamily: "monospace", fontSize: 12, fontWeight: 700 }}>{fmt}</span>
                  </div>
                  <input
                    type="range" min={s.min} max={s.max} step={s.step} value={val}
                    onChange={e => setSim(prev => ({ ...prev, [s.key]: parseFloat(e.target.value) }))}
                    className="sim-slider"
                    style={{ "--thumb": s.color, background: `linear-gradient(to right,${s.color} ${pct}%,#111 ${pct}%)` }}
                  />
                </div>
              );
            })}

            <div style={{ color: "#1a1a2a", fontSize: 9, marginTop: 4, textAlign: "center" }}>
              Values fed into the sigmoid function in real time — same formula the backend uses.
            </div>
          </div>
        </div>
      )}

      {/* ══════════════ THRESHOLDS TAB ══════════════ */}
      {tab === "thresholds" && (
        <div style={{ animation: "fadeIn 0.3s ease" }}>
          <div style={{ background: "#09090f", border: "1px solid #1a1a22", borderRadius: 14, padding: 20, marginBottom: 14 }}>
            <div style={{ color: "#2a2a4a", fontSize: 8, letterSpacing: 2, marginBottom: 18 }}>ALERT THRESHOLDS & AUTOMATED ACTIONS</div>
            {thresholds.map((t, i) => (
              <div key={t.label} style={{
                background: `${t.color}08`,
                border: `1px solid ${t.color}22`,
                borderLeft: `3px solid ${t.color}`,
                borderRadius: 10, padding: "14px 16px",
                marginBottom: i < thresholds.length - 1 ? 10 : 0,
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
                  <span style={{
                    background: `${t.color}18`, color: t.color, fontSize: 8, fontWeight: 800,
                    padding: "3px 10px", borderRadius: 5, letterSpacing: 1.5,
                  }}>{t.label}</span>
                  <span style={{
                    background: "#111", color: t.color, fontFamily: "monospace",
                    fontSize: 11, fontWeight: 700, padding: "2px 10px", borderRadius: 5,
                  }}>{t.range}</span>
                </div>
                <div style={{ color: "#888", fontSize: 11, lineHeight: 1.5 }}>
                  <span style={{ color: "#444", fontSize: 9 }}>AUTOMATED ACTION: </span>{t.action}
                </div>
                {/* Visual bar */}
                <div style={{ marginTop: 10, height: 3, background: "#111", borderRadius: 2, overflow: "hidden" }}>
                  <div style={{ width: `${(t.tier / 4) * 100}%`, height: "100%", background: t.color, borderRadius: 2, boxShadow: `0 0 6px ${t.color}88` }}/>
                </div>
              </div>
            ))}
          </div>

          {/* Train command */}
          <div style={{ background: "#09090f", border: "1px solid #1a1a22", borderRadius: 14, padding: 18 }}>
            <div style={{ color: "#2a2a4a", fontSize: 8, letterSpacing: 2, marginBottom: 12 }}>RETRAIN WITH REAL DATA</div>
            <div style={{
              background: "#06060e", borderRadius: 8, padding: "12px 16px",
              fontFamily: "monospace", fontSize: 11, border: "1px solid #10101a",
              display: "flex", alignItems: "center", justifyContent: "space-between",
            }}>
              <code style={{ color: "#0088ff" }}>python ml/train.py <span style={{ color: "#30d158" }}>--data</span> <span style={{ color: "#ff9500" }}>historical_floods.csv</span></code>
              <button
                onClick={() => navigator.clipboard?.writeText("python ml/train.py --data historical_floods.csv")}
                style={{
                  background: "#0a0a18", border: "1px solid #1a1a2a", borderRadius: 5,
                  padding: "3px 10px", color: "#2a2a4a", fontSize: 9, cursor: "pointer",
                  fontFamily: "monospace",
                }}
              >Copy</button>
            </div>
            <div style={{ color: "#333", fontSize: 10, marginTop: 10 }}>
              Replace synthetic training data with real CSV from Kenya Meteorological Dept to improve accuracy. Expected columns: <code style={{ color: "#0088ff", background: "#080810", padding: "1px 5px", borderRadius: 3 }}>rainfall_mm, river_level_m, soil_saturation, drainage_capacity, urban_cover, flood_occurred</code>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════ DATA SOURCES TAB ══════════════ */}
      {tab === "sources" && (
        <div style={{ animation: "fadeIn 0.3s ease" }}>
          <div style={{ background: "#09090f", border: "1px solid #1a1a22", borderRadius: 14, padding: 20, marginBottom: 14 }}>
            <div style={{ color: "#2a2a4a", fontSize: 8, letterSpacing: 2, marginBottom: 16 }}>REAL DATA SOURCES (KENYA)</div>
            {sources.map(s => (
              <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer" className="src-card"
                style={{
                  display: "flex", gap: 14, alignItems: "center",
                  background: "#0a0a12", border: "1px solid #1a1a2a",
                  borderRadius: 10, padding: "14px 16px", marginBottom: 10,
                  textDecoration: "none", transition: "all 0.15s", cursor: "pointer",
                }}
              >
                <div style={{ fontSize: 24, width: 36, textAlign: "center", flexShrink: 0 }}>{s.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ color: "#0088ff", fontSize: 12, fontWeight: 700, marginBottom: 3 }}>{s.name}</div>
                  <div style={{ color: "#333", fontSize: 9, fontFamily: "monospace", marginBottom: 4 }}>{s.url}</div>
                  <div style={{ color: "#555", fontSize: 10 }}>{s.desc}</div>
                </div>
                <div style={{ color: "#1a1a2a", fontSize: 14 }}>↗</div>
              </a>
            ))}
          </div>

          {/* Integration snippet */}
          <div style={{ background: "#09090f", border: "1px solid #1a1a22", borderRadius: 14, padding: 18 }}>
            <div style={{ color: "#2a2a4a", fontSize: 8, letterSpacing: 2, marginBottom: 12 }}>PIPELINE OVERVIEW</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              {["KMD / WRA API", "→", "Ingest Script", "→", "Feature Engineering", "→", "ML Model", "→", "Risk Score", "→", "Dashboard"].map((s, i) => (
                s === "→"
                  ? <span key={i} style={{ color: "#1a1a2a", fontSize: 14 }}>→</span>
                  : <div key={i} style={{
                      background: "#0a0a14", border: "1px solid #1a1a2a", borderRadius: 6,
                      padding: "5px 10px", color: "#555", fontSize: 9, fontWeight: 700, letterSpacing: 0.5,
                    }}>{s}</div>
              ))}
            </div>
            <div style={{ marginTop: 16, color: "#333", fontSize: 10, lineHeight: 1.7 }}>
              Connect real-time feeds by implementing <code style={{ color: "#0088ff", background: "#080810", padding: "1px 5px", borderRadius: 3 }}>ml/ingest.py</code> to pull from the APIs above, then POST sensor readings to <code style={{ color: "#ff9500", background: "#080810", padding: "1px 5px", borderRadius: 3 }}>/predict/sensor</code> — the dashboard updates automatically.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}