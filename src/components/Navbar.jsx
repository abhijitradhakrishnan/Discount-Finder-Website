
import { useState } from "react";

function Navbar({ onNavigate, activePage }) {
  const [menuOpen, setMenuOpen] = useState(false);

  function handleNavigation(page) {
    onNavigate(page);
    setMenuOpen(false);
  }

  return (
    <nav className="navbar">
      <button
        className="menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation menu"
        aria-expanded={menuOpen}
      >
        {menuOpen ? "✕" : "☰"}
      </button>

      {/* <div className="navbar-brand">
        <span>🧮</span>
        <h2>Discount Finder</h2>
      </div> */}

      <div className={`nav-links ${menuOpen ? "open" : ""}`}>
        <button
          className={activePage === "discount" ? "active" : ""}
          onClick={() => handleNavigation("discount")}
        >
          Discount Calculator
        </button>

        <button
          className={activePage === "working-hours" ? "active" : ""}
          onClick={() => handleNavigation("working-hours")}
        >
          Time Calculator
        </button>

        <button
          className={activePage === "monthly-tracker" ? "active" : ""}
          onClick={() => handleNavigation("monthly-tracker")}
        >
          Monthly Tracker
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
