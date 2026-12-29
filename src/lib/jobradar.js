// JobRadar's data rules, ported to the browser so this site's lists behave the
// same way: the same field defaults, the same duplicate keys, the same deadline
// wording and the same weekly numbers. Everything here is pure (no DOM, no
// storage) so it can be tested with `node --test`.
import { gap, today } from "./dates.js";

export const WORK_TYPES = ["On-site", "Hybrid", "Remote"];
export const PLATFORMS = ["Naukri", "Indeed", "LinkedIn", "Referral", "Company site", "Instahyre", "Wellfound", "Internshala", "Hirist", "foundit", "Other"];
export const REFERRAL_STAGES = ["Invited", "Accepted", "Referred", "HR Contacted", "Closed"];
export const ASSESSMENT_TYPES = ["Assessment", "Take-home", "Interview", "Follow-up"];
export const PRIORITIES = ["high", "normal", "minor"];

/** The prep-note snippets JobRadar offers in its application form. */
export const PREP_SNIPPETS = {
  react: "• React Prep: Virtual DOM reconciliation, useEffect cleanup, useMemo/useCallback, Redux Toolkit / Context API, JWT auth flow in SPA.",
  django: "• Django Prep: Django ORM select_related vs prefetch_related, DRF serializers & ViewSets, middleware lifecycle, migrations & PostgreSQL indexing.",
  node: "• Node.js Prep: Event loop phases, Promises/async-await error handling, Express middleware chain, REST API rate limiting & CORS.",
  dsa: "• Coding / OA Prep: Sliding window, two pointers, hash maps, BFS/DFS graph traversal, SQL joins & window functions.",
  questions: "• Questions for Panel: What does the first 90-day onboarding roadmap look like for a fresher full-stack engineer on your team?"
};

const str = v => (v === null || v === undefined ? "" : String(v)).trim();
const flat = v => str(v).toLowerCase().replace(/\s+/g, " ");
const daysSince = dateStr => (dateStr ? -gap(str(dateStr).slice(0, 10)) : 0);

const stableId = (prefix, key) => {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) | 0;
  return prefix + "-" + Math.abs(h).toString(36);
};

/** Fill in the fields older saved rows do not have, so nothing breaks. */
export function padApplication(raw) {
  const a = raw || {};
  const platform = PLATFORMS.includes(str(a.platform || a.source)) ? str(a.platform || a.source) : str(a.platform || a.source) || "";
  const workType = WORK_TYPES.includes(str(a.workType)) ? str(a.workType) : "";
  const nextStepType = ASSESSMENT_TYPES.includes(str(a.nextStepType)) ? str(a.nextStepType) : "";
  const priority = PRIORITIES.includes(str(a.priority).toLowerCase()) ? str(a.priority).toLowerCase() : "normal";
  return {
    ...a,
    company: str(a.company),
    role: str(a.role),
    location: str(a.location),
    status: str(a.status) || "Applied",
    applied: str(a.applied || a.dateApplied || a.date),
    due: str(a.due),
    action: str(a.action),
    workType,
    platform,
    priority,
    salary: str(a.salary),
    link: str(a.link),
    applicationLink: str(a.applicationLink || a.link),
    notes: str(a.notes),
    prepNotes: str(a.prepNotes),
    nextStepType,
    nextStepDatetime: nextStepType ? str(a.nextStepDatetime) : "",
    nextStepLink: nextStepType ? str(a.nextStepLink) : "",
    nextStepDone: nextStepType ? Boolean(a.nextStepDone) : false,
    nextStepCompletedAt: a.nextStepCompletedAt || null,
    completedSteps: Array.isArray(a.completedSteps) ? a.completedSteps : [],
    createdAt: Number(a.createdAt) || Date.now()
  };
}

export function normalizeReferral(raw) {
  const r = raw || {};
  const stage = REFERRAL_STAGES.includes(str(r.stage || r.status)) ? str(r.stage || r.status) : "Invited";
  const dateLastContact = /^\d{4}-\d{2}-\d{2}$/.test(str(r.dateLastContact || r.date)) ? str(r.dateLastContact || r.date) : today();
  const base = { name: str(r.name) || "Unnamed Contact", company: str(r.company) || "Unnamed Company", role: str(r.role) };
  return {
    ...r,
    id: str(r.id) || stableId("ref", `${flat(base.name)}||${flat(base.company)}||${flat(base.role)}`),
    name: base.name,
    company: base.company,
    role: base.role,
    stage,
    status: stage,
    dateLastContact,
    contactLink: str(r.contactLink || r.link),
    notes: str(r.notes),
    createdAt: Number(r.createdAt) || Date.now()
  };
}

