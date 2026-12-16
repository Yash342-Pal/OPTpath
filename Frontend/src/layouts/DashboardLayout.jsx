import { NavLink, Outlet } from "react-router-dom";
import {
  Bookmark,
  Briefcase,
  Compass,
  GitBranch,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  Repeat,
  Sparkles,
  User,
  Wallet,
} from "lucide-react";
import Navbar from "../components/Navbar";
import { useAuth } from "../hooks/useAuth";
import { formatStageLabel } from "../utils/formatters";

const SIDEBAR_LINKS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/profile", label: "My Profile", icon: User },
  { to: "/bookmarks", label: "Bookmarks", icon: Bookmark },
  { to: "/careers", label: "Explore Careers", icon: Briefcase },
  { to: "/pathways", label: "Pathway Tree", icon: GitBranch },
  { to: "/ai-advisor", label: "AI Advisor", icon: Sparkles },
  { to: "/quiz", label: "Aptitude Quiz", icon: HelpCircle },
  { to: "/side-income", label: "Side Income", icon: Wallet },
  { to: "/colleges-exams", label: "Colleges & Exams", icon: GraduationCap },
  { to: "/career-switch", label: "Career Switch", icon: Repeat },
];

export default function DashboardLayout() {
  const { user } = useAuth();

  return (
    <div className="app-shell">
      <div className="ambient-backdrop" aria-hidden="true" />
      <Navbar />
      <div className="dashboard-shell">
        <aside className="dashboard-sidebar" aria-label="Workspace navigation">
          <div className="sidebar-user-card">
            <div className="sidebar-avatar" aria-hidden="true">
              {user?.name?.charAt(0)?.toUpperCase() || <Compass size={18} />}
            </div>
            <div className="sidebar-user-meta">
              <strong>{user?.name || "OPTpath User"}</strong>
              <span>{user?.levelTag || formatStageLabel(user?.currentStage)}</span>
            </div>
          </div>

          <nav className="sidebar-nav">
            {SIDEBAR_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    isActive ? "sidebar-link active" : "sidebar-link"
                  }
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </aside>

        <main className="dashboard-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
