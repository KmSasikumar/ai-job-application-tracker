import { STAGES, isSample, visible } from "../lib/applications.js";
import { companyKey } from "../lib/companies.js";
import { nice } from "../lib/dates.js";
import Reveal from "./Reveal.jsx";
import walkPhoto from "../../assets/student-walking-home-evening.jpg";

function Row({ app: a, onEdit, onMove }) {
  const blank = a.match === "" || a.match == null;
  return (
    <tr>
      <td><button className="co" type="button" title="Edit details" onClick={() => onEdit(a.id)}><i className="pane mini" data-s={a.status} aria-hidden="true" /><span>{a.company}</span></button></td>
      <td>{a.role}</td>
      <td className="quiet">{a.location || "Not set"}</td>
      <td className="quiet">{a.applied ? nice(a.applied) : "Not yet"}</td>
      <td>
        <select className="status" aria-label={`Status for ${a.company}`} value={a.status} onChange={e => onMove(a.id, e.target.value)}>
          {STAGES.map(s => <option key={s}>{s}</option>)}
        </select>
      </td>
      <td><div className="score"><span>{blank ? "Not set" : a.match + "%"}</span>{!blank && <i className="meter" aria-hidden="true" style={{ "--m": a.match + "%" }} />}</div></td>
    </tr>
  );
}

export default function Applications({ apps, filter, query, company, onClearCompany, onFilter, onQuery, onEdit, onMove, onSamples }) {
  const list = visible(apps, filter, query).filter(a => !company || companyKey(a.company) === company.key);
  const samples = apps.some(isSample);
  const empty = !apps.length
    ? "The building is empty. Add the first role you have your eye on and its window will appear."
    : query.trim() ? "No application matches that search. Try a company, role or city, or choose All."
    : `Nothing is at ${filter} right now. Choose All to see the rest.`;
  return (
    <section className="apps" id="applications" aria-labelledby="apps-title">
      <Reveal className="apps-head">
        <h2 id="apps-title">Applications</h2>
        <div className="search" role="search">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="8" cy="8" r="5.500" /><path d="M12.200 12.200L16 16" /></svg>
          <label className="sr" htmlFor="q">Search applications</label>
          <input id="q" type="search" placeholder="Company, role or city" autoComplete="off" value={query} onChange={e => onQuery(e.target.value)} />
        </div>
      </Reveal>
      <Reveal className="filters" role="group" aria-label="Filter by status" delay=".08s">
        {["All", ...STAGES].map(s => <button key={s} type="button" aria-pressed={filter === s} onClick={() => onFilter(s)}>{s}</button>)}
        {company && <button type="button" aria-pressed="true" onClick={onClearCompany}>{company.name} ×</button>}
        <p aria-live="polite">{list.length === 1 ? "1 application" : `${list.length} applications`}</p>
      </Reveal>
      <Reveal delay=".16s">
        {list.length ? (
          <table>
            <thead><tr>{["Company", "Role", "Location", "Applied", "Status", "Match score"].map(h => <th scope="col" key={h}>{h}</th>)}</tr></thead>
            <tbody>{list.map(a => <Row key={a.id} app={a} onEdit={onEdit} onMove={onMove} />)}</tbody>
          </table>
        ) : <p className="none">{empty}</p>}
      </Reveal>
      <Reveal className="yours">
        <figure><img src={walkPhoto} alt="A recent graduate with a canvas backpack walking past softly lit shopfronts in an Indian city at blue hour, seen from behind, shallow depth of field, 35mm lens at shoulder height, relaxed and optimistic mood" data-image-type="card" loading="lazy" decoding="async" /></figure>
        <p>{samples ? "These are sample applications, so you can see how it works. Clear them when you are ready to track your own." : "Want to see the building with its lights on? Bring the sample applications back alongside your own."}</p>
        <button className="btn line" type="button" onClick={onSamples}>{samples ? "Clear samples" : "Restore samples"}</button>
      </Reveal>
    </section>
  );
}
