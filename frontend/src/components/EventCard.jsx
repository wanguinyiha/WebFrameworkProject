import "./EventCard.css";

const formatDate = (value) =>
  new Date(value).toLocaleDateString(undefined, {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

// Event summary card used on the public Events page and in the
// dashboard's Events tab. `actions` renders the edit/delete buttons.
export default function EventCard({ event, actions, onRegister }) {
  const registered = event.registered || 0;
  const capacity = event.capacity || 0;
  const percent = capacity ? Math.min(100, Math.round((registered / capacity) * 100)) : 0;
  const full = capacity > 0 && registered >= capacity;

  return (
    <article className="event-card card">
      <div className="event-card-top">
        <span className="badge badge-primary">{event.category}</span>
        {full ? <span className="badge badge-warning">Full</span> : <span className="badge badge-success">{capacity - registered} seats left</span>}
      </div>

      <h3 className="event-card-title">{event.title}</h3>
      <p className="event-card-desc">{event.description}</p>

      <ul className="event-card-meta">
        <li>
          <span className="meta-label">Date</span>
          <span>{formatDate(event.date)}</span>
        </li>
        <li>
          <span className="meta-label">Venue</span>
          <span>{event.venue}</span>
        </li>
      </ul>

      <div className="event-card-progress" title={`${registered} of ${capacity} seats taken`}>
        <span className="event-card-fill" style={{ width: `${percent}%` }} />
      </div>
      <span className="event-card-count">
        {registered}/{capacity} registered
      </span>

      {(actions || onRegister) && (
        <div className="event-card-actions">
          {onRegister && (
            <button className="btn btn-sm" onClick={() => onRegister(event)} disabled={full}>
              {full ? "Join waitlist" : "Register"}
            </button>
          )}
          {actions}
        </div>
      )}
    </article>
  );
}
