import { useState } from "react";
import {
  Code2,
  Database,
  FileText,
  MessageSquareText,
  Server,
  Sparkles,
} from "lucide-react";
import "./skillNetworkViz.scss";

const LEFT_NODES = [
  { id: "react", label: "React & TypeScript", meta: "Frontend architecture", pct: 94, icon: Code2, y: 66 },
  { id: "node", label: "Node APIs & Perf", meta: "Latency & reliability", pct: 86, icon: Server, y: 158 },
  { id: "db", label: "PostgreSQL Schema", meta: "Data modeling", pct: 74, icon: Database, y: 250 },
];

const RIGHT_NODES = [
  { id: "tech", label: "Technical Qs", meta: "Role-linked prompts", tag: "Track 01", icon: Sparkles, y: 66 },
  { id: "star", label: "STAR Coaching", meta: "Structure & metrics", tag: "Track 02", icon: MessageSquareText, y: 158 },
  { id: "ats", label: "ATS Resume PDF", meta: "Single-column export", tag: "Output", icon: FileText, y: 250 },
];

const TICKS = Array.from({ length: 24 }, (_, idx) => idx);

/**
 * Interactive architectural Signal Architecture visualization:
 * Connects candidate resume signals through the PrepWise alignment core
 * into tailored interview outputs. Hover any row to illuminate its path.
 */
export default function SkillNetworkViz() {
  const [activeId, setActiveId] = useState(null);

  return (
    <figure
      className="pw-net"
      aria-label="Interactive diagram showing how PrepWise connects resume skills through alignment scoring into technical questions, STAR coaching, and an ATS PDF export."
    >
      <span className="pw-net__corner pw-net__corner--tl" aria-hidden="true" />
      <span className="pw-net__corner pw-net__corner--tr" aria-hidden="true" />
      <span className="pw-net__corner pw-net__corner--bl" aria-hidden="true" />
      <span className="pw-net__corner pw-net__corner--br" aria-hidden="true" />

      <div className="pw-net__head">
        <div className="pw-net__head-left">
          <span className="pw-net__live" aria-hidden="true" />
          <span>Signal architecture</span>
        </div>
        <small>Interactive sample · Hover a node</small>
      </div>

      <div className="pw-net__col-labels" aria-hidden="true">
        <span>01 — Candidate signals</span>
        <span>02 — Alignment engine</span>
        <span>03 — Interview artifacts</span>
      </div>

      <div className="pw-net__stage">
        {/* Background hairline connectors (desktop) */}
        <svg
          className="pw-net__wires"
          viewBox="0 0 1000 316"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="pwCoreGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(210, 148, 45, 0.24)" />
              <stop offset="100%" stopColor="rgba(210, 148, 45, 0)" />
            </radialGradient>
          </defs>

          <circle cx="500" cy="158" r="130" fill="url(#pwCoreGlow)" />

          {LEFT_NODES.map((node, idx) => {
            const highlighted = activeId === node.id || activeId === RIGHT_NODES[idx].id;
            const d = `M 285 ${node.y} C 365 ${node.y}, 372 158, 428 158`;
            return (
              <g key={`l-${node.id}`}>
                <path d={d} className={`pw-net__track${highlighted ? " is-hot" : ""}`} />
                <path
                  d={d}
                  className={`pw-net__pulse pw-net__pulse--l${idx}${highlighted ? " is-hot" : ""}`}
                />
              </g>
            );
          })}

          {RIGHT_NODES.map((node, idx) => {
            const highlighted = activeId === node.id || activeId === LEFT_NODES[idx].id;
            const d = `M 572 158 C 628 158, 635 ${node.y}, 715 ${node.y}`;
            return (
              <g key={`r-${node.id}`}>
                <path d={d} className={`pw-net__track${highlighted ? " is-hot" : ""}`} />
                <path
                  d={d}
                  className={`pw-net__pulse pw-net__pulse--r${idx}${highlighted ? " is-hot" : ""}`}
                />
              </g>
            );
          })}
        </svg>

        {/* Left Column: Candidate Inputs */}
        <div className="pw-net__col pw-net__col--left">
          {LEFT_NODES.map((node, idx) => {
            const Icon = node.icon;
            const isHot = activeId === node.id || activeId === RIGHT_NODES[idx].id;
            return (
              <div
                key={node.id}
                className={`pw-net__card${isHot ? " is-hot" : ""}`}
                onPointerEnter={() => setActiveId(node.id)}
                onPointerLeave={() => setActiveId(null)}
              >
                <div className="pw-net__card-top">
                  <span className="pw-net__icon" aria-hidden="true">
                    <Icon size={14} strokeWidth={1.7} />
                  </span>
                  <div className="pw-net__card-copy">
                    <strong>{node.label}</strong>
                    <small>{node.meta}</small>
                  </div>
                  <em className="pw-net__pct">{node.pct}%</em>
                </div>
                <div className="pw-net__meter" aria-hidden="true">
                  <i style={{ width: `${node.pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Center Column: Precision Orbital Core */}
        <div className="pw-net__core-wrap" aria-hidden="true">
          <div className="pw-net__dial">
            <svg viewBox="0 0 180 180">
              {TICKS.map((idx) => {
                const angle = (idx / TICKS.length) * Math.PI * 2;
                const x1 = 90 + 76 * Math.cos(angle);
                const y1 = 90 + 76 * Math.sin(angle);
                const x2 = 90 + 82 * Math.cos(angle);
                const y2 = 90 + 82 * Math.sin(angle);
                return (
                  <line
                    key={idx}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    className={idx < 21 ? "pw-net__tick is-lit" : "pw-net__tick"}
                  />
                );
              })}
              <circle cx="90" cy="90" r="64" className="pw-net__core-outer" />
              <circle cx="90" cy="90" r="56" className="pw-net__core-track" />
              <circle
                cx="90"
                cy="90"
                r="56"
                className="pw-net__core-arc"
                strokeDasharray="309.6 351.8"
              />
            </svg>
            <div className="pw-net__core-text">
              <strong>88<span>%</span></strong>
              <small>Match score</small>
            </div>
          </div>
        </div>

        {/* Right Column: Generated Artifacts */}
        <div className="pw-net__col pw-net__col--right">
          {RIGHT_NODES.map((node, idx) => {
            const Icon = node.icon;
            const isHot = activeId === node.id || activeId === LEFT_NODES[idx].id;
            return (
              <div
                key={node.id}
                className={`pw-net__card pw-net__card--out${isHot ? " is-hot" : ""}`}
                onPointerEnter={() => setActiveId(node.id)}
                onPointerLeave={() => setActiveId(null)}
              >
                <div className="pw-net__card-top">
                  <span className="pw-net__icon pw-net__icon--out" aria-hidden="true">
                    <Icon size={14} strokeWidth={1.7} />
                  </span>
                  <div className="pw-net__card-copy">
                    <strong>{node.label}</strong>
                    <small>{node.meta}</small>
                  </div>
                  <span className="pw-net__tag">{node.tag}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </figure>
  );
}
