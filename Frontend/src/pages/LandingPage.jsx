import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Bot,
  Briefcase,
  CheckCircle2,
  Compass,
  GitBranch,
  GraduationCap,
  HelpCircle,
  Map,
  Sparkles,
  TrendingUp,
  Wallet,
} from "lucide-react";
import HeroScene3D from "../components/HeroScene3D";
import TiltCard3D from "../components/TiltCard3D";
import PageTransition from "../components/PageTransition";
import { SkeletonCard } from "../components/SkeletonLoader";
import ErrorBanner from "../components/ErrorBanner";
import { useAuth } from "../hooks/useAuth";
import { getCareers } from "../services/careerService";
import {
  getBranches,
  getColleges,
  getExams,
  getHealth,
  getSideIncomeOptions,
} from "../services/guidanceService";
import { extractApiError } from "../services/apiClient";
import { splitCommaList } from "../utils/formatters";

const FEATURE_MODULES = [
  {
    icon: Briefcase,
    title: "Career Explorer & Compare",
    description:
      "Compare salaries, growth outlook, job roles, and required skills across 50+ curated career paths.",
    to: "/careers",
    tag: "Explorer",
  },
  {
    icon: Bot,
    title: "Gemini AI Career Advisor",
    description:
      "Ask career questions, generate structured 30-day action plans, and practice mock interviews.",
    to: "/ai-advisor",
    tag: "Gemini AI",
  },
  {
    icon: Map,
    title: "Personalized Roadmaps",
    description:
      "Follow beginner or experienced step-by-step roadmaps with skill matching and completion tracking.",
    to: "/careers",
    tag: "Roadmaps",
  },
  {
    icon: HelpCircle,
    title: "Career Aptitude Quiz",
    description:
      "Answer 5 targeted questions to discover matching academic streams, branches, and competitive exams.",
    to: "/quiz",
    tag: "Assessment",
  },
  {
    icon: Wallet,
    title: "Side-Income Opportunities",
    description:
      "Discover realistic freelance, consulting, and weekend income paths aligned with your current skills.",
    to: "/side-income",
    tag: "Income",
  },
  {
    icon: GraduationCap,
    title: "Colleges, Exams & Pathways",
    description:
      "Navigate stage-by-stage pathways from Class 10 to B.Tech branches, entrance exams, and top colleges.",
    to: "/colleges-exams",
    tag: "Guidance",
  },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const [health, setHealth] = useState(null);
  const [careers, setCareers] = useState([]);
  const [sideIncomes, setSideIncomes] = useState([]);
  const [counts, setCounts] = useState({
    careers: null,
    branches: null,
    exams: null,
    colleges: null,
    sideIncomes: null,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchLandingPayload = useCallback(async () => {
    const [healthData, careerList, branchList, examList, collegeList, sideList] =
      await Promise.all([
        getHealth(),
        getCareers(),
        getBranches(),
        getExams(),
        getColleges(),
        getSideIncomeOptions(),
      ]);

    return {
      healthData,
      careers: Array.isArray(careerList) ? careerList.slice(0, 3) : [],
      sideIncomes: Array.isArray(sideList) ? sideList.slice(0, 3) : [],
      counts: {
        careers: Array.isArray(careerList) ? careerList.length : 0,
        branches: Array.isArray(branchList) ? branchList.length : 0,
        exams: Array.isArray(examList) ? examList.length : 0,
        colleges: Array.isArray(collegeList) ? collegeList.length : 0,
        sideIncomes: Array.isArray(sideList) ? sideList.length : 0,
      },
    };
  }, []);

  const loadLandingData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await fetchLandingPayload();
      setHealth(result.healthData);
      setCareers(result.careers);
      setSideIncomes(result.sideIncomes);
      setCounts(result.counts);
    } catch (err) {
      const { message } = extractApiError(
        err,
        "Unable to load live platform catalog."
      );
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [fetchLandingPayload]);

  useEffect(() => {
    let active = true;
    fetchLandingPayload()
      .then((result) => {
        if (!active) return;
        setHealth(result.healthData);
        setCareers(result.careers);
        setSideIncomes(result.sideIncomes);
        setCounts(result.counts);
      })
      .catch((err) => {
        if (!active) return;
        const { message } = extractApiError(
          err,
          "Unable to load live platform catalog."
        );
        setError(message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchLandingPayload]);

  return (
    <PageTransition>
      {/* HERO SECTION */}
      <section className="hero-section container">
        <div className="hero-left">
          <div className="eyebrow-pill">
            <span
              className={`status-dot ${health?.status === "UP" ? "online" : ""}`}
            />
            <span>
              {health?.status === "UP"
                ? "LIVE AI & CAREER ENGINE ONLINE"
                : "AI-POWERED CAREER INTELLIGENCE"}
            </span>
          </div>

          <h1 className="hero-title">
            Discover Your Direction.{" "}
            <span className="text-gradient">Build Your Future.</span>
          </h1>

          <p className="hero-subtitle">
            OPTpath unifies educational pathways, career fit scoring,
            step-by-step roadmaps, competitive exam eligibility, college
            discovery, side-income paths, and a Gemini AI career advisor into
            one sleek platform.
          </p>

          <div className="hero-cta-row">
            <Link className="btn btn-primary btn-lg" to="/careers">
              Explore Careers <ArrowRight size={18} />
            </Link>
            <Link
              className="btn btn-secondary btn-lg"
              to={isAuthenticated ? "/dashboard" : "/register"}
            >
              <Sparkles size={17} />
              {isAuthenticated ? "Open Dashboard" : "Get Started"}
            </Link>
          </div>

          <div className="hero-trust-row">
            <span>
              <CheckCircle2 size={15} /> Class 10 &amp; 12 to Working
              Professionals
            </span>
            <span>
              <CheckCircle2 size={15} /> Real Skill-Gap Fit &amp; Roadmaps
            </span>
            <span>
              <CheckCircle2 size={15} /> Powered by Gemini AI
            </span>
          </div>
        </div>

        <div className="hero-right">
          <div className="hero-3d-frame">
            <div className="hero-3d-glow" aria-hidden="true" />
            <HeroScene3D />
            <div className="hero-floating-hud">
              <div className="hud-badge">
                <GitBranch size={15} />
                <span>Interactive Pathway Engine</span>
              </div>
              <div className="hud-meta">
                <strong>{counts.careers ?? "—"}</strong> Careers &bull;{" "}
                <strong>{counts.branches ?? "—"}</strong> B.Tech Branches
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* REAL DATA STATS STRIP */}
      {counts.careers !== null && (
        <section className="stats-band">
          <div className="container stats-grid">
            <div className="stat-cell">
              <span className="stat-value">{counts.careers}</span>
              <span className="stat-label">Curated Career Domains</span>
            </div>
            <div className="stat-cell">
              <span className="stat-value">{counts.branches}</span>
              <span className="stat-label">Engineering Branches</span>
            </div>
            <div className="stat-cell">
              <span className="stat-value">{counts.exams}</span>
              <span className="stat-label">Competitive Exams</span>
            </div>
            <div className="stat-cell">
              <span className="stat-value">{counts.colleges}</span>
              <span className="stat-label">Partner Colleges Indexed</span>
            </div>
            <div className="stat-cell">
              <span className="stat-value">{counts.sideIncomes}</span>
              <span className="stat-label">Side-Income Blueprints</span>
            </div>
          </div>
        </section>
      )}

      {/* FEATURE ARCHITECTURE PREVIEW */}
      <section className="container section-space">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">PLATFORM CAPABILITIES</span>
            <h2>Everything you need to choose and execute your next move</h2>
            <p>
              Built around real academic stages, branch-level curricula, and
              role-specific execution roadmaps.
            </p>
          </div>
          <Link className="btn btn-secondary" to="/pathways">
            Open Pathway Tree <Compass size={16} />
          </Link>
        </div>

        <div className="card-grid cols-3">
          {FEATURE_MODULES.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
              >
                <TiltCard3D className="glass-card feature-card">
                  <div className="card-top-row">
                    <span className="icon-chip">
                      <Icon size={19} />
                    </span>
                    <span className="pill-tag">{feat.tag}</span>
                  </div>
                  <h3>{feat.title}</h3>
                  <p>{feat.description}</p>
                  <Link className="card-link" to={feat.to}>
                    Explore module <ArrowRight size={15} />
                  </Link>
                </TiltCard3D>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* LIVE CAREER EXPLORATION PREVIEW */}
      <section className="container section-space">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">LIVE CAREER CATALOG</span>
            <h2>Featured career domains from the OPTpath engine</h2>
            <p>
              Inspect live salary ranges, required skill stacks, and jump
              straight into a structured learning roadmap.
            </p>
          </div>
          <Link className="btn btn-secondary" to="/careers">
            Browse all {counts.careers ?? ""} careers <ArrowRight size={16} />
          </Link>
        </div>

        <ErrorBanner message={error} onRetry={loadLandingData} />

        {loading ? (
          <SkeletonCard count={3} />
        ) : (
          <div className="card-grid cols-3">
            {careers.map((career) => (
              <TiltCard3D key={career.id} className="glass-card career-card">
                <div className="card-top-row">
                  <span className="pill-tag accent">{career.branchCode}</span>
                  <span className="pill-tag">{career.category}</span>
                </div>
                <h3>{career.title}</h3>
                <p className="card-clamp">{career.overview}</p>

                <div className="career-meta-list">
                  <div>
                    <span className="meta-label">Avg Salary</span>
                    <strong>{career.averageSalaryRange || "Market Competitive"}</strong>
                  </div>
                  <div>
                    <span className="meta-label">Outlook</span>
                    <strong className="text-electric">
                      <TrendingUp size={13} /> {career.growthOutlook || "Growing"}
                    </strong>
                  </div>
                </div>

                <div className="chip-row">
                  {splitCommaList(career.requiredSkills)
                    .slice(0, 3)
                    .map((skill) => (
                      <span key={skill} className="skill-chip">
                        {skill}
                      </span>
                    ))}
                </div>

                <div className="card-actions-row">
                  <Link className="btn btn-secondary btn-sm" to={`/careers/${career.id}`}>
                    View Details
                  </Link>
                  <Link className="btn btn-primary btn-sm" to={`/roadmaps/${career.id}`}>
                    Roadmap <ArrowRight size={14} />
                  </Link>
                </div>
              </TiltCard3D>
            ))}
          </div>
        )}
      </section>

      {/* AI ADVISOR, QUIZ & SIDE-INCOME PREVIEW */}
      <section className="container section-space">
        <div className="split-showcase">
          <div className="glass-card showcase-panel">
            <span className="section-eyebrow">GEMINI AI &amp; ASSESSMENT</span>
            <h3>Unsure which path fits your strengths?</h3>
            <p>
              Take the 5-question Aptitude Quiz for instant stream, branch, and
              exam mapping, or ask the Gemini AI Advisor for a custom 30-day
              action plan and mock interview.
            </p>
            <div className="showcase-actions">
              <Link className="btn btn-primary" to="/ai-advisor">
                <Bot size={16} /> Launch AI Advisor
              </Link>
              <Link className="btn btn-secondary" to="/quiz">
                <BookOpen size={16} /> Take Aptitude Quiz
              </Link>
            </div>
          </div>

          <div className="glass-card showcase-panel">
            <span className="section-eyebrow">SIDE INCOME &amp; GUIDANCE</span>
            <h3>Build skills and income in parallel</h3>
            <div className="mini-list">
              {sideIncomes.map((opt) => (
                <Link
                  key={opt.id}
                  to="/side-income"
                  className="mini-list-row"
                >
                  <div>
                    <strong>{opt.title}</strong>
                    <span>{opt.category} &bull; {opt.timeCommitmentHoursPerWeek}</span>
                  </div>
                  <span className="pill-tag accent">{opt.estimatedMonthlyIncome}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="container section-space">
        <div className="cta-panel glass-card">
          <div>
            <span className="section-eyebrow">START YOUR JOURNEY</span>
            <h2>Ready to map out your career with clarity?</h2>
            <p>
              Create a free account to unlock personalized opportunities,
              skill-fit scores, saved bookmarks, and tracked roadmaps.
            </p>
          </div>
          <div className="cta-panel-actions">
            <Link
              className="btn btn-primary btn-lg"
              to={isAuthenticated ? "/dashboard" : "/register"}
            >
              {isAuthenticated ? "Go to Dashboard" : "Create Free Account"}{" "}
              <ArrowRight size={18} />
            </Link>
            <Link className="btn btn-secondary btn-lg" to="/colleges-exams">
              Explore Colleges &amp; Exams
            </Link>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
