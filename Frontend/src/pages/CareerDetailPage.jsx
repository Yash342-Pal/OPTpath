import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bot,
  Briefcase,
  CheckCircle2,
  Clock,
  Lock,
  Map,
  TrendingUp,
  XCircle,
} from "lucide-react";
import PageTransition from "../components/PageTransition";
import BookmarkButton from "../components/BookmarkButton";
import ErrorBanner from "../components/ErrorBanner";
import { PageLoader } from "../components/SkeletonLoader";
import { useAuth } from "../hooks/useAuth";
import { getCareerById, getCareerFit } from "../services/careerService";
import { getBookmarks } from "../services/bookmarkService";
import { extractApiError } from "../services/apiClient";
import { splitCommaList } from "../utils/formatters";

export default function CareerDetailPage() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();

  const [career, setCareer] = useState(null);
  const [fit, setFit] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const detail = await getCareerById(id);
      setCareer(detail);
      if (isAuthenticated) {
        const [fitData, bookmarks] = await Promise.all([
          getCareerFit(id),
          getBookmarks("CAREER"),
        ]);
        setFit(fitData);
        setIsSaved((bookmarks || []).some((b) => String(b.itemId) === String(id)));
      }
    } catch (err) {
      const { message } = extractApiError(err, "Failed to load career details.");
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [id, isAuthenticated]);

  useEffect(() => {
    let active = true;
    getCareerById(id)
      .then(async (detail) => {
        if (!active) return;
        setCareer(detail);
        if (isAuthenticated) {
          const [fitData, bookmarks] = await Promise.all([
            getCareerFit(id),
            getBookmarks("CAREER"),
          ]);
          if (!active) return;
          setFit(fitData);
          setIsSaved(
            (bookmarks || []).some((b) => String(b.itemId) === String(id))
          );
        }
      })
      .catch((err) => {
        if (!active) return;
        const { message } = extractApiError(err, "Failed to load career details.");
        setError(message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, isAuthenticated]);

  if (loading) return <PageLoader label="Loading career intelligence..." />;

  if (error || !career) {
    return (
      <div className="container page-wrap">
        <ErrorBanner message={error || "Career not found."} onRetry={loadDetail} />
        <Link className="btn btn-secondary" to="/careers">
          <ArrowLeft size={16} /> Back to Careers
        </Link>
      </div>
    );
  }

  const skills = splitCommaList(career.requiredSkills);
  const roles = splitCommaList(career.jobRoles);
  const levelTags = splitCommaList(career.eligibleLevelTags);

  return (
    <PageTransition className="container page-wrap">
      <div className="breadcrumb-row">
        <Link className="btn btn-ghost btn-sm" to="/careers">
          <ArrowLeft size={15} /> Back to Careers
        </Link>
      </div>

      {/* Career Overview Header */}
      <section className="glass-card detail-hero">
        <div className="detail-hero-top">
          <div className="chip-group">
            <span className="pill-tag accent">{career.branchCode}</span>
            <span className="pill-tag">{career.category}</span>
            <span className="pill-tag">{career.code}</span>
          </div>
          <BookmarkButton
            itemType="CAREER"
            itemId={career.id}
            initialSaved={isSaved}
          />
        </div>

        <h1>{career.title}</h1>
        <p className="detail-overview">{career.overview}</p>

        <div className="detail-stats-row">
          <div className="detail-stat-box">
            <span className="meta-label">Average Salary</span>
            <strong>{career.averageSalaryRange || "Competitive"}</strong>
          </div>
          <div className="detail-stat-box">
            <span className="meta-label">Growth Outlook</span>
            <strong className="text-electric">
              <TrendingUp size={15} /> {career.growthOutlook || "High Demand"}
            </strong>
          </div>
          <div className="detail-stat-box">
            <span className="meta-label">Roadmap Duration</span>
            <strong>
              <Clock size={14} />{" "}
              {career.roadmapSummary?.totalDuration || "Structured Path"}
            </strong>
          </div>
        </div>

        <div className="detail-cta-row">
          <Link className="btn btn-primary" to={`/roadmaps/${career.id}`}>
            <Map size={16} /> Open Interactive Roadmap
          </Link>
          <Link
            className="btn btn-secondary"
            to={`/ai-advisor?role=${encodeURIComponent(career.title)}`}
          >
            <Bot size={16} /> Ask AI Advisor About This Role
          </Link>
        </div>
      </section>

      <div className="dashboard-grid-2">
        {/* Required Skills & Job Roles */}
        <section className="glass-card">
          <h3>Required Skills</h3>
          <div className="chip-row" style={{ marginTop: 14 }}>
            {skills.map((skill) => (
              <span key={skill} className="skill-chip">
                {skill}
              </span>
            ))}
          </div>

          <h3 style={{ marginTop: 22 }}>Typical Job Roles</h3>
          <div className="chip-row" style={{ marginTop: 12 }}>
            {roles.map((role) => (
              <span key={role} className="pill-tag">
                <Briefcase size={13} /> {role}
              </span>
            ))}
          </div>

          {levelTags.length > 0 && (
            <>
              <h3 style={{ marginTop: 22 }}>Eligible Academic Stages</h3>
              <div className="chip-row" style={{ marginTop: 12 }}>
                {levelTags.map((tag) => (
                  <span key={tag} className="pill-tag accent">
                    {tag}
                  </span>
                ))}
              </div>
            </>
          )}
        </section>

        {/* Skill-Fit Card */}
        <section className="glass-card">
          <h3>Your Career Skill-Fit Score</h3>
          {isAuthenticated && fit ? (
            <div className="fit-panel">
              <div className="fit-score-row">
                <div className="fit-percentage-ring">
                  <strong>{fit.matchPercentage}%</strong>
                  <span>Match</span>
                </div>
                <p>{fit.recommendation}</p>
              </div>

              <div>
                <span className="meta-label">Matched Skills</span>
                <div className="chip-row" style={{ marginTop: 8 }}>
                  {fit.matchedSkills?.length > 0 ? (
                    fit.matchedSkills.map((s) => (
                      <span key={s} className="pill-tag success">
                        <CheckCircle2 size={13} /> {s}
                      </span>
                    ))
                  ) : (
                    <span className="form-muted">No matched skills yet.</span>
                  )}
                </div>
              </div>

              <div>
                <span className="meta-label">Skills to Build</span>
                <div className="chip-row" style={{ marginTop: 8 }}>
                  {fit.missingSkills?.length > 0 ? (
                    fit.missingSkills.map((s) => (
                      <span key={s} className="skill-chip">
                        <XCircle size={13} /> {s}
                      </span>
                    ))
                  ) : (
                    <span className="pill-tag success">
                      All core skills covered!
                    </span>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="mini-empty">
              <Lock size={22} className="text-electric" />
              <p>
                Sign in to compare your saved skills against {career.title} and
                calculate your personalized skill-gap percentage.
              </p>
              <Link className="btn btn-primary btn-sm" to="/login">
                Sign In to View Fit <ArrowRight size={14} />
              </Link>
            </div>
          )}
        </section>
      </div>

      {/* Roadmap Summary */}
      {career.roadmapSummary && (
        <section className="glass-card" style={{ marginTop: 22 }}>
          <div className="panel-head">
            <div>
              <span className="section-eyebrow">ASSOCIATED ROADMAP</span>
              <h3>{career.roadmapSummary.title}</h3>
              <p>{career.roadmapSummary.summary}</p>
            </div>
            <Link className="btn btn-primary" to={`/roadmaps/${career.id}`}>
              Start Learning <ArrowRight size={16} />
            </Link>
          </div>

          <div className="detail-stats-row">
            <div className="detail-stat-box">
              <span className="meta-label">Certifications</span>
              <strong>
                <Award size={14} />{" "}
                {career.roadmapSummary.certifications || "Portfolio & Projects"}
              </strong>
            </div>
            <div className="detail-stat-box">
              <span className="meta-label">Career Opportunities</span>
              <strong>{career.roadmapSummary.careerOpportunities}</strong>
            </div>
          </div>
        </section>
      )}
    </PageTransition>
  );
}
