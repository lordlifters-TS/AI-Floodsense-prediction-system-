export function Gauge({ label, value, max = 1, unit = "", color }) {
  const pct = Math.min((value ?? 0) / max, 1) * 100;
  const display = typeof value === "number" ? value.toFixed(1) : "—";

  return (
    <div style={{ background: "rgb(212, 212, 219)", borderRadius: 8, padding: "10px 12px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
        <span style={{ color: "#f0e5e5", fontSize: 10, letterSpacing: 0.5 }}>{label}</span>
        <span style={{ color, fontSize: 11, fontFamily: "'Space Mono', monospace", fontWeight: 700 }}>
          {display}{unit}
        </span>
      </div>
      <div style={{ height: 3, background: "#f06e9d", borderRadius: 2, overflow: "hidden" }}>
        <div style={{
          width: `${pct}%`, height: "100%", background: color,
          borderRadius: 2, transition: "width 0.6s ease",
          boxShadow: `0 0 6px ${color}99`,
        }} />
      </div>
    </div>
  );
}
