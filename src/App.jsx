import { useCallback, useLayoutEffect, useRef, useState } from "react";
import ApplicationForm from "./components/ApplicationForm.jsx";
import Applications from "./components/Applications.jsx";
import FollowUps from "./components/FollowUps.jsx";
import Hero from "./components/Hero.jsx";
import MyCompanies from "./components/MyCompanies.jsx";
import Picks from "./components/Picks.jsx";
import StatusMenu from "./components/StatusMenu.jsx";
import { NEXT, fromForm, fromPick, isSample, seed, withStatus } from "./lib/applications.js";
import { nice, plus } from "./lib/dates.js";
import { calm } from "./lib/motion.js";
import { toggleSkill } from "./lib/skills.js";
import { loadSkills, saveSkills } from "./lib/storage.js";
import { useApplications } from "./useApplications.js";

export default function App() {
  const { apps, commit, toast, undo } = useApplications();
  const [skills, setSkills] = useState(loadSkills);
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [company, setCompany] = useState(null); // { key, name } from Your companies
  const [popId, setPopId] = useState(null);
  const [form, setForm] = useState(null); // { id } while open; id is null when adding
  const focusPane = useRef(null);

  const byId = id => apps.find(a => a.id === id);
  const popApp = popId && byId(popId);

  // A window that changes floor is a new element, so focus follows it by id.
  useLayoutEffect(() => {
    if (!focusPane.current) return;
    document.querySelector(`#tower [data-id="${CSS.escape(focusPane.current)}"]`)?.focus({ preventScroll: true });
    focusPane.current = null;
  });

  const closePop = useCallback(refocus => {
    if (refocus) focusPane.current = popId;
    setPopId(null);
  }, [popId]);

  const moveTo = (id, status) => {
    const a = byId(id);
    if (!a || a.status === status) return;
    const n = NEXT[status];
    commit(apps.map(x => (x === a ? withStatus(a, status) : x)), `${a.company} moved to ${status}.` + (n ? ` Next step due ${nice(plus(n[0]))}.` : ""));
  };

  const saveForm = (values, old) => {
    const next = fromForm(values, old);
    if (old) return commit(apps.map(a => (a.id === old.id ? next : a)), `${next.company} updated.`);
    setQuery("");
    if (filter !== next.status) setFilter("All");
    commit([next, ...apps], `${next.company} added at ${next.status}.`);
  };

  const toggleSamples = () => {
    const samples = apps.some(isSample);
    setFilter("All");
    commit(samples ? apps.filter(a => !isSample(a)) : [...apps, ...seed()], samples ? "Sample applications cleared." : "Sample applications restored.");
  };

  const openAdd = () => { setPopId(null); setForm({ id: null }); };

  return (
    <>
      <header className="bar">
        <a className="brand" href="#top"><i className="pane mini" data-s="Offer" aria-hidden="true" /><span>AI Job Application Tracker dashboard</span></a>
        <button className="btn lamp" type="button" onClick={openAdd}>
          <svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M7 1v12M1 7h12" /></svg>
          <span>Add<span className="sr"> an application</span></span>
        </button>
      </header>

      <main>
        <Hero
          apps={apps} filter={filter} popId={popId} onMove={moveTo}
          onPane={id => (id && id === popId ? closePop(true) : setPopId(id))}
          onFloor={s => { setFilter(s); document.getElementById("applications").scrollIntoView({ behavior: calm ? "auto" : "smooth" }); }}
        />
        <FollowUps apps={apps} onDone={id => commit(apps.map(a => (a.id === id ? { ...a, due: "", action: "" } : a)), `Follow-up with ${byId(id).company} done.`)} />
        <MyCompanies
          apps={apps} activeKey={company?.key}
          onPick={g => { setCompany(g); if (g) { setFilter("All"); document.getElementById("applications").scrollIntoView({ behavior: calm ? "auto" : "smooth" }); } }}
        />
        <Applications
          apps={apps} filter={filter} query={query} company={company} onClearCompany={() => setCompany(null)}
          onFilter={setFilter} onQuery={setQuery}
          onEdit={id => setForm({ id })} onMove={moveTo} onSamples={toggleSamples}
        />
        <Picks
          apps={apps} skills={skills}
          onSkill={s => { const next = toggleSkill(skills, s); setSkills(next); saveSkills(next); }}
          onSave={(pick, pct) => commit([fromPick(pick, pct), ...apps], `${pick.company} added at Saved.`)}
        />
      </main>

      <footer>
        <div className="last">
          <h2>One more window tonight?</h2>
          <button className="btn lamp" type="button" onClick={openAdd}>Add an application</button>
        </div>
        <div className="legal"><p>&copy; {new Date().getFullYear()} AI Job Application Tracker dashboard</p><p>Saved in this browser, on this device. No login.</p></div>
      </footer>

      {popApp && (
        <StatusMenu
          app={popApp} onClose={closePop}
          onMove={(id, s) => { closePop(true); moveTo(id, s); }}
          onEdit={id => { closePop(true); setForm({ id }); }}
        />
      )}
      {form && (
        <ApplicationForm
          apps={apps}
          app={form.id ? byId(form.id) : undefined} startStatus={filter === "All" ? "Applied" : filter} mySkills={skills}
          onSave={saveForm} onClose={() => setForm(null)}
          onRemove={a => commit(apps.filter(x => x.id !== a.id), `${a.company} removed.`)}
        />
      )}
      <div className="toast" hidden={!toast}><span role="status">{toast?.message}</span><button type="button" onClick={undo}>Undo</button></div>
    </>
  );
}
