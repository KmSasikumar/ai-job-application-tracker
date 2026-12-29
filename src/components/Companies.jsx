import { useMemo, useState } from "react";
import directory from "../data/companies.json";
import Reveal from "./Reveal.jsx";

const PAGE = 48;

/** The city company directory JobRadar ships, bundled as a static asset. */
export default function Companies({ onAdd }) {
  const [city, setCity] = useState(directory.cities[0]?.slug || "");
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(PAGE);

  const picked = directory.cities.find(c => c.slug === city) || directory.cities[0];
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = picked ? picked.companies : [];
    const hit = q ? list.filter(c => c[0].toLowerCase().includes(q)) : list;
    return hit.map(([name, website, careersUrl, ats]) => ({ name, website, careersUrl, ats }));
  }, [picked, query]);

  const total = directory.cities.reduce((n, c) => n + c.companies.length, 0);

  return (
    <section className="companies" id="companies" aria-labelledby="companies-title">
      <Reveal className="companies-head">
        <h2 id="companies-title">Companies</h2>
        <p className="quiet">{total.toLocaleString("en-IN")} companies across {directory.cities.length} Indian cities, from JobRadar's directory. Updated {directory.updatedAt}.</p>
      </Reveal>
      <Reveal className="refine" delay=".08s">
        <label><span className="sr">City</span>
          <select value={city} onChange={e => { setCity(e.target.value); setShown(PAGE); }}>
            {directory.cities.map(c => <option key={c.slug} value={c.slug}>{c.city} ({c.companies.length})</option>)}
          </select>
        </label>
        <div className="search" role="search">
          <label className="sr" htmlFor="cq">Search companies</label>
          <input id="cq" type="search" placeholder="Company name" value={query} onChange={e => { setQuery(e.target.value); setShown(PAGE); }} />
        </div>
        <p className="quiet">{rows.length === 1 ? "1 company" : `${rows.length} companies`}</p>
      </Reveal>
      {rows.length ? (
        <Reveal className="company-grid" delay=".12s">
          {rows.slice(0, shown).map(c => (
            <article className="company-card glass" key={c.name}>
              <b>{c.name}</b>
              <p className="quiet">{picked.city}{c.ats ? ` · ${c.ats}` : ""}</p>
              <div className="ref-actions">
                {c.website && <a className="btn line" href={`https://${c.website.replace(/^https?:\/\//, "")}`} target="_blank" rel="noreferrer">Website</a>}
                {c.careersUrl && <a className="btn line" href={c.careersUrl} target="_blank" rel="noreferrer">Careers</a>}
                <button className="btn line" type="button" onClick={() => onAdd({ company: c.name, location: picked.city, link: c.careersUrl || (c.website ? `https://${c.website.replace(/^https?:\/\//, "")}` : "") })}>Track</button>
              </div>
            </article>
          ))}
        </Reveal>
      ) : <p className="none">No company matches that name in {picked?.city || "this city"}.</p>}
      {rows.length > shown && (
        <p className="more"><button className="btn line" type="button" onClick={() => setShown(n => n + PAGE)}>Show more ({rows.length - shown} left)</button></p>
      )}
    </section>
  );
}
