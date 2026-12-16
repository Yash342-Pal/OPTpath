import { useCallback, useEffect, useMemo, useState } from "react";
import { Clock, ExternalLink, Search, Sparkles, Wallet } from "lucide-react";
import PageTransition from "../components/PageTransition";
import TiltCard3D from "../components/TiltCard3D";
import BookmarkButton from "../components/BookmarkButton";
import ErrorBanner from "../components/ErrorBanner";
import EmptyState from "../components/EmptyState";
import { SkeletonCard } from "../components/SkeletonLoader";
import { useAuth } from "../hooks/useAuth";
import {
  getRecommendedSideIncome,
  getSideIncomeOptions,
} from "../services/guidanceService";
import { getBookmarks } from "../services/bookmarkService";
import { extractApiError } from "../services/apiClient";
import { splitCommaList } from "../utils/formatters";

export default function SideIncomePage() {
  const { isAuthenticated } = useAuth();

  const [options, setOptions] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [savedIds, setSavedIds] = useState(new Set());

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [allOpts, recOpts, bookmarks] = await Promise.all([
        getSideIncomeOptions(),
        isAuthenticated ? getRecommendedSideIncome() : Promise.resolve([]),
        isAuthenticated ? getBookmarks("SIDE_INCOME") : Promise.resolve([]),
      ]);
      setOptions(allOpts || []);
      setRecommended(recOpts || []);
      setSavedIds(new Set((bookmarks || []).map((b) => b.itemId)));
    } catch (err) {
      const { message } = extractApiError(
        err,
        "Failed to load side-income options."
      );
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    let active = true;
    Promise.all([
      getSideIncomeOptions(),
      isAuthenticated ? getRecommendedSideIncome() : Promise.resolve([]),
      isAuthenticated ? getBookmarks("SIDE_INCOME") : Promise.resolve([]),
    ])
      .then(([allOpts, recOpts, bookmarks]) => {
        if (!active) return;
        setOptions(allOpts || []);
        setRecommended(recOpts || []);
        setSavedIds(new Set((bookmarks || []).map((b) => b.itemId)));
      })
      .catch((err) => {
        if (!active) return;
        const { message } = extractApiError(
          err,
          "Failed to load side-income options."
        );
        setError(message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const categories = useMemo(() => {
    const set = new Set();
    options.forEach((o) => {
      if (o.category) set.add(o.category);
    });
    return Array.from(set).sort();
  }, [options]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return options.filter((o) => {
      if (category && o.category?.toLowerCase() !== category.toLowerCase()) {
        return false;
      }
      if (!q) return true;
      return `${o.title} ${o.overview} ${o.requiredSkills} ${o.platforms} ${o.category}`
        .toLowerCase()
        .includes(q);
    });
  }, [options, category, query]);

  return (
    <PageTransition className="container page-wrap">
      <div className="page-hero-bar">
        <div>
          <span className="section-eyebrow">
            <Wallet size={13} /> PARALLEL INCOME BLUEPRINTS
          </span>
          <h1>
            Side-Income <span className="text-gradient">Opportunities</span>
          </h1>
          <p>
            Practical freelance, consulting, content, and digital product paths
            you can start alongside college or a full-time job.
          </p>
        </div>
      </div>

      {/* Personalized Row when authenticated */}
      {isAuthenticated && recommended.length > 0 && (
        <section className="glass-card" style={{ marginBottom: 22 }}>
          <div className="panel-head">
            <div>
              <span className="section-eyebrow">
                <Sparkles size={12} /> RANKED FOR YOUR PROFILE
              </span>
              <h3>Top Matches for Your Stage &amp; Skills</h3>
            </div>
          </div>
          <div className="card-grid cols-3">
            {recommended.slice(0, 3).map((item) => (
              <div key={item.id} className="glass-card inner-card">
                <div className="card-top-row">
                  <span className="pill-tag accent">
                    {item.estimatedMonthlyIncome}
                  </span>
                  <BookmarkButton
                    itemType="SIDE_INCOME"
                    itemId={item.id}
                    initialSaved={savedIds.has(item.id)}
                    size="icon"
                  />
                </div>
                <h4>{item.title}</h4>
                <p className="card-clamp">{item.overview}</p>
                <span className="form-muted" style={{ fontSize: "0.8rem" }}>
                  <Clock size={12} /> {item.timeCommitmentHoursPerWeek} &bull;{" "}
                  {item.difficultyLevel}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Filter Bar */}
      <div className="glass-card filter-toolbar">
        <div className="search-input-wrap">
          <Search size={17} className="input-icon" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search freelance skills, platforms (Upwork, GitHub, Substack)..."
            aria-label="Search side-income options"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => {
            setQuery("");
            setCategory("");
          }}
        >
          Reset
        </button>
      </div>

      <ErrorBanner message={error} onRetry={loadData} />

      {loading ? (
        <SkeletonCard count={6} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="No side-income options matched"
          description="Try clearing your search or category filter."
          action={
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setQuery("");
                setCategory("");
              }}
            >
              Show All Options
            </button>
          }
        />
      ) : (
        <div className="card-grid">
          {filtered.map((opt) => (
            <TiltCard3D key={opt.id} className="glass-card career-card">
              <div className="card-top-row">
                <div className="chip-group">
                  <span className="pill-tag accent">{opt.category}</span>
                  <span className="pill-tag">{opt.difficultyLevel}</span>
                </div>
                <BookmarkButton
                  itemType="SIDE_INCOME"
                  itemId={opt.id}
                  initialSaved={savedIds.has(opt.id)}
                  size="icon"
                />
              </div>

              <h3>{opt.title}</h3>
              <p>{opt.overview}</p>

              <div className="career-meta-list">
                <div>
                  <span className="meta-label">Est. Monthly Income</span>
                  <strong className="text-electric">
                    {opt.estimatedMonthlyIncome}
                  </strong>
                </div>
                <div>
                  <span className="meta-label">Weekly Time</span>
                  <strong>{opt.timeCommitmentHoursPerWeek}</strong>
                </div>
              </div>

              <div style={{ marginBottom: 12 }}>
                <span className="meta-label">Required Skills</span>
                <div className="chip-row" style={{ marginTop: 6 }}>
                  {splitCommaList(opt.requiredSkills).map((s) => (
                    <span key={s} className="skill-chip">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="detail-stat-box" style={{ marginBottom: 10 }}>
                <span className="meta-label">Starter Steps</span>
                <p style={{ fontSize: "0.85rem", marginTop: 4 }}>
                  {opt.starterSteps}
                </p>
              </div>

              <div className="form-muted" style={{ fontSize: "0.82rem" }}>
                <ExternalLink size={12} /> Platforms:{" "}
                <strong>{opt.platforms}</strong>
              </div>
            </TiltCard3D>
          ))}
        </div>
      )}
    </PageTransition>
  );
}
