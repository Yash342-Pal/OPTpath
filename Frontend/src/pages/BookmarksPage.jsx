import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Bookmark, Trash2 } from "lucide-react";
import PageTransition from "../components/PageTransition";
import ErrorBanner from "../components/ErrorBanner";
import EmptyState from "../components/EmptyState";
import { SkeletonCard } from "../components/SkeletonLoader";
import { useToast } from "../hooks/useToast";
import { getBookmarks, removeBookmark } from "../services/bookmarkService";
import { extractApiError } from "../services/apiClient";
import { formatDateShort } from "../utils/formatters";

const BOOKMARK_TYPES = [
  { key: "", label: "All Saved" },
  { key: "CAREER", label: "Careers" },
  { key: "EXAM", label: "Exams" },
  { key: "COLLEGE", label: "Colleges" },
  { key: "SIDE_INCOME", label: "Side Income" },
];

function getTargetRoute(bm) {
  switch (bm.itemType) {
    case "CAREER":
      return `/careers/${bm.itemId}`;
    case "EXAM":
    case "COLLEGE":
      return "/colleges-exams";
    case "SIDE_INCOME":
      return "/side-income";
    default:
      return "/dashboard";
  }
}

export default function BookmarksPage() {
  const { showToast } = useToast();
  const [activeType, setActiveType] = useState("");
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingKey, setRemovingKey] = useState("");
  const [error, setError] = useState("");

  const fetchBookmarks = useCallback(async (type = "") => {
    setLoading(true);
    setError("");
    try {
      const list = await getBookmarks(type);
      setBookmarks(list || []);
    } catch (err) {
      const { message } = extractApiError(err, "Failed to load bookmarks.");
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getBookmarks(activeType)
      .then((list) => {
        if (active) setBookmarks(list || []);
      })
      .catch((err) => {
        if (!active) return;
        const { message } = extractApiError(err, "Failed to load bookmarks.");
        setError(message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeType]);

  const handleRemove = async (bm) => {
    const key = `${bm.itemType}-${bm.itemId}`;
    setRemovingKey(key);
    try {
      await removeBookmark(bm.itemType, bm.itemId);
      setBookmarks((prev) =>
        prev.filter(
          (item) => !(item.itemType === bm.itemType && item.itemId === bm.itemId)
        )
      );
      showToast(`Removed "${bm.title}" from bookmarks.`, "info");
    } catch (err) {
      const { message } = extractApiError(err, "Failed to remove bookmark.");
      showToast(message, "error");
    } finally {
      setRemovingKey("");
    }
  };

  return (
    <PageTransition>
      <div className="glass-card page-header-card">
        <div>
          <span className="section-eyebrow">
            <Bookmark size={13} /> SAVED SHORTLIST
          </span>
          <h1>Your Bookmarks</h1>
          <p>
            Careers, exams, colleges, and side-income paths synced with your
            account.
          </p>
        </div>
      </div>

      <div className="chip-row">
        {BOOKMARK_TYPES.map((t) => (
          <button
            key={t.key || "ALL"}
            type="button"
            className={`filter-pill ${activeType === t.key ? "active" : ""}`}
            onClick={() => {
              setLoading(true);
              setActiveType(t.key);
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      <ErrorBanner message={error} onRetry={() => fetchBookmarks(activeType)} />

      {loading ? (
        <SkeletonCard count={3} />
      ) : bookmarks.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No bookmarks saved yet"
          description="Save careers, exams, colleges, or side-income ideas while exploring to review them here."
          action={
            <Link className="btn btn-primary" to="/careers">
              Explore Careers <ArrowRight size={15} />
            </Link>
          }
        />
      ) : (
        <div className="card-grid cols-3">
          {bookmarks.map((bm) => {
            const key = `${bm.itemType}-${bm.itemId}`;
            return (
              <div key={bm.id} className="glass-card career-card">
                <div className="card-top-row">
                  <span className="pill-tag accent">{bm.itemType}</span>
                  <span className="form-muted" style={{ fontSize: "0.78rem" }}>
                    {formatDateShort(bm.createdAt)}
                  </span>
                </div>
                <h3>{bm.title}</h3>
                <p style={{ marginBottom: 18 }}>
                  {bm.subtitle || "Saved item in your shortlist"}
                </p>
                <div className="card-actions-row">
                  <Link className="btn btn-secondary btn-sm" to={getTargetRoute(bm)}>
                    Open <ArrowRight size={14} />
                  </Link>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    disabled={removingKey === key}
                    onClick={() => handleRemove(bm)}
                  >
                    <Trash2 size={14} />
                    {removingKey === key ? "Removing..." : "Remove"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </PageTransition>
  );
}
