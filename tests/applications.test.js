import test from "node:test";
import assert from "node:assert/strict";
import { fromForm, isLate, seed, stats, visible, withStatus } from "../src/lib/applications.js";
import { plus, today } from "../src/lib/dates.js";
import { score, toggleSkill } from "../src/lib/skills.js";

const blank = { company: "Acme", role: "Dev", location: "", status: "Applied", applied: today(), due: "", action: "", match: "" };

test("samples have overdue and upcoming follow-ups", () => {
  const due = seed().filter(a => a.due);
  assert.equal(seed().length, 12);
  assert.ok(due.some(isLate) && due.some(a => !isLate(a)));
});
test("stats: saved roles do not count towards the response rate", () => {
  assert.deepEqual(stats(seed()), { total: 12, interviews: 2, offers: 1, rate: "60%", late: 3 });
  assert.equal(stats([]).rate, "0%");
});
test("changing status sets the applied date and next step", () => {
  const saved = seed().find(a => a.status === "Saved");
  const a = withStatus(saved, "Applied");
  assert.equal(a.applied, today()); assert.equal(a.due, plus(7));
  assert.equal(withStatus(a, "Rejected").due, "");
  assert.equal(withStatus(a, "Saved").applied, "");
});
test("filter and search work together", () => {
  assert.equal(visible(seed(), "Applied", " PUNE ").length, 1);
  assert.equal(visible(seed(), "Offer", "pune").length, 0);
});
test("a new application gets a suggested follow-up, an edit keeps its own", () => {
  const a = fromForm(blank);
  assert.equal(a.due, plus(7));
  assert.equal(fromForm({ ...blank, due: "", action: "" }, { ...a, due: "", action: "" }).due, "");
  assert.equal(fromForm({ ...blank, company: "New", due: a.due, action: a.action }, a).id, a.id);
});
test("match score follows skills, whatever the case", () => {
  assert.equal(score(["react"], ["React", "Docker"]).pct, 50);
  assert.equal(score(toggleSkill(["react"], "Docker"), ["React", "Docker"]).pct, 100);
});
