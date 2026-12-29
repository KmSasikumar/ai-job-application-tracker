import { SAMPLES_WRITTEN_ON, SAMPLE_APPLICATIONS } from "../data.js";
import { gap, plus, shift, today } from "./dates.js";

export const STAGES = ["Saved", "Applied", "Screening", "Interview", "Offer", "Rejected"];
/** Top of the building to the bottom. */
export const FLOORS = ["Offer", "Interview", "Screening", "Applied", "Saved", "Rejected"];
/** The follow-up suggested on reaching a status: [days from now, action]. */
export const NEXT = {
  Saved: [2, "Finish and send the application"],
  Applied: [7, "Check in with the recruiter"],
  Screening: [2, "Prepare for the screening call"],
  Interview: [1, "Confirm the interview time"],
  Offer: [3, "Reply to the offer"],
  Rejected: null
};

export const uid = () => "a" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export const isSample = a => a.id.startsWith("sample-");
export const isLate = a => !!a.due && gap(a.due) < 0;
export const initials = name => {
  const w = name.trim().split(/\s+/);
  return w.length > 1 ? (w[0][0] + w[1][0]).toUpperCase() : name.trim().slice(0, 2);
};

const nextStep = status => {
  const n = NEXT[status];
  return n ? { due: plus(n[0]), action: n[1] } : { due: "", action: "" };
};

export function seed() {
  const move = SAMPLES_WRITTEN_ON ? -gap(SAMPLES_WRITTEN_ON) : 0;
  const fix = s => (s ? shift(s, move) : "");
  return SAMPLE_APPLICATIONS.map((a, i) => ({ ...a, id: "sample-" + i, applied: fix(a.applied), due: fix(a.due) }));
}

export function stats(apps) {
  const n = s => apps.filter(a => a.status === s).length;
  const sent = apps.length - n("Saved");
  const replies = sent - n("Applied");
  return {
    total: apps.length, interviews: n("Interview"), offers: n("Offer"),
    rate: (sent ? Math.round(replies / sent * 100) : 0) + "%",
    late: apps.filter(isLate).length
  };
}

/** Newest first; saved roles, which have no applied date, come last. */
export function visible(apps, filter, query) {
  const q = query.trim().toLowerCase();
  return apps
    .filter(a => (filter === "All" || a.status === filter) && [a.company, a.role, a.location].join(" ").toLowerCase().includes(q))
    .sort((a, b) => (b.applied || "0").localeCompare(a.applied || "0"));
}

export function withStatus(app, status) {
  return { ...app, status, applied: status === "Saved" ? "" : app.applied || today(), ...nextStep(status) };
}

/** The optional JobRadar fields, copied off the form when it has them. */
const EXTRA = ["workType", "platform", "priority", "salary", "link", "applicationLink", "notes", "prepNotes", "nextStepType", "nextStepDatetime", "nextStepLink"];

/** Form values ready to store. `old` is the application being edited, if any. */
export function fromForm(values, old) {
  const v = {};
  for (const k of ["company", "role", "location", "status", "applied", "due", "action"]) v[k] = String(values[k] ?? "").trim();
  for (const k of EXTRA) if (values[k] !== undefined) v[k] = String(values[k] ?? "").trim();
  v.match = values.match === "" || values.match == null ? "" : Math.round(Number(values.match));
  if (v.status === "Saved") v.applied = "";
  if (values.nextStepDone !== undefined) {
    v.nextStepDone = Boolean(values.nextStepDone);
    if (!v.nextStepDone) v.nextStepCompletedAt = null;
  }
  if (old) {
    const untouched = (old.due || "") === v.due && (old.action || "") === v.action;
    if (old.status !== v.status && untouched) Object.assign(v, nextStep(v.status));
    // A step ticked done joins the history once, the first time it is saved.
    if (v.nextStepDone && !old.nextStepDone && v.nextStepType) {
      v.completedSteps = [...(old.completedSteps || []), { type: v.nextStepType, completedAt: Date.now() }];
      v.nextStepCompletedAt = Date.now();
    }
    const next = { ...old, ...v };
    if (next.nextStepType && !next.nextStepDatetime) next.nextStepDatetime = "";
    return next;
  }
  if (!v.due && NEXT[v.status]) {
    const n = nextStep(v.status);
    v.due = n.due; v.action = v.action || n.action;
  }
  const fresh = { ...v, id: uid() };
  if (fresh.nextStepDone && fresh.nextStepType) {
    fresh.completedSteps = [{ type: fresh.nextStepType, completedAt: Date.now() }];
    fresh.nextStepCompletedAt = Date.now();
  }
  return fresh;
}

export function fromPick(pick, match) {
  return { id: uid(), pick: pick.id, company: pick.company, role: pick.role, location: pick.location, applied: "", status: "Saved", match, ...nextStep("Saved") };
}
