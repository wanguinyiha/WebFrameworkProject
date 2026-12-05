import "./Footer.css";

const YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <p>
          <strong>Campus<span className="footer-accent">EventHub</span></strong> · © {YEAR} All
          rights reserved.
        </p>
      </div>
    </footer>
  );
}