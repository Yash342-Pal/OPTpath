import { useCallback, useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Circle,
  Clock,
  Lock,
  Sparkles,
  Wrench,
} from "lucide-react";
import PageTransition from "../components/PageTransition";
import BookmarkButton from "../components/BookmarkButton";
import ErrorBanner from "../components/ErrorBanner";
import { PageLoader } from "../components/SkeletonLoader";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import {
  getRoadmapByCareerId,
  getRoadmapProgress,
  toggleRoadmapStep,
} from "../services/roadmapService";
import { getBookmarks } from "../services/bookmarkService";
import { extractApiError } from "../services/apiClient";
import { splitCommaList } from "../utils/formatters";

export default function RoadmapPage() {
  const { careerId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const level =
    searchParams.get("level") === "experienced" ? "experienced" : "beginner";

  const [roadmap, setRoadmap] = useState(null);
  const [progress, setProgress] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [togglingId, setTogglingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadRoadmap = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const rm = await getRoadmapByCareerId(careerId, level);
      setRoadmap(rm);
      if (isAuthenticated) {
        const [prog, bookmarks] = await Promise.all([
          getRoadmapProgress(careerId),
          getBookmarks("CAREER"),
        ]);
        setProgress(prog);
        setIsSaved(
          (bookmarks || []).some((b) => String(b.itemId) === String(careerId))
        );
      } else {
        setProgress(null);
      }
    } catch (err) {
      const { message } = extractApiError(err, "Failed to load career roadmap.");
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [careerId, level, isAuthenticated]);

  useEffect(() => {
    let active = true;
    getRoadmapByCareerId(careerId, level)
      .then(async (rm) => {
        if (!active) return;
        setRoadmap(rm);
        if (isAuthenticated) {
          const [prog, bookmarks] = await Promise.all([
            getRoadmapProgress(careerId),
            getBookmarks("CAREER"),
          ]);
          if (!active) return;
          setProgress(prog);
          setIsSaved(
            (bookmarks || []).some((b) => String(b.itemId) === String(careerId))
          );
        }
      })
      .catch((err) => {
        if (!active) return;
        const { message } = extractApiError(
          err,
          "Failed to load career roadmap."
        );
        setError(message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [careerId, level, isAuthenticated]);

  const handleLevelChange = (nextLevel) => {
    setLoading(true);
    setSearchParams({ level: nextLevel }, { replace: true });
  };

  const handleToggleStep = async (stepId) => {
    if (!isAuthenticated) {
      showToast("Sign in to track your roadmap progress.", "info");
      return;
    }
    if (togglingId === stepId) return;
    setTogglingId(stepId);
    try {
      const updated = await toggleRoadmapStep(careerId, stepId);
      setProgress(updated);
      const isNowDone = updated.completedStepIds?.includes(stepId);
      showToast(
        isNowDone ? "Milestone marked complete!" : "Milestone marked pending.",
        isNowDone ? "success" : "info"
      );
    } catch (err) {
      const { message } = extractApiError(err, "Could not update step progress.");
      showToast(message, "error");
    } finally {
      setTogglingId(null);
    }
  };

  if (loading) return <PageLoader label="Loading career roadmap..." />;

  if (error || !roadmap) {
    return (
      <div className="container page-wrap">
        <ErrorBanner message={error || "Roadmap not found."} onRetry={loadRoadmap} />
        <Link className="btn btn-secondary" to="/careers">
          <ArrowLeft size={16} /> Back to Careers
        </Link>
      </div>
    );
  }

  const completedSet = new Set(progress?.completedStepIds || []);
  const steps = roadmap.steps || [];

  return (
    <PageTransition className="container page-wrap">
      <div className="breadcrumb-row">
        <Link className="btn btn-ghost btn-sm" to={`/careers/${careerId}`}>
          <ArrowLeft size={15} /> Back to {roadmap.careerTitle}
        </Link>
      </div>

      {/* Header */}
      <section className="glass-card detail-hero">
        <div className="detail-hero-top">
          <div className="chip-group">
            <span className="pill-tag accent">{roadmap.careerTitle}</span>
            <span className="pill-tag">
              <Clock size={12} /> {roadmap.totalDuration}
            </span>
            {roadmap.personalized && (
              <span className="pill-tag success">
                <Sparkles size={12} /> Skill-Personalized
              </span>
            )}
          </div>
          <BookmarkButton
            itemType="CAREER"
            itemId={Number(careerId)}
            initialSaved={isSaved}
          />
        </div>

        <h1>{roadmap.title}</h1>
        <p className="detail-overview">{roadmap.summary}</p>

        {/* Track Switcher & Progress */}
        <div className="roadmap-controls-bar">
          <div className="chip-group">
            <button
              type="button"
              className={`filter-pill ${level === "beginner" ? "active" : ""}`}
              onClick={() => handleLevelChange("beginner")}
            >
              Beginner Track
            </button>
            <button
              type="button"
              className={`filter-pill ${level === "experienced" ? "active" : ""}`}
              onClick={() => handleLevelChange("experienced")}
            >
              Experienced Track
            </button>
          </div>

          {isAuthenticated && progress ? (
            <div className="roadmap-progress-widget">
              <div className="progress-row-top">
                <span>Overall Roadmap Progress</span>
                <strong className="text-electric">
                  {progress.completionPercentage}% ({progress.completedSteps}/
                  {progress.totalSteps} steps)
                </strong>
              </div>
              <div className="progress-bar-track">
                <div
                  className="progress-bar-fill"
                  style={{ width: `${progress.completionPercentage}%` }}
                />
              </div>
            </div>
          ) : (
            <Link className="btn btn-secondary btn-sm" to="/login">
              <Lock size={14} /> Sign in to track progress
            </Link>
          )}
        </div>

        <div className="detail-stats-row" style={{ marginTop: 18, marginBottom: 0 }}>
          <div className="detail-stat-box">
            <span className="meta-label">Recommended Certifications</span>
            <strong>
              <Award size={14} /> {roadmap.certifications}
            </strong>
          </div>
          <div className="detail-stat-box">
            <span className="meta-label">Target Outcomes</span>
            <strong>{roadmap.careerOpportunities}</strong>
          </div>
        </div>
      </section>

      {/* Interactive Timeline */}
      <section className="roadmap-timeline">
        {steps.map((step, idx) => {
          const isCompleted = completedSet.has(step.id);
          return (
            <article
              key={step.id}
              className={`roadmap-step-row ${isCompleted ? "completed" : ""}`}
            >
              <div className="timeline-rail" aria-hidden="true">
                <span className="timeline-node">
                  {isCompleted ? <CheckCircle2 size={18} /> : idx + 1}
                </span>
                {idx < steps.length - 1 && <span className="timeline-line" />}
              </div>

              <div className="glass-card roadmap-step-card">
                <div className="card-top-row">
                  <div className="chip-group">
                    <span className="pill-tag accent">
                      Step {step.stepOrder || idx + 1}
                    </span>
                    <span className="pill-tag">{step.estimatedDuration}</span>
                    <span className="pill-tag">{step.targetLevel}</span>
                    {step.alreadyCovered && (
                      <span className="pill-tag success">
                        Matches Your Current Skills
                      </span>
                    )}
                  </div>

                  {isAuthenticated && (
                    <button
                      type="button"
                      className={`btn btn-sm ${
                        isCompleted ? "btn-primary" : "btn-secondary"
                      }`}
                      disabled={togglingId === step.id}
                      onClick={() => handleToggleStep(step.id)}
                    >
                      {isCompleted ? (
                        <>
                          <CheckCircle2 size={15} /> Completed
                        </>
                      ) : (
                        <>
                          <Circle size={15} />{" "}
                          {togglingId === step.id ? "Saving..." : "Mark Complete"}
                        </>
                      )}
                    </button>
                  )}
                </div>

                <h3>{step.title}</h3>
                <p style={{ marginBottom: 14 }}>{step.description}</p>

                <div className="chip-row" style={{ marginBottom: 14 }}>
                  {splitCommaList(step.skillsCovered).map((sk) => (
                    <span key={sk} className="skill-chip">
                      {sk}
                    </span>
                  ))}
                </div>

                <div className="dashboard-grid-2">
                  <div className="detail-stat-box">
                    <span className="meta-label">Suggested Resources</span>
                    <p style={{ fontSize: "0.86rem", marginTop: 4 }}>
                      {step.suggestedResources}
                    </p>
                  </div>
                  <div className="detail-stat-box">
                    <span className="meta-label">
                      <Wrench size={12} /> Practical Project
                    </span>
                    <p style={{ fontSize: "0.86rem", marginTop: 4 }}>
                      {step.practicalProjects}
                    </p>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </PageTransition>
  );
}
