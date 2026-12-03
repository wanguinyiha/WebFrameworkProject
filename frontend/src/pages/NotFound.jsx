import { Link } from "react-router";

import "./NotFound.css";

export default function NotFound() {
  return (
    <div className="page not-found">
      <h1 className="not-found-code">404</h1>
      <p className="not-found-text">This page does not exist.</p>
      <Link to="/" className="btn">
        Back to home
      </Link>
    </div>
  );
}
