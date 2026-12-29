import { isLate } from "../lib/applications.js";
import { whenText } from "../lib/dates.js";
import Reveal from "./Reveal.jsx";
import lampPhoto from "../../assets/desk-lamp-evening-notebook.jpg";

function DueList({ list, empty, onDone }) {
  if (!list.length) return <p className="clear">{empty}</p>;
  return (
    <ul>
      {list.map(a => (
        <li className="due-item" key={a.id}>
          <div><b>{a.company}</b><p>{a.action || "Follow up"}</p><span className="when">{whenText(a.due)}</span></div>
          <button className="tick" type="button" title="Mark done" aria-label={`Mark done: ${a.company}`} onClick={() => onDone(a.id)}>
            <svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 8.500l3.200 3.200L13 4.800" /></svg>
          </button>
        </li>
      ))}
    </ul>
  );
}

export default function FollowUps({ apps, onDone }) {
  const due = apps.filter(a => a.due).sort((a, b) => a.due.localeCompare(b.due));
  const late = due.filter(isLate), soon = due.filter(a => !isLate(a));
  const date = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  return (
    <section className="follow" id="followups" aria-labelledby="follow-title">
      <Reveal className="follow-intro">
        <h2 id="follow-title">Follow-ups Due</h2>
        <p className="quiet">Today is {date}. A short, polite note is enough. Tick each one off as you send it.</p>
        <div className="lamp-photo"><img src={lampPhoto} alt="A young person's hand holding a pen over a blank open notebook on a small wooden desk, single warm brass lamp, dark blue evening window behind, 50mm lens from the side at desk height, quiet and focused mood" data-image-type="card" loading="lazy" decoding="async" /></div>
      </Reveal>
      <Reveal className="overdue glass" delay=".1s">
        <h3>Overdue <span>{late.length}</span></h3>
        <DueList list={late} onDone={onDone} empty="Nothing is late. Good place to be." />
      </Reveal>
      <Reveal className="upcoming" delay=".2s">
        <h3>Upcoming <span>{soon.length}</span></h3>
        <DueList list={soon} onDone={onDone} empty="Nothing planned. Give an application a follow-up date and it will wait here." />
      </Reveal>
    </section>
  );
}
