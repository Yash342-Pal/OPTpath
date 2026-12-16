import { useEffect, useState } from "react";
import { Save, Sparkles } from "lucide-react";
import PageTransition from "../components/PageTransition";
import ErrorBanner from "../components/ErrorBanner";
import { PageLoader } from "../components/SkeletonLoader";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { getProfile, updateProfile } from "../services/profileService";
import { extractApiError } from "../services/apiClient";
import { STAGE_OPTIONS } from "../utils/formatters";

export default function ProfilePage() {
  const { setUser } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: "",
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
  const [levelTag, setLevelTag] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    let active = true;
    getProfile()
      .then((profile) => {
        if (!active) return;
        setEmail(profile.email || "");
        setLevelTag(profile.levelTag || "EXPLORER");
        setForm({
          name: profile.name || "",
          age: profile.age ?? "",
          currentStage: profile.currentStage || "UG_STUDENT",
          highestQualification: profile.highestQualification || "",
          currentClassOrDegree: profile.currentClassOrDegree || "",
          streamOrBranch: profile.streamOrBranch || "",
          currentProfession: profile.currentProfession || "",
          yearsOfExperience: profile.yearsOfExperience ?? "",
          skills: profile.skills || "",
          interests: profile.interests || "",
          careerGoal: profile.careerGoal || "",
        });
      })
      .catch((err) => {
        if (!active) return;
        const { message } = extractApiError(err, "Failed to load profile.");
        setError(message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const updateField = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const errs = {};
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

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim() || null,
        age: form.age === "" ? null : Number(form.age),
        currentStage: form.currentStage || null,
        highestQualification: form.highestQualification.trim(),
        currentClassOrDegree: form.currentClassOrDegree.trim(),
        streamOrBranch: form.streamOrBranch.trim(),
        currentProfession: form.currentProfession.trim(),
        yearsOfExperience:
          form.yearsOfExperience === "" ? null : Number(form.yearsOfExperience),
        skills: form.skills.trim(),
        interests: form.interests.trim(),
        careerGoal: form.careerGoal.trim(),
      };
      const updated = await updateProfile(payload);
      setUser(updated);
      setLevelTag(updated.levelTag || "EXPLORER");
      showToast(
        `Profile saved! Level tag updated to ${updated.levelTag}.`,
        "success"
      );
    } catch (err) {
      const parsed = extractApiError(err, "Could not update profile.");
      setError(parsed.message);
      if (Object.keys(parsed.fieldErrors).length > 0) {
        setFieldErrors(parsed.fieldErrors);
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader label="Loading your profile..." />;

  return (
    <PageTransition>
      <div className="glass-card page-header-card">
        <div>
          <span className="section-eyebrow">
            <Sparkles size={13} /> PROFILE &amp; PERSONALIZATION
          </span>
          <h1>Your Academic &amp; Career Profile</h1>
          <p>
            Signed in as <strong>{email}</strong> &bull; Computed Level Tag:{" "}
            <span className="pill-tag accent">{levelTag}</span>
          </p>
        </div>
      </div>

      <form className="glass-card profile-edit-form" onSubmit={handleSubmit} noValidate>
        <ErrorBanner message={error} />

        <div className="form-grid-2">
          <div className="form-group">
            <label htmlFor="prof-name">Full Name</label>
            <input
              id="prof-name"
              name="name"
              value={form.name}
              onChange={updateField}
              placeholder="Your name"
            />
          </div>

          <div className="form-group">
            <label htmlFor="prof-age">Age</label>
            <input
              id="prof-age"
              type="number"
              name="age"
              min={5}
              max={120}
              value={form.age}
              onChange={updateField}
            />
            {fieldErrors.age && (
              <span className="field-error">{fieldErrors.age}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="prof-stage">Current Stage</label>
            <select
              id="prof-stage"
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
            <label htmlFor="prof-stream">Stream or Branch</label>
            <input
              id="prof-stream"
              name="streamOrBranch"
              value={form.streamOrBranch}
              onChange={updateField}
              placeholder="e.g., CSE, IT, ECE, Science Math"
            />
          </div>

          <div className="form-group">
            <label htmlFor="prof-degree">Current Class or Degree</label>
            <input
              id="prof-degree"
              name="currentClassOrDegree"
              value={form.currentClassOrDegree}
              onChange={updateField}
              placeholder="e.g., B.Tech, Class 12"
            />
          </div>

          <div className="form-group">
            <label htmlFor="prof-qual">Highest Qualification</label>
            <input
              id="prof-qual"
              name="highestQualification"
              value={form.highestQualification}
              onChange={updateField}
              placeholder="e.g., Class 12 PCM, B.Tech IT"
            />
          </div>

          <div className="form-group">
            <label htmlFor="prof-job">Current Profession</label>
            <input
              id="prof-job"
              name="currentProfession"
              value={form.currentProfession}
              onChange={updateField}
              placeholder="e.g., Software Engineer, PSU Engineer"
            />
          </div>

          <div className="form-group">
            <label htmlFor="prof-exp">Years of Experience</label>
            <input
              id="prof-exp"
              type="number"
              name="yearsOfExperience"
              min={0}
              max={80}
              value={form.yearsOfExperience}
              onChange={updateField}
            />
            {fieldErrors.yearsOfExperience && (
              <span className="field-error">{fieldErrors.yearsOfExperience}</span>
            )}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="prof-skills">Skills (comma-separated)</label>
          <textarea
            id="prof-skills"
            name="skills"
            rows={2}
            value={form.skills}
            onChange={updateField}
            placeholder="Java, Python, SQL, React, Docker"
          />
        </div>

        <div className="form-grid-2">
          <div className="form-group">
            <label htmlFor="prof-interests">Interests</label>
            <input
              id="prof-interests"
              name="interests"
              value={form.interests}
              onChange={updateField}
              placeholder="Data Science, Backend Systems, Cloud"
            />
          </div>

          <div className="form-group">
            <label htmlFor="prof-goal">Career Goal</label>
            <input
              id="prof-goal"
              name="careerGoal"
              value={form.careerGoal}
              onChange={updateField}
              placeholder="Become a Cloud & DevOps Engineer"
            />
          </div>
        </div>

        <div className="form-footer-row">
          <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
            <Save size={17} />
            {saving ? "Saving..." : "Save Profile Changes"}
          </button>
        </div>
      </form>
    </PageTransition>
  );
}
