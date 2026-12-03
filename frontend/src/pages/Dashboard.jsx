import { useSearchParams } from "react-router";

import OverviewTab from "../components/OverviewTab";
import RegistrationsTab from "../components/RegistrationsTab";
import EventsTab from "../components/EventsTab";
import { useAuth } from "../context/AuthContext";
import "./Dashboard.css";

const TABS = [
  { key: "overview", label: "Overview" },
  { key: "registrations", label: "Registrations" },
  { key: "events", label: "Events" },
];

// Dashboard: organised navigation between the three data views.
// The active tab lives in the URL (?tab=...) so it can be linked to
// directly. `refreshKey` is bumped whenever data changes so every tab
// reloads its numbers from MongoDB.
export default function Dashboard() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const requested = searchParams.get("tab");
  const tab = TABS.some((item) => item.key === requested) ? requested : "overview";
  const refreshKey = Number(searchParams.get("refresh") || 0);

  const setTab = (key) => {
    const next = new URLSearchParams();
    if (key !== "overview") next.set("tab", key);
    setSearchParams(next, { replace: true });
  };

  const refresh = () => {
    const next = new URLSearchParams(searchParams);
    next.set("refresh", String(refreshKey + 1));
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="page dashboard">
      <header className="dashboard-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">
            Welcome back, <strong>{user.name}</strong>. Here is what is happening across campus events.
          </p>
        </div>
        <span className="badge badge-primary">{user.role}</span>
      </header>

      <nav className="dashboard-tabs" aria-label="Dashboard sections">
        {TABS.map((item) => (
          <button
            key={item.key}
            className={`dashboard-tab ${tab === item.key ? "is-active" : ""}`}
            onClick={() => setTab(item.key)}
            aria-current={tab === item.key ? "page" : undefined}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <section className="dashboard-panel">
        {tab === "overview" && <OverviewTab refreshKey={refreshKey} />}
        {tab === "registrations" && <RegistrationsTab refreshKey={refreshKey} onChanged={refresh} />}
        {tab === "events" && <EventsTab refreshKey={refreshKey} onChanged={refresh} />}
      </section>
    </div>
  );
}
