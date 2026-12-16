import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  ChevronRight,
  GitBranch,
  GraduationCap,
  Map,
  RotateCcw,
} from "lucide-react";
import PageTransition from "../components/PageTransition";
import TiltCard3D from "../components/TiltCard3D";
import ErrorBanner from "../components/ErrorBanner";
import EmptyState from "../components/EmptyState";
import { SkeletonCard } from "../components/SkeletonLoader";
import {
  getNextPathwayNodes,
  getPathwayStages,
  startPathway,
} from "../services/pathwayService";
import { extractApiError } from "../services/apiClient";

const PRESET_LEVELS = [
  { key: "", label: "All Stages" },
  { key: "CLASS_10", label: "After Class 10" },
  { key: "CLASS_12_MATH", label: "Class 12 (PCM)" },
  { key: "UG_BTECH", label: "UG / B.Tech" },
  { key: "PROFESSIONAL", label: "Working Professional" },
];

export default function PathwaysPage() {
  const [selectedLevel, setSelectedLevel] = useState("");
  const [breadcrumbs, setBreadcrumbs] = useState([]);
  const [currentNode, setCurrentNode] = useState(null);
  const [nodes, setNodes] = useState([]);
  const [linkedInfo, setLinkedInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadRoot = useCallback(async (level = "") => {
    setLoading(true);
    setError("");
    try {
      if (!level) {
        const stages = await getPathwayStages();
        setNodes(stages || []);
      } else {
        const res = await startPathway(level);
        setNodes((res?.startNodes || []).map((item) => item.node));
      }
      setCurrentNode(null);
      setLinkedInfo(null);
      setBreadcrumbs([]);
    } catch (err) {
      const { message } = extractApiError(err, "Failed to load pathway stages.");
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getPathwayStages()
      .then((stages) => {
        if (active) setNodes(stages || []);
      })
      .catch((err) => {
        if (active) {
          const { message } = extractApiError(err, "Failed to load pathway stages.");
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

  const drillIntoNode = async (node, fromBreadcrumbIndex = null) => {
    setLoading(true);
    setError("");
    try {
      const res = await getNextPathwayNodes(node.id);
      setCurrentNode(res.currentNode);
      setNodes(res.nextNodes || []);
      setLinkedInfo({
        branch: res.linkedBranch,
        career: res.linkedCareer,
        exam: res.linkedExam,
      });

      if (fromBreadcrumbIndex !== null) {
        setBreadcrumbs((prev) => prev.slice(0, fromBreadcrumbIndex + 1));
      } else {
        setBreadcrumbs((prev) => {
          const existsIdx = prev.findIndex((b) => b.id === node.id);
          if (existsIdx >= 0) return prev.slice(0, existsIdx + 1);
          return [...prev, node];
        });
      }
    } catch (err) {
      const { message } = extractApiError(err, "Failed to load next pathway nodes.");
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleLevelSwitch = (levelKey) => {
    setSelectedLevel(levelKey);
    loadRoot(levelKey);
  };

  return (
    <PageTransition className="container page-wrap">
      <div className="page-hero-bar">
        <div>
          <span className="section-eyebrow">
            <GitBranch size={13} /> EDUCATIONAL PATHWAY TREE
          </span>
          <h1>
            Interactive <span className="text-gradient">Pathway Explorer</span>
          </h1>
          <p>
            Navigate step by step from your academic stage to streams, degrees,
            B.Tech branches, exams, and target career roles.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => handleLevelSwitch(selectedLevel)}
        >
          <RotateCcw size={15} /> Reset Tree
        </button>
      </div>

      {/* Stage Preset Pills */}
      <div className="chip-row" style={{ marginBottom: 18 }}>
        {PRESET_LEVELS.map((lvl) => (
          <button
            key={lvl.key || "ALL"}
            type="button"
            className={`filter-pill ${selectedLevel === lvl.key ? "active" : ""}`}
            onClick={() => handleLevelSwitch(lvl.key)}
          >
            {lvl.label}
          </button>
        ))}
      </div>

      {/* Breadcrumbs */}
      {breadcrumbs.length > 0 && (
        <div className="glass-card pathway-breadcrumbs">
          <button
            type="button"
            className="crumb-btn"
            onClick={() => loadRoot(selectedLevel)}
          >
            Root
          </button>
          {breadcrumbs.map((crumb, idx) => (
            <span key={crumb.id} className="crumb-item">
              <ChevronRight size={14} />
              <button
                type="button"
                className={`crumb-btn ${
                  idx === breadcrumbs.length - 1 ? "current" : ""
                }`}
                onClick={() => drillIntoNode(crumb, idx)}
              >
                {crumb.title}
              </button>
            </span>
          ))}
        </div>
      )}

      <ErrorBanner message={error} onRetry={() => loadRoot(selectedLevel)} />

      {/* Current Node Context & Linked Resources */}
      {currentNode && (
        <section className="glass-card current-node-banner">
          <div className="card-top-row">
            <span className="pill-tag accent">{currentNode.type}</span>
            {currentNode.levelTag && (
              <span className="pill-tag">{currentNode.levelTag}</span>
            )}
          </div>
          <h2>{currentNode.title}</h2>
          {currentNode.subtitle && (
            <p className="text-electric" style={{ marginTop: 4 }}>
              {currentNode.subtitle}
            </p>
          )}
          <p style={{ marginTop: 8 }}>{currentNode.description}</p>

          {(linkedInfo?.branch || linkedInfo?.career || linkedInfo?.exam) && (
            <div className="linked-resource-row">
              {linkedInfo.branch && (
                <Link
                  className="btn btn-secondary btn-sm"
                  to={`/branches/${linkedInfo.branch.id}`}
                >
                  <BookOpen size={14} /> Branch: {linkedInfo.branch.name}
                </Link>
              )}
              {linkedInfo.career && (
                <>
                  <Link
                    className="btn btn-secondary btn-sm"
                    to={`/careers/${linkedInfo.career.id}`}
                  >
                    <Briefcase size={14} /> Career: {linkedInfo.career.title}
                  </Link>
                  <Link
                    className="btn btn-primary btn-sm"
                    to={`/roadmaps/${linkedInfo.career.id}`}
                  >
                    <Map size={14} /> Open Roadmap
                  </Link>
                </>
              )}
              {linkedInfo.exam && (
                <Link className="btn btn-secondary btn-sm" to="/colleges-exams">
                  <GraduationCap size={14} /> Exam: {linkedInfo.exam.name}
                </Link>
              )}
            </div>
          )}
        </section>
      )}

      {loading ? (
        <SkeletonCard count={3} />
      ) : nodes.length === 0 ? (
        <EmptyState
          icon={GitBranch}
          title="End of this pathway branch"
          description="You have reached a leaf milestone. Use the linked resources above or jump back to explore another route."
          action={
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => loadRoot(selectedLevel)}
            >
              Back to Pathway Start
            </button>
          }
        />
      ) : (
        <div className="card-grid cols-3">
          {nodes.map((node) => (
            <TiltCard3D key={node.id} className="glass-card pathway-node-card">
              <div className="card-top-row">
                <span className="pill-tag accent">{node.type}</span>
                {node.levelTag && <span className="pill-tag">{node.levelTag}</span>}
              </div>
              <h3>{node.title}</h3>
              {node.subtitle && (
                <p className="node-subtitle">{node.subtitle}</p>
              )}
              <p className="card-clamp">{node.description}</p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => drillIntoNode(node)}
              >
                Explore Next Options <ArrowRight size={14} />
              </button>
            </TiltCard3D>
          ))}
        </div>
      )}
    </PageTransition>
  );
}
