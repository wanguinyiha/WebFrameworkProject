import { Link } from "react-router";

import { useAuth } from "../context/AuthContext";
import "./Home.css";

const FEATURES = [
  {
    title: "Discover events",
    text: "Search and filter every campus event by category, venue and date in real time.",
  },
  {
    title: "Register in seconds",
    text: "One validated form submits your registration straight to MongoDB through the Express API.",
  },
  {
    title: "Track everything",
    text: "A live dashboard with summary cards, charts, sorting and full record editing.",
  },
];

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-content">
            <span className="hero-eyebrow">Campus life · Events · Registrations</span>
            <h1 className="hero-title">
              Every campus event, <span className="hero-accent">one hub</span>.
            </h1>
            <p className="hero-text">
              Campus Event Hub brings event discovery, registrations and organisation analytics
              together in a single responsive application.
            </p>

            <div className="hero-actions">
              <Link to="/events" className="btn hero-btn">
                Browse events
              </Link>
              <Link to={user ? "/dashboard" : "/signup"} className="btn btn-secondary hero-btn">
                {user ? "Open dashboard" : "Get started"}
              </Link>
            </div>
          </div>

          <div className="hero-art" aria-hidden="true">
            <div className="hero-panel">
              <span className="hero-panel-label">Live dashboard</span>
              <div className="hero-bars">
                <span style={{ height: "45%" }} />
                <span style={{ height: "70%" }} />
                <span style={{ height: "35%" }} />
                <span style={{ height: "88%" }} />
                <span style={{ height: "60%" }} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="features">
        {FEATURES.map((feature) => (
          <article className="feature card" key={feature.title}>
            <h3>{feature.title}</h3>
            <p>{feature.text}</p>
          </article>
        ))}
      </section>
    </div>
  );
}