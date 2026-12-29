import { useEffect, useLayoutEffect, useRef } from "react";
import { STAGES } from "../lib/applications.js";

/** The small menu that opens beside a window in the building. */
export default function StatusMenu({ app, onMove, onEdit, onClose }) {
  const pop = useRef(null);

  useLayoutEffect(() => {
    const p = pop.current, pane = document.querySelector(`#tower [data-id="${CSS.escape(app.id)}"]`);
    const r = pane.getBoundingClientRect(), h = p.offsetHeight, w = p.offsetWidth, vw = document.documentElement.clientWidth;
    p.style.left = Math.max(12, Math.min(r.left, vw - w - 12)) + "px";
    p.style.top = scrollY + (r.bottom + h + 14 > innerHeight && r.top - h - 12 > 80 ? r.top - h - 12 : r.bottom + 12) + "px";
    p.querySelector("li button").focus({ preventScroll: true });
  }, [app.id]);

  useEffect(() => {
    const onClick = e => { if (!e.target.closest("#pop, .panes button")) onClose(false); };
    const onKey = e => { if (e.key === "Escape") onClose(true); };
    const onResize = () => onClose(false);
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    addEventListener("resize", onResize);
    return () => { document.removeEventListener("click", onClick); document.removeEventListener("keydown", onKey); removeEventListener("resize", onResize); };
  }, [onClose]);

  return (
    <div className="pop" id="pop" role="dialog" aria-labelledby="pop-name" ref={pop}>
      <strong id="pop-name">{app.company}</strong><p>{app.role}</p>
      <ul>{STAGES.map(s => <li key={s}><button type="button" aria-pressed={s === app.status} onClick={() => onMove(app.id, s)}>{s}</button></li>)}</ul>
      <button className="btn line" type="button" onClick={() => onEdit(app.id)}>Edit details</button>
    </div>
  );
}
