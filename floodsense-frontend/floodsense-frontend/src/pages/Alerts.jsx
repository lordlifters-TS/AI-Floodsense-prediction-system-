import { useState } from "react";
import { useApp } from "../context/AppContext";
import { getRiskMeta, fmtDateTime } from "../utils";

export default function Alerts() {
  const { alerts, alertStats, acknowledgeAlert } = useApp();
  const [filter, setFilter]   = useState("ALL");   // ALL | CRITICAL | HIGH | MODERATE
  const [acking, setAcking]   = useState(null);    // id being acknowledged
  const [search, setSearch]   = useState("");

  const filtered = alerts.filter(a => {
    const r = getRiskMeta(a.flood_probability);
    const matchFilter = filter === "ALL" || r.label === filter;
    const matchSearch = !search.trim() ||
      a.ward_id?.toLowerCase().includes(search.toLowerCase()) ||
      a.message?.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const handleAck = async (id) => {
    setAcking(id);
    await acknowledgeAlert(id);
    setAcking(null);
  };

  const statCards = [
    { label: "Critical",       value: alertStats.critical,            color: "#ff2d55", bg: "rgba(255,45,85,0.1)",   icon: "🔴" },
    { label: "High",           value: alertStats.high,                color: "#ff9500", bg: "rgba(255,149,0,0.1)",   icon: "🟠" },
    { label: "Moderate",       value: alertStats.moderate,            color: "#ffd60a", bg: "rgba(255,214,10,0.1)",  icon: "🟡" },
    { label: "Unresolved",     value: alertStats.total_unacknowledged,color: "#0088ff", bg: "rgba(0,136,255,0.1)",   icon: "📋" },
  ];

  const filterBtns = ["ALL", "CRITICAL", "HIGH", "MODERATE"];

  return (
    <div style={{ padding: "22px 26px", maxWidth: 860, fontFamily: "'Syne', sans-serif" }}>
      <style>{`
        @keyframes slideIn { from{opacity:0;transform:translateY(-6px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse   { 0%,100%{opacity:1} 50%{opacity:0.25} }
        @keyframes ackSpin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes fadeOut { from{opacity:1;transform:scale(1)} to{opacity:0;transform:scale(0.96)} }
        .alert-row { animation: slideIn 0.3s ease; transition: opacity 0.3s, transform 0.3s; }
        .alert-row:hover { background: #0d0d1c !important; }
        .ack-btn:hover:not(:disabled) { background: #0d2a0d !important; border-color: #30d158 !important; color: #30d158 !important; transform: translateY(-1px); }
        .ack-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .filter-btn:hover { border-color: #333 !important; color: #aaa !important; }
        .stat-card { transition: transform 0.15s, box-shadow 0.15s; }
        .stat-card:hover { transform: translateY(-2px); }
        .search-input:focus { border-color: #0066ff !important; box-shadow: 0 0 0 2px #0044ff18 !important; outline: none; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-thumb { background: #1a1a2a; }
      `}</style>

      {/* ── Page header ── */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 22 }}>
        <div>
          <div style={{ color: "#fff", fontWeight: 800, fontSize: 18, letterSpacing: -0.5 }}>
            Alert <span style={{ color: "#0088ff" }}>Monitor</span>
          </div>
          <div style={{ color: "#2a2a4a", fontSize: 9, letterSpacing: 2, marginTop: 2 }}>
            REAL-TIME FLOOD ALERT SYSTEM · GET /alerts/?acknowledged=false
          </div>
        </div>
        {alertStats.critical > 0 && (
          <div style={{
            background: "rgba(255,45,85,0.1)", border: "1px solid #ff2d5566",
            borderRadius: 8, padding: "6px 14px", display: "flex", alignItems: "center", gap: 7,
            animation: "pulse 1.2s infinite",
          }}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#ff2d55", boxShadow: "0 0 8px #ff2d55" }}/>
            <span style={{ color: "#ff2d55", fontSize: 11, fontWeight: 800, letterSpacing: 0.5 }}>
              {alertStats.critical} CRITICAL ACTIVE
            </span>
          </div>
        )}
      </div>

      {/* ── Stat cards ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginBottom: 22 }}>
        {statCards.map(s => (
          <div key={s.label} className="stat-card" style={{
            background: s.bg, border: `1px solid ${s.color}33`,
            borderRadius: 12, padding: "14px 16px",
            cursor: s.label.toUpperCase() !== "UNRESOLVED" ? "pointer" : "default",
          }}
            onClick={() => {
              if (s.label.toUpperCase() !== "UNRESOLVED") setFilter(f => f === s.label.toUpperCase() ? "ALL" : s.label.toUpperCase());
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div style={{ color: s.color, fontSize: 30, fontWeight: 800, fontFamily: "monospace", lineHeight: 1 }}>
                {s.value ?? 0}
              </div>
              <span style={{ fontSize: 16 }}>{s.icon}</span>
            </div>
            <div style={{ color: "#666", fontSize: 10, marginTop: 6, fontWeight: 700, letterSpacing: 0.5 }}>
              {s.label.toUpperCase()}
            </div>
            {s.label.toUpperCase() !== "UNRESOLVED" && (
              <div style={{ marginTop: 6, height: 2, background: "#111", borderRadius: 1, overflow: "hidden" }}>
                <div style={{
                  width: `${Math.min(((s.value ?? 0) / Math.max(alertStats.total_unacknowledged, 1)) * 100, 100)}%`,
                  height: "100%", background: s.color, borderRadius: 1, transition: "width 0.6s",
                }}/>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* ── Filters + Search ── */}
      <div style={{ display: "flex", gap: 10, marginBottom: 16, alignItems: "center" }}>
        <div style={{ display: "flex", gap: 5 }}>
          {filterBtns.map(f => {
            const colors = { ALL: "#0088ff", CRITICAL: "#ff2d55", HIGH: "#ff9500", MODERATE: "#ffd60a" };
            const c = colors[f];
            const active = filter === f;
            return (
              <button key={f} className="filter-btn" onClick={() => setFilter(f)} style={{
                background: active ? `${c}18` : "transparent",
                border: `1px solid ${active ? c : "#1a1a2a"}`,
                borderRadius: 7, padding: "5px 12px",
                color: active ? c : "#2a2a4a",
                fontSize: 9, fontWeight: 800, cursor: "pointer", letterSpacing: 0.5,
                transition: "all 0.15s",
              }}>{f}</button>
            );
          })}
        </div>
        <input
          className="search-input"
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="🔍 Search ward or message…"
          style={{
            flex: 1, background: "#0a0a14", border: "1px solid #1a1a22",
            borderRadius: 8, padding: "7px 12px", color: "#e0e0e0",
            fontSize: 11, fontFamily: "monospace", transition: "all 0.2s",
          }}
        />
        <div style={{ color: "#2a2a3a", fontSize: 9, whiteSpace: "nowrap", fontFamily: "monospace" }}>
          {filtered.length} / {alerts.length} alerts
        </div>
      </div>

      {/* ── Empty state ── */}
      {filtered.length === 0 && (
        <div style={{
          background: "#08080f", border: "1px solid #1a1a2a", borderRadius: 14,
          padding: "60px 0", textAlign: "center",
        }}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>
            {alerts.length === 0 ? "✅" : "🔍"}
          </div>
          <div style={{ color: "#555", fontSize: 13, fontWeight: 700 }}>
            {alerts.length === 0 ? "All zones nominal" : "No alerts match your filter"}
          </div>
          <div style={{ color: "#2a2a3a", fontSize: 10, marginTop: 5 }}>
            {alerts.length === 0 ? "No active alerts at this time." : "Try adjusting the filter or search."}
          </div>
          {filter !== "ALL" && (
            <button onClick={() => { setFilter("ALL"); setSearch(""); }} style={{
              marginTop: 14, background: "#0a0a18", border: "1px solid #1a1a2a",
              borderRadius: 8, padding: "6px 16px", color: "#0088ff",
              fontSize: 10, cursor: "pointer", fontWeight: 700,
            }}>Clear filters</button>
          )}
        </div>
      )}

      {/* ── Alert list ── */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {filtered.map((alert, idx) => {
          const r = getRiskMeta(alert.flood_probability);
          const pct = Math.round(alert.flood_probability * 100);
          const isAcking = acking === alert.id;

          return (
            <div key={alert.id} className="alert-row" style={{
              background: "#09090f",
              border: `1px solid ${r.color}22`,
              borderLeft: `3px solid ${r.color}`,
              borderRadius: 12, padding: "14px 16px",
              display: "flex", gap: 14, alignItems: "flex-start",
              animationDelay: `${idx * 0.04}s`,
            }}>
              {/* Status dot */}
              <div style={{
                width: 10, height: 10, borderRadius: "50%", background: r.color,
                marginTop: 5, flexShrink: 0,
                boxShadow: `0 0 8px ${r.color}`,
                animation: r.tier >= 4 ? "pulse 1s infinite" : "none",
              }}/>

              {/* Content */}
              <div style={{ flex: 1, minWidth: 0 }}>
                {/* Top row */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6, flexWrap: "wrap", gap: 6 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{
                      background: r.bg, color: r.color, fontSize: 8, fontWeight: 800,
                      padding: "2px 8px", borderRadius: 4, letterSpacing: 1.5,
                    }}>{r.label}</span>
                    <span style={{ color: "#ccc", fontSize: 12, fontWeight: 700 }}>{alert.ward_id}</span>
                  </div>
                  <span style={{ color: "#2a2a4a", fontSize: 9, fontFamily: "monospace" }}>
                    {fmtDateTime(alert.created_at)}
                  </span>
                </div>

                {/* Message */}
                <div style={{ color: "#888", fontSize: 11, marginBottom: 10, lineHeight: 1.6 }}>
                  {alert.message}
                </div>

                {/* Meta row */}
                <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
                  {/* Probability pill + bar */}
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ color: "#333", fontSize: 9 }}>PROBABILITY</span>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <div style={{ width: 60, height: 4, background: "#111", borderRadius: 2, overflow: "hidden" }}>
                        <div style={{ width: `${pct}%`, height: "100%", background: r.color, borderRadius: 2, boxShadow: `0 0 6px ${r.color}88` }}/>
                      </div>
                      <span style={{ color: r.color, fontFamily: "monospace", fontSize: 11, fontWeight: 700 }}>{pct}%</span>
                    </div>
                  </div>

                  {/* SMS status */}
                  <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                    <span style={{ color: "#333", fontSize: 9 }}>SMS</span>
                    <span style={{
                      background: alert.sms_sent ? "rgba(48,209,88,0.1)" : "#0f0f0f",
                      border: `1px solid ${alert.sms_sent ? "#30d15833" : "#1a1a2a"}`,
                      color: alert.sms_sent ? "#30d158" : "#2a2a3a",
                      fontSize: 9, fontWeight: 700, padding: "1px 7px", borderRadius: 4,
                    }}>
                      {alert.sms_sent ? `✓ ${alert.sms_recipients} sent` : "Not sent"}
                    </span>
                  </div>

                  {/* Alert ID */}
                  <span style={{ color: "#1a1a2a", fontSize: 8, fontFamily: "monospace", marginLeft: "auto" }}>
                    #{String(alert.id).slice(0, 8)}
                  </span>
                </div>
              </div>

              {/* Acknowledge button */}
              <button
                className="ack-btn"
                onClick={() => handleAck(alert.id)}
                disabled={isAcking}
                style={{
                  background: "#0a140a", border: "1px solid #30d15822",
                  borderRadius: 8, padding: "7px 14px", color: "#30d15888",
                  fontSize: 10, cursor: "pointer", fontWeight: 700, flexShrink: 0,
                  display: "flex", alignItems: "center", gap: 6, transition: "all 0.15s",
                  minWidth: 108,
                }}
              >
                {isAcking
                  ? <><span style={{ width: 10, height: 10, border: "2px solid #30d15833", borderTopColor: "#30d158", borderRadius: "50%", display: "inline-block", animation: "ackSpin 0.7s linear infinite" }}/> Resolving…</>
                  : <>✓ Acknowledge</>
                }
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}