import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  Layers,
  MessageSquareText,
  Plus,
  Target,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SiteHeader from "../../../components/SiteHeader";
import SiteFooter from "../../../components/SiteFooter";
import SplitButton from "../../../components/SplitButton";
import SkillNetworkViz from "../components/SkillNetworkViz";
import heroPrepStudio from "../../../assets/images/hero-prep-studio.webp";
import alignmentWorkspace from "../../../assets/images/alignment-workspace.webp";
import "../style/landingPremium.scss";

gsap.registerPlugin(ScrollTrigger);

const STORY_CHAPTERS = [
  {
    index: "01",
    tag: "Your resume",
    sub: "PDF / DOCX parsing · Up to 3 MB",
    title: "Start from your real experience.",
    copy: "Upload a PDF or DOCX resume (up to 3 MB), or describe your background in your own words. PrepWise never invents credentials—every prompt anchors to work you have actually shipped.",
    meta: "Parsed cleanly · Zero invented claims",
    previewTitle: "Senior_Resume.pdf",
    kind: "resume",
    skills: ["React & TypeScript", "Node.js APIs", "PostgreSQL", "Performance −38%"],
    lines: ["React & TypeScript architecture", "Reduced API latency by 38%", "Led PostgreSQL schema migration"],
  },
  {
    index: "02",
    tag: "The role brief",
    sub: "Hiring signals & seniority focus",
    title: "Pair it with the exact job description.",
    copy: "Paste responsibilities, required stack, and seniority signals directly from the listing so your questions reflect what that specific hiring panel tests.",
    meta: "Up to 5,000 characters",
    previewTitle: "Senior Full-Stack Brief",
    kind: "brief",
    signals: [
      { label: "Own frontend architecture & performance", tag: "Core" },
      { label: "Design reliable Node.js APIs under load", tag: "Required" },
      { label: "Distributed event queues & trade-offs", tag: "Signal" },
    ],
  },
  {
    index: "03",
    tag: "Role alignment",
    sub: "Match estimate & prioritized gaps",
    title: "See where you stand—and what to sharpen.",
    copy: "PrepWise produces an honest match estimate alongside prioritized skill gaps, turning vague interview anxiety into a focused checklist.",
    meta: "Sample preview · 88% alignment",
    previewTitle: "Alignment Report",
    kind: "match",
    bars: [
      { label: "Frontend Architecture", pct: 94, warn: false },
      { label: "API Reliability", pct: 86, warn: false },
      { label: "Distributed Queues", pct: 68, warn: true },
    ],
  },
  {
    index: "04",
    tag: "Your roadmap",
    sub: "Guided 7-day rehearsal schedule",
    title: "Practice calmly until the day of the call.",
    copy: "Move through technical prompts, STAR-coached behavioral stories, timed mock interviews, and export a clean ATS-friendly resume PDF.",
    meta: "7-day structured plan",
    previewTitle: "Preparation Plan",
    kind: "roadmap",
    steps: [
      { day: "Day 1–2", title: "Technical deep dives", note: "Architecture & trade-offs", active: true },
      { day: "Day 3–5", title: "STAR story refinement", note: "Quantify measurable impact", active: false },
      { day: "Day 6–7", title: "Mock session & ATS PDF", note: "Timed rehearsal & export", active: false },
    ],
  },
];

