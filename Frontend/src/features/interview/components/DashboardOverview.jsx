import "./dashboard.scss";

const isValidScore = (score) => (
  typeof score === "number" && Number.isFinite(score) && score >= 0 && score <= 100
);

const getReportTitle = (report) => report.title || "Interview preparation plan";

function DashboardOverview({ reports, onOpenReport }) {
  const savedReports = Array.isArray(reports) ? reports : [];
  const scoredReports = savedReports.filter((report) => isValidScore(report.matchScore));
  const averageScore = scoredReports.length
    ? Math.round(scoredReports.reduce((total, report) => total + report.matchScore, 0) / scoredReports.length)
    : null;
  const scoreHistory = scoredReports.slice(0, 6).reverse();
  const recentActivity = savedReports.slice(0, 4);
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
          count: 1,
          reportId: report._id,
        });
      }
    });
  });

  const topSkillGaps = [...skillOccurrences.values()]
    .sort((left, right) => right.count - left.count || left.skill.localeCompare(right.skill))
    .slice(0, 4);

  return (
    <section id="overview" className="dashboard-overview" aria-label="Preparation progress overview">
      <div className="dashboard-overview__heading">
        <div>
          <span className="step-label">Workspace telemetry</span>
          <h2>Your preparation overview</h2>
        </div>
        <span className="dashboard-overview__caption">Live from {savedReports.length} saved {savedReports.length === 1 ? "report" : "reports"}</span>
      </div>

      <div className="dashboard-overview__stats">
        <article className="dashboard-stat">
          <div className="dashboard-stat__top">
            <span className="dashboard-stat__label">Preparation reports</span>
            <span className="dashboard-stat__badge">Active</span>
          </div>
          <strong>{savedReports.length}</strong>
          <span className="dashboard-stat__note">Saved strategies for your target roles</span>
        </article>
        <article className="dashboard-stat dashboard-stat--alignment">
          <div className="dashboard-stat__top">
            <span className="dashboard-stat__label">Average role alignment</span>
          </div>
          <div className="dashboard-stat__ring-row">
            <div className="dashboard-mini-ring" aria-hidden="true">
              <svg viewBox="0 0 48 48">
                <circle className="track" cx="24" cy="24" r="19" />
                <circle
                  className="fill"
                  cx="24"
                  cy="24"
                  r="19"
                  style={{ strokeDashoffset: 119.38 - (119.38 * (averageScore ?? 0)) / 100 }}
                />
              </svg>
            </div>
            <strong>{averageScore === null ? "—" : `${averageScore}%`}</strong>
          </div>
          <span className="dashboard-stat__note">Estimated profile-to-job alignment</span>
        </article>
        <article className="dashboard-stat dashboard-stat--skills">
          <span className="dashboard-stat__label">Recurring focus areas</span>
          {topSkillGaps.length ? (
            <div className="dashboard-skill-list">
              {topSkillGaps.map((gap) => (
                <button
                  className="dashboard-skill"
                  key={gap.skill.toLocaleLowerCase()}
                  type="button"
                  onClick={() => onOpenReport(gap.reportId)}
                  title={`Open a report mentioning ${gap.skill}`}
                >
                  <span>{gap.skill}</span>
                  <small>{gap.count}×</small>
                </button>
              ))}
            </div>
          ) : (
            <span className="dashboard-stat__note">Skill focus areas will appear once you generate a report.</span>
          )}
        </article>
      </div>

      <div className="dashboard-overview__details">
        <section className="dashboard-panel" aria-labelledby="score-history-title">
          <div className="dashboard-panel__heading">
            <div>
              <h3 id="score-history-title">Role alignment history</h3>
              <p>Recent report scores, shown separately by target role</p>
            </div>
            {scoreHistory.length > 0 && <span>{scoreHistory.length} reports</span>}
          </div>
          {scoreHistory.length ? (
            <div className="dashboard-score-chart" role="list" aria-label="Recent role alignment scores">
              {scoreHistory.map((report) => (
                <button
                  className="dashboard-score-chart__item"
                  key={report._id}
                  type="button"
                  role="listitem"
                  onClick={() => onOpenReport(report._id)}
                  aria-label={`${getReportTitle(report)}: ${report.matchScore} percent role alignment`}
                >
                  <span className="dashboard-score-chart__value">{report.matchScore}%</span>
                  <span className="dashboard-score-chart__track">
                    <span style={{ height: `${report.matchScore}%` }} />
                  </span>
                  <span className="dashboard-score-chart__label">{getReportTitle(report)}</span>
                </button>
              ))}
            </div>
          ) : (
            <p className="dashboard-empty">Valid match scores will appear here after you create a report.</p>
          )}
        </section>

        <section className="dashboard-panel" aria-labelledby="recent-activity-title">
          <div className="dashboard-panel__heading">
            <div>
              <h3 id="recent-activity-title">Recent activity</h3>
              <p>Pick up where you left off</p>
            </div>
          </div>
          {recentActivity.length ? (
            <ul className="dashboard-activity">
              {recentActivity.map((report) => {
                const date = report.createdAt ? new Date(report.createdAt) : null;
                const dateLabel = date && !Number.isNaN(date.getTime())
                  ? date.toLocaleDateString()
                  : "Saved report";

                return (
                  <li key={report._id}>
                    <button type="button" onClick={() => onOpenReport(report._id)}>
                      <span className="dashboard-activity__icon" aria-hidden="true">✦</span>
                      <span className="dashboard-activity__copy">
                        <strong>{getReportTitle(report)}</strong>
                        <small>{dateLabel}</small>
                      </span>
                      <span className="dashboard-activity__arrow" aria-hidden="true">↗</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="dashboard-empty">Your recent preparation activity will appear here.</p>
          )}
        </section>
      </div>
    </section>
  );
}

export default DashboardOverview;
