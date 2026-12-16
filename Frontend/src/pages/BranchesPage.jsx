import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowRight, BookOpen, GraduationCap, Map } from "lucide-react";
import PageTransition from "../components/PageTransition";
import TiltCard3D from "../components/TiltCard3D";
import ErrorBanner from "../components/ErrorBanner";
import { PageLoader } from "../components/SkeletonLoader";
import { getBranchById, getBranches } from "../services/guidanceService";
import { extractApiError } from "../services/apiClient";
import { splitCommaList } from "../utils/formatters";

export default function BranchesPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [branches, setBranches] = useState([]);
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState("");

  const selectBranch = useCallback(
    async (branchId, updateUrl = true) => {
      setDetailLoading(true);
      try {
        const res = await getBranchById(branchId);
        setDetail(res);
        if (updateUrl) {
          navigate(`/branches/${branchId}`, { replace: true });
        }
      } catch (err) {
        const { message } = extractApiError(err, "Failed to load branch details.");
        setError(message);
      } finally {
        setDetailLoading(false);
      }
    },
    [navigate]
  );

  useEffect(() => {
    let active = true;
    getBranches()
      .then(async (list) => {
        if (!active) return;
        setBranches(list || []);
        const targetId = id || list?.[0]?.id;
        if (targetId) {
          const res = await getBranchById(targetId);
          if (active) setDetail(res);
        }
      })
      .catch((err) => {
        if (!active) return;
        const { message } = extractApiError(err, "Failed to load branches.");
        setError(message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <PageLoader label="Loading B.Tech branches..." />;

  return (
    <PageTransition className="container page-wrap">
      <div className="page-hero-bar">
        <div>
          <span className="section-eyebrow">
            <BookOpen size={13} /> ENGINEERING BRANCHES
          </span>
          <h1>
            Explore <span className="text-gradient">B.Tech Branches</span>
          </h1>
          <p>
            Inspect core subjects, higher study options, entrance exams, and
            career domains across all {branches.length} branches.
          </p>
        </div>
      </div>

      <ErrorBanner message={error} />

      {/* Branch Selector Pills */}
      <div className="chip-row" style={{ marginBottom: 22 }}>
        {branches.map((b) => (
          <button
            key={b.id}
            type="button"
            className={`filter-pill ${
              String(detail?.id) === String(b.id) ? "active" : ""
            }`}
            onClick={() => selectBranch(b.id)}
          >
            {b.code} — {b.name}
          </button>
        ))}
      </div>

      {detailLoading ? (
        <PageLoader label="Loading branch details..." />
      ) : (
        detail && (
          <>
            <section className="glass-card detail-hero">
              <div className="chip-group">
                <span className="pill-tag accent">{detail.code}</span>
                <span className="pill-tag">{detail.degreeName}</span>
              </div>
              <h2 style={{ marginTop: 12 }}>{detail.name}</h2>
              <p className="detail-overview">{detail.overview}</p>

              <div className="dashboard-grid-2" style={{ marginTop: 18 }}>
                <div>
                  <span className="meta-label">Core Subjects</span>
                  <div className="chip-row" style={{ marginTop: 8 }}>
                    {splitCommaList(detail.coreSubjects).map((subj) => (
                      <span key={subj} className="skill-chip">
                        {subj}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="meta-label">Higher Study Options</span>
                  <p style={{ marginTop: 8 }}>{detail.higherStudyOptions}</p>
                </div>
              </div>
            </section>

            {/* Relevant Exams */}
            <section className="glass-card" style={{ marginTop: 22 }}>
              <div className="panel-head">
                <h3>Relevant Entrance &amp; Graduate Exams</h3>
                <Link className="card-link" to="/colleges-exams">
                  Explore Colleges &amp; Exams <ArrowRight size={14} />
                </Link>
              </div>
              <div className="card-grid cols-3">
                {(detail.relevantExams || []).map((exam) => (
                  <div key={exam.id} className="glass-card inner-card">
                    <span className="pill-tag accent">{exam.category}</span>
                    <h4>{exam.name}</h4>
                    <p className="card-clamp">{exam.overview}</p>
                    <Link className="card-link" to="/colleges-exams">
                      <GraduationCap size={14} /> View Eligibility
                    </Link>
                  </div>
                ))}
              </div>
            </section>

            {/* Associated Careers */}
            <section style={{ marginTop: 26 }}>
              <div className="section-header">
                <div>
                  <h2>Careers from {detail.code}</h2>
                  <p>{(detail.careers || []).length} matching career paths</p>
                </div>
              </div>

              <div className="card-grid cols-3">
                {(detail.careers || []).map((c) => (
                  <TiltCard3D key={c.id} className="glass-card career-card">
                    <div className="card-top-row">
                      <span className="pill-tag accent">{c.branchCode}</span>
                      <span className="pill-tag">{c.category}</span>
                    </div>
                    <h3>{c.title}</h3>
                    <p className="card-clamp">{c.overview}</p>
                    <div className="card-actions-row">
                      <Link className="btn btn-secondary btn-sm" to={`/careers/${c.id}`}>
                        Details
                      </Link>
                      <Link className="btn btn-primary btn-sm" to={`/roadmaps/${c.id}`}>
                        <Map size={14} /> Roadmap
                      </Link>
                    </div>
                  </TiltCard3D>
                ))}
              </div>
            </section>
          </>
        )
      )}
    </PageTransition>
  );
}
