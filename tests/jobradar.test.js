import test from "node:test";
import assert from "node:assert/strict";
import { appKey, evalDeadline, exportJSON, importJSON, needsNudge, normalizeAssessment, normalizeReferral, padApplication, queryApps, summary } from "../src/lib/jobradar.js";
import { fromForm } from "../src/lib/applications.js";
import { plus, today } from "../src/lib/dates.js";

const apps = [
  { id: "1", company: "Zeta", role: "React Dev", location: "Pune", applied: "2026-12-01", status: "Applied", workType: "Remote", platform: "Naukri", match: 80 },
  { id: "2", company: "Alpha", role: "Node Dev", location: "Pune", applied: "2026-12-10", status: "Interview", workType: "On-site", platform: "LinkedIn", match: 70 },
  { id: "3", company: "Mid", role: "UI Dev", location: "Remote", applied: "", status: "Saved", match: 90 }
].map(padApplication);

test("old saved applications load with the new optional fields blank", () => {
  assert.equal(apps[0].priority, "normal");
  assert.equal(apps[2].completedSteps.length, 0);
  assert.equal(apps[2].workType, "");
});

test("filters: work type, platform, date range and sort", () => {
  assert.equal(queryApps(apps, { workType: "Remote" }).length, 1);
  assert.equal(queryApps(apps, { platform: "LinkedIn" }).length, 1);
  assert.equal(queryApps(apps, { dateFrom: "2026-12-05" }).length, 1);
  assert.equal(queryApps(apps, { dateTo: "2026-12-05" }).length, 1);
  assert.equal(queryApps(apps, { query: "pune" }).length, 2);
  assert.deepEqual(queryApps(apps, { sort: "company" }).map(a => a.company), ["Alpha", "Mid", "Zeta"]);
  assert.deepEqual(queryApps(apps, { sort: "oldest" }).map(a => a.company), ["Zeta", "Alpha", "Mid"]);
});

test("import adds new rows, skips duplicates and reports both", () => {
  const merged = importJSON({ apps, referrals: [], assessments: [] }, {
    applications: [
      { company: " zeta ", role: "react dev", dateApplied: "2026-12-01", status: "Applied" },
      { company: "Newco", role: "Intern", dateApplied: "2026-12-20", status: "Applied" }
    ],
    referrals: [{ name: "Asha", company: "Newco", role: "Intern" }],
    assessments: [{ title: "OA", company: "Newco", deadline: "2026-12-28T10:00" }]
  });
  assert.equal(merged.report.applicationsAdded, 1);
  assert.equal(merged.report.applicationsSkipped, 1);
  assert.equal(merged.report.referralsAdded, 1);
  assert.equal(merged.report.assessmentsAdded, 1);
  assert.equal(merged.apps.length, 4);
  assert.equal(appKey({ company: "A  B", role: "Dev", applied: "2026-01-01" }), "a b||dev||2026-01-01");
  assert.throws(() => importJSON({ apps: [], referrals: [], assessments: [] }, { nope: 1 }));
});

test("export carries all three lists", () => {
  const out = exportJSON({ apps, referrals: [normalizeReferral({ name: "A", company: "B", role: "C" })], assessments: [normalizeAssessment({ title: "T", company: "B" })] });
  assert.equal(out.applications.length, 3);
  assert.equal(out.referrals.length, 1);
  assert.equal(out.assessments.length, 1);
});

test("deadline badges say overdue, today and time left", () => {
  const now = new Date(2026, 11, 26, 12, 0).getTime();
  assert.equal(evalDeadline("2026-12-26T09:00", now).isOverdue, true);
  assert.match(evalDeadline("2026-12-26T09:00", now).badgeText, /^OVERDUE/);
  assert.equal(evalDeadline("2026-12-26T18:00", now).isToday, true);
  assert.match(evalDeadline("2026-12-28T12:00", now).badgeText, /in 2d/);
  assert.equal(evalDeadline("", now), null);
});

test("weekly summary counts this week, last week, radar and nudges", () => {
  const recent = { id: "a", company: "C", role: "R", applied: today(), status: "Applied" };
  const older = { id: "b", company: "D", role: "R", applied: plus(-9), status: "Applied" };
  const lastWeek = { id: "c", company: "E", role: "R", applied: plus(-8), status: "Interview" };
  const refs = [normalizeReferral({ name: "X", company: "C", role: "R", dateLastContact: plus(-4), stage: "Referred" })];
  const s = summary([recent, older, lastWeek], refs, [normalizeAssessment({ title: "OA", company: "C", done: true, completedAt: Date.now() })]);
  assert.equal(s.addedThisWeek, 1);
  // JobRadar's "last week" window is 7 to 13 days ago, so both older rows count.
  assert.equal(s.addedLastWeek, 2);
  assert.equal(s.assessmentsDone, 1);
  // Only the older row is still sitting at Applied, 7+ days on.
  assert.equal(s.radar, 1);
  assert.equal(s.nudges, 1);
  assert.equal(needsNudge(refs[0]), true);
  assert.equal(needsNudge({ ...refs[0], stage: "Closed" }), false);
});

test("next step and prep notes are saved, and a done step joins the history", () => {
  const base = { company: "C", role: "R", location: "", status: "Applied", applied: today(), due: "", action: "", match: "", workType: "Hybrid", platform: "Naukri", priority: "high", salary: "", link: "", applicationLink: "", notes: "", prepNotes: "revise hooks", nextStepType: "Assessment", nextStepDatetime: "2026-12-28T10:00", nextStepLink: "", nextStepDone: false };
  const a = fromForm(base);
  assert.equal(a.workType, "Hybrid");
  assert.equal(a.priority, "high");
  assert.equal(a.nextStepType, "Assessment");
  const b = fromForm({ ...base, nextStepDone: true }, a);
  assert.equal(b.completedSteps.length, 1);
  assert.equal(b.completedSteps[0].type, "Assessment");
});
