import "./StatCard.css";

// Summary tile shown at the top of the dashboard.
export default function StatCard({ label, value, hint, tone = "primary" }) {
  return (
    <div className={`stat-card stat-${tone}`}>
      <span className="stat-label">{label}</span>
      <strong className="stat-value">{value}</strong>
      {hint && <span className="stat-hint">{hint}</span>}
    </div>
  );
}
