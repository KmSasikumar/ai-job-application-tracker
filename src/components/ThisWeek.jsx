import Reveal from "./Reveal.jsx";

function Cell({ label, value, note }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
      <small className="quiet">{note}</small>
    </div>
  );
}

/** JobRadar's weekly summary card, worked out in the browser from the saved lists. */
export default function ThisWeek({ summary }) {
  const s = summary;
  const diff = s.addedThisWeek - s.addedLastWeek;
  const trend = diff === 0 ? "same as last week" : diff > 0 ? `${diff} more than last week` : `${-diff} fewer than last week`;
  return (
    <Reveal className="week" delay=".12s">
      <h2>This Week</h2>
      <dl className="week-grid">
        <Cell label="Applications added" value={s.addedThisWeek} note={trend} />
        <Cell label="Assessments done" value={s.assessmentsDone} note="in the last 7 days" />
        <Cell label="Interviews attended" value={s.interviewsDone} note="in the last 7 days" />
        <Cell label="Response rate" value={s.responseRate + "%"} note="of everything you applied to" />
        <Cell label="Follow-up Radar" value={s.radar} note="applied 7+ days ago, still waiting" />
        <Cell label="Referral nudges" value={s.nudges} note="quiet for 3+ days" />
      </dl>
    </Reveal>
  );
}
