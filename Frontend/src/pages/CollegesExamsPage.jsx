import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Award,
  Building2,
  ExternalLink,
  GraduationCap,
  MapPin,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import PageTransition from "../components/PageTransition";
import TiltCard3D from "../components/TiltCard3D";
import BookmarkButton from "../components/BookmarkButton";
import ErrorBanner from "../components/ErrorBanner";
import EmptyState from "../components/EmptyState";
import { SkeletonCard } from "../components/SkeletonLoader";
import { useAuth } from "../hooks/useAuth";
import {
  getCollegeById,
  getColleges,
  getEligibleExams,
  getExamById,
  getExams,
} from "../services/guidanceService";
import { getBookmarks } from "../services/bookmarkService";
import { extractApiError } from "../services/apiClient";
import { STAGE_OPTIONS, splitCommaList } from "../utils/formatters";

export default function CollegesExamsPage() {
  const { isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState("exams");

  // Exams state
  const [exams, setExams] = useState([]);
  const [eligibleOnly, setEligibleOnly] = useState(false);
  const [examCategory, setExamCategory] = useState("");
  const [examStage, setExamStage] = useState("");
  const [examQuery, setExamQuery] = useState("");
  const [selectedExam, setSelectedExam] = useState(null);

  // Colleges state
  const [colleges, setColleges] = useState([]);
  const [collegeQuery, setCollegeQuery] = useState("");
  const [collegeExam, setCollegeExam] = useState("");
  const [collegeType, setCollegeType] = useState("");
  const [selectedCollege, setSelectedCollege] = useState(null);

  const [savedExamIds, setSavedExamIds] = useState(new Set());
  const [savedCollegeIds, setSavedCollegeIds] = useState(new Set());

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [examList, collegeList, bmExams, bmColleges] = await Promise.all([
        eligibleOnly && isAuthenticated ? getEligibleExams() : getExams(),
        getColleges(),
        isAuthenticated ? getBookmarks("EXAM") : Promise.resolve([]),
        isAuthenticated ? getBookmarks("COLLEGE") : Promise.resolve([]),
      ]);
      setExams(examList || []);
      setColleges(collegeList || []);
      setSavedExamIds(new Set((bmExams || []).map((b) => b.itemId)));
      setSavedCollegeIds(new Set((bmColleges || []).map((b) => b.itemId)));
    } catch (err) {
      const { message } = extractApiError(
        err,
        "Failed to load exams and colleges."
      );
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [eligibleOnly, isAuthenticated]);

  useEffect(() => {
    let active = true;
    Promise.all([
      eligibleOnly && isAuthenticated
        ? getEligibleExams()
        : getExams({
            category: examCategory || undefined,
            stage: examStage || undefined,
          }),
      getColleges(),
      isAuthenticated ? getBookmarks("EXAM") : Promise.resolve([]),
      isAuthenticated ? getBookmarks("COLLEGE") : Promise.resolve([]),
    ])
      .then(([examList, collegeList, bmExams, bmColleges]) => {
        if (!active) return;
        setExams(examList || []);
        setColleges(collegeList || []);
        setSavedExamIds(new Set((bmExams || []).map((b) => b.itemId)));
        setSavedCollegeIds(new Set((bmColleges || []).map((b) => b.itemId)));
      })
      .catch((err) => {
        if (!active) return;
        const { message } = extractApiError(
          err,
          "Failed to load exams and colleges."
        );
        setError(message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [eligibleOnly, examCategory, examStage, isAuthenticated]);

  const filteredExams = useMemo(() => {
    const q = examQuery.trim().toLowerCase();
    return exams.filter((e) => {
      if (examCategory && e.category?.toUpperCase() !== examCategory.toUpperCase()) {
        return false;
      }
      if (!q) return true;
      return `${e.name} ${e.code} ${e.overview} ${e.importantSubjects}`
        .toLowerCase()
        .includes(q);
    });
  }, [exams, examCategory, examQuery]);

  const filteredColleges = useMemo(() => {
    const q = collegeQuery.trim().toLowerCase();
    const ex = collegeExam.trim().toLowerCase();
    const tp = collegeType.trim().toLowerCase();
    return colleges.filter((c) => {
      if (ex && !c.acceptedExams?.toLowerCase().includes(ex)) return false;
      if (
        tp &&
        !`${c.name} ${c.placementHighlights}`.toLowerCase().includes(tp)
      ) {
        return false;
      }
      if (!q) return true;
      return `${c.name} ${c.location} ${c.coursesOffered} ${c.acceptedExams}`
        .toLowerCase()
        .includes(q);
    });
  }, [colleges, collegeQuery, collegeExam, collegeType]);

  const openExamModal = async (exam) => {
    setSelectedExam(exam);
    try {
      const fresh = await getExamById(exam.id);
      setSelectedExam(fresh);
    } catch {
      // Keep list object if detail refresh fails
    }
  };

  const openCollegeModal = async (college) => {
    setSelectedCollege(college);
    try {
      const fresh = await getCollegeById(college.id);
      setSelectedCollege(fresh);
    } catch {
      // Keep list object if detail refresh fails
    }
  };

  return (
    <PageTransition className="container page-wrap">
      <div className="page-hero-bar">
        <div>
          <span className="section-eyebrow">
            <GraduationCap size={13} /> ADMISSIONS &amp; EXAM INTELLIGENCE
          </span>
          <h1>
            Colleges &amp; <span className="text-gradient">Competitive Exams</span>
          </h1>
          <p>
            Explore entrance exam patterns, stage &amp; age eligibility, and top
            institutions accepting those scores.
          </p>
        </div>
      </div>

      {/* Main Section Tabs */}
      <div className="chip-row" style={{ marginBottom: 20 }}>
        <button
          type="button"
          className={`filter-pill ${activeTab === "exams" ? "active" : ""}`}
          onClick={() => setActiveTab("exams")}
        >
          <Award size={14} /> Competitive Exams ({filteredExams.length})
        </button>
        <button
          type="button"
          className={`filter-pill ${activeTab === "colleges" ? "active" : ""}`}
          onClick={() => setActiveTab("colleges")}
        >
          <Building2 size={14} /> Colleges &amp; Universities ({filteredColleges.length})
        </button>
      </div>

      <ErrorBanner message={error} onRetry={loadAll} />

      {/* EXAMS TAB */}
      {activeTab === "exams" && (
        <>
          <div className="glass-card filter-toolbar">
            <div className="search-input-wrap">
              <Search size={17} className="input-icon" aria-hidden="true" />
              <input
                type="search"
                value={examQuery}
                onChange={(e) => setExamQuery(e.target.value)}
                placeholder="Search exam name, code, or subjects..."
                aria-label="Search competitive exams"
              />
            </div>

            <select
              value={examCategory}
              onChange={(e) => setExamCategory(e.target.value)}
              aria-label="Filter exam category"
            >
              <option value="">All Categories</option>
              <option value="ENGINEERING">Engineering</option>
              <option value="MANAGEMENT">Management</option>
              <option value="GOVERNMENT">Government</option>
              <option value="DEFENCE">Defence</option>
              <option value="SCIENCE">Science</option>
            </select>

            {!eligibleOnly && (
              <select
                value={examStage}
                onChange={(e) => {
                  setLoading(true);
                  setExamStage(e.target.value);
                }}
                aria-label="Filter by academic stage"
              >
                <option value="">All Stages</option>
                {STAGE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            )}

            {isAuthenticated && (
              <button
                type="button"
                className={`filter-pill ${eligibleOnly ? "active" : ""}`}
                onClick={() => {
                  setLoading(true);
                  setEligibleOnly((prev) => !prev);
                }}
              >
                <Sparkles size={13} /> Eligible for Me
              </button>
            )}
          </div>

          {loading ? (
            <SkeletonCard count={4} />
          ) : filteredExams.length === 0 ? (
            <EmptyState
              icon={Award}
              title="No exams found"
              description="Try adjusting your category, stage, or search keyword."
            />
          ) : (
            <div className="card-grid cols-3">
              {filteredExams.map((exam) => (
                <TiltCard3D key={exam.id} className="glass-card career-card">
                  <div className="card-top-row">
                    <span className="pill-tag accent">{exam.category}</span>
                    <BookmarkButton
                      itemType="EXAM"
                      itemId={exam.id}
                      initialSaved={savedExamIds.has(exam.id)}
                      size="icon"
                    />
                  </div>

                  <h3>{exam.name}</h3>
                  <p className="card-clamp">{exam.overview}</p>

                  <div className="detail-stat-box" style={{ marginBottom: 14 }}>
                    <span className="meta-label">Eligibility</span>
                    <strong style={{ fontSize: "0.84rem" }}>
                      {exam.educationalRequirements || exam.eligibility}
                    </strong>
                  </div>

                  <div className="card-actions-row">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => openExamModal(exam)}
                    >
                      Exam Pattern &amp; Prep
                    </button>
                    {exam.officialUrl && (
                      <a
                        className="btn btn-secondary btn-sm"
                        href={exam.officialUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Official <ExternalLink size={13} />
                      </a>
                    )}
                  </div>
                </TiltCard3D>
              ))}
            </div>
          )}
        </>
      )}

      {/* COLLEGES TAB */}
      {activeTab === "colleges" && (
        <>
          <div className="glass-card filter-toolbar">
            <div className="search-input-wrap">
              <Search size={17} className="input-icon" aria-hidden="true" />
              <input
                type="search"
                value={collegeQuery}
                onChange={(e) => setCollegeQuery(e.target.value)}
                placeholder="Search college name, city, or course..."
                aria-label="Search colleges"
              />
            </div>

            <select
              value={collegeType}
              onChange={(e) => setCollegeType(e.target.value)}
              aria-label="Filter institute type"
            >
              <option value="">All Institute Types</option>
              <option value="IIT">IIT</option>
              <option value="NIT">NIT</option>
              <option value="IIIT">IIIT</option>
              <option value="BITS">BITS</option>
              <option value="IIM">IIM</option>
            </select>

            <input
              type="text"
              value={collegeExam}
              onChange={(e) => setCollegeExam(e.target.value)}
              placeholder="Exam (e.g., JEE, GATE, CAT)"
              aria-label="Filter by accepted exam"
              className="toolbar-mini-input"
            />
          </div>

          {loading ? (
            <SkeletonCard count={4} />
          ) : filteredColleges.length === 0 ? (
            <EmptyState
              icon={Building2}
              title="No matching colleges"
              description="Try clearing the exam or institute type filter."
            />
          ) : (
            <div className="card-grid cols-3">
              {filteredColleges.map((col) => (
                <TiltCard3D key={col.id} className="glass-card career-card">
                  <div className="card-top-row">
                    <span className="pill-tag accent">
                      <MapPin size={12} /> {col.location}
                    </span>
                    <BookmarkButton
                      itemType="COLLEGE"
                      itemId={col.id}
                      initialSaved={savedCollegeIds.has(col.id)}
                      size="icon"
                    />
                  </div>

                  <h3>{col.name}</h3>
                  <p className="card-clamp">{col.coursesOffered}</p>

                  <div className="career-meta-list">
                    <div>
                      <span className="meta-label">Exams Accepted</span>
                      <strong>{col.acceptedExams}</strong>
                    </div>
                    <div>
                      <span className="meta-label">Approx. Fees</span>
                      <strong>{col.approximateFees}</strong>
                    </div>
                  </div>

                  <div className="card-actions-row">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => openCollegeModal(col)}
                    >
                      Admissions &amp; Placements
                    </button>
                    {col.officialUrl && (
                      <a
                        className="btn btn-secondary btn-sm"
                        href={col.officialUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Website <ExternalLink size={13} />
                      </a>
                    )}
                  </div>
                </TiltCard3D>
              ))}
            </div>
          )}
        </>
      )}

      {/* EXAM DETAIL MODAL */}
      {selectedExam && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelectedExam(null);
          }}
        >
          <section className="glass-card detail-modal" role="dialog" aria-modal="true">
            <button
              type="button"
              className="modal-close-btn"
              onClick={() => setSelectedExam(null)}
              aria-label="Close exam details"
            >
              <X size={18} />
            </button>
            <span className="pill-tag accent">{selectedExam.category}</span>
            <h2 style={{ marginTop: 10 }}>{selectedExam.name}</h2>
            <p style={{ marginTop: 8 }}>{selectedExam.overview}</p>

            <div className="modal-detail-stack">
              <div className="detail-stat-box">
                <span className="meta-label">Eligibility Criteria</span>
                <p>{selectedExam.eligibility}</p>
              </div>
              <div className="detail-stat-box">
                <span className="meta-label">Exam Pattern</span>
                <p>{selectedExam.examPattern}</p>
              </div>
              <div className="detail-stat-box">
                <span className="meta-label">Selection Process</span>
                <p>{selectedExam.selectionProcess}</p>
              </div>
              <div>
                <span className="meta-label">Important Subjects</span>
                <div className="chip-row" style={{ marginTop: 6 }}>
                  {splitCommaList(selectedExam.importantSubjects).map((s) => (
                    <span key={s} className="skill-chip">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              <div className="detail-stat-box">
                <span className="meta-label">Preparation Resources</span>
                <p>{selectedExam.preparationResources}</p>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* COLLEGE DETAIL MODAL */}
      {selectedCollege && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelectedCollege(null);
          }}
        >
          <section className="glass-card detail-modal" role="dialog" aria-modal="true">
            <button
              type="button"
              className="modal-close-btn"
              onClick={() => setSelectedCollege(null)}
              aria-label="Close college details"
            >
              <X size={18} />
            </button>
            <span className="pill-tag accent">
              <MapPin size={12} /> {selectedCollege.location}
            </span>
            <h2 style={{ marginTop: 10 }}>{selectedCollege.name}</h2>

            <div className="modal-detail-stack">
              <div className="detail-stat-box">
                <span className="meta-label">Courses Offered</span>
                <p>{selectedCollege.coursesOffered}</p>
              </div>
              <div className="detail-stat-box">
                <span className="meta-label">Accepted Exams</span>
                <p>{selectedCollege.acceptedExams}</p>
              </div>
              <div className="detail-stat-box">
                <span className="meta-label">Admission Requirements</span>
                <p>{selectedCollege.admissionRequirements}</p>
              </div>
              <div className="detail-stat-box">
                <span className="meta-label">Placement Highlights</span>
                <p>{selectedCollege.placementHighlights}</p>
              </div>
            </div>
          </section>
        </div>
      )}
    </PageTransition>
  );
}
