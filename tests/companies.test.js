import test from "node:test";
import assert from "node:assert/strict";
import { companyKey, findDuplicate, groupByCompany, roleNote } from "../src/lib/companies.js";

const app = (id, company, role, status, applied = "", due = "") =>
  ({ id, company, role, status, applied, due, location: "", match: "" });

const apps = [
  app("1", "Acme", "Frontend Dev", "Applied", "2026-12-01", "2026-12-20"),
  app("2", " acme ", "Backend Dev", "Interview", "2026-12-10", "2026-12-15"),
  app("3", "ACME", "QA Engineer", "Rejected", "2026-11-01", ""),
  app("4", "Globex", "React Dev", "Saved", "", "2026-12-18"),
  app("5", "Initech", "Dev", "Rejected", "2026-10-01", "")
];

test("company key ignores case and surrounding space", () => {
  assert.equal(companyKey("  AcMe "), "acme");
  assert.equal(companyKey(""), "");
});

test("grouping merges case variants and summarises each company", () => {
  const groups = groupByCompany(apps);
  assert.equal(groups.length, 3);
  const acme = groups.find(g => g.key === "acme");
  assert.equal(acme.count, 3);
  assert.deepEqual(acme.statuses, ["Interview", "Applied", "Rejected"]);
  assert.equal(acme.bestStage, "Interview");
  assert.equal(acme.nearestDue, "2026-12-15");
  assert.equal(acme.lastApplied, "2026-12-10");
  // Active companies first, all-rejected last.
  assert.equal(groups[groups.length - 1].key, "initech");
  assert.equal(groups.find(g => g.key === "initech").bestStage, "Rejected");
  assert.equal(groups.find(g => g.key === "globex").lastApplied, "");
});

test("duplicate guard: same company and role, any case", () => {
  const dup = findDuplicate(apps, { company: "ACME", role: " frontend dev " });
  assert.equal(dup.id, "1");
  assert.equal(findDuplicate(apps, { company: "Acme", role: "Data Analyst" }), null);
  assert.equal(findDuplicate(apps, { company: "New Co", role: "Frontend Dev" }), null);
  // Editing the application itself is not a duplicate.
  assert.equal(findDuplicate(apps, { company: "Acme", role: "Frontend Dev" }, "1"), null);
  // Blank fields never match.
  assert.equal(findDuplicate(apps, { company: "", role: "" }), null);
});

test("same company, different role gets an ordinal note", () => {
  assert.equal(roleNote(apps, { company: "acme", role: "Data Analyst" }), "4th role at Acme");
  assert.equal(roleNote(apps, { company: "Globex", role: "Vue Dev" }), "2nd role at Globex");
  assert.equal(roleNote(apps, { company: "New Co", role: "Dev" }), "");
  // Editing an existing role at the company shows no note for itself.
  assert.equal(roleNote(apps, { company: "Globex", role: "React Dev" }, "4"), "");
});
