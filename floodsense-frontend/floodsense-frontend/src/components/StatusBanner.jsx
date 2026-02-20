import { useApp } from "../context/AppContext";

export function StatusBanner() {
  const { backendOnline } = useApp();

  if (backendOnline === null) {
    return (
      <div style={{
        background: "#80092d", borderBottom: "1px solid rgb(244, 245, 241)",
        padding: "6px 24px", fontSize: 11, color: "#f5eeee",
        display: "flex", alignItems: "center", gap: 8
      }}>
        <span style={{ animation: "pulse 1s infinite", display: "inline-block", width: 6, height: 6, borderRadius: "50%", background: "#555" }} />
        Connecting to FloodSense backend...
      </div>
    );
  }

  if (!backendOnline) {
    return (
      <div style={{
        background: "#2a0a10", borderBottom: "1px solid #ff2d5544",
        padding: "6px 24px", fontSize: 11, color: "#ff2d55",
        display: "flex", alignItems: "center", gap: 8
      }}>
        <span style={{ display: "inline-block", width: 6, height: 6, borderRadius: "50%", background: "#ff2d55" }} />
        ⚠ Backend offline — run <code style={{ background: "#1a0508", padding: "1px 6px", borderRadius: 3 }}>uvicorn app.main:app --reload</code> in your floodsense folder
      </div>
    );
  }

  return (
    <div style={{
      background: "#0a1a0a", borderBottom: "1px solid #30d15822",
      padding: "5px 24px", fontSize: 10, color: "#30d158",
      display: "flex", alignItems: "center", gap: 8
    }}>
      <span style={{ animation: "pulse 2s infinite", display: "inline-block", width: 5, height: 5, borderRadius: "50%", background: "#30d158" }} />
      Backend connected · Live data active
    </div>
  );
}
