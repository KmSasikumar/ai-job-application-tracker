import { FLOORS } from "./applications.js";

/** Company and role matching ignores case and stray spaces. */
export const companyKey = name => String(name ?? "").trim().toLowerCase();
const roleKey = companyKey;

/** Best stage first: Offer down to Rejected (the tower's floor order). */
const rank = status => {
  const i = FLOORS.indexOf(status);
  return i === -1 ? FLOORS.length : i;
};

/**
 * Applications grouped by company, however the name was typed.
 * Each group: display name (first spelling seen), role count, statuses
 * present (best first), best/active stage, nearest follow-up due date,
 * and the most recent applied date. Active companies sort first.
 */
export function groupByCompany(apps) {
  const groups = new Map();
  for (const a of apps) {
    const key = companyKey(a.company);
    if (!key) continue;
    if (!groups.has(key)) groups.set(key, { key, name: a.company.trim(), apps: [] });
    groups.get(key).apps.push(a);
  }
  return [...groups.values()]
    .map(g => {
      const statuses = [...new Set(g.apps.map(a => a.status))].sort((x, y) => rank(x) - rank(y));
      const dues = g.apps.map(a => a.due).filter(Boolean).sort();
      const applied = g.apps.map(a => a.applied).filter(Boolean).sort();
      return {
        ...g,
        count: g.apps.length,
        statuses,
        bestStage: statuses[0] || "",
        nearestDue: dues[0] || "",
        lastApplied: applied[applied.length - 1] || ""
      };
    })
    .sort((x, y) =>
      rank(x.bestStage) - rank(y.bestStage) ||
      (x.nearestDue || "9999").localeCompare(y.nearestDue || "9999") ||
      x.name.localeCompare(y.name));
}

/** The existing application with the same company and role, if any. */
export function findDuplicate(apps, { company, role }, excludeId) {
  const ck = companyKey(company), rk = roleKey(role);
  if (!ck || !rk) return null;
  return apps.find(a => a.id !== excludeId && companyKey(a.company) === ck && roleKey(a.role) === rk) || null;
}

const ordinal = n => n + (["th", "st", "nd", "rd"][(n % 100 > 10 && n % 100 < 14) || n % 10 > 3 ? 0 : n % 10]);

/** "2nd role at Acme" when the company already has other roles tracked. */
export function roleNote(apps, { company, role }, excludeId) {
  const ck = companyKey(company);
  if (!ck || !roleKey(role) || findDuplicate(apps, { company, role }, excludeId)) return "";
  const others = apps.filter(a => a.id !== excludeId && companyKey(a.company) === ck);
  return others.length ? `${ordinal(others.length + 1)} role at ${others[0].company.trim()}` : "";
}
