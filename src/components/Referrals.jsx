import { useMemo, useState } from "react";
import { normalizeReferral, referralKey } from "../lib/jobradar.js";

const EMPTY = {
  name: "",
  company: "",
  role: "",
  stage: "Contacted",
  dateLastContact: "",
  email: "",
  phone: "",
  linkedin: "",
  notes: "",
};

function normalized(list) {
  const source = Array.isArray(list) ? list : [];
  return source.map(item => normalizeReferral(item));
}

export function Referrals({ referrals = [], items = [], apps = [], onChange, onSave, onEdit, onDelete } = {}) {
  const source = referrals.length ? referrals : items.length ? items : apps;
  const list = useMemo(() => normalized(source), [source]);
  const [form, setForm] = useState(EMPTY);
  const [open, setOpen] = useState(false);

  const update = field => event => {
    const value = event?.target ? event.target.value : event;
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const submit = event => {
    event?.preventDefault?.();
    const entry = normalizeReferral(form);
    if (typeof onSave === "function") onSave(entry);
    else if (typeof onChange === "function") onChange([entry, ...list]);
    setForm(EMPTY);
    setOpen(false);
  };

  const remove = entry => {
    if (typeof onDelete === "function") onDelete(entry);
    else if (typeof onChange === "function") onChange(list.filter(x => referralKey(x) !== referralKey(entry)));
  };

  return (
    <section className="referrals" aria-label="Referrals">
      <header className="referrals-head">
        <h2>Referrals</h2>
        <button className="btn" type="button" onClick={() => setOpen(v => !v)}>
          {open ? "Close" : "Add referral"}
        </button>
      </header>

      {open && (
        <form className="referrals-form" onSubmit={submit}>
          <label>
            <span>Name</span>
            <input value={form.name} onChange={update("name")} placeholder="Contact name" />
          </label>
          <label>
            <span>Company</span>
            <input value={form.company} onChange={update("company")} placeholder="Company" />
          </label>
          <label>
            <span>Role</span>
            <input value={form.role} onChange={update("role")} placeholder="Role" />
          </label>
          <label>
            <span>Stage</span>
            <input value={form.stage} onChange={update("stage")} placeholder="Contacted" />
          </label>
          <label>
            <span>Last contact</span>
            <input type="date" value={form.dateLastContact} onChange={update("dateLastContact")} />
          </label>
          <button className="btn lamp" type="submit">Save referral</button>
        </form>
      )}

      {list.length === 0 ? (
        <p className="referrals-empty">No referral contacts yet.</p>
      ) : (
        <ul className="referrals-list">
          {list.map(entry => (
            <li key={referralKey(entry)}>
              <div>
                <strong>{entry.name || entry.company || "Referral contact"}</strong>
                {entry.company && entry.name ? <span> · {entry.company}</span> : null}
                {entry.role ? <span> · {entry.role}</span> : null}
              </div>
              <div className="referrals-meta">
                {entry.stage ? <span>{entry.stage}</span> : null}
                {entry.dateLastContact ? <span>{entry.dateLastContact}</span> : null}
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

export { Referrals as ReferralTracker, Referrals as ReferralContacts };
export default Referrals;
