import "./Footer.css";

const YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <p>
          <strong>Campus Event Hub</strong> — Web Frameworks project (React · Express · MongoDB)
        </p>
        <p className="footer-muted">© {YEAR} Campus Event Hub. Built for SFE coursework.</p>
      </div>
    </footer>
  );
}
