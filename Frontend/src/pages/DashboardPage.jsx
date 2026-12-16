import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  Bookmark,
  Bot,
  Briefcase,
  Compass,
  GraduationCap,
  HelpCircle,
  Map,
  TrendingUp,
  User,
  Wallet,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import PageTransition from "../components/PageTransition";
import TiltCard3D from "../components/TiltCard3D";
import ErrorBanner from "../components/ErrorBanner";
import { SkeletonCard } from "../components/SkeletonLoader";
import BookmarkButton from "../components/BookmarkButton";
import { useAuth } from "../hooks/useAuth";
import { getOpportunities, getSummaryReport } from "../services/profileService";
import { getBookmarks } from "../services/bookmarkService";
import { extractApiError } from "../services/apiClient";
import { formatStageLabel } from "../utils/formatters";

const BAR_COLORS = ["#38BDF8", "#2563EB", "#60A5FA", "#3B82F6", "#0EA5E9"];

export default function DashboardPage() {
  const { user } = useAuth();
  const [report, setReport] = useState(null);
  const [opportunities, setOpportunities] = useState(null);
  const [savedCareerIds, setSavedCareerIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [reportData, oppData, bookmarkList] = await Promise.all([
        getSummaryReport(),
        getOpportunities(),
        getBookmarks("CAREER"),
      ]);
      setReport(reportData);
      setOpportunities(oppData);
      setSavedCareerIds(new Set((bookmarkList || []).map((b) => b.itemId)));
    } catch (err) {
      const { message } = extractApiError(
        err,
        "Unable to load your dashboard summary."
      );
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([getSummaryReport(), getOpportunities(), getBookmarks("CAREER")])
      .then(([reportData, oppData, bookmarkList]) => {
        if (!active) return;
        setReport(reportData);
        setOpportunities(oppData);
        setSavedCareerIds(new Set((bookmarkList || []).map((b) => b.itemId)));
      })
      .catch((err) => {
        if (!active) return;
        const { message } = extractApiError(
          err,
          "Unable to load your dashboard summary."
        );
        setError(message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const topMatches = report?.topCareerMatches || [];
  const roadmapProgress = report?.roadmapProgress || [];
  const eligibleExams = report?.eligibleExams || [];
  const sideIncomes = report?.recommendedSideIncomes || [];
  const recommendedCareers = opportunities?.recommendedCareers || [];

  const chartData = topMatches.map((m) => ({
    name:
      m.careerTitle.length > 18
        ? m.careerTitle.slice(0, 17) + "…"
        : m.careerTitle,
    fullTitle: m.careerTitle,
    match: m.matchPercentage,
  }));

  return (
    <PageTransition>
      {/* Welcome Banner */}
      <section className="glass-card dashboard-welcome">
        <div className="welcome-left">
          <span className="section-eyebrow">PERSONALIZED WORKSPACE</span>
          <h1>
            Welcome back,{" "}
            <span className="text-gradient">
              {report?.profile?.name || user?.name || "Explorer"}
            </span>
          </h1>
          <p>
            Stage:{" "}
            <strong>
              {formatStageLabel(
                report?.profile?.currentStage || user?.currentStage
              )}
            </strong>{" "}
            &bull; Profile Tag:{" "}
            <span className="pill-tag accent">
              {report?.profile?.levelTag || user?.levelTag || "EXPLORER"}
            </span>
          </p>
        </div>

        <div className="welcome-actions">
          <Link className="btn btn-secondary btn-sm" to="/profile">
            <User size={15} /> Edit Profile
          </Link>
          <Link className="btn btn-secondary btn-sm" to="/quiz">
            <HelpCircle size={15} /> Take Quiz
          </Link>
          <Link className="btn btn-primary btn-sm" to="/ai-advisor">
            <Bot size={15} /> Ask AI Advisor
          </Link>
        </div>
      </section>

      <ErrorBanner message={error} onRetry={loadDashboard} />

      {loading ? (
        <SkeletonCard count={3} />
      ) : (
        <>
          {/* KPI Metrics */}
          <section className="kpi-grid">
            <div className="glass-card kpi-card">
              <div className="kpi-head">
                <span>Top Career Fit</span>
                <TrendingUp size={17} className="text-electric" />
              </div>
              <strong>
                {topMatches[0] ? `${topMatches[0].matchPercentage}%` : "—"}
              </strong>
              <span className="kpi-sub">
                {topMatches[0]?.careerTitle || "Add skills in Profile"}
              </span>
            </div>

            <div className="glass-card kpi-card">
              <div className="kpi-head">
                <span>Active Roadmaps</span>
                <Map size={17} className="text-electric" />
              </div>
              <strong>{roadmapProgress.length}</strong>
              <span className="kpi-sub">Tracked learning journeys</span>
            </div>

            <div className="glass-card kpi-card">
              <div className="kpi-head">
                <span>Eligible Exams</span>
                <GraduationCap size={17} className="text-electric" />
              </div>
              <strong>{eligibleExams.length}</strong>
              <span className="kpi-sub">Matched to your stage &amp; age</span>
            </div>

            <div className="glass-card kpi-card">
              <div className="kpi-head">
                <span>Saved Bookmarks</span>
                <Bookmark size={17} className="text-electric" />
              </div>
              <strong>{report?.totalBookmarks ?? 0}</strong>
              <span className="kpi-sub">
                <Link to="/bookmarks" className="inline-link">
                  Manage bookmarks →
                </Link>
              </span>
            </div>
          </section>

          {/* Charts & Roadmap Progress */}
          <section className="dashboard-grid-2">
            <div className="glass-card chart-panel">
              <div className="panel-head">
                <div>
                  <h3>Top Career Skill-Fit Scores</h3>
                  <p className="panel-sub">
                    Calculated from your saved profile skills
                  </p>
                </div>
                <Link className="card-link" to="/careers">
                  Explore <ArrowRight size={14} />
                </Link>
              </div>

              {chartData.length > 0 ? (
                <div className="chart-box">
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart
                      data={chartData}
                      layout="vertical"
                      margin={{ top: 6, right: 20, left: 10, bottom: 6 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="rgba(148,163,184,0.12)"
                      />
                      <XAxis
                        type="number"
                        domain={[0, 100]}
                        tick={{ fill: "#94A3B8", fontSize: 12 }}
                        unit="%"
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        width={130}
                        tick={{ fill: "#F8FAFC", fontSize: 12 }}
                      />
                      <Tooltip
                        contentStyle={{
                          background: "#080F20",
                          border: "1px solid rgba(56,189,248,0.4)",
                          borderRadius: 10,
                          color: "#F8FAFC",
                        }}
                        formatter={(val) => [`${val}% Match`, "Skill Fit"]}
                      />
                      <Bar dataKey="match" radius={[0, 6, 6, 0]}>
                        {chartData.map((_, idx) => (
                          <Cell
                            key={idx}
                            fill={BAR_COLORS[idx % BAR_COLORS.length]}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="panel-sub">
                  Add skills in your profile to see career fit analytics.
                </p>
              )}
            </div>

            <div className="glass-card chart-panel">
              <div className="panel-head">
                <div>
                  <h3>Roadmap Progress</h3>
                  <p className="panel-sub">
                    Your tracked step completions across roadmaps
                  </p>
                </div>
                <Link className="card-link" to="/careers">
                  Start new <ArrowRight size={14} />
                </Link>
              </div>

              {roadmapProgress.length > 0 ? (
                <div className="progress-stack">
                  {roadmapProgress.map((rm) => (
                    <Link
                      key={rm.roadmapId}
                      to={`/roadmaps/${rm.careerId}`}
                      className="progress-row-card"
                    >
                      <div className="progress-row-top">
                        <strong>{rm.careerTitle}</strong>
                        <span className="pill-tag accent">
                          {rm.completionPercentage}% ({rm.completedSteps}/
                          {rm.totalSteps})
                        </span>
                      </div>
                      <div className="progress-bar-track">
                        <div
                          className="progress-bar-fill"
                          style={{ width: `${rm.completionPercentage}%` }}
                        />
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="mini-empty">
                  <Compass size={22} className="text-electric" />
                  <p>
                    No roadmap steps completed yet. Open any career roadmap and
                    check off your first milestone!
                  </p>
                  <Link className="btn btn-secondary btn-sm" to="/careers">
                    Browse Careers
                  </Link>
                </div>
              )}
            </div>
          </section>

          {/* Personalized Opportunities */}
          <section className="glass-card">
            <div className="panel-head">
              <div>
                <h3>Recommended Career Opportunities</h3>
                <p className="panel-sub">
                  Matched to your stage, branch, interests, and skills
                </p>
              </div>
              <Link className="card-link" to="/careers">
                View all <ArrowRight size={14} />
              </Link>
            </div>

            <div className="card-grid cols-3">
              {recommendedCareers.slice(0, 6).map((career) => (
                <TiltCard3D key={career.id} className="glass-card inner-card">
                  <div className="card-top-row">
                    <span className="pill-tag accent">{career.branchCode}</span>
                    <BookmarkButton
                      itemType="CAREER"
                      itemId={career.id}
                      initialSaved={savedCareerIds.has(career.id)}
                      size="icon"
                    />
                  </div>
                  <h4>{career.title}</h4>
                  <p className="card-clamp">{career.overview}</p>
                  <div className="card-actions-row">
                    <Link
                      className="btn btn-secondary btn-sm"
                      to={`/careers/${career.id}`}
                    >
                      Details &amp; Fit
                    </Link>
                    <Link
                      className="btn btn-primary btn-sm"
                      to={`/roadmaps/${career.id}`}
                    >
                      Roadmap
                    </Link>
                  </div>
                </TiltCard3D>
              ))}
            </div>
          </section>

          {/* Eligible Exams & Side-Income Previews */}
          <section className="dashboard-grid-2">
            <div className="glass-card">
              <div className="panel-head">
                <div>
                  <h3>Eligible Competitive Exams</h3>
                  <p className="panel-sub">
                    Filtered by your current stage and age
                  </p>
                </div>
                <Link className="card-link" to="/colleges-exams">
                  All exams <ArrowRight size={14} />
                </Link>
              </div>
              <div className="mini-list">
                {eligibleExams.slice(0, 4).map((exam) => (
                  <Link
                    key={exam.id}
                    to="/colleges-exams"
                    className="mini-list-row"
                  >
                    <div>
                      <strong>{exam.name}</strong>
                      <span>{exam.category} &bull; {exam.educationalRequirements}</span>
                    </div>
                    <Award size={16} className="text-electric" />
                  </Link>
                ))}
              </div>
            </div>

            <div className="glass-card">
              <div className="panel-head">
                <div>
                  <h3>Recommended Side-Income Paths</h3>
                  <p className="panel-sub">
                    Ranked by overlap with your current skills
                  </p>
                </div>
                <Link className="card-link" to="/side-income">
                  Explore <ArrowRight size={14} />
                </Link>
              </div>
              <div className="mini-list">
                {sideIncomes.slice(0, 4).map((opt) => (
                  <Link key={opt.id} to="/side-income" className="mini-list-row">
                    <div>
                      <strong>{opt.title}</strong>
                      <span>{opt.difficultyLevel} &bull; {opt.timeCommitmentHoursPerWeek}</span>
                    </div>
                    <span className="pill-tag accent">
                      <Wallet size={12} /> {opt.estimatedMonthlyIncome}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </section>

          {/* Quick Career Switch Shortcut if working/grad */}
          {opportunities?.recommendedSwitches?.length > 0 && (
            <section className="glass-card">
              <div className="panel-head">
                <div>
                  <h3>Recommended Career Transitions</h3>
                  <p className="panel-sub">
                    Matched to your current profession
                  </p>
                </div>
                <Link className="card-link" to="/career-switch">
                  View switch paths <ArrowRight size={14} />
                </Link>
              </div>
              <div className="card-grid cols-3">
                {opportunities.recommendedSwitches.slice(0, 3).map((sw) => (
                  <div key={sw.id} className="glass-card inner-card">
                    <span className="pill-tag">{sw.fromProfession}</span>
                    <h4>→ {sw.toCareerTitle}</h4>
                    <p className="card-clamp">{sw.transitionStrategy}</p>
                    <Link
                      className="btn btn-secondary btn-sm"
                      to={`/roadmaps/${sw.toCareerId}?level=experienced`}
                    >
                      <Briefcase size={14} /> Experienced Roadmap
                    </Link>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </PageTransition>
  );
}
