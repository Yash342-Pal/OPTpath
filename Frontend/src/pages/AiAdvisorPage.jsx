import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Bot,
  Calendar,
  Copy,
  MessageSquare,
  Mic,
  Send,
  Sparkles,
  User,
} from "lucide-react";
import PageTransition from "../components/PageTransition";
import ErrorBanner from "../components/ErrorBanner";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import {
  askAiAdvisor,
  generateAiActionPlan,
  runAiMockInterview,
} from "../services/aiService";
import { extractApiError } from "../services/apiClient";
import { STAGE_OPTIONS } from "../utils/formatters";

const QUICK_PROMPTS = [
  "Which B.Tech branch and skills fit backend + AI engineering?",
  "How should a Class 12 PCM student choose between JEE, BITSAT, and NDA?",
  "How can I transition from mechanical/PSU engineering to Cloud & DevOps?",
  "What side-income options work best alongside a full-time Java job?",
];

export default function AiAdvisorPage() {
  const [searchParams] = useSearchParams();
  const { isAuthenticated, user } = useAuth();
  const { showToast } = useToast();

  const initialRole = searchParams.get("role") || "";

  const [activeTab, setActiveTab] = useState("chat");

  // Chat state
  const [question, setQuestion] = useState("");
  const [contextStage, setContextStage] = useState(user?.currentStage || "");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hello! I'm the OPTpath AI Career Advisor. Ask me anything about streams, B.Tech branches, competitive exams, skill roadmaps, career transitions, or side income.",
      modelUsed: "gemini",
      fallbackUsed: false,
    },
  ]);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState("");

  // Action plan state
  const [planForm, setPlanForm] = useState({
    targetRole: initialRole || "Full Stack Developer",
    timeframeDays: 30,
    focusArea: "",
  });
  const [planResult, setPlanResult] = useState(null);
  const [planLoading, setPlanLoading] = useState(false);
  const [planError, setPlanError] = useState("");

  // Mock interview state
  const [interviewForm, setInterviewForm] = useState({
    targetRole: initialRole || "Backend Java Developer",
    difficulty: "Intermediate",
    question: "",
    userAnswer: "",
  });
  const [interviewMode, setInterviewMode] = useState("generate");
  const [interviewResult, setInterviewResult] = useState(null);
  const [interviewLoading, setInterviewLoading] = useState(false);
  const [interviewError, setInterviewError] = useState("");

  const sendQuestion = async (promptText) => {
    const q = (promptText ?? question).trim();
    if (!q) {
      setChatError("Please enter a career question.");
      return;
    }
    setChatError("");
    setMessages((prev) => [...prev, { role: "user", text: q }]);
    if (!promptText) setQuestion("");
    setChatLoading(true);
    try {
      const res = await askAiAdvisor({
        question: q,
        contextStage: contextStage || null,
      });
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: res.answer,
          modelUsed: res.modelUsed,
          fallbackUsed: res.fallbackUsed,
        },
      ]);
    } catch (err) {
      const { message } = extractApiError(err, "AI advisor request failed.");
      setChatError(message);
    } finally {
      setChatLoading(false);
    }
  };

  const handlePlanSubmit = async (e) => {
    e.preventDefault();
    setPlanError("");
    if (!planForm.targetRole.trim()) {
      setPlanError("Target role is required.");
      return;
    }
    const days = Number(planForm.timeframeDays);
    if (Number.isNaN(days) || days < 1 || days > 365) {
      setPlanError("Timeframe must be between 1 and 365 days.");
      return;
    }
    setPlanLoading(true);
    try {
      const res = await generateAiActionPlan({
        targetRole: planForm.targetRole.trim(),
        timeframeDays: days,
        focusArea: planForm.focusArea.trim() || null,
      });
      setPlanResult(res);
    } catch (err) {
      const { message } = extractApiError(err, "Could not generate action plan.");
      setPlanError(message);
    } finally {
      setPlanLoading(false);
    }
  };

  const handleInterviewSubmit = async (e) => {
    e.preventDefault();
    setInterviewError("");
    if (!interviewForm.targetRole.trim()) {
      setInterviewError("Target role is required.");
      return;
    }
    if (
      interviewMode === "evaluate" &&
      (!interviewForm.question.trim() || !interviewForm.userAnswer.trim())
    ) {
      setInterviewError(
        "Provide both the interview question and your answer to evaluate."
      );
      return;
    }
    setInterviewLoading(true);
    try {
      const payload =
        interviewMode === "evaluate"
          ? {
              targetRole: interviewForm.targetRole.trim(),
              difficulty: interviewForm.difficulty,
              question: interviewForm.question.trim(),
              userAnswer: interviewForm.userAnswer.trim(),
            }
          : {
              targetRole: interviewForm.targetRole.trim(),
              difficulty: interviewForm.difficulty,
            };
      const res = await runAiMockInterview(payload);
      setInterviewResult(res);
    } catch (err) {
      const { message } = extractApiError(err, "Mock interview request failed.");
      setInterviewError(message);
    } finally {
      setInterviewLoading(false);
    }
  };

  const copyText = (text) => {
    navigator.clipboard?.writeText(text);
    showToast("Copied response to clipboard!", "success");
  };

  return (
    <PageTransition className="container page-wrap">
      <div className="page-hero-bar">
        <div>
          <span className="section-eyebrow">
            <Sparkles size={13} /> POWERED BY GEMINI AI
          </span>
          <h1>
            OPTpath <span className="text-gradient">AI Career Advisor</span>
          </h1>
          <p>
            {isAuthenticated
              ? `Personalized with your saved profile context (${user?.levelTag || "Profile Active"}).`
              : "Ask career questions, generate action plans, or practice mock interviews. Sign in to include your profile skills automatically."}
          </p>
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="chip-row" style={{ marginBottom: 20 }}>
        <button
          type="button"
          className={`filter-pill ${activeTab === "chat" ? "active" : ""}`}
          onClick={() => setActiveTab("chat")}
        >
          <MessageSquare size={14} /> Career Advisor Chat
        </button>
        <button
          type="button"
          className={`filter-pill ${activeTab === "plan" ? "active" : ""}`}
          onClick={() => setActiveTab("plan")}
        >
          <Calendar size={14} /> Action Plan Generator
        </button>
        <button
          type="button"
          className={`filter-pill ${activeTab === "interview" ? "active" : ""}`}
          onClick={() => setActiveTab("interview")}
        >
          <Mic size={14} /> Mock Interview Studio
        </button>
      </div>

      {/* TAB 1: CHAT */}
      {activeTab === "chat" && (
        <div className="ai-chat-shell glass-card">
          <div className="ai-chat-toolbar">
            <div className="chip-row">
              {QUICK_PROMPTS.map((qp) => (
                <button
                  key={qp}
                  type="button"
                  className="filter-pill"
                  onClick={() => sendQuestion(qp)}
                  disabled={chatLoading}
                >
                  {qp}
                </button>
              ))}
            </div>
            <select
              value={contextStage}
              onChange={(e) => setContextStage(e.target.value)}
              aria-label="Context academic stage"
              className="ai-stage-select"
            >
              <option value="">Any Stage Context</option>
              {STAGE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <ErrorBanner message={chatError} />

          <div className="ai-thread">
            {messages.map((msg, idx) => (
              <div key={idx} className={`ai-bubble-row ${msg.role}`}>
                <div className="ai-avatar" aria-hidden="true">
                  {msg.role === "assistant" ? <Bot size={17} /> : <User size={17} />}
                </div>
                <div className="ai-bubble">
                  <div className="ai-bubble-meta">
                    <strong>
                      {msg.role === "assistant" ? "OPTpath AI" : "You"}
                    </strong>
                    {msg.modelUsed && (
                      <span
                        className={`pill-tag ${
                          msg.fallbackUsed ? "" : "accent"
                        }`}
                      >
                        {msg.fallbackUsed ? "Offline Fallback" : msg.modelUsed}
                      </span>
                    )}
                  </div>
                  <pre className="ai-pre-text">{msg.text}</pre>
                </div>
              </div>
            ))}

            {chatLoading && (
              <div className="ai-bubble-row assistant">
                <div className="ai-avatar">
                  <Bot size={17} />
                </div>
                <div className="ai-bubble">
                  <span className="form-muted">Thinking with Gemini AI...</span>
                </div>
              </div>
            )}
          </div>

          <form
            className="ai-input-row"
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion();
            }}
          >
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask about careers, B.Tech branches, exams, roadmaps, or career switches..."
              aria-label="Ask AI Career Advisor"
            />
            <button
              type="submit"
              className="btn btn-primary"
              disabled={chatLoading}
            >
              <Send size={16} /> Send
            </button>
          </form>
        </div>
      )}

      {/* TAB 2: ACTION PLAN */}
      {activeTab === "plan" && (
        <div className="dashboard-grid-2">
          <form className="glass-card profile-edit-form" onSubmit={handlePlanSubmit}>
            <h3>Generate Structured Action Plan</h3>
            <ErrorBanner message={planError} />

            <div className="form-group">
              <label htmlFor="plan-role">Target Role *</label>
              <input
                id="plan-role"
                value={planForm.targetRole}
                onChange={(e) =>
                  setPlanForm((p) => ({ ...p, targetRole: e.target.value }))
                }
                placeholder="e.g., Full Stack Developer, Data Scientist"
              />
            </div>

            <div className="form-group">
              <label htmlFor="plan-days">Timeframe (Days, 1–365)</label>
              <input
                id="plan-days"
                type="number"
                min={1}
                max={365}
                value={planForm.timeframeDays}
                onChange={(e) =>
                  setPlanForm((p) => ({ ...p, timeframeDays: e.target.value }))
                }
              />
            </div>

            <div className="form-group">
              <label htmlFor="plan-focus">Focus Area (Optional)</label>
              <input
                id="plan-focus"
                value={planForm.focusArea}
                onChange={(e) =>
                  setPlanForm((p) => ({ ...p, focusArea: e.target.value }))
                }
                placeholder="e.g., Spring Boot, System Design, Portfolio Projects"
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={planLoading}>
              <Calendar size={16} />
              {planLoading ? "Generating Plan..." : "Generate Action Plan"}
            </button>
          </form>

          <div className="glass-card">
            <div className="panel-head">
              <h3>Your Action Plan</h3>
              {planResult && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => copyText(planResult.answer)}
                >
                  <Copy size={14} /> Copy
                </button>
              )}
            </div>
            {planResult ? (
              <>
                <span className="pill-tag accent" style={{ marginBottom: 12 }}>
                  {planResult.fallbackUsed ? "Offline Fallback" : planResult.modelUsed}
                </span>
                <pre className="ai-pre-text">{planResult.answer}</pre>
              </>
            ) : (
              <p className="form-muted">
                Enter your target role and timeframe to generate a week-by-week
                execution schedule.
              </p>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: MOCK INTERVIEW */}
      {activeTab === "interview" && (
        <div className="dashboard-grid-2">
          <form
            className="glass-card profile-edit-form"
            onSubmit={handleInterviewSubmit}
          >
            <div className="panel-head">
              <h3>Mock Interview Studio</h3>
              <div className="chip-group">
                <button
                  type="button"
                  className={`filter-pill ${
                    interviewMode === "generate" ? "active" : ""
                  }`}
                  onClick={() => setInterviewMode("generate")}
                >
                  Generate Questions
                </button>
                <button
                  type="button"
                  className={`filter-pill ${
                    interviewMode === "evaluate" ? "active" : ""
                  }`}
                  onClick={() => setInterviewMode("evaluate")}
                >
                  Evaluate Answer
                </button>
              </div>
            </div>

            <ErrorBanner message={interviewError} />

            <div className="form-group">
              <label htmlFor="mi-role">Target Role *</label>
              <input
                id="mi-role"
                value={interviewForm.targetRole}
                onChange={(e) =>
                  setInterviewForm((p) => ({ ...p, targetRole: e.target.value }))
                }
              />
            </div>

            <div className="form-group">
              <label htmlFor="mi-diff">Difficulty</label>
              <select
                id="mi-diff"
                value={interviewForm.difficulty}
                onChange={(e) =>
                  setInterviewForm((p) => ({ ...p, difficulty: e.target.value }))
                }
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            {interviewMode === "evaluate" && (
              <>
                <div className="form-group">
                  <label htmlFor="mi-q">Interview Question *</label>
                  <input
                    id="mi-q"
                    value={interviewForm.question}
                    onChange={(e) =>
                      setInterviewForm((p) => ({ ...p, question: e.target.value }))
                    }
                    placeholder="e.g., Explain RESTful API idempotency and HTTP status codes"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="mi-ans">Your Answer *</label>
                  <textarea
                    id="mi-ans"
                    rows={4}
                    value={interviewForm.userAnswer}
                    onChange={(e) =>
                      setInterviewForm((p) => ({
                        ...p,
                        userAnswer: e.target.value,
                      }))
                    }
                    placeholder="Write your interview response for feedback and scoring..."
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              disabled={interviewLoading}
            >
              <Mic size={16} />
              {interviewLoading
                ? "Running Session..."
                : interviewMode === "generate"
                ? "Generate 5 Interview Questions"
                : "Score & Evaluate My Answer"}
            </button>
          </form>

          <div className="glass-card">
            <div className="panel-head">
              <h3>Interviewer Output</h3>
              {interviewResult && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => copyText(interviewResult.answer)}
                >
                  <Copy size={14} /> Copy
                </button>
              )}
            </div>
            {interviewResult ? (
              <>
                <span className="pill-tag accent" style={{ marginBottom: 12 }}>
                  {interviewResult.fallbackUsed
                    ? "Offline Fallback"
                    : interviewResult.modelUsed}
                </span>
                <pre className="ai-pre-text">{interviewResult.answer}</pre>
              </>
            ) : (
              <p className="form-muted">
                Generate 5 realistic domain + scenario + behavioral questions, or
                switch to Evaluate Answer to get a /10 score and improvement tips.
              </p>
            )}
          </div>
        </div>
      )}
    </PageTransition>
  );
}
