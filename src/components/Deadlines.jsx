import { useEffect, useRef, useState } from "react";
import { ASSESSMENT_TYPES, evalDeadline } from "../lib/jobradar.js";
import Reveal from "./Reveal.jsx";

function DeadlineForm({ item, apps, onSave, onRemove, onClose }) {
  const dialog = useRef(null);
  const [v, setV] = useState(() => ({
    title: item?.title || "", company: item?.company || "", role: item?.role || "",
    type: item?.type || "Assessment", deadline: item?.deadline || "", link: item?.link || "",
    applicationId: item?.applicationId || "", notes: item?.notes || ""
  }));
  useEffect(() => { if (!dialog.current.open) dialog.current.showModal(); }, []);
  const close = () => dialog.current.close();
  const field = name => ({ id: "d-" + name, name, value: v[name], onChange: e => { e.target.setCustomValidity(""); const value = e.target.value; setV(o => ({ ...o, [name]: value })); } });

  const submit = e => {
    e.preventDefault();
    for (const k of ["title", "company", "deadline"]) if (!v[k].trim()) {
      const input = e.currentTarget.elements[k];
      input.setCustomValidity("Please fill this in."); input.reportValidity(); return;
    }
    close(); onSave(v, item);
  };

  return (
    <dialog ref={dialog} aria-labelledby="dead-title" onClose={onClose}>
      <form onSubmit={submit}>
        <h2 id="dead-title">{item ? "Edit deadline" : "Add a deadline"}</h2>
        <div className="fields">
          <div><label htmlFor="d-title">Title</label><input {...field("title")} required maxLength={80} placeholder="Online assessment round 1" /></div>
          <div><label htmlFor="d-company">Company</label><input {...field("company")} required maxLength={60} /></div>
          <div><label htmlFor="d-type">Type</label><select {...field("type")}>{ASSESSMENT_TYPES.map(t => <option key={t}>{t}</option>)}</select></div>
          <div><label htmlFor="d-deadline">Due</label><input {...field("deadline")} type="datetime-local" required /></div>
          <div><label htmlFor="d-role">Role</label><input {...field("role")} maxLength={80} /></div>
          <div><label htmlFor="d-link">Link</label><input {...field("link")} type="url" maxLength={300} placeholder="https://" /></div>
          <div className="wide"><label htmlFor="d-applicationId">Attach to an application</label>
            <select {...field("applicationId")}>
              <option value="">Standalone</option>
              {apps.filter(a => !a.id.startsWith("sample-")).map(a => <option key={a.id} value={a.id}>{a.company} — {a.role}</option>)}
            </select>
          </div>
        </div>
        <div className="actions">
          {item && <button className="btn line" id="remove" type="button" onClick={() => { close(); onRemove(item); }}>Remove</button>}
          <button className="btn line" type="button" onClick={close}>Cancel</button>
          <button className="btn lamp" type="submit">{item ? "Save changes" : "Add deadline"}</button>
        </div>
      </form>
    </dialog>
  );
}

export default function Deadlines({ assessments, apps, onSave, onDone, onRemove }) {
  const [form, setForm] = useState(null);
  const item = form?.id ? assessments.find(s => s.id === form.id) : undefined;
  const companyOf = id => apps.find(a => a.id === id)?.company;

  const rows = assessments
    .map(s => ({ s, e: evalDeadline(s.deadline) }))
    .sort((a, b) => {
      if (a.s.done !== b.s.done) return a.s.done ? 1 : -1;
      return (a.e ? a.e.deadlineMs : Infinity) - (b.e ? b.e.deadlineMs : Infinity);
    });
  const open = rows.filter(r => !r.s.done), over = open.filter(r => r.e?.isOverdue).length;

  return (
    <section className="deads" id="deadlines" aria-labelledby="deads-title">
      <Reveal className="deads-head">
        <h2 id="deads-title">Deadlines</h2>
        <p className="quiet">{assessments.length ? `${open.length} open${over ? ` · ${over} overdue` : ""}` : "Assessments, take-homes and interview slots."}</p>
        <button className="btn lamp" type="button" onClick={() => setForm({ id: null })}>Add a deadline</button>
      </Reveal>
      {rows.length ? (
        <Reveal className="dead-list" delay=".1s">
          {rows.map(({ s, e }) => (
            <article className={`due-item dead-item${s.done ? " is-done" : ""}`} key={s.id}>
              <div>
                <b>{s.title}</b>
                <p className="quiet">{s.company}{s.role ? ` · ${s.role}` : ""}{companyOf(s.applicationId) ? ` · with your application at ${companyOf(s.applicationId)}` : ""}</p>
                <span className={`when${e?.isOverdue && !s.done ? " late-text" : ""}`}>
                  {s.type}{e ? ` · ${e.readable}` : ""}{!s.done && e ? ` · ${e.badgeText}` : ""}
                </span>
                {s.link && <a className="dead-link" href={s.link} target="_blank" rel="noreferrer">{s.title}</a>}
              </div>
              <div className="dead-actions">
                <button className="tick" type="button" title={s.done ? "Reopen" : "Mark done"} aria-label={`${s.done ? "Reopen" : "Mark done"}: ${s.title}`} onClick={() => onDone(s.id)}>
                  {s.done
                    ? <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M3 8h10" /></svg>
                    : <svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 8.500l3.200 3.200L13 4.800" /></svg>}
                </button>
                <button className="btn line" type="button" onClick={() => setForm({ id: s.id })}>Edit</button>
              </div>
            </article>
          ))}
        </Reveal>
      ) : <p className="none">Nothing due. Add a take-home or an interview slot and it will count down here.</p>}
      {form && (
        <DeadlineForm
          item={item} apps={apps}
          onSave={(values, old) => { setForm(null); onSave(values, old); }}
          onRemove={s => { setForm(null); onRemove(s); }}
          onClose={() => setForm(null)}
        />
      )}
    </section>
  );
}
