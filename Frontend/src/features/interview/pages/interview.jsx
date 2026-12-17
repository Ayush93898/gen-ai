import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import Brand from "../../../components/Brand";
import SiteFooter from "../../../components/SiteFooter";
import { useAuth } from "../../auth/hooks/useAuth.js";
import { useInterview } from "../hooks/useInterview.js";
import AnswerCoach from "../components/AnswerCoach.jsx";
import MockInterview from "../components/MockInterview.jsx";
import PrepPack from "../components/PrepPack.jsx";
import { usePageReveal } from "../../../utils/motion";
import "../style/interview.scss";

const NAV_ITEMS = [
  {
    id: "technical",
    label: "Technical questions",
    icon: <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m8 7-5 5 5 5m8-10 5 5-5 5m-2-12-4 14" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  },
  {
    id: "behavioral",
    label: "Behavioral questions",
    icon: <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-7.5A7.5 7.5 0 1 1 20 11.5Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /><path d="M8 11h.01M12 11h.01M16 11h.01" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>,
  },
  {
    id: "roadmap",
    label: "Preparation roadmap",
    icon: <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 19.5V6.8a2 2 0 0 1 2-2h13.5v13H6a2 2 0 0 0-2 1.7Zm0 0a2 2 0 0 0 2 2h13.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><path d="M8 9h7M8 12.5h7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>,
  },
];

function QuestionCard({ item, index, sectionId, interviewId, onEvaluate }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPracticing, setIsPracticing] = useState(false);
  const answerId = `${sectionId}-answer-${index}`;

  return (
    <article className={`question-card${isOpen ? " question-card--open" : ""}`}>
      <button
        className="question-card__trigger"
        type="button"
        aria-expanded={isOpen}
        aria-controls={answerId}
        onClick={() => setIsOpen((open) => !open)}
      >
        <span className="question-card__number">{String(index + 1).padStart(2, "0")}</span>
        <span className="question-card__question">{item.question}</span>
        <span className="question-card__chevron" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none"><path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
      </button>
      <div className={`question-card__collapse${isOpen ? " question-card__collapse--open" : ""}`} id={answerId} aria-hidden={!isOpen}>
        <div className="question-card__answer">
          {item.intention && (
            <section>
              <span className="answer-label answer-label--intent">What they’re looking for</span>
              <p>{item.intention}</p>
            </section>
          )}
          {item.answer && (
            <section>
              <span className="answer-label answer-label--model">Example answer</span>
              <p>{item.answer}</p>
            </section>
          )}
          {sectionId === "behavioral" && (
            <section>
              <button
                className="practice-answer-button"
                type="button"
                aria-expanded={isPracticing}
                onClick={() => setIsPracticing((open) => !open)}
              >
                {isPracticing ? "Close answer practice" : "Practice answer"}
              </button>
              {isPracticing && (
                <AnswerCoach
                  interviewId={interviewId}
                  questionIndex={index}
                  onEvaluate={onEvaluate}
                />
              )}
            </section>
          )}
        </div>
      </div>
    </article>
  );
}

function RoadmapItem({ day }) {
  const tasks = Array.isArray(day.tasks) ? day.tasks : [];
  return (
    <article className="roadmap-item">
      <span className="roadmap-item__marker" aria-hidden="true" />
      <div className="roadmap-item__content">
        <div className="roadmap-item__heading">
          <span>Day {day.day}</span>
          <h3>{day.focus}</h3>
        </div>
        {tasks.length > 0 && (
          <ul>
            {tasks.map((task, index) => <li key={`${day.day}-${index}`}>{task}</li>)}
          </ul>
        )}
      </div>
    </article>
  );
}

function EmptySection({ children }) {
  return <p className="results-empty">{children}</p>;
}

