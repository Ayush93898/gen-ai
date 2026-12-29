import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  Calendar,
  FileText,
  MessageSquareText,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import "./dashboard.scss";

const isValidScore = (score) => (
  typeof score === "number" && Number.isFinite(score) && score >= 0 && score <= 100
);

const getReportTitle = (report) => report.title || "Interview preparation plan";

const getTechCount = (report) => (
  Array.isArray(report?.technicalQuestions) ? report.technicalQuestions.length : 0
);

const getBehavCount = (report) => (
  Array.isArray(report?.behavioralQuestions) ? report.behavioralQuestions.length : 0
);

const getRoadmapDays = (report) => (
  Array.isArray(report?.preparationPlan) ? report.preparationPlan.length : 0
);

const formatRelativeDate = (value) => {
  if (!value) return "Saved";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Saved";
  const diffDays = Math.floor((Date.now() - date.getTime()) / 86_400_000);
  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
};

function AnimatedNumber({ value, suffix = "", padZero = false }) {
  const reduceMotion = useReducedMotion();
  const isNumeric = typeof value === "number" && Number.isFinite(value);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (reduceMotion || !isNumeric) return undefined;
    let rafId = 0;
    const start = performance.now();
    const duration = 680;

    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(value * eased));
      if (progress < 1) rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, reduceMotion, isNumeric]);

  if (!isNumeric) return "—";
  const shown = reduceMotion ? value : display;
  const formatted = padZero ? String(shown).padStart(2, "0") : String(shown);
  return `${formatted}${suffix}`;
}

