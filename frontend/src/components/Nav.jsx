import { useState } from "react";
import { Link, NavLink } from "react-router";
import { useAuth } from "../context/AuthContext";
import useTheme from "../hooks/useTheme";
import "./Nav.css";

export default function Nav() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);

  const closeMenu = () => setOpen(false);

  return (
    <header className="nav">
      <div className="nav-inner">
        <Link to="/" className="nav-brand" onClick={closeMenu}>
          <span className="nav-logo">CEH</span>
          <span className="nav-name-wrap">
            <span className="nav-name">
              Campus<span className="nav-name-accent">EventHub</span>
            </span>
            <span className="nav-tagline">Student Events Portal</span>
          </span>
        </Link>

        <button
          className="nav-burger"
          onClick={() => setOpen((value) => !value)}
          aria-label="Toggle navigation menu"
          aria-expanded={open}
        >
          <span />
          <span />
          <span />
        </button>

        <nav className={`nav-links ${open ? "is-open" : ""}`}>
          <NavLink to="/" end onClick={closeMenu}>
            Home
          </NavLink>
          <NavLink to="/events" onClick={closeMenu}>
            Events
          </NavLink>
          <NavLink to="/dashboard" onClick={closeMenu}>
            Dashboard
          </NavLink>

          <button
            className="nav-theme"
            onClick={toggle}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            title="Toggle dark mode"
          >
            {theme === "light" ? "Dark" : "Light"}
          </button>

          {user ? (
            <div className="nav-user">
              <span className="nav-avatar" title={user.name}>
                {user.name.charAt(0).toUpperCase()}
              </span>
              <button className="btn btn-secondary btn-sm" onClick={logout}>
                Logout
              </button>
            </div>
          ) : (
            <div className="nav-user">
              <Link to="/login" className="btn btn-secondary btn-sm" onClick={closeMenu}>
                Login
              </Link>
              <Link to="/signup" className="btn btn-sm" onClick={closeMenu}>
                Sign up
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}