export function normalizeAssessment(raw) {
  const s = raw || {};
  const type = ASSESSMENT_TYPES.includes(str(s.type)) ? str(s.type) : "Assessment";
  const title = str(s.title) || `${type} Round`;
  const company = str(s.company) || "Unnamed Company";
  const deadline = str(s.deadline);
  return {
    ...s,
    id: str(s.id) || stableId("asmt", `${flat(title)}||${flat(company)}||${deadline}`),
    title,
    company,
    role: str(s.role),
    deadline,
    type,
    link: str(s.link),
    done: Boolean(s.done),
    completedAt: s.completedAt || null,
    applicationId: s.applicationId ? String(s.applicationId) : undefined,
    notes: str(s.notes),
    createdAt: Number(s.createdAt) || Date.now()
  };
}

/** Duplicate keys, exactly as JobRadar builds them (lowercased, spaces collapsed). */
export const appKey = a => {
  const app = a || {};
  return `${flat(app.company)}||${flat(app.role)}||${str(app.applied || app.dateApplied || app.date)}`;
};
export const referralKey = r => `${flat(r?.name)}||${flat(r?.company)}||${flat(r?.role)}`;
export const assessmentKey = s => `${flat(s?.title)}||${flat(s?.company)}||${str(s?.deadline)}`;

/** A referral that has gone quiet for 3+ days and is still open. */
export const needsNudge = ref => {
  if (!ref) return false;
  const stage = str(ref.stage || ref.status);
  if (stage === "Closed" || stage === "HR Contacted") return false;
  return daysSince(ref.dateLastContact) >= 3;
};

const parseLocal = v => {
  const t = str(v);
  if (!t) return null;
  const m = t.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4] || 0), Number(m[5] || 0)).getTime();
};

const time12 = ms => new Date(ms).toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit", hour12: true }).replace(/\s/g, " ").toUpperCase();

/** "OVERDUE 2d", "TODAY 6:00 PM · in 3h 20m", "in 2d 4h" — JobRadar's wording. */
export function evalDeadline(datetimeStr, nowMs = Date.now()) {
  const deadlineMs = parseLocal(datetimeStr);
  if (deadlineMs === null) return null;
  const now = new Date(nowMs), d = new Date(deadlineMs);
  const isToday = d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
  const readable = d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) + ", " + time12(deadlineMs);
  const diff = deadlineMs - nowMs;

  if (diff <= 0) {
    const mins = Math.max(1, Math.floor(Math.abs(diff) / 60000));
    const days = Math.floor(mins / 1440), hours = Math.floor((mins % 1440) / 60);
    const short = days > 0 ? `${days}d` : hours > 0 ? `${hours}h` : `${mins}m`;
    const ago = days > 0 ? `${days}d ${hours}h ago` : hours > 0 ? `${hours}h ${mins % 60}m ago` : `${mins}m ago`;
    return { deadlineMs, isOverdue: true, isToday, badgeText: `OVERDUE ${short}`, badgeTitle: `OVERDUE (${ago})`, readable };
  }

  const mins = Math.max(1, Math.floor(diff / 60000));
  const days = Math.floor(mins / 1440), hours = Math.floor((mins % 1440) / 60), rest = mins % 60;
  const rel = days > 0 ? `in ${days}d ${hours}h` : hours > 0 ? `in ${hours}h ${rest}m` : `in ${rest}m`;
  if (isToday) return { deadlineMs, isOverdue: false, isToday: true, badgeText: `TODAY ${time12(deadlineMs)} · ${rel}`, badgeTitle: `Due today ${time12(deadlineMs)} (${rel})`, readable };
  return { deadlineMs, isOverdue: false, isToday: false, badgeText: rel, badgeTitle: `Due ${rel}`, readable };
}

/** Filter and sort a list the way JobRadar's list query does. */
export function queryApps(apps, opts = {}) {
  const { filter = "All", query = "", workType = "", platform = "", dateFrom = "", dateTo = "", sort = "newest" } = opts;
  const q = str(query).toLowerCase();
  const list = (apps || []).filter(a => {
    if (filter !== "All" && a.status !== filter) return false;
    if (workType && a.workType !== workType) return false;
    if (platform && a.platform !== platform) return false;
    if ((dateFrom || dateTo) && !a.applied) return false;
    if (dateFrom && a.applied < dateFrom) return false;
    if (dateTo && a.applied > dateTo) return false;
    if (q && ![a.company, a.role, a.location].join(" ").toLowerCase().includes(q)) return false;
    return true;
  });
  const byDate = (a, b) => (b.applied || "0").localeCompare(a.applied || "0");
  if (sort === "oldest") return list.sort((a, b) => (a.applied || "9").localeCompare(b.applied || "9"));
  if (sort === "company") return list.sort((a, b) => (a.company || "").localeCompare(b.company || ""));
  return list.sort(byDate);
}

const PROGRESS_TYPES = ["Assessment", "Take-home", "Interview"];

