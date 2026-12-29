import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  Clock,
  Code2,
  Layers,
  MessageSquareText,
  X,
} from "lucide-react";
import SplitButton from "../../../components/SplitButton";
import "./mockInterview.scss";

const MAX_QUESTIONS = 10;

const TYPE_OPTIONS = [
  { value: "mixed", label: "Mixed", note: "Technical & behavioral", Icon: Layers },
  { value: "technical", label: "Technical", note: "Architecture & depth", Icon: Code2 },
  { value: "behavioral", label: "Behavioral", note: "STAR stories & judgment", Icon: MessageSquareText },
];

const TIMER_OPTIONS = [
  { value: 0, label: "Untimed" },
  { value: 1, label: "1 min" },
  { value: 2, label: "2 min" },
  { value: 3, label: "3 min" },
];

const STAGE_STEPS = [
  { key: "setup", index: "01", label: "Configure" },
  { key: "session", index: "02", label: "Session" },
  { key: "summary", index: "03", label: "Review" },
];

const getAvailableQuestions = (report, type) => {
  const technical = (Array.isArray(report.technicalQuestions) ? report.technicalQuestions : [])
    .map((question, questionIndex) => ({ ...question, questionType: "technical", questionIndex }))
    .filter((question) => typeof question.question === "string" && question.question.trim());
  const behavioral = (Array.isArray(report.behavioralQuestions) ? report.behavioralQuestions : [])
    .map((question, questionIndex) => ({ ...question, questionType: "behavioral", questionIndex }))
    .filter((question) => typeof question.question === "string" && question.question.trim());

  if (type === "technical") return technical;
  if (type === "behavioral") return behavioral;

  const mixed = [];
  for (let index = 0; index < Math.max(technical.length, behavioral.length); index += 1) {
    if (technical[index]) mixed.push(technical[index]);
    if (behavioral[index]) mixed.push(behavioral[index]);
  }
  return mixed;
};

const getQuestionCountOptions = (maximum) => (
  [...new Set([3, 5, 8, maximum].filter((count) => count >= 1 && count <= maximum))]
    .sort((left, right) => left - right)
);

const countWords = (text) => (
  text.trim() ? text.trim().split(/\s+/).length : 0
);

function FeedbackList({ title, items, emptyText }) {
  return (
    <section className="mock-feedback__list">
      <h4>{title}</h4>
      {items.length
        ? <ul>{items.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}</ul>
        : <p>{emptyText}</p>}
    </section>
  );
}

