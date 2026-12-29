export const knows = (skills, s) => skills.some(k => k.toLowerCase() === s.toLowerCase());
export const toggleSkill = (skills, s) =>
  knows(skills, s) ? skills.filter(k => k.toLowerCase() !== s.toLowerCase()) : [...skills, s];
export function score(skills, wanted) {
  const lack = wanted.filter(s => !knows(skills, s));
  return { lack, pct: wanted.length ? Math.round((wanted.length - lack.length) / wanted.length * 100) : 0 };
}
export const parseSkills = text => [...new Set(text.split(",").map(s => s.trim()).filter(Boolean))];
