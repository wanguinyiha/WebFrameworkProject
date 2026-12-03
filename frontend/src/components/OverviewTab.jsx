import { useCallback, useEffect, useState } from "react";

import StatCard from "./StatCard";
import Charts from "./Charts";
import Spinner from "./Spinner";
import { statsApi } from "../api";
import "./OverviewTab.css";

const number = (value) => new Intl.NumberFormat().format(value || 0);

// Overview tab: summary cards, charts, top events and recent activity.
export default function OverviewTab({ refreshKey }) {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const data = await statsApi.summary();
      setSummary(data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
 // oxlint-disable-next-line react/set-state-in-effect -- fetching data on mount or refresh
    load();
  }, [load, refreshKey]);

  if (loading) return <Spinner label="Loading dashboard summary..." />;

  if (error) {
    return <div className="status-box error">{error}</div>;
  }

  if (!summary) return null;

  const { cards } = summary;

  return (
    <div className="overview">
      <div className="stat-grid">
        <StatCard label="Total registrations" value={number(cards.totalRegistrations)} hint="All time" tone="primary" />
        <StatCard label="Active attendees" value={number(cards.activeRegistrations)} hint="Seats taken" tone="success" />
        <StatCard label="Events" value={number(cards.totalEvents)} hint={`${cards.upcomingEvents} upcoming`} tone="secondary" />
        <StatCard label="Departments" value={number(cards.departments)} hint={`${cards.uniquePeople} unique people`} tone="warning" />
      </div>

      <Charts byMonth={summary.byMonth} byCategory={summary.byCategory} byDepartment={summary.byDepartment} />

      <div className="overview-columns">
        <section className="card">
          <h3 className="card-title">Most popular events</h3>
          {summary.topEvents.length === 0 ? (
            <p className="overview-empty">No registrations yet.</p>
          ) : (
            <ol className="top-events">
              {summary.topEvents.map((event) => (
                <li key={event.id}>
                  <div className="top-event-info">
                    <strong>{event.title}</strong>
                    <span className="top-event-meta">
                      {new Date(event.date).toLocaleDateString()} · {event.venue}
                    </span>
                  </div>
                  <div className="top-event-bar">
                    <span
                      className="top-event-fill"
                      style={{
                        width: `${Math.min(100, (event.count / (event.capacity || 1)) * 100)}%`,
                      }}
                    />
                  </div>
                  <span className="badge badge-primary">
                    {event.count}/{event.capacity}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="card">
          <h3 className="card-title">Recent activity</h3>
          {summary.recent.length === 0 ? (
            <p className="overview-empty">Nothing yet.</p>
          ) : (
            <ul className="activity-list">
              {summary.recent.map((item) => (
                <li key={item.id}>
                  <span className="activity-dot" />
                  <div>
                    <strong>{item.fullName}</strong> registered for{" "}
                    <em>{item.eventTitle}</em>
                    <span className="activity-meta">
                      {item.department} · {new Date(item.createdAt).toLocaleString()}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