const progressed = (a, linked) =>
  ["Interview", "Offer", "Assessment"].includes(a.status) ||
  (a.nextStepType && PROGRESS_TYPES.includes(a.nextStepType)) ||
  (a.completedSteps || []).some(s => PROGRESS_TYPES.includes(String(s.type || ""))) ||
  (linked.get(a.id) || []).some(s => PROGRESS_TYPES.includes(String(s.type || "")));

const thisWeekTs = ts => {
  if (!ts) return false;
  const now = new Date();
  const mid = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return Number(ts) >= mid - 6 * 864e5 && Number(ts) <= now.getTime() + 864e5;
};

/** The numbers behind JobRadar's "This Week" card and its radar counts. */
export function summary(apps = [], referrals = [], assessments = []) {
  const linked = new Map();
  for (const s of assessments) {
    if (!s.applicationId) continue;
    linked.set(s.applicationId, [...(linked.get(s.applicationId) || []), s]);
  }
  const days = a => daysSince(a.applied);
  const addedThisWeek = apps.filter(a => a.applied && days(a) >= 0 && days(a) < 7).length;
  const addedLastWeek = apps.filter(a => a.applied && days(a) >= 7 && days(a) < 14).length;

  const doneStandalone = type => assessments.filter(s => s.done && s.type === type && thisWeekTs(s.completedAt)).length;
  const doneOnApps = type => apps.filter(a =>
    (a.nextStepDone && a.nextStepType === type && thisWeekTs(a.nextStepCompletedAt)) ||
    (a.completedSteps || []).some(s => s.type === type && thisWeekTs(s.completedAt))
  ).length;

  const total = apps.length;
  const responded = apps.filter(a => progressed(a, linked) || a.status === "Rejected").length;

  return {
    addedThisWeek,
    addedLastWeek,
    assessmentsDone: doneStandalone("Assessment") + doneStandalone("Take-home") + doneOnApps("Assessment") + doneOnApps("Take-home"),
    interviewsDone: doneStandalone("Interview") + doneOnApps("Interview"),
    responseRate: total ? Math.round((responded / total) * 1000) / 10 : 0,
    radar: apps.filter(a => a.status === "Applied" && days(a) >= 7).length,
    nudges: referrals.filter(needsNudge).length
  };
}

/** Everything here, in JobRadar's export shape. */
export function exportJSON(db = {}) {
  return {
    exportedAt: new Date().toISOString(),
    applications: (db.apps || []).map(padApplication),
    referrals: (db.referrals || []).map(normalizeReferral),
    assessments: (db.assessments || []).map(normalizeAssessment)
  };
}

/**
 * Merge an import into what is already here. Accepts a bare array of
 * applications or an object with { applications, referrals, assessments },
 * skips duplicates by JobRadar's keys and reports what it added.
 */
export function importJSON(db, parsed) {
  const db0 = { apps: db?.apps || [], referrals: db?.referrals || [], assessments: db?.assessments || [] };
  const ok = Array.isArray(parsed) || ["applications", "referrals", "assessments"].some(k => Array.isArray(parsed?.[k]));
  if (!ok) throw new Error("Invalid JSON payload. Expected an array of applications or an object with { applications, referrals, assessments }.");

  const inApps = Array.isArray(parsed) ? parsed : parsed.applications || [];
  const inRefs = Array.isArray(parsed) ? [] : parsed.referrals || [];
  const inAsmts = Array.isArray(parsed) ? [] : parsed.assessments || [];

  const appKeys = new Set(db0.apps.map(appKey));
  const refKeys = new Set(db0.referrals.map(referralKey));
  const asmtKeys = new Set(db0.assessments.map(assessmentKey));

  const apps = [...db0.apps], referrals = [...db0.referrals], assessments = [...db0.assessments];
  const report = { applicationsAdded: 0, applicationsSkipped: 0, referralsAdded: 0, referralsSkipped: 0, assessmentsAdded: 0, assessmentsSkipped: 0 };

  for (const raw of inApps) {
    const a = padApplication({ ...raw, id: str(raw.id) || "a" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7) });
    const key = appKey(a);
    if (appKeys.has(key)) { report.applicationsSkipped++; continue; }
    appKeys.add(key); apps.push(a); report.applicationsAdded++;
  }
  for (const raw of inRefs) {
    const r = normalizeReferral(raw);
    const key = referralKey(r);
    if (refKeys.has(key)) { report.referralsSkipped++; continue; }
    refKeys.add(key); referrals.push(r); report.referralsAdded++;
  }
  for (const raw of inAsmts) {
    const s = normalizeAssessment(raw);
    const key = assessmentKey(s);
    if (asmtKeys.has(key)) { report.assessmentsSkipped++; continue; }
    asmtKeys.add(key); assessments.push(s); report.assessmentsAdded++;
  }
  return { apps, referrals, assessments, report };
}
