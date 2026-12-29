const pad = n => String(n).padStart(2, "0");
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const toDate = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

export const today = () => iso(new Date());
export const shift = (s, n) => { const d = toDate(s); d.setDate(d.getDate() + n); return iso(d); };
export const plus = n => shift(today(), n);
/** Whole days from today: negative is in the past. */
export const gap = s => Math.round((toDate(s) - toDate(today())) / 864e5);
export const nice = s => toDate(s).toLocaleDateString("en-GB", {
  day: "numeric", month: "short",
  ...(s.slice(0, 4) === today().slice(0, 4) ? {} : { year: "numeric" })
});
export const whenText = due => {
  const g = gap(due);
  const rel = g < -1 ? `${-g} days late` : g === -1 ? "1 day late" : g === 0 ? "today" : g === 1 ? "tomorrow" : `in ${g} days`;
  return `${nice(due)}, ${rel}`;
};
