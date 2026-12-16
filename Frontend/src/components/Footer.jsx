import { Link } from "react-router-dom";
import { Compass } from "lucide-react";

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand-col">
          <Link className="brand" to="/">
            <span className="brand-mark" aria-hidden="true">
              <Compass size={18} />
            </span>
            <span className="brand-text">
              OPT<span className="brand-accent">path</span>
            </span>
          </Link>
          <p className="footer-tagline">
            AI-powered career direction, structured learning roadmaps, exams,
            colleges, and side-income discovery.
          </p>
        </div>

        <div className="footer-links-grid">
          <div>
            <h4>Platform</h4>
            <ul>
              <li><Link to="/careers">Career Explorer</Link></li>
              <li><Link to="/careers/compare">Compare Careers</Link></li>
              <li><Link to="/pathways">Pathway Tree</Link></li>
              <li><Link to="/branches">B.Tech Branches</Link></li>
            </ul>
          </div>
          <div>
            <h4>Guidance</h4>
            <ul>
              <li><Link to="/ai-advisor">AI Career Advisor</Link></li>
              <li><Link to="/quiz">Aptitude Quiz</Link></li>
              <li><Link to="/colleges-exams">Colleges & Exams</Link></li>
              <li><Link to="/side-income">Side Income</Link></li>
              <li><Link to="/career-switch">Career Switch</Link></li>
            </ul>
          </div>
          <div>
            <h4>Workspace</h4>
            <ul>
              <li><Link to="/dashboard">Dashboard</Link></li>
              <li><Link to="/profile">My Profile</Link></li>
              <li><Link to="/bookmarks">Bookmarks</Link></li>
              <li><Link to="/login">Sign In</Link></li>
            </ul>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© {CURRENT_YEAR} Opt Your Path (OPTpath)</span>
        <span>Built with Spring Boot + React + Gemini AI</span>
      </div>
    </footer>
  );
}
