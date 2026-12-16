import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Compass, Eye, EyeOff, Lock, Mail } from "lucide-react";
import PageTransition from "../components/PageTransition";
import ErrorBanner from "../components/ErrorBanner";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { extractApiError } from "../services/apiClient";

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const from = location.state?.from?.pathname || "/dashboard";

  const validate = () => {
    const errs = {};
    if (!email.trim()) {
      errs.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = "Enter a valid email address";
    }
    if (!password) {
      errs.password = "Password is required";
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
      const auth = await login({ email: email.trim(), password });
      showToast(`Welcome back, ${auth.name}!`, "success");
      navigate(from, { replace: true });
    } catch (err) {
      const parsed = extractApiError(err, "Invalid email or password.");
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
      <div className="auth-shell">
        <div className="auth-aside glass-card">
          <span className="section-eyebrow">WELCOME BACK</span>
          <h1>
            Sign in to your <span className="text-gradient">OPTpath</span>{" "}
            workspace
          </h1>
          <p>
            Resume your personalized career roadmap, review matched exams and
            colleges, track skill fit, and access your saved bookmarks.
          </p>
          <div className="auth-highlights">
            <div className="auth-highlight-item">
              <Compass size={17} />
              <span>Personalized Opportunity Feed</span>
            </div>
            <div className="auth-highlight-item">
              <Lock size={17} />
              <span>Stateless JWT Secured Session</span>
            </div>
          </div>
        </div>

        <form className="auth-form glass-card" onSubmit={handleSubmit} noValidate>
          <h2>Sign In</h2>
          <p className="form-muted">Enter your registered email and password.</p>

          <ErrorBanner message={error} />

          <div className="form-group">
            <label htmlFor="login-email">Email Address</label>
            <div className="input-with-icon">
              <Mail size={16} className="input-icon" aria-hidden="true" />
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>
            {fieldErrors.email && (
              <span className="field-error">{fieldErrors.email}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <div className="input-with-icon">
              <Lock size={16} className="input-icon" aria-hidden="true" />
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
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

          <button
            type="submit"
            className="btn btn-primary btn-lg btn-block"
            disabled={submitting}
          >
            {submitting ? "Signing in..." : "Sign In"}
            {!submitting && <ArrowRight size={17} />}
          </button>

          <p className="auth-switch-text">
            Don&apos;t have an account?{" "}
            <Link to="/register">Create one free</Link>
          </p>
        </form>
      </div>
    </PageTransition>
  );
}
