import { MY_SKILLS } from "../data.js";
import { STAGES, seed } from "./applications.js";

// These keys hold what people have already saved. Renaming one loses it.
export const APPS_KEY = "six-stage-track-v1";
const SKILLS_KEY = "lit-skills-v1";

// Storage can be blocked (private frames): the page then works until reload.
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* not available */ } };

export function loadApps() {
  const v = read(APPS_KEY);
  return Array.isArray(v) ? v.filter(a => a && a.id && a.company && STAGES.includes(a.status)) : seed();
}
export const saveApps = apps => write(APPS_KEY, apps);
export function loadSkills() { const v = read(SKILLS_KEY); return Array.isArray(v) ? v : MY_SKILLS; }
export const saveSkills = skills => write(SKILLS_KEY, skills);
