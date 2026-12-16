import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, Sparkles } from "lucide-react";
import PageTransition from "../components/PageTransition";
import ErrorBanner from "../components/ErrorBanner";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { extractApiError } from "../services/apiClient";
import { STAGE_OPTIONS } from "../utils/formatters";

export default function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    age: "",
    currentStage: "UG_STUDENT",
    highestQualification: "",
    currentClassOrDegree: "",
    streamOrBranch: "",
    currentProfession: "",
    yearsOfExperience: "",
    skills: "",
    interests: "",
    careerGoal: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const updateField = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = "Name is required";
    if (!form.email.trim()) {
      errs.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = "Enter a valid email address";
    }
    if (!form.password || form.password.length < 6) {
      errs.password = "Password must be at least 6 characters";
    }
    if (form.age !== "") {
      const ageNum = Number(form.age);
      if (Number.isNaN(ageNum) || ageNum < 5 || ageNum > 120) {
        errs.age = "Age must be between 5 and 120";
      }
    }
    if (form.yearsOfExperience !== "") {
      const expNum = Number(form.yearsOfExperience);
      if (Number.isNaN(expNum) || expNum < 0 || expNum > 80) {
        errs.yearsOfExperience = "Experience must be between 0 and 80";
      }
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        age: form.age === "" ? null : Number(form.age),
        currentStage: form.currentStage || null,
        highestQualification: form.highestQualification.trim() || null,
        currentClassOrDegree: form.currentClassOrDegree.trim() || null,
        streamOrBranch: form.streamOrBranch.trim() || null,
        currentProfession: form.currentProfession.trim() || null,
        yearsOfExperience:
          form.yearsOfExperience === "" ? null : Number(form.yearsOfExperience),
        skills: form.skills.trim() || null,
        interests: form.interests.trim() || null,
        careerGoal: form.careerGoal.trim() || null,
      };
      const auth = await register(payload);
      showToast(`Account created! Level tag: ${auth.levelTag}`, "success");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      const parsed = extractApiError(err, "Registration failed.");
      setError(parsed.message);
      if (Object.keys(parsed.fieldErrors).length > 0) {
        setFieldErrors(parsed.fieldErrors);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageTransition className="auth-page container">
      <form className="register-card glass-card" onSubmit={handleSubmit} noValidate>
        <div className="register-header">
          <span className="section-eyebrow">
            <Sparkles size={13} /> CREATE YOUR OPTPATH ACCOUNT
          </span>
          <h1>Build your personalized career profile</h1>
          <p className="form-muted">
            Your stage and skills power personalized opportunities, roadmaps,
            eligible exams, and AI advice.
          </p>
        </div>

        <ErrorBanner message={error} />

        <div className="form-grid-2">
          <div className="form-group">
            <label htmlFor="reg-name">Full Name *</label>
            <input
              id="reg-name"
              name="name"
              value={form.name}
              onChange={updateField}
              placeholder="Aarav Sharma"
            />
            {fieldErrors.name && (
              <span className="field-error">{fieldErrors.name}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="reg-email">Email Address *</label>
            <input
              id="reg-email"
              type="email"
              name="email"
              value={form.email}
              onChange={updateField}
              placeholder="aarav@example.com"
            />
            {fieldErrors.email && (
              <span className="field-error">{fieldErrors.email}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="reg-password">Password (min 6 chars) *</label>
            <div className="input-with-icon no-left">
              <input
                id="reg-password"
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={updateField}
                placeholder="At least 6 characters"
              />
              <button
                type="button"
                className="input-trailing-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {fieldErrors.password && (
              <span className="field-error">{fieldErrors.password}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="reg-age">Age</label>
            <input
              id="reg-age"
              type="number"
              name="age"
              min={5}
              max={120}
              value={form.age}
              onChange={updateField}
              placeholder="e.g., 20"
            />
            {fieldErrors.age && (
              <span className="field-error">{fieldErrors.age}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="reg-stage">Current Stage</label>
            <select
              id="reg-stage"
              name="currentStage"
              value={form.currentStage}
              onChange={updateField}
            >
              {STAGE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="reg-stream">Stream or Branch</label>
            <input
              id="reg-stream"
              name="streamOrBranch"
              value={form.streamOrBranch}
              onChange={updateField}
              placeholder="e.g., CSE, IT, Science Math, Commerce"
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-degree">Current Class or Degree</label>
            <input
              id="reg-degree"
              name="currentClassOrDegree"
              value={form.currentClassOrDegree}
              onChange={updateField}
              placeholder="e.g., B.Tech, Class 12, BCA"
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-qual">Highest Qualification</label>
            <input
              id="reg-qual"
              name="highestQualification"
              value={form.highestQualification}
              onChange={updateField}
              placeholder="e.g., Class 12 PCM, B.Tech CSE"
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-prof">Current Profession (if working)</label>
            <input
              id="reg-prof"
              name="currentProfession"
              value={form.currentProfession}
              onChange={updateField}
              placeholder="e.g., Software Engineer, PSU Engineer"
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-exp">Years of Experience</label>
            <input
              id="reg-exp"
              type="number"
              name="yearsOfExperience"
              min={0}
              max={80}
              value={form.yearsOfExperience}
              onChange={updateField}
              placeholder="0"
            />
            {fieldErrors.yearsOfExperience && (
              <span className="field-error">{fieldErrors.yearsOfExperience}</span>
            )}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="reg-skills">Current Skills (comma-separated)</label>
          <input
            id="reg-skills"
            name="skills"
            value={form.skills}
            onChange={updateField}
            placeholder="e.g., Java, Python, SQL, Communication"
          />
        </div>

        <div className="form-grid-2">
          <div className="form-group">
            <label htmlFor="reg-interests">Interests</label>
            <input
              id="reg-interests"
              name="interests"
              value={form.interests}
              onChange={updateField}
              placeholder="e.g., AI, Backend Systems, Cloud"
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-goal">Career Goal</label>
            <input
              id="reg-goal"
              name="careerGoal"
              value={form.careerGoal}
              onChange={updateField}
              placeholder="e.g., Become a Backend Engineer"
            />
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-lg btn-block"
          disabled={submitting}
        >
          {submitting ? "Creating Account..." : "Create Account & Continue"}
          {!submitting && <ArrowRight size={17} />}
        </button>

        <p className="auth-switch-text">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </PageTransition>
  );
}
