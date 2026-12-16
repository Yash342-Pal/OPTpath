import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, GitCompare, Map } from "lucide-react";
import PageTransition from "../components/PageTransition";
import ErrorBanner from "../components/ErrorBanner";
import EmptyState from "../components/EmptyState";
import { SkeletonCard } from "../components/SkeletonLoader";
import { compareCareers, getCareers } from "../services/careerService";
import { extractApiError } from "../services/apiClient";
import { splitCommaList } from "../utils/formatters";

export default function CareerComparePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [allCareers, setAllCareers] = useState([]);
  const [selectedIds, setSelectedIds] = useState(() => {
    const raw = searchParams.get("ids") || "";
    return raw
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => !Number.isNaN(n) && n > 0)
      .slice(0, 4);
  });
  const [comparison, setComparison] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getCareers()
      .then((list) => {
        if (!active) return;
        setAllCareers(list || []);
        if (selectedIds.length < 2 && list?.length >= 2) {
          const defaults = [list[0].id, list[1].id];
          setSelectedIds(defaults);
          setSearchParams({ ids: defaults.join(",") }, { replace: true });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [selectedIds.length, setSearchParams]);

  useEffect(() => {
    if (selectedIds.length < 2) return undefined;
    let active = true;
    compareCareers(selectedIds)
      .then((data) => {
        if (!active) return;
        setComparison(data || []);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        const { message } = extractApiError(err, "Failed to compare careers.");
        setError(message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedIds]);

  const handleToggleId = (id) => {
    setSelectedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : prev.length >= 4
        ? prev
        : [...prev, id];
      if (next.length < 2) {
        setComparison([]);
        setLoading(false);
      } else {
        setLoading(true);
      }
      if (next.length > 0) {
        setSearchParams({ ids: next.join(",") }, { replace: true });
      }
      return next;
    });
  };

  return (
    <PageTransition className="container page-wrap">
      <div className="page-hero-bar">
        <div>
          <Link className="btn btn-ghost btn-sm" to="/careers">
            <ArrowLeft size={15} /> Back to Careers
          </Link>
          <h1 style={{ marginTop: 8 }}>
            Side-by-Side <span className="text-gradient">Career Comparison</span>
          </h1>
          <p>Select 2 to 4 careers to compare salaries, skills, roles, and roadmap timelines.</p>
        </div>
      </div>

      {/* Career Selector */}
      <section className="glass-card" style={{ marginBottom: 22 }}>
        <div className="panel-head">
          <div>
            <h3>Select Careers ({selectedIds.length}/4)</h3>
            <p className="panel-sub">Click pills to add or remove careers from the comparison table</p>
          </div>
        </div>
        <div className="chip-row">
          {allCareers.slice(0, 20).map((c) => {
            const active = selectedIds.includes(c.id);
            return (
              <button
                key={c.id}
                type="button"
                className={`filter-pill ${active ? "active" : ""}`}
                onClick={() => handleToggleId(c.id)}
              >
                {c.title}
              </button>
            );
          })}
        </div>
      </section>

      <ErrorBanner message={error} />

      {loading ? (
        <SkeletonCard count={2} />
      ) : comparison.length < 2 ? (
        <EmptyState
          icon={GitCompare}
          title="Pick at least 2 careers"
          description="Select 2 to 4 careers above to view a side-by-side comparison."
        />
      ) : (
        <div className="glass-card compare-table-wrap">
          <table className="compare-table">
            <thead>
              <tr>
                <th>Attribute</th>
                {comparison.map((item) => (
                  <th key={item.id}>
                    <div className="compare-col-head">
                      <span className="pill-tag accent">{item.branchCode}</span>
                      <strong>{item.title}</strong>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Category</td>
                {comparison.map((item) => (
                  <td key={item.id}>{item.category}</td>
                ))}
              </tr>
              <tr>
                <td>Avg Salary</td>
                {comparison.map((item) => (
                  <td key={item.id}>
                    <strong>{item.averageSalaryRange || "Competitive"}</strong>
                  </td>
                ))}
              </tr>
              <tr>
                <td>Growth Outlook</td>
                {comparison.map((item) => (
                  <td key={item.id} className="text-electric">
                    {item.growthOutlook}
                  </td>
                ))}
              </tr>
              <tr>
                <td>Roadmap Duration</td>
                {comparison.map((item) => (
                  <td key={item.id}>{item.roadmapDuration || "Structured"}</td>
                ))}
              </tr>
              <tr>
                <td>Required Skills</td>
                {comparison.map((item) => (
                  <td key={item.id}>
                    <div className="chip-row">
                      {splitCommaList(item.requiredSkills).map((s) => (
                        <span key={s} className="skill-chip">
                          {s}
                        </span>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>
              <tr>
                <td>Job Roles</td>
                {comparison.map((item) => (
                  <td key={item.id}>{item.jobRoles}</td>
                ))}
              </tr>
              <tr>
                <td>Actions</td>
                {comparison.map((item) => (
                  <td key={item.id}>
                    <div className="card-actions-row">
                      <Link className="btn btn-secondary btn-sm" to={`/careers/${item.id}`}>
                        Details <ArrowRight size={13} />
                      </Link>
                      <Link className="btn btn-primary btn-sm" to={`/roadmaps/${item.id}`}>
                        <Map size={13} /> Roadmap
                      </Link>
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </PageTransition>
  );
}
