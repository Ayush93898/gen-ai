import { useEffect, useRef, useState } from "react";
import "./answerCoach.scss";

const starElements = [
  ["situation", "Situation"],
  ["task", "Task"],
  ["action", "Action"],
  ["result", "Result"],
];

export default function AnswerCoach({ interviewId, questionIndex, onEvaluate }) {
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [error, setError] = useState("");
  const [isEvaluating, setIsEvaluating] = useState(false);
  const submissionLock = useRef(false);
  const requestController = useRef(null);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      requestController.current?.abort();
    };
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submissionLock.current || isEvaluating || !answer.trim()) return;

    submissionLock.current = true;
    requestController.current = new AbortController();
    setIsEvaluating(true);
    setError("");
    setFeedback(null);
    try {
      const evaluation = await onEvaluate({
        interviewId,
        mode: "star",
        questionType: "behavioral",
        questionIndex,
        answer: answer.trim(),
        signal: requestController.current.signal,
      });
      if (isMounted.current) setFeedback(evaluation);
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

  return (
    <div className="answer-coach">
      <form className="answer-coach__form" onSubmit={handleSubmit}>
        <label htmlFor={`answer-coach-${interviewId}-${questionIndex}`}>
          Your answer
          <textarea
            id={`answer-coach-${interviewId}-${questionIndex}`}
            value={answer}
            onChange={(event) => {
              setAnswer(event.target.value);
              setFeedback(null);
              setError("");
            }}
            maxLength={6000}
            placeholder="Describe a real experience in your own words..."
            required
            disabled={isEvaluating}
          />
        </label>
        <div className="answer-coach__form-footer">
          <span>{answer.length.toLocaleString()} / 6,000</span>
          <button type="submit" disabled={!answer.trim() || isEvaluating} aria-busy={isEvaluating}>
            {isEvaluating && <span className="button-spinner" aria-hidden="true" />}
            {isEvaluating ? "Reviewing answer..." : feedback ? "Evaluate again" : "Get STAR feedback"}
          </button>
        </div>
      </form>

      {error && <p className="answer-coach__error" role="alert">{error}</p>}

      {feedback && (
        <div className="answer-coach__feedback" aria-live="polite">
          <h4>STAR breakdown</h4>
          <div className="answer-coach__star">
            {starElements.map(([key, label]) => (
              <article key={key} className={feedback[key].present ? "answer-coach__star-item--present" : ""}>
                <strong>{label}</strong>
                <span>{feedback[key].present ? "Covered" : "Could be clearer"}</span>
                <p>{feedback[key].feedback}</p>
              </article>
            ))}
          </div>
          <section>
            <h4>Strengths</h4>
            {feedback.strengths.length
              ? <ul>{feedback.strengths.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}</ul>
              : <p>No specific strengths were identified in this pass.</p>}
          </section>
          <section>
            <h4>Areas to improve</h4>
            {feedback.improvements.length
              ? <ul>{feedback.improvements.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}</ul>
              : <p>No further improvements were suggested.</p>}
          </section>
          <section>
            <h4>Suggested version</h4>
            <p className="answer-coach__suggestion-note">A rewrite based only on what you shared. Add or correct details so it stays true to your experience.</p>
            <blockquote>{feedback.suggestedAnswer || "Add more detail to your answer, then try again."}</blockquote>
          </section>
          <p className="answer-coach__disclaimer">AI-generated practice feedback. Review all suggestions for accuracy.</p>
        </div>
      )}
    </div>
  );
}
