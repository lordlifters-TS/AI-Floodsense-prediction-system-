import { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { api } from "../api/client";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [wards, setWards] = useState([]);
  const [wardSummary, setWardSummary] = useState([]);
  const [alertStats, setAlertStats] = useState({ critical: 0, high: 0, moderate: 0, total_unacknowledged: 0 });
  const [alerts, setAlerts] = useState([]);
  const [backendOnline, setBackendOnline] = useState(null); // null=checking, true, false
  const [selectedWardId, setSelectedWardId] = useState(null);
  const [historyMap, setHistoryMap] = useState({}); // wardId → [{timestamp, flood_probability}]
  const pollingRef = useRef(null);

  // ── Health check ───────────────────────────────────────────────────────────
  const checkHealth = useCallback(async () => {
    try {
      await api.health();
      setBackendOnline(true);
    } catch {
      setBackendOnline(false);
    }
  }, []);

  // ── Fetch summary (dashboard) ──────────────────────────────────────────────
  const refreshSummary = useCallback(async () => {
    try {
      const [summary, stats, activeAlerts] = await Promise.all([
        api.getWardSummary(),
        api.getAlertStats(),
        api.getAlerts({ acknowledged: false, limit: 50 }),
      ]);
      setWardSummary(summary);
      setAlertStats(stats);
      setAlerts(activeAlerts);
      if (!selectedWardId && summary.length > 0) {
        setSelectedWardId(summary[0].ward_id);
      }
    } catch (e) {
      console.warn("Summary fetch failed:", e.message);
    }
  }, [selectedWardId]);

  // ── Fetch history for selected ward ───────────────────────────────────────
  const refreshHistory = useCallback(async (wardId) => {
    if (!wardId) return;
    try {
      const data = await api.getPredictionHistory(wardId, 40);
      setHistoryMap((prev) => ({ ...prev, [wardId]: data }));
    } catch (e) {
      console.warn("History fetch failed:", e.message);
    }
  }, []);

  // ── Start live polling (every 3s) ─────────────────────────────────────────
  const startPolling = useCallback(() => {
    if (pollingRef.current) return;
    pollingRef.current = setInterval(() => {
      refreshSummary();
    }, 3000);
  }, [refreshSummary]);

  const stopPolling = useCallback(() => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
  }, []);

  // ── Acknowledge alert ──────────────────────────────────────────────────────
  const acknowledgeAlert = useCallback(async (alertId) => {
    await api.acknowledgeAlert(alertId, "operator");
    setAlerts((prev) => prev.filter((a) => a.id !== alertId));
    setAlertStats((prev) => ({
      ...prev,
      total_unacknowledged: Math.max(0, prev.total_unacknowledged - 1),
    }));
  }, []);

  // ── Init ───────────────────────────────────────────────────────────────────
  useEffect(() => {
    checkHealth().then(() => {
      refreshSummary();
      startPolling();
    });
    return stopPolling;
  }, [checkHealth, refreshSummary, startPolling, stopPolling]);

  useEffect(() => {
    if (selectedWardId) refreshHistory(selectedWardId);
  }, [selectedWardId, refreshHistory]);

  return (
    <AppContext.Provider value={{
      wards, wardSummary, alertStats, alerts,
      backendOnline, selectedWardId, setSelectedWardId,
      historyMap, refreshSummary, refreshHistory, acknowledgeAlert,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
