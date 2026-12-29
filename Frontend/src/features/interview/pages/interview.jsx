import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Code2,
  Download,
  MessageSquareText,
  Play,
  Printer,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import Brand from "../../../components/Brand";
import SiteFooter from "../../../components/SiteFooter";
import SplitButton from "../../../components/SplitButton";
import ThemeToggle from "../../../components/ThemeToggle";
import Toast from "../../../components/Toast";
import { useAuth } from "../../auth/hooks/useAuth.js";
import { useInterview } from "../hooks/useInterview.js";
import AnswerCoach from "../components/AnswerCoach.jsx";
import MockInterview from "../components/MockInterview.jsx";
import PrepPack from "../components/PrepPack.jsx";
import { usePageReveal } from "../../../utils/motion";
import "../style/interview.scss";

const NAV_ITEMS = [
  { id: "technical", label: "Technical questions", icon: Code2 },
  { id: "behavioral", label: "Behavioral questions", icon: MessageSquareText },
  { id: "roadmap", label: "Preparation roadmap", icon: BookOpen },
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
          <ChevronDown size={17} strokeWidth={1.8} />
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
  const [toast, setToast] = useState(null);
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

  const currentReportError = reportError.reportId === interviewId ? reportError.message : "";

  useEffect(() => {
    getReportById(interviewId).catch((error) => {
      const message = error.response?.data?.message || error.message || "Could not load this interview plan.";
      setReportError({
        reportId: interviewId,
        message,
      });
      setToast({
        id: Date.now(),
        tone: "error",
        title: "Network error",
        message,
        duration: 4600,
      });
    });
  }, [interviewId, getReportById]);

  const handleDownloadResume = async () => {
    if (downloadLock.current || isDownloadingResume) return;
    downloadLock.current = true;
    setToast({
      id: Date.now(),
      tone: "loading",
      title: "Preparing PDF",
      message: "Generating your ATS-friendly resume. This can take a few seconds…",
      autoDismiss: false,
    });

    try {
      await getResumePdf(interviewId);
      setToast({
        id: Date.now(),
        tone: "success",
        title: "Resume ready",
        message: "Your PDF download has started.",
        duration: 4200,
      });
    } catch (error) {
      const rawMessage = error.message || "Could not download the resume.";
      const isNetwork = /network|timeout|econn|fetch/i.test(rawMessage);
      setToast({
        id: Date.now(),
        tone: "error",
        title: isNetwork ? "Network error" : "Download failed",
        message: isNetwork
          ? "Could not reach the server. Check your connection and try again."
          : rawMessage,
        duration: 4800,
      });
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
      setToast({
        id: Date.now(),
        tone: "error",
        title: "Sign out failed",
        message: error.message || "Could not log out.",
        duration: 4500,
      });
    }
  };

  const renderTopbar = (showLogout = true) => (
    <header className="results-topbar">
      <div className="results-topbar__inner">
        <Brand />
        <div className="results-topbar__actions">
          <Link to="/" className="results-back-link">
            <ArrowLeft size={14} strokeWidth={1.8} aria-hidden="true" />
            All plans
          </Link>
          <ThemeToggle />
          {showLogout && (
            <button className="quiet-button" type="button" onClick={handleSignOut}>Log out</button>
          )}
        </div>
      </div>
    </header>
  );

  if (isLoadingReport || (!currentReport && !currentReportError)) {
    return (
      <div className="results-shell page-enter">
        {renderTopbar(false)}
        <main className="results-state" role="status" aria-live="polite">
          <div className="results-state__frame">
            <div className="results-state__orbit" aria-hidden="true">
              <i className="results-state__ring results-state__ring--outer" />
              <i className="results-state__ring results-state__ring--inner" />
              <span className="results-state__core" />
            </div>
            <span className="results-state__eyebrow">PrepWise Studio</span>
            <h1>Loading your <span>plan</span></h1>
            <p>Retrieving your saved interview report, questions, and preparation roadmap…</p>
            <div className="results-state__bar" aria-hidden="true">
              <i />
            </div>
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }

  if (currentReportError || !currentReport) {
    return (
      <div className="results-shell page-enter">
        {renderTopbar(false)}
        <main className="results-state">
          <span className="results-state__icon" aria-hidden="true">
            <AlertCircle size={20} strokeWidth={1.8} />
          </span>
          <h1>We couldn’t open this plan</h1>
          <p role="alert">{currentReportError || "Interview plan not found."}</p>
          <div style={{ marginTop: "24px" }}>
            <SplitButton to="/">Back to your workspace</SplitButton>
          </div>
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
      {renderTopbar(true)}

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
            <Printer size={14} strokeWidth={1.7} aria-hidden="true" />
            Print prep pack
          </button>
          <button
            className="mock-interview-button"
            type="button"
            onClick={() => setIsMockInterviewOpen(true)}
            disabled={!technicalQuestions.length && !behavioralQuestions.length}
          >
            <Play size={14} strokeWidth={1.7} aria-hidden="true" />
            Start mock interview
          </button>
          <button
            className="download-button"
            type="button"
            onClick={handleDownloadResume}
            disabled={isDownloadingResume}
            aria-busy={isDownloadingResume}
          >
            {isDownloadingResume ? (
              <span className="button-spinner" aria-hidden="true" />
            ) : (
              <Download size={15} strokeWidth={1.8} aria-hidden="true" />
            )}
            {isDownloadingResume ? "Preparing PDF…" : "Download resume"}
          </button>
        </div>
      </div>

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
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`results-nav__item${activeNav === item.id ? " results-nav__item--active" : ""}`}
                aria-current={activeNav === item.id ? "page" : undefined}
                onClick={() => setActiveNav(item.id)}
              >
                <span className="results-nav__icon">
                  <Icon size={16} strokeWidth={1.6} aria-hidden="true" />
                </span>
                <span>{item.label}</span>
                <span className="results-nav__arrow" aria-hidden="true">
                  <ChevronRight size={14} strokeWidth={1.8} />
                </span>
              </button>
            );
          })}
          <div className="results-nav__tip">
            <span aria-hidden="true"><Sparkles size={13} strokeWidth={1.7} /></span>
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
              <span className="insight-heading__icon" aria-hidden="true">
                <Sparkles size={15} strokeWidth={1.7} />
              </span>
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
              <span className="insight-heading__icon insight-heading__icon--skills" aria-hidden="true">
                <TrendingUp size={15} strokeWidth={1.7} />
              </span>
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
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
};

export default Interview;
