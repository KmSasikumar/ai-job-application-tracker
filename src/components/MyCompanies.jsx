import { groupByCompany } from "../lib/companies.js";
import { nice, whenText } from "../lib/dates.js";
import Reveal from "./Reveal.jsx";

/**
 * Your applications, grouped by company. One card per company, however
 * the name was typed; tapping a card filters the list below to it.
 */
export default function MyCompanies({ apps, activeKey, onPick }) {
  const groups = groupByCompany(apps);
  return (
    <section className="apps myco" id="my-companies" aria-labelledby="myco-title">
      <Reveal className="apps-head">
        <h2 id="myco-title">Your companies</h2>
        <p className="quiet">
          {groups.length === 1 ? "1 company" : `${groups.length} companies`} across{" "}
          {apps.length === 1 ? "1 application" : `${apps.length} applications`}. Tap one to see only its roles.
        </p>
      </Reveal>
      {groups.length ? (
        <Reveal className="myco-grid" delay=".08s">
          {groups.map(g => (
            <button
              key={g.key} type="button" className="myco-card glass"
              aria-pressed={activeKey === g.key}
              onClick={() => onPick(activeKey === g.key ? null : g)}
            >
              <span className="myco-top">
                <i className="pane mini" data-s={g.bestStage} aria-hidden="true" />
                <b>{g.name}</b>
                <span className="quiet">{g.count === 1 ? "1 role" : `${g.count} roles`}</span>
              </span>
              <span className="myco-stages">
                {g.statuses.map(s => (
                  <span key={s} className="myco-chip">
                    <i className="pane mini" data-s={s} aria-hidden="true" />{s}
                    {g.apps.filter(a => a.status === s).length > 1 && ` ×${g.apps.filter(a => a.status === s).length}`}
                  </span>
                ))}
              </span>
              <span className="quiet myco-meta">
                Best stage {g.bestStage}
                {g.lastApplied && <> · last applied {nice(g.lastApplied)}</>}
                {g.nearestDue
                  ? <> · next follow-up {whenText(g.nearestDue)}</>
                  : <> · no follow-up due</>}
              </span>
            </button>
          ))}
        </Reveal>
      ) : <p className="none">No companies yet. Add an application and its company will appear here.</p>}
    </section>
  );
}
