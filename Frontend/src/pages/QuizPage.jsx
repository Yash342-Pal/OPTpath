import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  HelpCircle,
  Map,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import PageTransition from "../components/PageTransition";
import ErrorBanner from "../components/ErrorBanner";
import { PageLoader } from "../components/SkeletonLoader";
import { useAuth } from "../hooks/useAuth";
import { getQuizQuestions, submitQuizAnswers } from "../services/quizService";
import { extractApiError } from "../services/apiClient";
import { STAGE_OPTIONS } from "../utils/formatters";

export default function QuizPage() {
  const { user } = useAuth();

  const [questions, setQuestions] = useState([]);
  const [currentStage, setCurrentStage] = useState(
    user?.currentStage || "CLASS_10"
  );
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getQuizQuestions()
      .then((list) => {
        if (active) setQuestions(list || []);
      })
      .catch((err) => {
        if (!active) return;
        const { message } = extractApiError(err, "Failed to load quiz questions.");
        setError(message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const answeredCount = Object.keys(answers).length;

  const handleSelect = (questionId, optionKey) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionKey }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (answeredCount === 0) {
      setError("Please answer at least one question to get recommendations.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await submitQuizAnswers({
        currentStage: currentStage || null,
        answers,
      });
      setResult(res);
    } catch (err) {
      const { message } = extractApiError(err, "Could not evaluate quiz.");
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetake = () => {
    setAnswers({});
    setResult(null);
    setError("");
  };

  if (loading) return <PageLoader label="Loading aptitude assessment..." />;

  return (
    <PageTransition className="container page-wrap">
      <div className="page-hero-bar">
        <div>
          <span className="section-eyebrow">
            <HelpCircle size={13} /> CAREER APTITUDE ASSESSMENT
          </span>
          <h1>
            Discover Your <span className="text-gradient">Best-Fit Cluster</span>
          </h1>
          <p>
            Answer {questions.length} quick questions to map your interests to
            streams, B.Tech branches, career domains, and entrance exams.
          </p>
        </div>
        {result && (
          <button type="button" className="btn btn-secondary" onClick={handleRetake}>
            <RotateCcw size={15} /> Retake Quiz
          </button>
        )}
      </div>

      <ErrorBanner message={error} />

      {!result ? (
        <form onSubmit={handleSubmit} className="quiz-stack">
          <div className="glass-card quiz-meta-bar">
            <div className="form-group" style={{ minWidth: 230 }}>
              <label htmlFor="quiz-stage">Your Current Academic Stage</label>
              <select
                id="quiz-stage"
                value={currentStage}
                onChange={(e) => setCurrentStage(e.target.value)}
              >
                {STAGE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="quiz-progress-box">
              <span>
                Answered {answeredCount} of {questions.length}
              </span>
              <div className="progress-bar-track">
                <div
                  className="progress-bar-fill"
                  style={{
                    width: `${
                      questions.length
                        ? Math.round((answeredCount / questions.length) * 100)
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>

          {questions.map((q, idx) => (
            <section key={q.id} className="glass-card quiz-question-card">
              <span className="pill-tag accent">Question {idx + 1}</span>
              <h3>{q.question}</h3>
              <div className="quiz-options-grid">
                {(q.options || []).map((opt) => {
                  const selected = answers[q.id] === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      className={`quiz-option-btn ${selected ? "selected" : ""}`}
                      onClick={() => handleSelect(q.id, opt.key)}
                    >
                      <span className="quiz-option-radio">
                        {selected && <CheckCircle2 size={16} />}
                      </span>
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}

          <div className="form-footer-row">
            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={submitting}
            >
              <Sparkles size={17} />
              {submitting ? "Evaluating..." : "Get My Recommendations"}
            </button>
          </div>
        </form>
      ) : (
        <div className="quiz-results-stack">
          <section className="glass-card detail-hero">
            <span className="pill-tag accent">{result.primaryCluster}</span>
            <h2 style={{ marginTop: 12 }}>{result.recommendedStream}</h2>
            <p className="detail-overview" style={{ marginTop: 8 }}>
              {result.summary}
            </p>
          </section>

          <section className="glass-card">
            <div className="panel-head">
              <h3>Recommended B.Tech Branches</h3>
              <Link className="card-link" to="/branches">
                All branches <ArrowRight size={14} />
              </Link>
            </div>
            <div className="card-grid cols-3">
              {(result.recommendedBranches || []).map((b) => (
                <Link
                  key={b.id}
                  to={`/branches/${b.id}`}
                  className="glass-card inner-card"
                >
                  <span className="pill-tag accent">{b.code}</span>
                  <h4 style={{ marginTop: 10 }}>{b.name}</h4>
                  <p className="card-clamp">{b.overview}</p>
                </Link>
              ))}
            </div>
          </section>

          <section className="glass-card">
            <div className="panel-head">
              <h3>Recommended Career Paths</h3>
              <Link className="card-link" to="/careers">
                Browse all careers <ArrowRight size={14} />
              </Link>
            </div>
            <div className="card-grid cols-3">
              {(result.recommendedCareers || []).map((c) => (
                <div key={c.id} className="glass-card inner-card">
                  <span className="pill-tag accent">{c.branchCode}</span>
                  <h4 style={{ marginTop: 10 }}>{c.title}</h4>
                  <p className="card-clamp">{c.overview}</p>
                  <div className="card-actions-row">
                    <Link className="btn btn-secondary btn-sm" to={`/careers/${c.id}`}>
                      Details
                    </Link>
                    <Link className="btn btn-primary btn-sm" to={`/roadmaps/${c.id}`}>
                      <Map size={14} /> Roadmap
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="glass-card">
            <div className="panel-head">
              <h3>Recommended Competitive Exams</h3>
              <Link className="card-link" to="/colleges-exams">
                Exams &amp; Colleges <ArrowRight size={14} />
              </Link>
            </div>
            <div className="mini-list">
              {(result.recommendedExams || []).map((ex) => (
                <Link key={ex.id} to="/colleges-exams" className="mini-list-row">
                  <div>
                    <strong>{ex.name}</strong>
                    <span>{ex.category} &bull; {ex.educationalRequirements}</span>
                  </div>
                  <GraduationCap size={16} className="text-electric" />
                </Link>
              ))}
            </div>
          </section>
        </div>
      )}
    </PageTransition>
  );
}