function MockInterview({ interviewId, report, onClose, onEvaluate }) {
  const reduceMotion = useReducedMotion();
  const [stage, setStage] = useState("setup");
  const [questionType, setQuestionType] = useState("mixed");
  const [questionCount, setQuestionCount] = useState(5);
  const [timerEnabled, setTimerEnabled] = useState(false);
  const [timerMinutes, setTimerMinutes] = useState(2);
  const [secondsLeft, setSecondsLeft] = useState(120);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [error, setError] = useState("");
  const [isEvaluating, setIsEvaluating] = useState(false);
  const submissionLock = useRef(false);
  const timerStartedAt = useRef(null);
  const requestController = useRef(null);
  const isMounted = useRef(true);
  const bodyRef = useRef(null);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose?.();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  }, [stage, currentIndex]);

  const typeCounts = useMemo(() => ({
    mixed: getAvailableQuestions(report, "mixed").length,
    technical: getAvailableQuestions(report, "technical").length,
    behavioral: getAvailableQuestions(report, "behavioral").length,
  }), [report]);

  const availableQuestions = useMemo(
    () => getAvailableQuestions(report, questionType),
    [report, questionType],
  );
  const maxQuestionCount = Math.min(MAX_QUESTIONS, availableQuestions.length);
  const questionCountOptions = getQuestionCountOptions(maxQuestionCount);
  const effectiveQuestionCount = maxQuestionCount > 0
    ? Math.min(questionCount, maxQuestionCount)
    : 0;
  const currentQuestion = questions[currentIndex];
  const currentAnswer = answers[currentIndex];

  useEffect(() => {
    if (stage !== "session" || !timerEnabled) return undefined;
    const timer = window.setInterval(() => {
      const elapsedSeconds = Math.floor((Date.now() - timerStartedAt.current) / 1000);
      setSecondsLeft(Math.max(0, timerMinutes * 60 - elapsedSeconds));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [stage, timerEnabled, timerMinutes]);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      requestController.current?.abort();
    };
  }, []);

  const selectTimerPreset = (minutes) => {
    if (minutes === 0) {
      setTimerEnabled(false);
    } else {
      setTimerEnabled(true);
      setTimerMinutes(minutes);
    }
  };

  const startInterview = (event) => {
    event?.preventDefault();
    if (!availableQuestions.length) {
      setError("This report does not contain questions for the selected interview type.");
      return;
    }

    const selectedQuestions = availableQuestions.slice(0, effectiveQuestionCount);
    setQuestions(selectedQuestions);
    setAnswers(selectedQuestions.map(() => ({ answer: "", feedback: null })));
    setCurrentIndex(0);
    setError("");
    timerStartedAt.current = Date.now();
    setSecondsLeft(timerMinutes * 60);
    setStage("session");
  };

  const updateCurrentAnswer = (answer) => {
    setAnswers((previous) => previous.map((entry, index) => (
      index === currentIndex ? { answer, feedback: null } : entry
    )));
    setError("");
  };

  const advance = () => {
    if (currentIndex === questions.length - 1) {
      setStage("summary");
      return;
    }
    timerStartedAt.current = Date.now();
    setSecondsLeft(timerMinutes * 60);
    setCurrentIndex((index) => index + 1);
    setError("");
  };

  const handleAnswerSubmit = async (event) => {
    event?.preventDefault();
    if (submissionLock.current || isEvaluating) return;
    if (currentAnswer?.feedback) {
      advance();
      return;
    }
    if (!currentAnswer?.answer.trim()) {
      setError("Write an answer before continuing.");
      return;
    }

    submissionLock.current = true;
    requestController.current = new AbortController();
    setIsEvaluating(true);
    setError("");
    try {
      const feedback = await onEvaluate({
        interviewId,
        mode: "mock",
        questionType: currentQuestion.questionType,
        questionIndex: currentQuestion.questionIndex,
        answer: currentAnswer.answer.trim(),
        signal: requestController.current.signal,
      });
      if (isMounted.current) {
        setAnswers((previous) => previous.map((entry, index) => (
          index === currentIndex ? { ...entry, feedback } : entry
        )));
      }
    } catch (evaluationError) {
      if (isMounted.current) {
        setError(evaluationError.message || "Could not evaluate this answer. Please try again.");
      }
    } finally {
      submissionLock.current = false;
      if (isMounted.current) {
        requestController.current = null;
        setIsEvaluating(false);
      }
    }
  };

  const closeInterview = () => {
    if (!isEvaluating) onClose();
  };

  const scoredAnswers = answers.filter((entry) => (
    Number.isFinite(entry.feedback?.score)
  ));
  const overallScore = scoredAnswers.length
    ? scoredAnswers.reduce((total, entry) => total + entry.feedback.score, 0) / scoredAnswers.length
    : null;
  const strongestAnswers = [...scoredAnswers]
    .sort((left, right) => right.feedback.score - left.feedback.score)
    .slice(0, 3)
    .map((entry) => ({
      ...entry,
      question: questions[answers.indexOf(entry)],
    }));
  const improvementAreas = [...new Set(scoredAnswers.flatMap((entry) => (
    entry.feedback.weaknesses
  )).filter(Boolean))].slice(0, 6);
  const nextSteps = [...new Set(scoredAnswers.flatMap((entry) => (
    entry.feedback.suggestions
  )).filter(Boolean))].slice(0, 6);

  const stageMotion = reduceMotion
    ? { initial: false, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.1 } }
    : {
      initial: { opacity: 0, y: 12 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
    };

  const activeTimerValue = timerEnabled ? timerMinutes : 0;

  return createPortal(
    <div className="mock-overlay" data-lenis-prevent>
      <motion.section
        className="mock-dialog-frame"
        data-lenis-prevent
        role="dialog"
        aria-modal="true"
        aria-labelledby="mock-interview-title"
        initial={reduceMotion ? false : { opacity: 0, scale: 0.97, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Static outer corner ticks — never inside scrolling area, zero scrollbar overflow */}
        <span className="mock-corner mock-corner--tl" aria-hidden="true" />
        <span className="mock-corner mock-corner--br" aria-hidden="true" />

        <header className="mock-dialog__header">
          <div className="mock-dialog__title-block">
            <span className="eyebrow">
              <span className="eyebrow__dot" /> Practice studio
            </span>
            <h2 id="mock-interview-title">Mock interview</h2>
            <p>{report.title || "Your interview preparation report"}</p>
          </div>
          <button
            className="mock-dialog__close"
            type="button"
            onClick={closeInterview}
            disabled={isEvaluating}
            aria-label="Close mock interview"
          >
            <X size={16} strokeWidth={1.7} aria-hidden="true" />
          </button>
        </header>

        <div className="mock-stage-rail" aria-label="Mock interview progress">
          {STAGE_STEPS.map((step) => {
            const active = stage === step.key;
            return (
              <span
                key={step.key}
                className={`mock-stage-rail__step${active ? " is-active" : ""}`}
              >
                <i>{step.index}</i>
                <span>{step.label}</span>
                {active && (
                  <motion.b
                    className="mock-stage-rail__bar"
                    layoutId="mockStageBar"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    aria-hidden="true"
                  />
                )}
              </span>
            );
          })}
        </div>

        {/* Dedicated vertically-only scrolling body */}
        <div ref={bodyRef} className="mock-dialog__body" data-lenis-prevent>
          <AnimatePresence mode="wait" initial={false}>
            {stage === "setup" && (
              <motion.form
                key="setup"
                id="mock-setup-form"
                className="mock-setup"
                onSubmit={startInterview}
                {...stageMotion}
              >
                <p className="mock-setup__lead">
                  Practice with questions generated for this report. Your answers and AI feedback stay inside this session.
                </p>

                <fieldset className="mock-fieldset">
                  <legend>Interview focus</legend>
                  <div className="mock-type-grid" role="radiogroup" aria-label="Interview type">
                    {TYPE_OPTIONS.map(({ value, label, note, Icon }) => {
                      const count = typeCounts[value];
                      const selected = questionType === value;
                      return (
                        <button
                          key={value}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          disabled={count === 0}
                          className={`mock-option-card${selected ? " is-selected" : ""}`}
                          onClick={() => {
                            setQuestionType(value);
                            setError("");
                          }}
                        >
                          <div className="mock-option-card__top">
                            <Icon size={15} strokeWidth={1.6} aria-hidden="true" />
                            <span className="mock-option-card__count">{count} Qs</span>
                          </div>
                          <strong>{label}</strong>
                          <small>{note}</small>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="mock-setup__row">
                  <fieldset className="mock-fieldset">
                    <legend>Session length</legend>
                    <div className="mock-segment-bar" role="radiogroup" aria-label="Number of questions">
                      {questionCountOptions.map((count) => {
                        const selected = effectiveQuestionCount === count;
                        return (
                          <button
                            key={count}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            disabled={!maxQuestionCount}
                            className={`mock-segment${selected ? " is-selected" : ""}`}
                            onClick={() => setQuestionCount(count)}
                          >
                            {count}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  <fieldset className="mock-fieldset">
                    <legend>
                      <Clock size={12} strokeWidth={1.8} aria-hidden="true" />
                      Per-question pace
                    </legend>
                    <div className="mock-segment-bar" role="radiogroup" aria-label="Timer per question">
                      {TIMER_OPTIONS.map((option) => {
                        const selected = activeTimerValue === option.value;
                        return (
                          <button
                            key={option.value}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            className={`mock-segment${selected ? " is-selected" : ""}`}
                            onClick={() => selectTimerPreset(option.value)}
                          >
                            {option.label}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                </div>

                {maxQuestionCount === 0 && (
                  <p className="mock-message mock-message--error" role="alert">
                    This report does not contain any interview questions to practice.
                  </p>
                )}
                {error && <p className="mock-message mock-message--error" role="alert">{error}</p>}
              </motion.form>
            )}

            {stage === "session" && currentQuestion && currentAnswer && (
              <motion.div
                key={`session-${currentIndex}`}
                className="mock-session"
                {...stageMotion}
              >
                <div className="mock-session__meta">
                  <span className="mock-session__counter">
                    Question {String(currentIndex + 1).padStart(2, "0")} / {String(questions.length).padStart(2, "0")}
                  </span>
                  {timerEnabled && (
                    <span className={`mock-session__timer${secondsLeft === 0 ? " mock-session__timer--ended" : ""}`}>
                      <Clock size={12} strokeWidth={1.8} aria-hidden="true" />
                      {secondsLeft === 0
                        ? "Time is up — submit when ready"
                        : `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, "0")} left`}
                    </span>
                  )}
                </div>
                <div className="mock-progress" aria-label={`Question ${currentIndex + 1} of ${questions.length}`}>
                  <span style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }} />
                </div>

                <div className="mock-question-plate">
                  <span className="mock-question-plate__ghost" aria-hidden="true">
                    Q{String(currentIndex + 1).padStart(2, "0")}
                  </span>
                  <span className="mock-session__type">{currentQuestion.questionType} question</span>
                  <h3>{currentQuestion.question}</h3>
                  {currentQuestion.intention && (
                    <p className="mock-session__intention">{currentQuestion.intention}</p>
                  )}
                </div>

                <form id="mock-answer-form" className="mock-answer-form" onSubmit={handleAnswerSubmit}>
                  <label htmlFor="mock-answer">Your answer</label>
                  <div className="mock-editor">
                    <textarea
                      id="mock-answer"
                      value={currentAnswer.answer}
                      onChange={(event) => updateCurrentAnswer(event.target.value)}
                      maxLength={6000}
                      placeholder="Explain your approach, trade-offs, and outcome in your own words…"
                      disabled={isEvaluating}
                      required
                    />
                    <div className="mock-editor__footer">
                      <span>
                        {countWords(currentAnswer.answer)} {countWords(currentAnswer.answer) === 1 ? "word" : "words"}
                        {" · "}
                        {currentAnswer.answer.length.toLocaleString()} / 6,000
                      </span>
                      {error && <span className="mock-editor__error" role="alert">{error}</span>}
                    </div>
                  </div>

                  {currentAnswer.feedback && (
                    <div className="mock-feedback">
                      <div className="mock-feedback__score">
                        <strong>{currentAnswer.feedback.score.toFixed(1)}</strong>
                        <span>/ 10 practice score</span>
                      </div>
                      <FeedbackList title="Strengths" items={currentAnswer.feedback.strengths} emptyText="No specific strengths were identified." />
                      <FeedbackList title="Areas to improve" items={currentAnswer.feedback.weaknesses} emptyText="No specific weaknesses were identified." />
                      <FeedbackList title="Suggestions" items={currentAnswer.feedback.suggestions} emptyText="No additional suggestions." />
                      <section className="mock-feedback__sample">
                        <h4>Possible improved answer</h4>
                        <p>{currentAnswer.feedback.improvedSampleAnswer}</p>
                        <small>AI-generated practice feedback. Verify any suggested details against your experience.</small>
                      </section>
                    </div>
                  )}
                </form>
              </motion.div>
            )}

            {stage === "summary" && (
              <motion.div
                key="summary"
                className="mock-summary"
                {...stageMotion}
              >
                <div className="mock-summary__score">
                  <span>Overall practice score</span>
                  <strong>{overallScore === null ? "—" : overallScore.toFixed(1)}<small>/10</small></strong>
                  <p>AI-generated practice feedback, not a prediction of interview performance.</p>
                </div>
                <section>
                  <h3>Your strongest answers</h3>
                  {strongestAnswers.length ? (
                    <ol className="mock-summary__strongest">
                      {strongestAnswers.map((entry) => (
                        <li key={`${entry.question.questionType}-${entry.question.questionIndex}`}>
                          <strong>{entry.feedback.score.toFixed(1)} / 10</strong>
                          <span>{entry.question.question}</span>
                        </li>
                      ))}
                    </ol>
                  ) : <p>No evaluated answers are available in this session.</p>}
                </section>
                <FeedbackList title="Areas to improve" items={improvementAreas} emptyText="No recurring improvement areas were identified." />
                <FeedbackList title="Recommended topics and next steps" items={nextSteps} emptyText="No revision steps were suggested." />
                <div className="mock-summary__answers">
                  <h3>Question-by-question review</h3>
                  {questions.map((question, index) => (
                    <details key={`${question.questionType}-${question.questionIndex}`}>
                      <summary>
                        <span>Q{index + 1}. {question.question}</span>
                        <strong>{Number.isFinite(answers[index]?.feedback?.score)
                          ? `${answers[index].feedback.score.toFixed(1)} / 10`
                          : "Not evaluated"}</strong>
                      </summary>
                      <p><b>Your answer:</b> {answers[index]?.answer || "No answer recorded."}</p>
                      {answers[index]?.feedback && (
                        <p><b>Suggested answer:</b> {answers[index].feedback.improvedSampleAnswer}</p>
                      )}
                    </details>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Pinned action footer — never clipped or cut off at any viewport height */}
        <footer className="mock-dialog__footer">
          {stage === "setup" && (
            <>
              <div className="mock-setup__summary">
                <strong>{effectiveQuestionCount} {questionType} {effectiveQuestionCount === 1 ? "question" : "questions"}</strong>
                <span>{timerEnabled ? `${timerMinutes} min per question` : "Untimed practice"}</span>
              </div>
              <SplitButton
                type="submit"
                form="mock-setup-form"
                disabled={!maxQuestionCount}
              >
                Start interview
              </SplitButton>
            </>
          )}

          {stage === "session" && currentAnswer && (
            <>
              <button
                type="button"
                className="mock-secondary-button"
                onClick={() => {
                  timerStartedAt.current = Date.now();
                  setSecondsLeft(timerMinutes * 60);
                  setCurrentIndex((index) => Math.max(0, index - 1));
                  setError("");
                }}
                disabled={currentIndex === 0 || isEvaluating}
              >
                <ArrowLeft size={14} strokeWidth={1.8} aria-hidden="true" />
                Previous
              </button>
              <SplitButton
                type="submit"
                form="mock-answer-form"
                loading={isEvaluating}
                disabled={isEvaluating || !currentAnswer.answer.trim()}
              >
                {isEvaluating ? "Evaluating…" : currentAnswer.feedback
                  ? (currentIndex === questions.length - 1 ? "View summary" : "Next question")
                  : "Submit answer"}
              </SplitButton>
            </>
          )}

          {stage === "summary" && (
            <div className="mock-summary__footer-end">
              <SplitButton onClick={closeInterview}>Finish practice</SplitButton>
            </div>
          )}
        </footer>
      </motion.section>
    </div>,
    document.body
  );
}

export default MockInterview;
