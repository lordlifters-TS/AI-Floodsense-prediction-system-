import { NavLink } from "react-router-dom";
import { useApp } from "../context/AppContext";

const NAV = [
  { path: "/",        label: "Dashboard" },
  { path: "/sensors", label: "Sensors"   },
  { path: "/alerts",  label: "Alerts"    },
  { path: "/predict", label: "Predict"   },
  { path: "/model",   label: "Model"     },
];

export function Navbar() {
  const { alertStats } = useApp();

  return (
    <nav style={{
      background: "#e2e60d", borderBottom: "1px solid #14141e",
      padding: "0 24px", display: "flex", alignItems: "center",
      justifyContent: "space-between", height: 56, position: "sticky", top: 0, zIndex: 200,
    }}>
      {/* Logo */}
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{
          width: 32, height: 32, borderRadius: 8,
          background: "linear-gradient(135deg, #0055ff, #00bbff)",
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16,
        }}>🌊</div>
        <div>
          <div style={{ fontWeight: 800, fontSize: 14, color: "#fff", letterSpacing: -0.5, fontFamily: "'Syne', sans-serif" }}>
            FloodSense AI
          </div>
          <div style={{ fontSize: 9, color: "#333", letterSpacing: 1.5 }}>KENYA EARLY WARNING</div>
        </div>
      </div>

      {/* Links */}
      <div style={{ display: "flex", gap: 2 }}>
        {NAV.map(({ path, label }) => (
          <NavLink key={path} to={path} end={path === "/"} style={({ isActive }) => ({
            color: isActive ? "#0088ff" : "#444",
            textDecoration: "none", fontSize: 11, fontWeight: 700,
            letterSpacing: 1.2, padding: "6px 14px", borderRadius: 6,
            background: isActive ? "#0088ff18" : "transparent",
            transition: "all 0.15s",
          })}>
            {label}
            {label === "Alerts" && alertStats.total_unacknowledged > 0 && (
              <span style={{
                marginLeft: 5, background: "#ff2d55", color: "#fff",
                borderRadius: 10, padding: "1px 5px", fontSize: 9, fontWeight: 800,
              }}>{alertStats.total_unacknowledged}</span>
            )}
          </NavLink>
        ))}
      </div>

      {/* Right side stats */}
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        {alertStats.critical > 0 && (
          <div style={{
            background: "#ff2d5518", border: "1px solid #ff2d5544",
            borderRadius: 6, padding: "3px 10px", fontSize: 10,
            color: "#ff2d55", fontWeight: 700, animation: "blink 1.2s infinite",
          }}>
            {alertStats.critical} CRITICAL
          </div>
        )}
        <div style={{ fontSize: 10, color: "#2a2a3a", fontFamily: "monospace" }}>
          {new Date().toLocaleTimeString()}
        </div>
      </div>
    </nav>
  );
}
