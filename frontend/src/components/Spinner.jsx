import "./Spinner.css";

export default function Spinner({ label = "Loading..." }) {
  return (
    <div className="spinner-block" role="status" aria-live="polite">
      <span className="spinner" />
      <span className="spinner-label">{label}</span>
    </div>
  );
}
