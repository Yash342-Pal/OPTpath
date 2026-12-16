import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Compass,
  LayoutDashboard,
  LogOut,
  Menu,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";

const NAV_ITEMS = [
  { to: "/careers", label: "Careers" },
  { to: "/pathways", label: "Pathways" },
  { to: "/ai-advisor", label: "AI Advisor" },
  { to: "/quiz", label: "Quiz" },
  { to: "/side-income", label: "Side Income" },
  { to: "/colleges-exams", label: "Colleges & Exams" },
];

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    showToast("Signed out successfully.", "info");
    navigate("/");
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link className="brand" to="/" onClick={() => setMobileOpen(false)}>
          <span className="brand-mark" aria-hidden="true">
            <Compass size={19} />
          </span>
          <span className="brand-text">
            OPT<span className="brand-accent">path</span>
          </span>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="nav-actions">
          {isAuthenticated ? (
            <>
              <Link className="btn btn-secondary btn-sm" to="/dashboard">
                <LayoutDashboard size={15} />
                Dashboard
              </Link>
              <Link className="nav-user-pill" to="/profile" title="My Profile">
                <User size={15} />
                <span>{user?.name?.split(" ")[0] || "Profile"}</span>
              </Link>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={handleLogout}
                aria-label="Sign out"
              >
                <LogOut size={15} />
              </button>
            </>
          ) : (
            <>
              <Link className="btn btn-ghost btn-sm" to="/login">
                Sign In
              </Link>
              <Link className="btn btn-primary btn-sm" to="/register">
                <Sparkles size={15} />
                Get Started
              </Link>
            </>
          )}

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mobile-drawer">
          <nav className="mobile-nav-list" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  isActive ? "mobile-nav-link active" : "mobile-nav-link"
                }
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/career-switch"
              className={({ isActive }) =>
                isActive ? "mobile-nav-link active" : "mobile-nav-link"
              }
              onClick={() => setMobileOpen(false)}
            >
              Career Switch
            </NavLink>
          </nav>

          <div className="mobile-drawer-actions">
            {isAuthenticated ? (
              <>
                <Link
                  className="btn btn-primary"
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                >
                  <LayoutDashboard size={16} /> Dashboard
                </Link>
                <Link
                  className="btn btn-secondary"
                  to="/bookmarks"
                  onClick={() => setMobileOpen(false)}
                >
                  Bookmarks
                </Link>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={handleLogout}
                >
                  <LogOut size={16} /> Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  className="btn btn-secondary"
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                >
                  Sign In
                </Link>
                <Link
                  className="btn btn-primary"
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