const Interview = () => {
  const [activeNav, setActiveNav] = useState("technical");
  const [actionFeedback, setActionFeedback] = useState({ reportId: null, error: "", success: "" });
  const [reportError, setReportError] = useState({ reportId: null, message: "" });
  const [isMockInterviewOpen, setIsMockInterviewOpen] = useState(false);
  const { report, getReportById, isLoadingReport, isDownloadingResume, getResumePdf, evaluateAnswer } = useInterview();
  const { handleLogout } = useAuth();
  const { interviewId } = useParams();
  const navigate = useNavigate();
  const downloadLock = useRef(false);
  const pageRef = useRef(null);
  const currentReport = report?._id === interviewId ? report : null;
  usePageReveal(pageRef, [currentReport?._id]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [interviewId]);

  useEffect(() => {
    if (!actionFeedback.success) return undefined;
    const timer = setTimeout(() => {
      setActionFeedback((prev) => ({ ...prev, success: "" }));
    }, 4000);
    return () => clearTimeout(timer);
  }, [actionFeedback.success]);
  const currentReportError = reportError.reportId === interviewId ? reportError.message : "";
  const currentActionFeedback = actionFeedback.reportId === interviewId ? actionFeedback : { error: "", success: "" };

  useEffect(() => {
    getReportById(interviewId).catch((error) => {
      setReportError({
        reportId: interviewId,
        message: error.response?.data?.message || error.message || "Could not load this interview plan.",
      });
    });
  }, [interviewId, getReportById]);

  const handleDownloadResume = async () => {
    if (downloadLock.current || isDownloadingResume) return;
    downloadLock.current = true;
    setActionFeedback({ reportId: interviewId, error: "", success: "" });

    try {
      await getResumePdf(interviewId);
      setActionFeedback({ reportId: interviewId, error: "", success: "Your PDF download has started." });
    } catch (error) {
      setActionFeedback({ reportId: interviewId, error: error.message || "Could not download the resume.", success: "" });
    } finally {
      downloadLock.current = false;
    }
  };

  const handlePrintPrepPack = () => {
    const previousTitle = document.title;
    const printTitle = `${currentReport.title || "PrepWise"} - Prep Pack`
      .replace(/[\\/:*?"<>|]/g, "-")
      .slice(0, 120);

    document.title = printTitle;
    try {
      window.print();
    } finally {
      document.title = previousTitle;
    }
  };

  const handleSignOut = async () => {
    try {
      await handleLogout();
      navigate("/login", { replace: true });
    } catch (error) {
      setActionFeedback({ reportId: interviewId, error: error.message || "Could not log out.", success: "" });
    }
  };

  if (isLoadingReport || !currentReport && !currentReportError) {
    return (
      <div className="results-shell page-enter">
        <header className="results-topbar"><Brand /><Link to="/" className="results-back-link">← All plans</Link></header>
        <main className="results-state"><span className="results-state__spinner" /><h1>Loading your plan</h1><p>We’re retrieving the saved interview report.</p></main>
        <SiteFooter />
      </div>
    );
  }

  if (currentReportError || !currentReport) {
    return (
      <div className="results-shell page-enter">
        <header className="results-topbar"><Brand /><Link to="/" className="results-back-link">← All plans</Link></header>
        <main className="results-state">
          <span className="results-state__icon" aria-hidden="true">!</span>
          <h1>We couldn’t open this plan</h1>
          <p role="alert">{currentReportError || "Interview plan not found."}</p>
          <Link className="results-state__button" to="/">Back to your workspace</Link>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const technicalQuestions = Array.isArray(currentReport.technicalQuestions) ? currentReport.technicalQuestions : [];
  const behavioralQuestions = Array.isArray(currentReport.behavioralQuestions) ? currentReport.behavioralQuestions : [];
  const preparationPlan = Array.isArray(currentReport.preparationPlan) ? currentReport.preparationPlan : [];
  const skillGaps = Array.isArray(currentReport.skillGaps) ? currentReport.skillGaps : [];
  const score = Number.isFinite(currentReport.matchScore) ? currentReport.matchScore : null;
  const scoreColor = score === null ? "score--none" : score >= 80 ? "score--high" : score >= 60 ? "score--mid" : "score--low";
  const activeSection = NAV_ITEMS.find((item) => item.id === activeNav);

  return (
    <div ref={pageRef} className="results-shell page-enter">
      <header className="results-topbar">
        <div className="results-topbar__inner">
          <Brand />
          <div className="results-topbar__actions">
            <Link to="/" className="results-back-link">← All plans</Link>
            <button className="quiet-button" type="button" onClick={handleSignOut}>Log out</button>
          </div>
        </div>
      </header>

      <div className="results-titlebar" data-animate="reveal">
        <div>
          <span className="eyebrow"><span className="eyebrow__dot" /> Your interview strategy</span>
          <h1>{currentReport.title || "Interview preparation plan"}</h1>
          <p>Review your questions, understand focus areas, and work through your preparation roadmap.</p>
        </div>
        <div className="results-titlebar__actions">
          <button
            className="mock-interview-button"
            type="button"
            onClick={handlePrintPrepPack}
          >
            Print prep pack
          </button>
          <button
            className="mock-interview-button"
            type="button"
            onClick={() => setIsMockInterviewOpen(true)}
            disabled={!technicalQuestions.length && !behavioralQuestions.length}
          >
            Start mock interview
          </button>
          <button
            className="download-button"
            type="button"
            onClick={handleDownloadResume}
            disabled={isDownloadingResume}
            aria-busy={isDownloadingResume}
          >
            {isDownloadingResume ? <span className="button-spinner" aria-hidden="true" /> : (
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3v12m0 0 4.5-4.5M12 15l-4.5-4.5M4 17v3h16v-3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
            )}
            {isDownloadingResume ? "Preparing PDF..." : "Download resume"}
          </button>
        </div>
      </div>

      {currentActionFeedback.error && <p className="results-alert" role="alert">{currentActionFeedback.error}</p>}
      {currentActionFeedback.success && (
        <div className="results-success" role="status">
          <span>{currentActionFeedback.success}</span>
          <button
            type="button"
            className="results-success__close"
            aria-label="Dismiss notification"
            onClick={() => setActionFeedback((prev) => ({ ...prev, success: "" }))}
          >
            ×
          </button>
        </div>
      )}
      {isMockInterviewOpen && (
        <MockInterview
          interviewId={interviewId}
          report={currentReport}
          onClose={() => setIsMockInterviewOpen(false)}
          onEvaluate={evaluateAnswer}
        />
      )}
      <PrepPack report={currentReport} />

      <main className="results-layout">
        <nav className="results-nav" aria-label="Interview plan sections">
          <span className="results-nav__label">Your plan</span>
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`results-nav__item${activeNav === item.id ? " results-nav__item--active" : ""}`}
              aria-current={activeNav === item.id ? "page" : undefined}
              onClick={() => setActiveNav(item.id)}
            >
              <span className="results-nav__icon">{item.icon}</span>
              <span>{item.label}</span>
              <span className="results-nav__arrow" aria-hidden="true">›</span>
            </button>
          ))}
          <div className="results-nav__tip">
            <span aria-hidden="true">✦</span>
            <p>Take one section at a time. Your plan is here whenever you need it.</p>
          </div>
        </nav>

        <section className="results-content" aria-labelledby="results-section-title">
          <div className="results-content__heading">
            <div>
              <span className="results-content__eyebrow">Interview preparation</span>
              <h2 id="results-section-title">{activeSection?.label}</h2>
            </div>
            <span className="results-content__count">
              {activeNav === "technical" ? `${technicalQuestions.length} questions` :
                activeNav === "behavioral" ? `${behavioralQuestions.length} questions` :
                  `${preparationPlan.length} ${preparationPlan.length === 1 ? "day" : "days"}`}
            </span>
          </div>

          {activeNav === "technical" && (
            technicalQuestions.length ? (
              <div className="question-list">
                {technicalQuestions.map((question, index) => (
                  <QuestionCard key={`technical-${index}`} item={question} index={index} sectionId="technical" />
                ))}
              </div>
            ) : <EmptySection>No technical questions were included in this report.</EmptySection>
          )}
          {activeNav === "behavioral" && (
            behavioralQuestions.length ? (
              <div className="question-list">
                {behavioralQuestions.map((question, index) => (
                  <QuestionCard
                    key={`behavioral-${index}`}
                    item={question}
                    index={index}
                    sectionId="behavioral"
                    interviewId={interviewId}
                    onEvaluate={evaluateAnswer}
                  />
                ))}
              </div>
            ) : <EmptySection>No behavioral questions were included in this report.</EmptySection>
          )}
          {activeNav === "roadmap" && (
            preparationPlan.length ? (
              <div className="roadmap-list">
                {preparationPlan.map((day) => <RoadmapItem key={day.day} day={day} />)}
              </div>
            ) : <EmptySection>No roadmap days were included in this report.</EmptySection>
          )}
        </section>

        <aside className="results-insights" aria-label="Role alignment insights">
          <section className="score-panel">
            <div className="insight-heading">
              <span className="insight-heading__icon" aria-hidden="true">✦</span>
              <div><h2>Role alignment</h2><p>Based on your report</p></div>
            </div>
            <div className={`score-ring ${scoreColor}`} style={{ "--score": `${score ?? 0}%` }} role="img" aria-label={score === null ? "Match score not available" : `Match score ${score} percent`}>
              <div className="score-ring__center">
                <strong>{score === null ? "—" : score}</strong>
                {score !== null && <span>%</span>}
              </div>
            </div>
            <p className="score-panel__status">
              {score === null ? "Score not available" : score >= 80 ? "Strong alignment" : score >= 60 ? "Good starting point" : "Room to strengthen"}
            </p>
            <p className="score-panel__note">An AI-generated estimate, not a hiring prediction.</p>
          </section>

          <section className="skills-panel">
            <div className="insight-heading">
              <span className="insight-heading__icon insight-heading__icon--skills" aria-hidden="true">↗</span>
              <div><h2>Focus areas</h2><p>Skills identified in your report</p></div>
            </div>
            {skillGaps.length ? (
              <ul className="skill-list">
                {skillGaps.map((gap, index) => (
                  <li className="skill-item" key={`${gap.skill}-${index}`}>
                    <span className={`skill-item__dot skill-item__dot--${gap.severity}`} />
                    <span className="skill-item__name">{gap.skill}</span>
                    <span className={`skill-item__level skill-item__level--${gap.severity}`}>{gap.severity}</span>
                  </li>
                ))}
              </ul>
            ) : <p className="skills-empty">No skill gaps were listed in this report.</p>}
          </section>
        </aside>
      </main>
      <SiteFooter />
    </div>
  );
};

export default Interview;
