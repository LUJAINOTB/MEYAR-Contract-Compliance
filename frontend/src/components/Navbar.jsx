import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";
import logo from "../assets/logo.svg";

export default function Navbar({ onUpload, onHome }) {
  const [theme, setTheme] = useState("dark");

  useEffect(() => {
    const saved = localStorage.getItem("theme") || "dark";
    setTheme(saved);
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";

    setTheme(next);
    localStorage.setItem("theme", next);
    document.documentElement.setAttribute("data-theme", next);
  };

  return (
    <div className="nav-wrap">
      <div className="nav-inner">
        <a className="brand">
          <img src={logo} alt="MEYAR Logo" className="logo" />
          <div>
            <div className="brand-title">MEYAR</div>
            <div className="brand-sub">
              Saudi Contract Compliance System.
            </div>
          </div>
        </a>

        <nav className="nav-links">
          <a href="#upload">Start Review</a>
          <a href="#how">How it works</a>
        </nav>

        <button
          className="theme-btn"
          onClick={toggleTheme}
          aria-label="Toggle theme"
        >
          {theme === "dark" ? (
            <Sun size={18} />
          ) : (
            <Moon size={18} />
          )}
        </button>
      </div>
    </div>
  );
}