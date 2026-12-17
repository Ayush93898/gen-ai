import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./mockInterview.scss";

const MAX_QUESTIONS = 10;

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

  const availableQuestions = useMemo(
    () => getAvailableQuestions(report, questionType),
    [report, questionType],
  );
  const maxQuestionCount = Math.min(MAX_QUESTIONS, availableQuestions.length);
  const questionCountOptions = getQuestionCountOptions(maxQuestionCount);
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

  const startInterview = (event) => {
    event.preventDefault();
    if (!availableQuestions.length) {
      setError("This report does not contain questions for the selected interview type.");
      return;
    }

    const selectedQuestions = availableQuestions.slice(0, questionCount);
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
    event.preventDefault();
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

  return createPortal(
    <div className="mock-overlay">
      <section
        className="mock-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mock-interview-title"
      >
        <header className="mock-dialog__header">
          <div>
            <span className="eyebrow"><span className="eyebrow__dot" /> Practice mode</span>
            <h2 id="mock-interview-title">Mock interview</h2>
            <p>{report.title || "Your interview preparation report"}</p>
          </div>
          <button className="mock-dialog__close" type="button" onClick={closeInterview} disabled={isEvaluating} aria-label="Close mock interview">
            ×
          </button>
        </header>

        {stage === "setup" && (
          <form className="mock-setup" onSubmit={startInterview}>
            <p>Practice with questions generated for this report. Your answers and feedback stay in this session.</p>
            <label>
              Interview type
              <select value={questionType} onChange={(event) => setQuestionType(event.target.value)}>
                <option value="mixed">Mixed</option>
                <option value="technical">Technical</option>
                <option value="behavioral">Behavioral</option>
              </select>
            </label>
            <label>
              Number of questions
              <select
                value={Math.min(questionCount, Math.max(maxQuestionCount, 1))}
                onChange={(event) => setQuestionCount(Number(event.target.value))}
                disabled={!maxQuestionCount}
              >
                {questionCountOptions.map((count) => <option value={count} key={count}>{count}</option>)}
              </select>
            </label>
            <label className="mock-setup__timer">
              <input
                type="checkbox"
                checked={timerEnabled}
                onChange={(event) => setTimerEnabled(event.target.checked)}
              />
              Use an optional timer per question
            </label>
            {timerEnabled && (
              <label>
                Time per question
                <select value={timerMinutes} onChange={(event) => setTimerMinutes(Number(event.target.value))}>
                  <option value={1}>1 minute</option>
                  <option value={2}>2 minutes</option>
                  <option value={3}>3 minutes</option>
                </select>
              </label>
            )}
            {maxQuestionCount === 0 && (
              <p className="mock-message mock-message--error" role="alert">
                This report does not contain any interview questions to practice.
              </p>
            )}
            {error && <p className="mock-message mock-message--error" role="alert">{error}</p>}
            <button className="mock-primary-button" type="submit" disabled={!maxQuestionCount}>
              Start interview
            </button>
          </form>
        )}

        {stage === "session" && currentQuestion && currentAnswer && (
          <div className="mock-session">
            <div className="mock-session__meta">
              <span>Question {currentIndex + 1} of {questions.length}</span>
              {timerEnabled && (
                <span className={secondsLeft === 0 ? "mock-session__timer mock-session__timer--ended" : "mock-session__timer"}>
                  {secondsLeft === 0
                    ? "Time is up — submit when ready"
                    : `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, "0")} left`}
                </span>
              )}
            </div>
            <div className="mock-progress" aria-label={`Question ${currentIndex + 1} of ${questions.length}`}>
              <span style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }} />
            </div>
            <span className="mock-session__type">{currentQuestion.questionType} question</span>
            <h3>{currentQuestion.question}</h3>
            {currentQuestion.intention && <p className="mock-session__intention">{currentQuestion.intention}</p>}

            <form onSubmit={handleAnswerSubmit}>
              <label htmlFor="mock-answer">Your answer</label>
              <textarea
                id="mock-answer"
                value={currentAnswer.answer}
                onChange={(event) => updateCurrentAnswer(event.target.value)}
                maxLength={6000}
                placeholder="Explain your approach in your own words..."
                disabled={isEvaluating}
                required
              />
              <div className="mock-session__answer-meta">
                <span>{currentAnswer.answer.length.toLocaleString()} / 6,000</span>
                {error && <span role="alert">{error}</span>}
              </div>
              {currentAnswer.feedback && (
                <div className="mock-feedback">
                  <div className="mock-feedback__score">
                    <strong>{currentAnswer.feedback.score.toFixed(1)}</strong><span>/ 10 practice score</span>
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
              <div className="mock-session__actions">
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
                  Previous
                </button>
                <button type="submit" className="mock-primary-button" disabled={isEvaluating || !currentAnswer.answer.trim()}>
                  {isEvaluating ? "Evaluating answer..." : currentAnswer.feedback
                    ? (currentIndex === questions.length - 1 ? "View summary" : "Next question")
                    : "Submit answer"}
                </button>
              </div>
            </form>
          </div>
        )}

        {stage === "summary" && (
          <div className="mock-summary">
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
            <button className="mock-primary-button" type="button" onClick={closeInterview}>Finish practice</button>
          </div>
        )}
      </section>
    </div>,
    document.body
  );
}

export default MockInterview;
