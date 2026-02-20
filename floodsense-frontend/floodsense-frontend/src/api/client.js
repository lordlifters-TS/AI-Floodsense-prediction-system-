// ─── FloodSense API Client ────────────────────────────────────────────────────
// All calls go to your FastAPI backend at localhost:8000
// The "proxy" in package.json forwards /api/* → http://localhost:8000

const BASE = process.env.REACT_APP_API_URL || "http://localhost:8000";

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || "API error");
  }
  return res.json();
}

// ── Wards ─────────────────────────────────────────────────────────────────────

export const api = {
  // GET /wards/summary  → dashboard overview (risk + alert count per ward)
  getWardSummary: () => request("/wards/summary"),

  // GET /wards/         → full list of wards
  getWards: () => request("/wards/"),

  // POST /wards/        → create a new ward
  createWard: (data) => request("/wards/", { method: "POST", body: JSON.stringify(data) }),

  // ── Predictions ────────────────────────────────────────────────────────────

  // POST /predict/      → one-off prediction (no DB save)
  predict: (data) => request("/predict/", { method: "POST", body: JSON.stringify(data) }),

  // POST /predict/sensor → ingest sensor + predict + auto-alert
  ingestSensor: (data) => request("/predict/sensor", { method: "POST", body: JSON.stringify(data) }),

  // GET /predict/history/{ward_id}?limit=50 → trend data for charts
  getPredictionHistory: (wardId, limit = 50) =>
    request(`/predict/history/${wardId}?limit=${limit}`),

  // ── Alerts ─────────────────────────────────────────────────────────────────

  // GET /alerts/?acknowledged=false → unresolved alerts
  getAlerts: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/alerts/${q ? "?" + q : ""}`);
  },

  // GET /alerts/stats → { critical, high, moderate, total_unacknowledged }
  getAlertStats: () => request("/alerts/stats"),

  // PATCH /alerts/{id}/acknowledge
  acknowledgeAlert: (alertId, acknowledgedBy) =>
    request(`/alerts/${alertId}/acknowledge`, {
      method: "PATCH",
      body: JSON.stringify({ acknowledged_by: acknowledgedBy }),
    }),

  // ── Health ─────────────────────────────────────────────────────────────────
  health: () => request("/health"),
};
