import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import Brand from "../../../components/Brand";
import SiteFooter from "../../../components/SiteFooter";
import { useAuth } from "../../auth/hooks/useAuth.js";
import { useInterview } from "../hooks/useInterview.js";
import LoadingExperience from "../components/LoadingExperience.jsx";
import DashboardOverview from "../components/DashboardOverview.jsx";
import { usePageReveal } from "../../../utils/motion";
import "../style/home.scss";

const NeuralField = lazy(() => import("../../../components/NeuralField"));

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
      <svg viewBox="0 0 24 24" fill="none">
        <path d="M6.5 2.75h7l4.75 4.8v13.7H6.5a1.75 1.75 0 0 1-1.75-1.75V4.5A1.75 1.75 0 0 1 6.5 2.75Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M13.25 3v4.75H18M8 13h8M8 16h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

const Home = () => {
  const { isGenerating, isLoadingReports, generateReport, getReports, deleteReport, reports } = useInterview();
  const { handleLogout, user } = useAuth();
  const [jobDescription, setJobDescription] = useState("");
  const [selfDescription, setSelfDescription] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [error, setError] = useState("");
  const [reportsError, setReportsError] = useState("");
  const [deletingId, setDeletingId] = useState("");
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

  const scrollToSection = (event, id) => {
    event.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleDeleteReport = async (reportId) => {
    if (deletingId) return;
    setReportsError("");
    setDeletingId(reportId);
    try {
      await deleteReport(reportId);
    } catch (deleteError) {
      setReportsError(deleteError.message || "Could not delete this interview plan.");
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
            <button className="quiet-button" type="button" onClick={handleSignOut}>Log out</button>
          </div>
        </div>
      </header>

      <div className="home-container">

        <main ref={pageRef} className="home-main">
          <section className="home-intro" data-animate="reveal">
            <Suspense fallback={null}>
              <NeuralField />
            </Suspense>
            <div className="home-intro__copy">
              <span className="eyebrow"><span className="eyebrow__dot" /> PrepWise Studio</span>
              <h1>Show up ready for <span>what’s next.</span></h1>
              <p>Bring the role brief and your background. We’ll synthesize a tailored interview strategy, skill gap audit, and day-by-day preparation roadmap.</p>
            </div>
            <div className="home-intro__aside" aria-hidden="true">
              <div className="home-intro__status">
                <span className="home-intro__pulse" />
                <span>AI Strategy Engine Ready</span>
              </div>
              <div className="home-intro__metrics">
                <span><strong>{reports.length}</strong> saved {reports.length === 1 ? "plan" : "plans"}</span>
                <span><strong>PDF / DOCX</strong> resume parsing</span>
              </div>
            </div>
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
              <span className="workspace-card__spark" aria-hidden="true">✦</span>
            </div>

            <div className="workspace-grid">
              <section className="workspace-panel workspace-panel--job">
                <div className="section-heading">
                  <span className="section-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none"><rect x="3" y="7" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.6" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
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
                    <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.6" /><path d="M4 21v-1.3a6.7 6.7 0 0 1 6.7-6.7h2.6a6.7 6.7 0 0 1 6.7 6.7V21" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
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
                      <span className="selected-file__check" aria-label="Resume selected">✓</span>
                      <button className="icon-button" type="button" onClick={removeResume} aria-label="Remove selected resume">
                        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
                      </button>
                    </div>
                  ) : (
                    <label className="dropzone" htmlFor="resume-upload">
                      <span className="dropzone__icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none"><path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M4 15.5v3A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5v-3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      </span>
                      <span className="dropzone__title">Drop your resume here <span>or browse</span></span>
                      <span className="dropzone__subtitle">PDF or DOCX · up to 3 MB</span>
                    </label>
                  )}
                  {resumeFile && (
                    <button className="replace-file-button" type="button" onClick={() => {
                      if (resumeInputRef.current) resumeInputRef.current.value = "";
                      resumeInputRef.current?.click();
                    }}>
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
                <p className="profile-note"><span aria-hidden="true">i</span> Provide a resume or a self-description to continue.</p>
              </section>
            </div>

            {error && <p className="workspace-error" role="alert">{error}</p>}

            <div className="workspace-card__footer">
              <p><span aria-hidden="true">✦</span> Your plan is generated from the details you provide.</p>
              <button className="generate-button" type="submit" disabled={!canGenerate || isGenerating} aria-busy={isGenerating}>
                {isGenerating ? <span className="button-spinner" aria-hidden="true" /> : <span aria-hidden="true">✦</span>}
                {isGenerating ? "Building your plan..." : "Generate interview plan"}
                {!isGenerating && <span className="generate-button__arrow" aria-hidden="true">→</span>}
              </button>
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
                {reports.map((report) => (
                  <div className="report-card" key={report._id}>
                    <button
                      className="report-card__main"
                      type="button"
                      onClick={() => navigate(`/interview/${report._id}`)}
                    >
                      <span className="report-card__icon" aria-hidden="true">✦</span>
                      <span className="report-card__content">
                        <strong>{report.title || "Interview preparation plan"}</strong>
                        <span>{report.createdAt ? new Date(report.createdAt).toLocaleDateString() : "Saved plan"}</span>
                      </span>
                      <span className="report-card__score">
                        <small>Match</small>
                        <strong>{Number.isFinite(report.matchScore) ? `${report.matchScore}%` : "—"}</strong>
                      </span>
                      <span className="report-card__arrow" aria-hidden="true">↗</span>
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
                        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                          <path d="M4 7h16M9 7V4.8a.8.8 0 0 1 .8-.8h4.4a.8.8 0 0 1 .8.8V7m-8 0 1 12.2a1.6 1.6 0 0 0 1.6 1.5h4.8a1.6 1.6 0 0 0 1.6-1.5L17 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            ) : !reportsError && !isLoadingReports ? (
              <p className="recent-empty">Your saved plans will appear here after you create one.</p>
            ) : null}
          </section>
        </main>
      </div>
      <SiteFooter />
    </div>
  );
};

export default Home;
