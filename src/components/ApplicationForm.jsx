import { useEffect, useRef, useState } from "react";
import { STAGES } from "../lib/applications.js";
import { findDuplicate, roleNote } from "../lib/companies.js";
import { today } from "../lib/dates.js";
import { parseSkills, score } from "../lib/skills.js";

const TIP = "Separate with commas. The match score fills in from your own skills.";

/** Add or edit one application. Mounted only while it is open. */
export default function ApplicationForm({ apps = [], app, startStatus, mySkills, onSave, onRemove, onClose }) {
  const dialog = useRef(null);
  const [v, setV] = useState(() => ({
    company: app?.company || "", role: app?.role || "", location: app?.location || "",
    status: app?.status || startStatus, skills: "", match: app?.match == null ? "" : String(app.match),
    applied: app ? app.applied || (app.status === "Saved" ? "" : today()) : today(),
    due: app?.due || "", action: app?.action || ""
  }));

  useEffect(() => { if (!dialog.current.open) dialog.current.showModal(); }, []);
  // Closing the dialog itself hands focus back; its close event unmounts it.
  const close = () => dialog.current.close();

  const field = name => ({
    id: "f-" + name, name, value: v[name],
    onChange: e => { e.target.setCustomValidity(""); const value = e.target.value; if (name === "company" || name === "role") setConfirmDup(false); setV(o => ({ ...o, [name]: value })); }
  });

  const [confirmDup, setConfirmDup] = useState(false);
  const dup = findDuplicate(apps, v, app?.id);
  const note = roleNote(apps, v, app?.id);

  const wanted = parseSkills(v.skills), r = score(mySkills, wanted);
  const help = !wanted.length ? TIP
    : `You have ${wanted.length - r.lack.length} of ${wanted.length}.` + (r.lack.length ? ` To learn: ${r.lack.join(", ")}.` : " A full match.");

  const submit = e => {
    e.preventDefault();
    for (const k of ["company", "role"]) if (!v[k].trim()) {
      const input = e.currentTarget.elements[k];
      input.setCustomValidity("Please fill this in."); input.reportValidity();
      return;
    }
    if (dup && !confirmDup) { setConfirmDup(true); return; }
    close(); onSave(v, app);
  };

  return (
    <dialog ref={dialog} aria-labelledby="form-title" onClose={onClose}>
      <form onSubmit={submit}>
        <h2 id="form-title">{app ? "Edit application" : "Add an application"}</h2>
        <div className="fields">
          <div><label htmlFor="f-company">Company</label><input {...field("company")} required maxLength={60} /></div>
          <div><label htmlFor="f-role">Role</label><input {...field("role")} required maxLength={80} placeholder="Junior React Developer" /></div>
          <div><label htmlFor="f-location">Location</label><input {...field("location")} maxLength={60} placeholder="City or Remote" /></div>
          <div><label htmlFor="f-status">Status</label>
            <select {...field("status")} onChange={e => { const status = e.target.value; setV(o => ({ ...o, status, applied: status === "Saved" ? o.applied : o.applied || today() })); }}>
              {STAGES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="wide"><label htmlFor="f-skills">Skills in the listing</label>
            <input {...field("skills")} placeholder="React, TypeScript, Docker" aria-describedby="skill-help" onChange={e => {
              const skills = e.target.value, list = parseSkills(skills);
              setV(o => ({ ...o, skills, match: list.length ? String(score(mySkills, list).pct) : o.match }));
            }} />
            <small id="skill-help">{help}</small>
          </div>
          <div><label htmlFor="f-match">Match score, %</label><input {...field("match")} type="number" min="0" max="100" inputMode="numeric" /></div>
          {v.status !== "Saved" && <div><label htmlFor="f-applied">Applied date</label><input {...field("applied")} type="date" /></div>}
          <div><label htmlFor="f-due">Follow-up date</label><input {...field("due")} type="date" /></div>
          <div><label htmlFor="f-action">Next action</label><input {...field("action")} maxLength={90} placeholder="Email the recruiter" /></div>
          {!app && <small className="wide">Leave the follow-up date blank and one is suggested for the status you chose.</small>}
          {dup && (
            <p className="wide dup-warn" role="alert">
              You already track <b>{dup.role}</b> at <b>{dup.company}</b> ({dup.status}
              {dup.applied ? `, applied ${dup.applied}` : ""}). Change the company or role,
              or press “{confirmDup ? "Save anyway" : app ? "Save changes" : "Add application"}” again to keep both.
            </p>
          )}
          {!dup && note && <small className="wide">{note} — a different role, so it saves as its own application.</small>}
        </div>
        <div className="actions">
          {app && <button className="btn line" id="remove" type="button" onClick={() => { close(); onRemove(app); }}>Remove</button>}
          <button className="btn line" type="button" onClick={close}>Cancel</button>
          <button className="btn lamp" type="submit">{dup && confirmDup ? "Save anyway" : app ? "Save changes" : "Add application"}</button>
        </div>
      </form>
    </dialog>
  );
}