function DashboardOverview({ reports, onOpenReport }) {
  const reduceMotion = useReducedMotion();
  const savedReports = Array.isArray(reports) ? reports : [];
  const scoredReports = savedReports.filter((report) => isValidScore(report.matchScore));
  const averageScore = scoredReports.length
    ? Math.round(scoredReports.reduce((total, report) => total + report.matchScore, 0) / scoredReports.length)
    : null;
  const bestScore = scoredReports.length
    ? Math.max(...scoredReports.map((report) => report.matchScore))
    : null;
  const scoreDelta = scoredReports.length >= 2
    ? Math.round(scoredReports[0].matchScore - scoredReports[1].matchScore)
    : null;

  const totalTech = savedReports.reduce((sum, r) => sum + getTechCount(r), 0);
  const totalBehav = savedReports.reduce((sum, r) => sum + getBehavCount(r), 0);
  const totalQuestions = totalTech + totalBehav;
  const totalRoadmapDays = savedReports.reduce((sum, r) => sum + getRoadmapDays(r), 0);
  const avgDays = savedReports.length ? (totalRoadmapDays / savedReports.length).toFixed(1) : "0";

  const scoreHistory = scoredReports.slice(0, 6).reverse();
  const recentActivity = savedReports.slice(0, 4);
  const [hoveredId, setHoveredId] = useState(null);
  const activeBar = scoreHistory.find((r) => r._id === hoveredId) || scoreHistory[scoreHistory.length - 1] || null;

  const skillOccurrences = new Map();
  savedReports.forEach((report) => {
    const seenInReport = new Set();
    (Array.isArray(report.skillGaps) ? report.skillGaps : []).forEach((gap) => {
      if (typeof gap?.skill !== "string" || !gap.skill.trim()) return;

      const key = gap.skill.trim().toLocaleLowerCase();
      if (seenInReport.has(key)) return;
      seenInReport.add(key);

      const existing = skillOccurrences.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        skillOccurrences.set(key, {
          skill: gap.skill.trim(),
          severity: typeof gap.severity === "string" ? gap.severity.toLowerCase() : "",
          count: 1,
          reportId: report._id,
        });
      }
    });
  });

  const topSkillGaps = [...skillOccurrences.values()]
    .sort((left, right) => right.count - left.count || left.skill.localeCompare(right.skill))
    .slice(0, 5);
  const maxSkillCount = topSkillGaps.reduce((max, g) => Math.max(max, g.count), 1);

  const ringCircumference = 138.23;
  const ringOffset = ringCircumference - (ringCircumference * (averageScore ?? 0)) / 100;

  return (
    <section id="overview" className="dashboard-overview" aria-label="Preparation progress overview">
      <div className="dashboard-overview__heading">
        <div>
          <span className="step-label">Workspace telemetry</span>
          <h2>Your preparation overview</h2>
        </div>
        <span className="dashboard-overview__caption">
          Live from {savedReports.length} saved {savedReports.length === 1 ? "report" : "reports"}
        </span>
      </div>

      {/* Descriptive insight banner strictly derived from real saved reports */}
      {savedReports.length > 0 && (
        <div className="dashboard-narrative">
          <span>
            Across <strong>{savedReports.length}</strong> saved {savedReports.length === 1 ? "strategy" : "strategies"},
            you have <strong>{totalQuestions}</strong> tailored questions ({totalTech} technical · {totalBehav} behavioral)
            and <strong>{totalRoadmapDays}</strong> roadmap study days ready to practice.
          </span>
          {bestScore !== null && (
            <em>
              Peak alignment: <strong>{bestScore}%</strong>
              {scoreDelta !== null && scoreDelta !== 0 && (
                <> · {scoreDelta > 0 ? `+${scoreDelta}` : scoreDelta} pts vs. prior report</>
              )}
            </em>
          )}
        </div>
      )}

      {/* 4-Column Architectural KPI Band */}
      <div className="dashboard-band">
        <div className="dashboard-band__cell">
          <div className="dashboard-stat__top">
            <span className="dashboard-stat__label">Saved strategies</span>
            <span className="dashboard-stat__badge">
              {savedReports.length > 0 ? "Active" : "Ready"}
            </span>
          </div>
          <strong className="dashboard-band__value">
            <AnimatedNumber value={savedReports.length} padZero />
          </strong>
          <span className="dashboard-stat__note">
            {savedReports[0]?.createdAt
              ? `Latest updated ${formatRelativeDate(savedReports[0].createdAt)}`
              : "No strategies saved yet"}
          </span>
        </div>

        <div className="dashboard-band__cell">
          <div className="dashboard-stat__top">
            <span className="dashboard-stat__label">Avg. alignment</span>
            {scoreDelta !== null && (
              <span className={`dashboard-delta${scoreDelta > 0 ? " is-up" : scoreDelta < 0 ? " is-down" : ""}`}>
                {scoreDelta > 0 && <TrendingUp size={11} strokeWidth={2} aria-hidden="true" />}
                {scoreDelta < 0 && <TrendingDown size={11} strokeWidth={2} aria-hidden="true" />}
                {scoreDelta > 0 ? `+${scoreDelta}` : scoreDelta === 0 ? "Even" : scoreDelta}
              </span>
            )}
          </div>
          <div className="dashboard-stat__ring-row">
            <div className="dashboard-mini-ring" aria-hidden="true">
              <svg viewBox="0 0 56 56">
                <circle className="track" cx="28" cy="28" r="22" />
                <motion.circle
                  className="fill"
                  cx="28"
                  cy="28"
                  r="22"
                  initial={reduceMotion ? { strokeDashoffset: ringOffset } : { strokeDashoffset: ringCircumference }}
                  animate={{ strokeDashoffset: ringOffset }}
                  transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                />
              </svg>
            </div>
            <strong>
              {averageScore === null ? "—" : <AnimatedNumber value={averageScore} suffix="%" />}
            </strong>
          </div>
          <span className="dashboard-stat__note">Estimated profile-to-job match</span>
        </div>

        <div className="dashboard-band__cell">
          <div className="dashboard-stat__top">
            <span className="dashboard-stat__label">Practice bank</span>
            <MessageSquareText size={14} strokeWidth={1.6} className="dashboard-stat__icon" aria-hidden="true" />
          </div>
          <strong className="dashboard-band__value">
            <AnimatedNumber value={totalQuestions} />
          </strong>
          <span className="dashboard-stat__note">
            {totalTech} technical · {totalBehav} behavioral
          </span>
        </div>

        <div className="dashboard-band__cell">
          <div className="dashboard-stat__top">
            <span className="dashboard-stat__label">Roadmap days</span>
            <Calendar size={14} strokeWidth={1.6} className="dashboard-stat__icon" aria-hidden="true" />
          </div>
          <strong className="dashboard-band__value">
            <AnimatedNumber value={totalRoadmapDays} />
          </strong>
          <span className="dashboard-stat__note">
            {savedReports.length ? `Avg ${avgDays} days per strategy` : "Structured daily plan"}
          </span>
        </div>
      </div>

      {/* Main Analytical Deck: Interactive Chart + Recurring Focus + Activity */}
      <div className="dashboard-overview__details">
        <section className="dashboard-panel dashboard-panel--chart" aria-labelledby="score-history-title">
          <div className="dashboard-panel__heading">
            <div>
              <h3 id="score-history-title">Role alignment history</h3>
              <p>Hover or focus a column to inspect exact report breakdown</p>
            </div>
            {scoreHistory.length > 0 && <span>{scoreHistory.length} reports</span>}
          </div>

          {activeBar && (
            <button
              type="button"
              className="dashboard-inspector"
              onClick={() => onOpenReport(activeBar._id)}
            >
              <div className="dashboard-inspector__copy">
                <strong>{getReportTitle(activeBar)}</strong>
                <span>
                  {formatRelativeDate(activeBar.createdAt)} · {getTechCount(activeBar) + getBehavCount(activeBar)} Qs · {getRoadmapDays(activeBar)}d plan
                </span>
              </div>
              <div className="dashboard-inspector__score">
                <b>{activeBar.matchScore}%</b>
                <ArrowUpRight size={14} strokeWidth={1.8} aria-hidden="true" />
              </div>
            </button>
          )}

          {scoreHistory.length ? (
            <div className="dashboard-score-plot">
              {averageScore !== null && (
                <div
                  className="dashboard-score-avg"
                  style={{ bottom: `calc(${averageScore}% + 30px)` }}
                  aria-hidden="true"
                >
                  <span>AVG {averageScore}%</span>
                </div>
              )}
              <div className="dashboard-score-chart" role="list" aria-label="Recent role alignment scores">
                {scoreHistory.map((report, idx) => {
                  const isActive = activeBar?._id === report._id;
                  return (
                    <button
                      className={`dashboard-score-chart__item${isActive ? " is-active" : ""}`}
                      key={report._id}
                      type="button"
                      role="listitem"
                      onMouseEnter={() => setHoveredId(report._id)}
                      onFocus={() => setHoveredId(report._id)}
                      onClick={() => onOpenReport(report._id)}
                      aria-label={`${getReportTitle(report)}: ${report.matchScore} percent role alignment`}
                    >
                      <span className="dashboard-score-chart__value">{report.matchScore}%</span>
                      <span className="dashboard-score-chart__track">
                        <motion.span
                          className="dashboard-score-chart__bar"
                          initial={reduceMotion ? { height: `${report.matchScore}%` } : { height: 0 }}
                          animate={{ height: `${report.matchScore}%` }}
                          transition={{
                            duration: 0.65,
                            delay: Math.min(idx * 0.08, 0.35),
                            ease: [0.16, 1, 0.3, 1],
                          }}
                        />
                      </span>
                      <span className="dashboard-score-chart__label">{getReportTitle(report)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <p className="dashboard-empty">Valid match scores will appear here after you create a report.</p>
          )}
        </section>

        <section className="dashboard-panel" aria-labelledby="recurring-focus-title">
          <div className="dashboard-panel__heading">
            <div>
              <h3 id="recurring-focus-title">Recurring focus areas</h3>
              <p>Skill gaps surfacing across your target roles</p>
            </div>
            {topSkillGaps.length > 0 && <span>{topSkillGaps.length} tracked</span>}
          </div>
          {topSkillGaps.length ? (
            <div className="dashboard-skill-list">
              {topSkillGaps.map((gap, idx) => (
                <button
                  className="dashboard-skill"
                  key={gap.skill.toLocaleLowerCase()}
                  type="button"
                  onClick={() => onOpenReport(gap.reportId)}
                  title={`Open a report mentioning ${gap.skill}`}
                >
                  <div className="dashboard-skill__row">
                    <span className="dashboard-skill__name">
                      {gap.severity && (
                        <i
                          className={`severity-dot severity-dot--${gap.severity}`}
                          title={`${gap.severity} priority`}
                          aria-hidden="true"
                        />
                      )}
                      {gap.skill}
                    </span>
                    <span className="dashboard-skill__meta">
                      <small>{gap.count}×</small>
                      <ArrowUpRight size={13} strokeWidth={1.7} aria-hidden="true" />
                    </span>
                  </div>
                  <span className="dashboard-skill__bar" aria-hidden="true">
                    <motion.i
                      initial={reduceMotion ? { scaleX: gap.count / maxSkillCount } : { scaleX: 0 }}
                      animate={{ scaleX: gap.count / maxSkillCount }}
                      transition={{ duration: 0.6, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <p className="dashboard-empty">Skill focus areas will appear once you generate a report.</p>
          )}
        </section>
      </div>

      {/* Horizontal Recent Activity Ledger */}
      <section className="dashboard-panel dashboard-panel--activity" aria-labelledby="recent-activity-title">
        <div className="dashboard-panel__heading">
          <div>
            <h3 id="recent-activity-title">Recent activity</h3>
            <p>Jump straight back into your latest interview preparations</p>
          </div>
          {recentActivity.length > 0 && <span>{recentActivity.length} latest</span>}
        </div>
        {recentActivity.length ? (
          <ul className="dashboard-activity">
            {recentActivity.map((report) => {
              const qCount = getTechCount(report) + getBehavCount(report);
              return (
                <li key={report._id}>
                  <button type="button" onClick={() => onOpenReport(report._id)}>
                    <span className="dashboard-activity__icon" aria-hidden="true">
                      <FileText size={14} strokeWidth={1.7} />
                    </span>
                    <span className="dashboard-activity__copy">
                      <strong>{getReportTitle(report)}</strong>
                      <small>
                        {formatRelativeDate(report.createdAt)}
                        {qCount > 0 ? ` · ${qCount} questions` : ""}
                        {getRoadmapDays(report) > 0 ? ` · ${getRoadmapDays(report)}-day plan` : ""}
                      </small>
                    </span>
                    <span className="dashboard-activity__score">
                      {isValidScore(report.matchScore) ? `${report.matchScore}%` : "—"}
                    </span>
                    <span className="dashboard-activity__arrow" aria-hidden="true">
                      <ArrowUpRight size={14} strokeWidth={1.8} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="dashboard-empty">Your recent preparation activity will appear here.</p>
        )}
      </section>
    </section>
  );
}

export default DashboardOverview;
