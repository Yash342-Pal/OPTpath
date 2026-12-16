import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Clock, Map, Repeat, Search } from "lucide-react";
import PageTransition from "../components/PageTransition";
import TiltCard3D from "../components/TiltCard3D";
import ErrorBanner from "../components/ErrorBanner";
import EmptyState from "../components/EmptyState";
import { SkeletonCard } from "../components/SkeletonLoader";
import { getSwitchOptions } from "../services/guidanceService";
import { extractApiError } from "../services/apiClient";
import { splitCommaList } from "../utils/formatters";

export default function CareerSwitchPage() {
  const [options, setOptions] = useState([]);
  const [profession, setProfession] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOptions = useCallback(async (query = "") => {
    setLoading(true);
    setError("");
    try {
      const data = await getSwitchOptions(query.trim());
      setOptions(data || []);
    } catch (err) {
      const { message } = extractApiError(
        err,
        "Failed to load career switch options."
      );
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getSwitchOptions("")
      .then((data) => {
        if (active) setOptions(data || []);
      })
      .catch((err) => {
        if (active) {
          const { message } = extractApiError(
            err,
            "Failed to load career switch options."
          );
          setError(message);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchOptions(profession);
  };

  return (
    <PageTransition className="container page-wrap">
      <div className="page-hero-bar">
        <div>
          <span className="section-eyebrow">
            <Repeat size={13} /> CAREER TRANSITIONS
          </span>
          <h1>
            Career <span className="text-gradient">Switch Pathways</span>
          </h1>
          <p>
            Transition smoothly from PSU, core engineering, operations, or
            non-tech backgrounds into high-growth roles.
          </p>
        </div>
      </div>

      <form className="glass-card filter-toolbar" onSubmit={handleSubmit}>
        <div className="search-input-wrap" style={{ flex: 1 }}>
          <Search size={17} className="input-icon" aria-hidden="true" />
          <input
            type="search"
            value={profession}
            onChange={(e) => setProfession(e.target.value)}
            placeholder="Filter by current profession or background (e.g., PSU, Mechanical, Support)..."
            aria-label="Filter career transitions"
          />
        </div>
        <button type="submit" className="btn btn-primary btn-sm">
          Filter Paths
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => {
            setProfession("");
            fetchOptions("");
          }}
        >
          Reset
        </button>
      </form>

      <ErrorBanner message={error} onRetry={() => fetchOptions(profession)} />

      {loading ? (
        <SkeletonCard count={4} />
      ) : options.length === 0 ? (
        <EmptyState
          icon={Repeat}
          title="No matching transition routes"
          description="Try clearing the profession filter to browse all career switch blueprints."
          action={
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setProfession("");
                fetchOptions("");
              }}
            >
              Show All Switch Paths
            </button>
          }
        />
      ) : (
        <div className="card-grid">
          {options.map((sw) => (
            <TiltCard3D key={sw.id} className="glass-card career-card">
              <div className="card-top-row">
                <span className="pill-tag">{sw.fromProfession}</span>
                <span className="pill-tag accent">
                  <Clock size={12} /> {sw.estimatedDuration}
                </span>
              </div>

              <h3>→ {sw.toCareerTitle}</h3>
              <p>{sw.transitionStrategy}</p>

              <div style={{ marginBottom: 12 }}>
                <span className="meta-label">Transferable Skills</span>
                <div className="chip-row" style={{ marginTop: 6 }}>
                  {splitCommaList(sw.transferableSkills).map((s) => (
                    <span key={s} className="pill-tag success">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: 16 }}>
                <span className="meta-label">Skills to Acquire</span>
                <div className="chip-row" style={{ marginTop: 6 }}>
                  {splitCommaList(sw.skillsToAcquire).map((s) => (
                    <span key={s} className="skill-chip">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="card-actions-row">
                <Link
                  className="btn btn-secondary btn-sm"
                  to={`/careers/${sw.toCareerId}`}
                >
                  Target Career <ArrowRight size={14} />
                </Link>
                <Link
                  className="btn btn-primary btn-sm"
                  to={`/roadmaps/${sw.toCareerId}?level=experienced`}
                >
                  <Map size={14} /> Experienced Roadmap
                </Link>
              </div>
            </TiltCard3D>
          ))}
        </div>
      )}
    </PageTransition>
  );
}
