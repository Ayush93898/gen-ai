import { useEffect, useRef, useState } from "react";
import { CheckCircle2, FileText, Layers, Pause, Play, Sparkles, Target } from "lucide-react";

const STAGES = [
  {
    id: "inputs",
    step: "01",
    label: "Inputs",
    title: "Resume + Job Brief",
    icon: FileText,
    summary: "PDF or DOCX resume parsed alongside the target role description.",
    items: [
      { tag: "Resume", text: "5 yrs React, TypeScript, Node.js, PostgreSQL" },
      { tag: "Role Brief", text: "Senior Full-Stack Engineer · Distributed Systems" },
      { tag: "Impact", text: "Led checkout latency reduction (-38%)" },
    ],
  },
  {
    id: "analysis",
    step: "02",
    label: "Analysis",
    title: "Role Alignment & Gaps",
    icon: Target,
    summary: "AI cross-references your experience against hiring signals.",
    score: 88,
    gaps: [
      { skill: "System Design & Caching", level: "Focus", tone: "amber" },
      { skill: "TypeScript & React Architecture", level: "Strong", tone: "emerald" },
      { skill: "Event-Driven Queues", level: "Review", tone: "blue" },
    ],
  },
  {
    id: "plan",
    step: "03",
    label: "Prep Plan",
    title: "Tailored Questions & Roadmap",
    icon: Layers,
    summary: "Structured technical, behavioral, and day-by-day preparation.",
    questions: [
      "How would you design an idempotent webhook processor under burst load?",
      "Tell me about a time you resolved a production bottleneck under pressure.",
    ],
    roadmap: "7-day roadmap · STAR Answer Coach · ATS PDF Export",
  },
];

export default function WorkflowVisualizer() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const stageRef = useRef(null);

  useEffect(() => {
    if (paused) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % STAGES.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [paused]);

  const handlePointerMove = (event) => {
    const el = stageRef.current;
    if (!el) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -py * 4.5, y: px * 5 });
  };

  const handlePointerLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  const current = STAGES[activeIndex];

  return (
    <div
      className="workflow-engine"
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label="PrepWise Preparation Intelligence Engine preview"
    >
      <div className="workflow-engine__plate workflow-engine__plate--back" aria-hidden="true" />
      <div className="workflow-engine__plate workflow-engine__plate--mid" aria-hidden="true" />

      <div
        className="workflow-viz"
        style={{
          transform: `perspective(1100px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        }}
      >
        <div className="workflow-viz__bar">
          <div className="workflow-viz__dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <span className="workflow-viz__path">prepwise / pipeline</span>
          <div className="workflow-viz__bar-right">
            <span className="workflow-viz__badge">
              <Sparkles size={12} aria-hidden="true" />
              Example preview
            </span>
            <button
              type="button"
              className="workflow-viz__pause"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Resume pipeline preview" : "Pause pipeline preview"}
              title={paused ? "Resume preview" : "Pause preview"}
            >
              {paused ? <Play size={12} aria-hidden="true" /> : <Pause size={12} aria-hidden="true" />}
            </button>
          </div>
        </div>

        <div className="workflow-viz__tabs" role="tablist" aria-label="Preparation stages">
          {STAGES.map((stage, index) => {
            const Icon = stage.icon;
            const isActive = index === activeIndex;
            return (
              <button
                key={stage.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`workflow-viz__tab${isActive ? " is-active" : ""}`}
                onClick={() => {
                  setPaused(true);
                  setActiveIndex(index);
                }}
              >
                <span className="workflow-viz__tab-step">{stage.step}</span>
                <Icon size={14} aria-hidden="true" />
                <span>{stage.label}</span>
              </button>
            );
          })}
        </div>

        <div className="workflow-viz__stage" role="tabpanel" key={current.id}>
          <div className="workflow-viz__stage-head">
            <h3>{current.title}</h3>
            <p>{current.summary}</p>
          </div>

          {current.id === "inputs" && (
            <div className="workflow-viz__inputs">
              {current.items.map((item) => (
                <div className="workflow-viz__input-row" key={item.tag}>
                  <span>{item.tag}</span>
                  <strong>{item.text}</strong>
                </div>
              ))}
            </div>
          )}

          {current.id === "analysis" && (
            <div className="workflow-viz__analysis">
              <div className="workflow-viz__score">
                <div className="workflow-viz__ring" aria-hidden="true">
                  <svg viewBox="0 0 72 72">
                    <circle className="track" cx="36" cy="36" r="30" />
                    <circle className="fill" cx="36" cy="36" r="30" />
                  </svg>
                  <span>{current.score}%</span>
                </div>
                <div>
                  <strong>Role Alignment</strong>
                  <small>Matched against 14 role signals</small>
                </div>
              </div>
              <div className="workflow-viz__gaps">
                {current.gaps.map((gap) => (
                  <div className="workflow-viz__gap" key={gap.skill}>
                    <span>{gap.skill}</span>
                    <em className={`tone-${gap.tone}`}>{gap.level}</em>
                  </div>
                ))}
              </div>
            </div>
          )}

          {current.id === "plan" && (
            <div className="workflow-viz__plan">
              {current.questions.map((q, idx) => (
                <div className="workflow-viz__q" key={q}>
                  <span>Q{idx + 1}</span>
                  <p>{q}</p>
                </div>
              ))}
              <div className="workflow-viz__plan-foot">
                <CheckCircle2 size={14} aria-hidden="true" />
                <span>{current.roadmap}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
