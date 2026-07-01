import logo from "../assets/logo.svg";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="foot-brand">
        <img src={logo} alt="MEYAR Logo" className="logo" />
        MEYAR · Saudi Contract Compliance System
      </div>

      <div className="muted">© 2026 MEYAR. All rights reserved.</div>
    </footer>
  );
}