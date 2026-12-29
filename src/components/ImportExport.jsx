import { useEffect, useRef, useState } from "react";
import { exportJSON, importJSON } from "../lib/jobradar.js";

/** Bulk import of a JobRadar JSON export, and export of everything here. */
export default function ImportExport({ db, onImport, onClose }) {
  const dialog = useRef(null);
  const [text, setText] = useState("");
  const [state, setState] = useState(null); // { ok, message }

  useEffect(() => { if (!dialog.current.open) dialog.current.showModal(); }, []);
  const close = () => dialog.current.close();

  const run = () => {
    let parsed;
    try { parsed = JSON.parse(text); }
    catch { setState({ ok: false, message: "That is not valid JSON. Paste the export exactly as it was saved." }); return; }
    try {
      const merged = importJSON(db, parsed);
      onImport(merged);
      const r = merged.report;
      setState({ ok: true, message: `Import complete: ${r.applicationsAdded} application(s) added (${r.applicationsSkipped} duplicate(s) skipped), ${r.referralsAdded} referral(s) added, ${r.assessmentsAdded} deadline(s) added.` });
    } catch (err) {
      setState({ ok: false, message: err.message });
    }
  };

  const pickFile = async e => {
    const file = e.target.files?.[0];
    if (!file) return;
    try { setText(await file.text()); setState(null); }
    catch { setState({ ok: false, message: "That file could not be read." }); }
  };

  const download = () => {
    const blob = new Blob([JSON.stringify(exportJSON(db), null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `jobradar-export-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <dialog ref={dialog} aria-labelledby="ie-title" onClose={onClose}>
      <h2 id="ie-title">Import and export</h2>
      <div className="ie">
        <p className="quiet">Paste a JobRadar JSON export, or pick the file. Duplicates (company, role and date for an application; name, company and role for a referral) are skipped. A bare array of applications also works.</p>
        <label htmlFor="ie-file">Pick a file</label>
        <input id="ie-file" type="file" accept="application/json,.json" onChange={pickFile} />
        <label htmlFor="ie-text">Or paste the JSON</label>
        <textarea id="ie-text" rows={7} value={text} onChange={e => { setText(e.target.value); setState(null); }} placeholder='{ "applications": [ … ], "referrals": [ … ], "assessments": [ … ] }' />
        {state && <p role="status" className={state.ok ? "ie-ok" : "ie-bad"}>{state.message}</p>}
      </div>
      <div className="actions">
        <button className="btn line" type="button" onClick={download}>Export JSON</button>
        <button className="btn line" type="button" onClick={close}>Close</button>
        <button className="btn lamp" type="button" onClick={run} disabled={!text.trim()}>Import</button>
      </div>
    </dialog>
  );
}