const HERO_VIEWS = {
  overview: {
    index: "01",
    label: "Overview",
    title: "Senior Full-Stack Engineer",
    chip: "Ready to practice",
    rows: [
      { id: "Q1", title: "Design an idempotent webhook processor under burst traffic.", sub: "Technical · Retry safety & distributed queues" },
      { id: "Q2", title: "How did you reduce checkout API latency under peak load?", sub: "Resume-linked · Performance optimization" },
      { id: "Q3", title: "Tell me about resolving an outage with incomplete logs.", sub: "Behavioral · STAR evaluation included" },
    ],
  },
  technical: {
    index: "02",
    label: "Technical Qs",
    title: "Technical Deep Dive",
    chip: "Sample track",
    rows: [
      { id: "T1", title: "Compare optimistic vs. pessimistic locking in PostgreSQL.", sub: "Databases · Concurrency trade-offs" },
      { id: "T2", title: "When would you introduce Redis caching in front of Node APIs?", sub: "Architecture · Cache invalidation strategy" },
      { id: "T3", title: "How do you prevent race conditions in React data fetching?", sub: "Frontend · AbortController & stale state" },
    ],
  },
  behavioral: {
    index: "03",
    label: "Behavioral Qs",
    title: "Leadership & Ownership",
    chip: "STAR coached",
    rows: [
      { id: "B1", title: "Describe disagreeing with a technical decision and resolving it.", sub: "Collaboration · Evidence-driven alignment" },
      { id: "B2", title: "Tell me about delivering a risky migration on a tight timeline.", sub: "Execution · Rollback & monitoring plan" },
      { id: "B3", title: "How have you mentored a teammate through a complex bug?", sub: "Growth · Clear debugging frameworks" },
    ],
  },
  roadmap: {
    index: "04",
    label: "7-Day Roadmap",
    title: "Structured Prep Plan",
    chip: "Sample schedule",
    rows: [
      { id: "D1", title: "Audit skill gaps and review distributed caching patterns.", sub: "Day 1 · Fundamentals & architecture" },
      { id: "D2", title: "Practice 6 technical questions with concise trade-offs.", sub: "Day 2 · Deep dive rehearsal" },
      { id: "D3", title: "Run a timed mock session and export your tailored ATS PDF.", sub: "Day 3–5 · Full polish & review" },
    ],
  },
};

const ALIGNMENT_ROWS = [
  { resume: "React · TypeScript", brief: "Frontend Architecture", status: "Strong match", ok: true },
  { resume: "API Latency −38%", brief: "Performance Tuning", status: "Strong match", ok: true },
  { resume: "PostgreSQL Schema", brief: "Distributed Event Queues", status: "Focus gap", ok: false },
];

const STAR_RUBRIC = [
  { key: "S", name: "Situation", status: "Clear", note: "Context and scale established cleanly.", ok: true },
  { key: "T", name: "Task", status: "Clear", note: "Your ownership and constraint are specific.", ok: true },
  { key: "A", name: "Action", status: "Specific", note: "Architectural trade-offs explained in order.", ok: true },
  { key: "R", name: "Result", status: "Add metric", note: "Quantify latency drop or revenue impact.", ok: false },
];

const PILLARS = [
  {
    index: "01",
    mark: "PDF / DOCX",
    caption: "Upload readable resumes up to 3 MB, or enter a short self-description directly.",
  },
  {
    index: "02",
    mark: "AI ALIGNED",
    caption: "Role-specific questions, gap priorities, and a calm day-by-day preparation roadmap.",
  },
  {
    index: "03",
    mark: "ATS EXPORT",
    caption: "Download a clean single-column tailored resume PDF from any saved report.",
  },
];

const FAQ_ITEMS = [
  {
    q: "How does PrepWise turn my resume into an interview plan?",
    a: "Paste the target job description and add either a PDF/DOCX resume (up to 3 MB) or a self-description. PrepWise generates role-targeted technical and behavioral questions, a match estimate, skill gaps, and a structured roadmap.",
  },
  {
    q: "Do I need to upload a resume to get started?",
    a: "No. You can write a short self-description of your background and skills instead, or combine both for richer role-specific questions.",
  },
  {
    q: "What does the match score actually represent?",
    a: "It is an AI-generated estimate comparing your provided profile against the job description. Use it as a focused preparation guide—not a hiring guarantee.",
  },
  {
    q: "Can I practice answers and export a tailored resume?",
    a: "Yes. Every saved report includes STAR Answer Coach feedback, a timed Mock Interview mode, and a Download Resume action that produces a clean ATS-oriented PDF.",
  },
];

