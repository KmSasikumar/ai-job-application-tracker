import { useMemo, useState } from "react";
import { normalizeAssessment, assessmentKey } from "../lib/jobradar.js";

const EMPTY = {
  title: "",
  company: "",
  type: "Coding",
  deadline: "",
  notes: "",
};

function normalized(list) {
  const source = Array.isArray(list) ? list : [];
  return source.map(item => normalizeAssessment(item));
}

export function Assessments({ assessments = [], items = [], apps = [], onChange, onSave, onEdit, onDelete } = {}) {
  const source = assessments.length ? assessments : items.length ? items : apps;
  const list = useMemo(() => normalized(source), [source]);
  const [form, setForm] = useState(EMPTY);
  const [open, setOpen] = useState(false);

  const update = field => event => {
    const value = event?.target ? event.target.value : event;
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const submit = event => {
    event?.preventDefault?.();
    const entry = normalizeAssessment(form);
    if (typeof onSave === "function") onSave(entry);
    else if (typeof onChange === "function") onChange([entry, ...list]);
    setForm(EMPTY);
    setOpen(false);
  };

  const remove = entry => {
    if (typeof onDelete === "function") onDelete(entry);
    else if (typeof onChange === "function") onChange(list.filter(x => assessmentKey(x) !== assessmentKey(entry)));
  };

  return (
    <section className="assessments" aria-label="Assessments">
      <header className="assessments-head">
        <h2>Assessments</h2>
        <button className="btn" type="button" onClick={() => setOpen(v => !v)}>
          {open ? "Close" : "Add assessment"}
        </button>
      </header>

      {open && (
        <form className="assessments-form" onSubmit={submit}>
          <label>
            <span>Title</span>
            <input value={form.title} onChange={update("title")} placeholder="Assessment title" />
          </label>
          <label>
            <span>Company</span>
            <input value={form.company} onChange={update("company")} placeholder="Company" />
          </label>
          <label>
            <span>Type</span>
            <input value={form.type} onChange={update("type")} placeholder="Coding" />
          </label>
          <label>
            <span>Deadline</span>
            <input type="date" value={form.deadline} onChange={update("deadline")} />
          </label>
          <button className="btn lamp" type="submit">Save assessment</button>
        </form>
      )}

      {list.length === 0 ? (
        <p className="assessments-empty">No assessments yet.</p>
      ) : (
        <ul className="assessments-list">
          {list.map(entry => (
            <li key={assessmentKey(entry)}>
              <div>
                <strong>{entry.title || "Assessment"}</strong>
                {entry.company ? <span> · {entry.company}</span> : null}
              </div>
              <div className="assessments-meta">
                {entry.type ? <span>{entry.type}</span> : null}
                {entry.deadline ? <span>{entry.deadline}</span> : null}
                {typeof onEdit === "function" && (
                  <button className="btn" type="button" onClick={() => onEdit(entry)}>Edit</button>
                )}
                <button className="btn" type="button" onClick={() => remove(entry)}>Remove</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export { Assessments as AssessmentsPanel, Assessments as AssessmentList };
export default Assessments;
