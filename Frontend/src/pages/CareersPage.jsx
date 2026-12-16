import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  GitCompare,
  Search,
  SlidersHorizontal,
  TrendingUp,
} from "lucide-react";
import PageTransition from "../components/PageTransition";
import TiltCard3D from "../components/TiltCard3D";
import BookmarkButton from "../components/BookmarkButton";
import EmptyState from "../components/EmptyState";
import ErrorBanner from "../components/ErrorBanner";
import { SkeletonCard } from "../components/SkeletonLoader";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { getCareers } from "../services/careerService";
import { getBranches } from "../services/guidanceService";
import { getBookmarks } from "../services/bookmarkService";
import { extractApiError } from "../services/apiClient";
import { splitCommaList } from "../utils/formatters";

export default function CareersPage() {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [careers, setCareers] = useState([]);
  const [branches, setBranches] = useState([]);
  const [savedIds, setSavedIds] = useState(new Set());
  const [compareIds, setCompareIds] = useState([]);

  const [query, setQuery] = useState("");
  const [branchCode, setBranchCode] = useState("");
  const [category, setCategory] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [careerData, branchData, bookmarkData] = await Promise.all([
        getCareers(),
        getBranches(),
        isAuthenticated ? getBookmarks("CAREER") : Promise.resolve([]),
      ]);
      setCareers(careerData || []);
      setBranches(branchData || []);
      setSavedIds(new Set((bookmarkData || []).map((b) => b.itemId)));
    } catch (err) {
      const { message } = extractApiError(err, "Failed to load careers.");
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    let active = true;
    Promise.all([
      getCareers(),
      getBranches(),
      isAuthenticated ? getBookmarks("CAREER") : Promise.resolve([]),
    ])
      .then(([careerData, branchData, bookmarkData]) => {
        if (!active) return;
        setCareers(careerData || []);
        setBranches(branchData || []);
        setSavedIds(new Set((bookmarkData || []).map((b) => b.itemId)));
      })
      .catch((err) => {
        if (!active) return;
        const { message } = extractApiError(err, "Failed to load careers.");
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
    careers.forEach((c) => {
      if (c.category) set.add(c.category);
    });
    return Array.from(set).sort();
  }, [careers]);

  const filteredCareers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return careers.filter((c) => {
      if (branchCode && c.branchCode?.toUpperCase() !== branchCode.toUpperCase()) {
        return false;
      }
      if (category && c.category?.toLowerCase() !== category.toLowerCase()) {
        return false;
      }
      if (!q) return true;
      const haystack = `${c.title} ${c.overview} ${c.requiredSkills} ${c.jobRoles} ${c.category}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [careers, branchCode, category, query]);

  const toggleCompare = (id) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 4) {
        showToast("You can compare up to 4 careers at once.", "info");
        return prev;
      }
      return [...prev, id];
    });
  };

  const resetFilters = () => {
    setQuery("");
    setBranchCode("");
    setCategory("");
  };

  return (
    <PageTransition className="container page-wrap">
      <div className="page-hero-bar">
        <div>
          <span className="section-eyebrow">CAREER INTELLIGENCE CATALOG</span>
          <h1>
            Explore <span className="text-gradient">Career Domains</span>
          </h1>
          <p>
            Search across {careers.length || 53} curated careers, inspect
            required skills, calculate fit scores, and compare up to 4 paths
            side by side.
          </p>
        </div>
        <Link className="btn btn-secondary" to="/branches">
          Browse B.Tech Branches <ArrowRight size={16} />
        </Link>
      </div>

      {/* Filter Toolbar */}
      <div className="glass-card filter-toolbar">
        <div className="search-input-wrap">
          <Search size={17} className="input-icon" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search careers, skills (Python, Java, Cloud), or job roles..."
            aria-label="Search careers"
          />
        </div>

        <select
          value={branchCode}
          onChange={(e) => setBranchCode(e.target.value)}
          aria-label="Filter by branch"
        >
          <option value="">All Branches</option>
          {branches.map((b) => (
            <option key={b.id} value={b.code}>
              {b.code} — {b.name}
            </option>
          ))}
          <option value="ALL">Cross-Branch (ALL)</option>
        </select>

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

        <button type="button" className="btn btn-ghost btn-sm" onClick={resetFilters}>
          <SlidersHorizontal size={15} /> Reset
        </button>
      </div>

      <ErrorBanner message={error} onRetry={loadData} />

      <div className="results-bar">
        <span>
          Showing <strong>{filteredCareers.length}</strong> of{" "}
          <strong>{careers.length}</strong> careers
        </span>
        {compareIds.length > 0 && (
          <div className="compare-pill-bar">
            <span>{compareIds.length} selected for comparison</span>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={compareIds.length < 2}
              onClick={() =>
                navigate(`/careers/compare?ids=${compareIds.join(",")}`)
              }
            >
              <GitCompare size={15} /> Compare ({compareIds.length})
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setCompareIds([])}
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <SkeletonCard count={6} />
      ) : filteredCareers.length === 0 ? (
        <EmptyState
          title="No matching careers"
          description="Try clearing a branch or category filter or searching another skill."
          action={
            <button type="button" className="btn btn-primary" onClick={resetFilters}>
              Show All Careers
            </button>
          }
        />
      ) : (
        <div className="card-grid cols-3">
          {filteredCareers.map((career) => {
            const isCompared = compareIds.includes(career.id);
            return (
              <TiltCard3D key={career.id} className="glass-card career-card">
                <div className="card-top-row">
                  <div className="chip-group">
                    <span className="pill-tag accent">{career.branchCode}</span>
                    <span className="pill-tag">{career.category}</span>
                  </div>
                  <BookmarkButton
                    itemType="CAREER"
                    itemId={career.id}
                    initialSaved={savedIds.has(career.id)}
                    size="icon"
                  />
                </div>

                <h3>{career.title}</h3>
                <p className="card-clamp">{career.overview}</p>

                <div className="career-meta-list">
                  <div>
                    <span className="meta-label">Avg Salary</span>
                    <strong>{career.averageSalaryRange || "Competitive"}</strong>
                  </div>
                  <div>
                    <span className="meta-label">Growth</span>
                    <strong className="text-electric">
                      <TrendingUp size={13} /> {career.growthOutlook || "Strong"}
                    </strong>
                  </div>
                </div>

                <div className="chip-row">
                  {splitCommaList(career.requiredSkills)
                    .slice(0, 4)
                    .map((skill) => (
                      <span key={skill} className="skill-chip">
                        {skill}
                      </span>
                    ))}
                </div>

                <div className="card-actions-row">
                  <Link className="btn btn-secondary btn-sm" to={`/careers/${career.id}`}>
                    Details
                  </Link>
                  <Link className="btn btn-primary btn-sm" to={`/roadmaps/${career.id}`}>
                    Roadmap
                  </Link>
                  <button
                    type="button"
                    className={`btn btn-sm ${isCompared ? "btn-primary" : "btn-ghost"}`}
                    onClick={() => toggleCompare(career.id)}
                  >
                    <GitCompare size={14} />
                    {isCompared ? "Added" : "Compare"}
                  </button>
                </div>
              </TiltCard3D>
            );
          })}
        </div>
      )}
    </PageTransition>
  );
}