const STATEMENT_WORDS = [
  "Every",
  "interview",
  "rewards",
  "calm",
  "clarity.",
  "PrepWise",
  "turns",
  "your",
  "resume",
  "and",
  "target",
  "role",
  "into",
  "one",
  "structured",
  "plan.",
];

const RING_RADIUS = 50;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export default function LandingPrototype() {
  const pageRef = useRef(null);
  const heroBgRef = useRef(null);
  const statementRef = useRef(null);
  const chapterPinRef = useRef(null);
  const [heroView, setHeroView] = useState("overview");
  const [activeChapter, setActiveChapter] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);
  const [displayScore, setDisplayScore] = useState(() =>
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
      ? 88
      : 0
  );

  const currentHero = HERO_VIEWS[heroView];
  const currentChapter = STORY_CHAPTERS[activeChapter];
  const ringProgress = displayScore / 100;

  // Subtle 0 -> 88% sample alignment count-up
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    let frame = 0;
    const start = performance.now();
    const duration = 1100;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      setDisplayScore(Math.round((1 - Math.pow(1 - t, 3)) * 88));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const el = pageRef.current;
    if (!el || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      // Orchestrated hero arrival
      gsap.fromTo(
        el.querySelectorAll("[data-hero-enter]"),
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.82,
          stagger: 0.08,
          ease: "power4.out",
          clearProps: "transform,opacity",
        }
      );

      // Gentle editorial parallax on hero architectural photo
      if (heroBgRef.current) {
        gsap.to(heroBgRef.current, {
          yPercent: 11,
          scale: 1.04,
          ease: "none",
          scrollTrigger: {
            trigger: el.querySelector(".fs-hero"),
            start: "top top",
            end: "bottom top",
            scrub: 0.5,
          },
        });
      }

      // Statement word-by-word illumination (WCAG >= 3:1 large text in both Dark and Light themes)
      const words = el.querySelectorAll(".fs-statement__word");
      if (words.length > 0 && statementRef.current) {
        gsap.fromTo(
          words,
          { opacity: 0.56 },
          {
            opacity: 1,
            stagger: 0.06,
            ease: "none",
            scrollTrigger: {
              trigger: statementRef.current,
              start: "top 82%",
              end: "bottom 55%",
              scrub: 0.4,
            },
          }
        );
      }

      // Desktop-only pinned scroll-driven transformation chapter
      mm.add("(min-width: 1024px)", () => {
        if (!chapterPinRef.current) return;
        ScrollTrigger.create({
          trigger: chapterPinRef.current,
          start: "top top",
          end: "+=1900",
          pin: true,
          scrub: 0.4,
          onUpdate: (self) => {
            const idx = Math.min(
              STORY_CHAPTERS.length - 1,
              Math.floor(self.progress * STORY_CHAPTERS.length)
            );
            setActiveChapter(idx);
          },
        });
      });

      // Subtle transform-only settle on architectural rows
      el.querySelectorAll("[data-row-settle]").forEach((node) => {
        gsap.fromTo(
          node,
          { y: 20 },
          {
            y: 0,
            duration: 0.65,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: node,
              start: "top 92%",
              once: true,
            },
          }
        );
      });
    }, el);

    const refreshId = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      cancelAnimationFrame(refreshId);
      mm.revert();
      ctx.revert();
    };
  }, []);

  return (
    <div className="fs-page" ref={pageRef}>
      <SiteHeader overlay showProgress />

      <main className="fs-main">
        {/* ================= BAND 1 — FULL-VIEWPORT HERO ================= */}
        <section className="fs-hero">
          <div className="fs-hero__media" ref={heroBgRef} aria-hidden="true">
            <img
              src={heroPrepStudio}
              alt=""
              width="1344"
              height="756"
              loading="eager"
              fetchPriority="high"
              decoding="sync"
            />
          </div>
          <div className="fs-hero__scrim" aria-hidden="true" />

          <div className="fs-hero__content">
            <div className="fs-hero__headline-block">
              <h1 className="fs-hero__title" data-hero-enter>
                Prepare smarter.
                <br />
                Land the room.
              </h1>

              <div className="fs-hero__actions" data-hero-enter>
                <SplitButton to="/register" variant="light">
                  Create your plan
                </SplitButton>
                <SplitButton href="#studio" variant="ghost-light">
                  Preview report
                </SplitButton>
              </div>
            </div>

            <div className="fs-hero__bottom-row" data-hero-enter>
              <p className="fs-hero__lead">
                PrepWise is an interview preparation workspace crafted for
                candidates who want quiet clarity before every technical and
                behavioral conversation.
              </p>

              <a className="fs-hero__teaser" href="#studio">
                <div className="fs-hero__teaser-gauge" aria-hidden="true">
                  <svg viewBox="0 0 44 44">
                    <circle className="fs-teaser-track" cx="22" cy="22" r="18" />
                    <circle
                      className="fs-teaser-fill"
                      cx="22"
                      cy="22"
                      r="18"
                      style={{
                        strokeDasharray: 113.1,
                        strokeDashoffset: 113.1 * (1 - ringProgress),
                      }}
                    />
                  </svg>
                  <b>{displayScore}%</b>
                </div>
                <div className="fs-hero__teaser-meta">
                  <span>Sample report</span>
                  <strong>Role alignment preview</strong>
                </div>
                <span className="fs-hero__teaser-play" aria-hidden="true">
                  <ArrowRight size={14} strokeWidth={1.8} />
                </span>
              </a>
            </div>
          </div>

          <div className="fs-hero__rail">
            <span>Scroll to explore</span>
            <span className="fs-hero__rail-brand">
              <i aria-hidden="true" /> PrepWise
            </span>
          </div>
        </section>

        {/* ================= BAND 2 — MONUMENTAL EDITORIAL STATEMENT ================= */}
        <section className="fs-statement" ref={statementRef}>
          <div className="fs-container">
            <p className="fs-statement__text">
              {STATEMENT_WORDS.map((word, idx) => (
                <span className="fs-statement__word" key={`${word}-${idx}`}>
                  {word}{" "}
                </span>
              ))}
            </p>
          </div>
        </section>

        {/* ================= BAND 3 — SCROLL-DRIVEN STORYTELLING CHAPTER ================= */}
        <section className="fs-chapters" ref={chapterPinRef} aria-label="From resume to ready">
          <div className="fs-chapters__ambient" aria-hidden="true" />
          <div className="fs-container fs-chapters__inner">
            <div className="fs-chapters__left">
              <div className="fs-chapters__intro">
                <span className="fs-index">The method</span>
                <p className="fs-chapters__lead">Four deliberate stages from raw documents to interview readiness.</p>
              </div>
              <div className="fs-chapters__list" role="tablist" aria-label="Preparation stages">
                <div
                  className="fs-chapters__spine"
                  style={{ transform: `scaleY(${(activeChapter + 1) / STORY_CHAPTERS.length})` }}
                  aria-hidden="true"
                />
                {STORY_CHAPTERS.map((chap, idx) => {
                  const active = idx === activeChapter;
                  return (
                    <button
                      key={chap.index}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      className={`fs-chapter-tab${active ? " is-active" : ""}`}
                      onClick={() => setActiveChapter(idx)}
                    >
                      <span className="fs-chapter-tab__idx">{chap.index}</span>
                      <div className="fs-chapter-tab__copy">
                        <strong>{chap.tag}</strong>
                        <small>{chap.sub}</small>
                      </div>
                      <span className="fs-chapter-tab__bar" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="fs-chapters__stage">
              <span className="fs-chapters__ghost" aria-hidden="true">
                {currentChapter.index}
              </span>
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentChapter.index}
                  className="fs-chapter-card"
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                >
                  <span className="fs-corner fs-corner--tl" aria-hidden="true" />
                  <span className="fs-corner fs-corner--tr" aria-hidden="true" />
                  <span className="fs-corner fs-corner--bl" aria-hidden="true" />
                  <span className="fs-corner fs-corner--br" aria-hidden="true" />

                  <div className="fs-chapter-card__head">
                    <span>{currentChapter.index} / 04</span>
                    <small>{currentChapter.meta}</small>
                  </div>

                  <h2>{currentChapter.title}</h2>
                  <p>{currentChapter.copy}</p>

                  <div className="fs-chapter-sheet" aria-hidden="true">
                    <div className="fs-chapter-sheet__bar">
                      <span className="fs-chapter-sheet__title">
                        <FileText size={12} strokeWidth={1.7} />
                        {currentChapter.previewTitle}
                      </span>
                      <i>Sample preview</i>
                    </div>

                    {currentChapter.kind === "resume" && (
                      <div className="fs-chap-resume">
                        <div className="fs-chap-chips">
                          {currentChapter.skills.map((s) => (
                            <span key={s}><CheckCircle2 size={12} /> {s}</span>
                          ))}
                        </div>
                        <ul>
                          {currentChapter.lines.map((line, i) => (
                            <li key={line}>
                              <span>{String(i + 1).padStart(2, "0")}</span>
                              <strong>{line}</strong>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {currentChapter.kind === "brief" && (
                      <div className="fs-chap-signals">
                        {currentChapter.signals.map((sig) => (
                          <div className="fs-chap-signal" key={sig.label}>
                            <strong>{sig.label}</strong>
                            <span>{sig.tag}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {currentChapter.kind === "match" && (
                      <div className="fs-chap-match">
                        <div className="fs-chap-ring">
                          <svg viewBox="0 0 80 80">
                            <circle className="track" cx="40" cy="40" r="32" />
                            <circle className="fill" cx="40" cy="40" r="32" />
                          </svg>
                          <b>88%</b>
                        </div>
                        <div className="fs-chap-bars">
                          {currentChapter.bars.map((b) => (
                            <div key={b.label}>
                              <p><span>{b.label}</span><em className={b.warn ? "is-warn" : ""}>{b.pct}%</em></p>
                              <div className="fs-chap-bar-track">
                                <i className={b.warn ? "is-warn" : ""} style={{ width: `${b.pct}%` }} />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {currentChapter.kind === "roadmap" && (
                      <div className="fs-chap-timeline">
                        {currentChapter.steps.map((step) => (
                          <div className={`fs-chap-step${step.active ? " is-active" : ""}`} key={step.day}>
                            <span className="fs-chap-step__dot" />
                            <div className="fs-chap-step__copy">
                              <strong>{step.title}</strong>
                              <small>{step.note}</small>
                            </div>
                            <span className="fs-chap-step__day">{step.day}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </section>

        {/* ================= BAND 4 — SPLIT ALIGNMENT + PHOTOGRAPHY ================= */}
        <section className="fs-split" id="features" data-row-settle>
          <div className="fs-split__media">
            <img
              src={alignmentWorkspace}
              alt="Overhead view of a sunlit oak and travertine desk with a matte laptop, cotton resume layout sheets, brass pen, leather folio, and ceramic coffee cup"
              width="1152"
              height="864"
              loading="eager"
              decoding="async"
            />
          </div>
          <div className="fs-split__body">
            <span className="fs-index">01 — Alignment</span>
            <h2>Your resume beside the exact role brief.</h2>
            <p className="fs-copy">
              Upload a readable PDF or DOCX resume (up to 3 MB) alongside any
              target job description. PrepWise cross-references your experience
              against real hiring signals so you see where you already shine and
              which gaps deserve preparation first.
            </p>

            <div className="fs-ledger" role="list" aria-label="Sample resume alignment">
              <div className="fs-ledger__head" aria-hidden="true">
                <span>Resume</span>
                <span>Target role</span>
                <span>Signal</span>
              </div>
              {ALIGNMENT_ROWS.map((row) => (
                <div className="fs-ledger__row" role="listitem" key={row.resume}>
                  <strong>{row.resume}</strong>
                  <span>{row.brief}</span>
                  <em className={row.ok ? "is-ok" : "is-warn"}>{row.status}</em>
                </div>
              ))}
            </div>

            <SplitButton to="/how-it-works" variant="outline">
              See how it works
            </SplitButton>
          </div>
        </section>

        {/* ================= BAND 5 — INTERACTIVE REPORT STUDIO ================= */}
        <section className="fs-studio-section" id="studio" data-row-settle>
          <div className="fs-container">
            <div className="fs-section-head">
              <div>
                <span className="fs-index">02 — Report studio</span>
                <h2>Inside every saved preparation report.</h2>
              </div>
              <p>
                Explore technical questions, behavioral prompts, role alignment
                metrics, and your day-by-day study roadmap in one calm interface.
              </p>
            </div>

            <div className="fs-network-wrap">
              <SkillNetworkViz />
            </div>

            <div className="fs-window">
              <div className="fs-window__chrome">
                <span className="fs-window__url">prepwise.app / report / senior-fullstack</span>
                <span className="fs-window__badge">Sample preview</span>
              </div>

              <div className="fs-window__grid">
                <div className="fs-window__rail" role="tablist" aria-label="Sample report sections">
                  {[
                    { id: "overview", label: "Overview", icon: Target },
                    { id: "technical", label: "Technical Qs", icon: Layers },
                    { id: "behavioral", label: "Behavioral Qs", icon: MessageSquareText },
                    { id: "roadmap", label: "7-Day Roadmap", icon: Clock },
                  ].map((item) => {
                    const Icon = item.icon;
                    const active = heroView === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        className={`fs-rail-item${active ? " is-active" : ""}`}
                        onClick={() => setHeroView(item.id)}
                      >
                        <span className="fs-rail-item__idx">{HERO_VIEWS[item.id].index}</span>
                        <Icon size={14} strokeWidth={1.7} aria-hidden="true" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="fs-window__center">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={heroView}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <div className="fs-window__header">
                        <div>
                          <small>Target role</small>
                          <p className="fs-window__title">{currentHero.title}</p>
                        </div>
                        <span className="fs-status">{currentHero.chip}</span>
                      </div>

                      <div className="fs-qlist">
                        {currentHero.rows.map((row) => (
                          <div className="fs-qrow" key={row.id}>
                            <span>{row.id}</span>
                            <div>
                              <strong>{row.title}</strong>
                              <small>{row.sub}</small>
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="fs-window__score">
                  <div className="fs-ring" aria-hidden="true">
                    <svg viewBox="0 0 120 120">
                      <circle className="fs-ring__track" cx="60" cy="60" r={RING_RADIUS} />
                      <circle
                        className="fs-ring__fill"
                        cx="60"
                        cy="60"
                        r={RING_RADIUS}
                        style={{
                          strokeDasharray: RING_CIRCUMFERENCE,
                          strokeDashoffset: RING_CIRCUMFERENCE * (1 - ringProgress),
                        }}
                      />
                    </svg>
                    <strong>{displayScore}%</strong>
                  </div>
                  <span className="fs-ring__caption">Role alignment</span>

                  <div className="fs-bars">
                    <div>
                      <p><span>React &amp; TS</span><em>94%</em></p>
                      <div className="fs-bars__track"><i style={{ width: "94%" }} /></div>
                    </div>
                    <div>
                      <p><span>Node APIs</span><em>86%</em></p>
                      <div className="fs-bars__track"><i style={{ width: "86%" }} /></div>
                    </div>
                    <div>
                      <p><span>System Design</span><em className="is-warn">68%</em></p>
                      <div className="fs-bars__track"><i className="is-warn" style={{ width: "68%" }} /></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= BAND 6 — STAR ANSWER COACH ================= */}
        <section className="fs-coach-section" data-row-settle>
          <div className="fs-container">
            <div className="fs-coach-grid">
              <div className="fs-coach-intro">
                <span className="fs-index">03 — Answer coach</span>
                <h2>Refine rough drafts into structured STAR stories.</h2>
                <p className="fs-copy">
                  Write your response directly inside any question card. PrepWise
                  evaluates structure, clarity, and missing measurable outcomes
                  so your stories land with precision under pressure.
                </p>
                <blockquote className="fs-quote">
                  “Quantify the latency drop or revenue impact in your closing
                  sentence to make the outcome unmistakable.”
                </blockquote>
                <SplitButton to="/register">
                  Try with your resume
                </SplitButton>
              </div>

              <div className="fs-rubric" aria-label="Sample STAR evaluation">
                {STAR_RUBRIC.map((item) => (
                  <div className="fs-rubric__row" key={item.key}>
                    <span className="fs-rubric__letter">{item.key}</span>
                    <div className="fs-rubric__copy">
                      <strong>{item.name}</strong>
                      <p>{item.note}</p>
                    </div>
                    <em className={item.ok ? "is-ok" : "is-warn"}>{item.status}</em>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ================= BAND 7 — 3-COLUMN RULED PILLARS ================= */}
        <section className="fs-pillars" data-row-settle>
          <div className="fs-container">
            <div className="fs-section-head">
              <div>
                <span className="fs-index">04 — Foundation</span>
                <h2>Created for focused preparation.</h2>
              </div>
              <p>
                No cluttered dashboards or invented metrics. Every tool is built
                around the real documents you upload and the role you target.
              </p>
            </div>

            <div className="fs-pillars__grid">
              {PILLARS.map((item) => (
                <article className="fs-pillar" key={item.index}>
                  <span className="fs-pillar__idx">{item.index}</span>
                  <div className="fs-pillar__mark">{item.mark}</div>
                  <p>{item.caption}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ================= BAND 8 — RULED ACCORDION FAQ ================= */}
        <section className="fs-faq" id="faq" data-row-settle>
          <div className="fs-container">
            <div className="fs-section-head">
              <div>
                <span className="fs-index">05 — Questions</span>
                <h2>Straight answers before you begin.</h2>
              </div>
              <Link className="fs-inline-link" to="/faq">
                View all FAQs <ArrowRight size={14} strokeWidth={1.8} aria-hidden="true" />
              </Link>
            </div>

            <div className="fs-accordion">
              {FAQ_ITEMS.map((item, idx) => {
                const open = openFaq === idx;
                return (
                  <div className={`fs-acc-item${open ? " is-open" : ""}`} key={item.q}>
                    <button
                      type="button"
                      className="fs-acc-item__trigger"
                      aria-expanded={open}
                      onClick={() => setOpenFaq(open ? -1 : idx)}
                    >
                      <span className="fs-acc-item__idx">{String(idx + 1).padStart(2, "0")}</span>
                      <strong>{item.q}</strong>
                      <span className="fs-acc-item__icon" aria-hidden="true">
                        <Plus size={18} strokeWidth={1.6} />
                      </span>
                    </button>
                    <div className={`fs-acc-item__panel${open ? " is-open" : ""}`}>
                      <div>
                        <p>{item.a}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================= BAND 9 — MONUMENTAL CALL TO ACTION ================= */}
        <section className="fs-final" data-row-settle>
          <div className="fs-container">
            <div className="fs-final__inner">
              <span className="fs-index">Begin your preparation</span>
              <h2>Walk into your next interview prepared.</h2>
              <p>
                Create an account and generate your first role-targeted plan
                from your real resume in minutes.
              </p>
              <div className="fs-final__actions">
                <SplitButton to="/register">
                  Create your interview plan
                </SplitButton>
                <SplitButton to="/login" variant="outline">
                  Sign in
                </SplitButton>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
