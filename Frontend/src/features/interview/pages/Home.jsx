import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import {
  ArrowDownRight,
  ArrowUpRight,
  Briefcase,
  Check,
  FileText,
  Info,
  Sparkles,
  Trash2,
  Upload,
  User,
  X,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Brand from "../../../components/Brand";
import SiteFooter from "../../../components/SiteFooter";
import SplitButton from "../../../components/SplitButton";
import ThemeToggle from "../../../components/ThemeToggle";
import Toast from "../../../components/Toast";
import { useAuth } from "../../auth/hooks/useAuth.js";
import { useInterview } from "../hooks/useInterview.js";
import LoadingExperience from "../components/LoadingExperience.jsx";
import DashboardOverview from "../components/DashboardOverview.jsx";
import { usePageReveal } from "../../../utils/motion";
import "../style/home.scss";

const MAX_FILE_SIZE = 3 * 1024 * 1024;
const MAX_JOB_DESCRIPTION_LENGTH = 5000;
const MAX_SELF_DESCRIPTION_LENGTH = 10000;

const formatFileSize = (bytes) => (
  bytes < 1024 * 1024
    ? `${(bytes / 1024).toFixed(0)} KB`
    : `${(bytes / (1024 * 1024)).toFixed(2)} MB`
);

function FileIcon({ isPdf }) {
  return (
    <span className={`file-icon${isPdf ? " file-icon--pdf" : " file-icon--docx"}`} aria-hidden="true">
      <FileText size={18} strokeWidth={1.6} />
    </span>
  );
}

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

const getReportQuestionCount = (report) => {
  const tech = Array.isArray(report?.technicalQuestions) ? report.technicalQuestions.length : 0;
  const behav = Array.isArray(report?.behavioralQuestions) ? report.behavioralQuestions.length : 0;
  return tech + behav;
};

const getReadinessTier = (score) => {
  if (score === null) return "Awaiting report";
  if (score >= 80) return "Strong alignment";
  if (score >= 60) return "Competitive";
  return "Focus building";
};

const COMPASS_TICKS = Array.from({ length: 24 }, (_, idx) => idx * 15);

const Home = () => {
  const reduceMotion = useReducedMotion();
  const { isGenerating, isLoadingReports, generateReport, getReports, deleteReport, reports } = useInterview();
  const { handleLogout, user } = useAuth();
  const [jobDescription, setJobDescription] = useState("");
  const [selfDescription, setSelfDescription] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [error, setError] = useState("");
  const [reportsError, setReportsError] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [toast, setToast] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const resumeInputRef = useRef(null);
  const submissionLock = useRef(false);
  const pageRef = useRef(null);
  const navigate = useNavigate();

  usePageReveal(pageRef, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  useEffect(() => {
    if (!error) return;
    const target = !jobDescription.trim()
      ? document.getElementById("job-description")
      : document.querySelector(".workspace-error, [role='alert']");
    target?.scrollIntoView({ behavior: "smooth", block: "center" });
    if (target && typeof target.focus === "function" && target.tagName === "TEXTAREA") {
      target.focus({ preventScroll: true });
    }
  }, [error, jobDescription]);

  useEffect(() => {
    getReports().catch((loadError) => {
      setReportsError(loadError.response?.data?.message || loadError.message || "Could not load interview plans.");
    });
  }, [getReports]);

  const handleSignOut = async () => {
    setError("");
    try {
      await handleLogout();
      navigate("/login", { replace: true });
    } catch (logoutError) {
      setError(logoutError.message || "Could not log out.");
    }
  };

  const acceptResume = (file) => {
    if (!file) return;
    const extension = file.name.split(".").pop()?.toLowerCase();
    const allowedPdfTypes = ["", "application/pdf", "application/octet-stream"];
    const allowedDocxTypes = ["", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/octet-stream"];
    const isPdf = extension === "pdf" && allowedPdfTypes.includes(file.type);
    const isDocx = extension === "docx" && allowedDocxTypes.includes(file.type);

    if (!isPdf && !isDocx) {
      setResumeFile(null);
      setError("Choose a PDF or DOCX resume.");
      if (resumeInputRef.current) resumeInputRef.current.value = "";
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setResumeFile(null);
      setError("The resume must be 3 MB or smaller.");
      if (resumeInputRef.current) resumeInputRef.current.value = "";
      return;
    }

    setResumeFile(file);
    setError("");
  };

  const handleFileChange = (event) => {
    acceptResume(event.target.files?.[0]);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    if (!isGenerating) acceptResume(event.dataTransfer.files?.[0]);
  };

  const removeResume = () => {
    setResumeFile(null);
    if (resumeInputRef.current) resumeInputRef.current.value = "";
    setError("");
  };

  const handleGenerateReport = async (event) => {
    event.preventDefault();
    if (submissionLock.current || isGenerating) return;
    setError("");

    if (!jobDescription.trim() || (!resumeFile && !selfDescription.trim())) {
      setError("Add a job description and either a resume or a short self-description.");
      return;
    }

    submissionLock.current = true;
    window.scrollTo({ top: 0, behavior: "smooth" });
    try {
      const data = await generateReport({ jobDescription, selfDescription, resumeFile });
      if (data?._id) navigate(`/interview/${data._id}`);
    } catch (generationError) {
      setError(generationError.response?.data?.message || generationError.message || "Could not generate an interview plan.");
    } finally {
      submissionLock.current = false;
    }
  };

  if (isGenerating) return <LoadingExperience />;

  const canGenerate = Boolean(jobDescription.trim() && (resumeFile || selfDescription.trim()));
  const userInitial = (user?.username || "U").slice(0, 1).toUpperCase();
  const scoredReports = reports.filter((report) => (
    typeof report.matchScore === "number" && Number.isFinite(report.matchScore)
  ));
  const averageScore = scoredReports.length
    ? Math.round(scoredReports.reduce((sum, report) => sum + report.matchScore, 0) / scoredReports.length)
    : null;
  const bestScore = scoredReports.length
    ? Math.max(...scoredReports.map((report) => report.matchScore))
    : null;
  const totalQuestions = reports.reduce((sum, report) => sum + getReportQuestionCount(report), 0);
  const latestReport = reports[0] || null;
  const greeting = getGreeting();
  const dialCircumference = 2 * Math.PI * 46;
  const dialOffset = dialCircumference - (dialCircumference * (averageScore ?? 0)) / 100;

  const scrollToSection = (event, id) => {
    event.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleDeleteReport = async (reportId) => {
    if (deletingId) return;
    const target = reports.find((item) => item._id === reportId);
    const title = target?.title || "Interview preparation plan";
    setReportsError("");
    setDeletingId(reportId);
    try {
      await deleteReport(reportId);
      setToast({
        id: Date.now(),
        tone: "success",
        title: "Plan removed",
        message: `“${title}” has been permanently deleted.`,
      });
    } catch (deleteError) {
      const message = deleteError.message || "Could not delete this interview plan.";
      setReportsError(message);
      setToast({
        id: Date.now(),
        tone: "error",
        title: "Delete failed",
        message,
      });
    } finally {
      setDeletingId("");
    }
  };

  return (
    <div className="home-page page-enter">
      <header className="app-header">
        <div className="app-header__inner">
          <Brand />
          <nav className="app-header__nav" aria-label="Workspace sections">
            <a href="#overview" onClick={(e) => scrollToSection(e, "overview")}>Overview</a>
            <a href="#strategy-builder" onClick={(e) => scrollToSection(e, "strategy-builder")}>New strategy</a>
            <a href="#recent-plans" onClick={(e) => scrollToSection(e, "recent-plans")}>Saved plans</a>
          </nav>
          <div className="app-header__actions">
            <span className="user-chip">
              <span className="user-chip__avatar" aria-hidden="true">{userInitial}</span>
              <span className="user-greeting">{user?.username || "Workspace"}</span>
            </span>
            <ThemeToggle />
            <button className="quiet-button" type="button" onClick={handleSignOut}>Log out</button>
          </div>
        </div>
      </header>

      <div className="home-container">
        <main ref={pageRef} className="home-main">
          <section className="home-intro" data-animate="reveal">
            <div className="home-intro__grid-bg" aria-hidden="true" />
            <div className="home-intro__copy">
              <div className="home-intro__meta">
                <span className="home-intro__dot" aria-hidden="true" />
                <span>{greeting}{user?.username ? `, ${user.username}` : ""}</span>
                <i aria-hidden="true" />
                <span className="home-intro__engine">Engine ready</span>
              </div>
              <h1>Show up ready for <span>what’s next.</span></h1>
              <p>
                Bring the role brief and your background. PrepWise synthesizes a tailored interview
                strategy, skill gap audit, and day-by-day preparation roadmap.
              </p>
              <div className="home-intro__actions">
                <SplitButton onClick={(e) => scrollToSection(e, "strategy-builder")}>
                  Build new strategy
                </SplitButton>
                <a
                  className="home-intro__ghost-link"
                  href="#recent-plans"
                  onClick={(e) => scrollToSection(e, "recent-plans")}
                >
                  Saved plans ({reports.length})
                  <ArrowDownRight size={14} strokeWidth={1.8} aria-hidden="true" />
                </a>
              </div>
            </div>

            <aside className="home-intro__aside" aria-label="Readiness snapshot">
              <div className="home-dial-card">
                <div className="home-dial-wrap">
                  <svg className="home-dial" viewBox="0 0 120 120" aria-hidden="true">
                    {COMPASS_TICKS.map((deg) => (
                      <line
                        key={deg}
                        x1="60"
                        y1="4"
                        x2="60"
                        y2={deg % 90 === 0 ? "11" : "8"}
                        transform={`rotate(${deg} 60 60)`}
                        className={deg % 90 === 0 ? "tick-major" : "tick-minor"}
                      />
                    ))}
                    <circle className="dial-track" cx="60" cy="60" r="46" />
                    <motion.circle
                      className="dial-fill"
                      cx="60"
                      cy="60"
                      r="46"
                      strokeDasharray={dialCircumference}
                      initial={reduceMotion ? { strokeDashoffset: dialOffset } : { strokeDashoffset: dialCircumference }}
                      animate={{ strokeDashoffset: dialOffset }}
                      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
                    />
                  </svg>
                  <div className="home-dial__center">
                    <strong>{averageScore === null ? "—" : `${averageScore}%`}</strong>
                    <span>AVG FIT</span>
                  </div>
                </div>

                <div className="home-dial__info">
                  <small>Readiness index</small>
                  <strong>{getReadinessTier(averageScore)}</strong>
                  <span>
                    {scoredReports.length
                      ? `Across ${scoredReports.length} scored ${scoredReports.length === 1 ? "report" : "reports"}`
                      : "Create a plan to score alignment"}
                  </span>
                </div>
              </div>

              {latestReport && (
                <button
                  type="button"
                  className="home-latest"
                  onClick={() => navigate(`/interview/${latestReport._id}`)}
                >
                  <div className="home-latest__copy">
                    <small>Latest strategy</small>
                    <strong>{latestReport.title || "Interview preparation plan"}</strong>
                  </div>
                  <div className="home-latest__meta">
                    <span>{Number.isFinite(latestReport.matchScore) ? `${latestReport.matchScore}%` : "—"}</span>
                    <ArrowUpRight size={14} strokeWidth={1.8} aria-hidden="true" />
                  </div>
                </button>
              )}

              <div className="home-intro__strip">
                <div>
                  <small>Saved</small>
                  <strong>{String(reports.length).padStart(2, "0")}</strong>
                </div>
                <div>
                  <small>Peak</small>
                  <strong>{bestScore === null ? "—" : `${bestScore}%`}</strong>
                </div>
                <div>
                  <small>Qs Ready</small>
                  <strong>{totalQuestions}</strong>
                </div>
              </div>
            </aside>
          </section>

          <DashboardOverview
            reports={reports}
            onOpenReport={(reportId) => navigate(`/interview/${reportId}`)}
          />

          <form id="strategy-builder" className="workspace-card" data-animate="reveal" onSubmit={handleGenerateReport}>
            <div className="workspace-card__heading">
              <div>
                <span className="step-label">01 <span>—</span> Set the context</span>
                <h2>Tell us what you’re preparing for</h2>
                <p>A little context helps make your plan relevant to the role.</p>
              </div>
              <span className="workspace-card__spark" aria-hidden="true">
                <Sparkles size={18} strokeWidth={1.6} />
              </span>
            </div>

            <div className="workspace-grid">
              <section className="workspace-panel workspace-panel--job">
                <div className="section-heading">
                  <span className="section-icon" aria-hidden="true">
                    <Briefcase size={16} strokeWidth={1.6} />
                  </span>
                  <div>
                    <label htmlFor="job-description">Target job description</label>
                    <span className="field-hint">Required</span>
                  </div>
                </div>
                <textarea
                  id="job-description"
                  className="workspace-textarea workspace-textarea--job"
                  value={jobDescription}
                  onChange={(event) => setJobDescription(event.target.value)}
                  placeholder="Paste the role description here — responsibilities, requirements, and the skills they’re looking for."
                  maxLength={MAX_JOB_DESCRIPTION_LENGTH}
                  required
                />
                <div className="field-meta">
                  <span>Include the full description for a more tailored plan.</span>
                  <span className={jobDescription.length >= MAX_JOB_DESCRIPTION_LENGTH ? "field-meta__limit" : ""}>
                    {jobDescription.length.toLocaleString()} / {MAX_JOB_DESCRIPTION_LENGTH.toLocaleString()}
                  </span>
                </div>
              </section>

              <section className="workspace-panel workspace-panel--profile">
                <div className="section-heading">
                  <span className="section-icon" aria-hidden="true">
                    <User size={16} strokeWidth={1.6} />
                  </span>
                  <div>
                    <h3>Your profile</h3>
                    <span className="section-heading__hint">Resume or a short introduction</span>
                  </div>
                </div>

                <div
                  className={`resume-uploader${isDragging ? " resume-uploader--dragging" : ""}${resumeFile ? " resume-uploader--selected" : ""}`}
                  onDragOver={(event) => {
                    event.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) setIsDragging(false);
                  }}
                  onDrop={handleDrop}
                >
                  <input
                    ref={resumeInputRef}
                    className="visually-hidden"
                    id="resume-upload"
                    type="file"
                    name="resume"
                    accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={handleFileChange}
                    aria-label="Select a PDF or DOCX resume"
                  />
                  {resumeFile ? (
                    <div className="selected-file">
                      <FileIcon isPdf={resumeFile.name.toLowerCase().endsWith(".pdf")} />
                      <div className="selected-file__details">
                        <strong title={resumeFile.name}>{resumeFile.name}</strong>
                        <span>{formatFileSize(resumeFile.size)} <i /> Ready to use</span>
                      </div>
                      <span className="selected-file__check" aria-label="Resume selected">
                        <Check size={14} strokeWidth={2.2} aria-hidden="true" />
                      </span>
                      <button className="icon-button" type="button" onClick={removeResume} aria-label="Remove selected resume">
                        <X size={16} strokeWidth={1.8} aria-hidden="true" />
                      </button>
                    </div>
                  ) : (
                    <label className="dropzone" htmlFor="resume-upload">
                      <span className="dropzone__icon" aria-hidden="true">
                        <Upload size={18} strokeWidth={1.6} />
                      </span>
                      <span className="dropzone__title">Drop your resume here <span>or browse</span></span>
                      <span className="dropzone__subtitle">PDF or DOCX · up to 3 MB</span>
                    </label>
                  )}
                  {resumeFile && (
                    <button
                      className="replace-file-button"
                      type="button"
                      onClick={() => {
                        if (resumeInputRef.current) resumeInputRef.current.value = "";
                        resumeInputRef.current?.click();
                      }}
                    >
                      Replace file
                    </button>
                  )}
                </div>

                <div className="or-divider"><span>or introduce yourself</span></div>
                <div className="self-description">
                  <label htmlFor="self-description">A quick self-description</label>
                  <textarea
                    id="self-description"
                    className="workspace-textarea workspace-textarea--profile"
                    value={selfDescription}
                    onChange={(event) => setSelfDescription(event.target.value)}
                    placeholder="Share your experience, strengths, and the kind of work you’ve done."
                    maxLength={MAX_SELF_DESCRIPTION_LENGTH}
                  />
                  <span className="self-description__count">{selfDescription.length.toLocaleString()} / {MAX_SELF_DESCRIPTION_LENGTH.toLocaleString()}</span>
                </div>
                <p className="profile-note">
                  <span aria-hidden="true"><Info size={11} strokeWidth={2} /></span>
                  Provide a resume or a self-description to continue.
                </p>
              </section>
            </div>

            {error && <p className="workspace-error" role="alert">{error}</p>}

            <div className="workspace-card__footer">
              <p>Your plan is generated directly from the details you provide.</p>
              <SplitButton
                type="submit"
                disabled={!canGenerate || isGenerating}
                loading={isGenerating}
              >
                {isGenerating ? "Building your plan…" : "Generate interview plan"}
              </SplitButton>
            </div>
          </form>

          <section id="recent-plans" className="recent-section">
            <div className="recent-section__heading">
              <div>
                <span className="step-label">02 <span>—</span> Pick up where you left off</span>
                <h2>Your recent plans</h2>
              </div>
              {reports.length > 0 && <span className="recent-count">{reports.length} {reports.length === 1 ? "plan" : "plans"}</span>}
            </div>
            {reportsError && <p className="inline-notice" role="alert">{reportsError}</p>}
            {isLoadingReports && reports.length === 0 ? (
              <p className="recent-empty">Loading your saved plans…</p>
            ) : reports.length ? (
              <div className="reports-grid">
                {reports.map((report) => {
                  const qCount = getReportQuestionCount(report);
                  const daysCount = Array.isArray(report.preparationPlan) ? report.preparationPlan.length : 0;
                  const score = Number.isFinite(report.matchScore) ? report.matchScore : null;
                  return (
                    <div className="report-card" key={report._id}>
                      <button
                        className="report-card__main"
                        type="button"
                        onClick={() => navigate(`/interview/${report._id}`)}
                      >
                        <span className="report-card__icon" aria-hidden="true">
                          <FileText size={16} strokeWidth={1.6} />
                        </span>
                        <span className="report-card__content">
                          <strong>{report.title || "Interview preparation plan"}</strong>
                          <span>
                            {report.createdAt ? new Date(report.createdAt).toLocaleDateString() : "Saved plan"}
                            {qCount > 0 ? ` · ${qCount} Qs` : ""}
                            {daysCount > 0 ? ` · ${daysCount}d plan` : ""}
                          </span>
                          {score !== null && (
                            <i className="report-card__meter" aria-hidden="true">
                              <b style={{ width: `${score}%` }} />
                            </i>
                          )}
                        </span>
                        <span className="report-card__score">
                          <small>Match</small>
                          <strong>{score !== null ? `${score}%` : "—"}</strong>
                        </span>
                        <span className="report-card__arrow" aria-hidden="true">
                          <ArrowUpRight size={15} strokeWidth={1.8} />
                        </span>
                      </button>
                      <button
                        className="report-card__delete"
                        type="button"
                        aria-label={`Delete ${report.title || "interview plan"}`}
                        title="Delete plan"
                        disabled={deletingId === report._id}
                        onClick={() => handleDeleteReport(report._id)}
                      >
                        {deletingId === report._id ? (
                          <span className="button-spinner" aria-hidden="true" />
                        ) : (
                          <Trash2 size={15} strokeWidth={1.6} aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : !reportsError && !isLoadingReports ? (
              <p className="recent-empty">Your saved plans will appear here after you create one.</p>
            ) : null}
          </section>
        </main>
      </div>
      <SiteFooter />
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
};

export default Home;
