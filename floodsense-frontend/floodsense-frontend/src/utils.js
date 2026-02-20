export function getRiskMeta(probability) {
  if (probability === null || probability === undefined) {
    return { label: "UNKNOWN", color: "#555", bg: "#55555522", glow: "#555", tier: 0 };
  }
  if (probability >= 0.75) return { label: "CRITICAL", color: "#ff2d55", bg: "#ff2d5518", glow: "#ff2d55", tier: 4 };
  if (probability >= 0.55) return { label: "HIGH",     color: "#ff9500", bg: "#ff950018", glow: "#ff9500", tier: 3 };
  if (probability >= 0.35) return { label: "MODERATE", color: "#ffd60a", bg: "#ffd60a18", glow: "#ffd60a", tier: 2 };
  return                          { label: "LOW",      color: "#30d158", bg: "#30d15818", glow: "#30d158", tier: 1 };
}

export function fmtPct(val) {
  if (val === null || val === undefined) return "—";
  return `${Math.round(val * 100)}%`;
}

export function fmtTime(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function fmtDateTime(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleDateString() + " " + d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
