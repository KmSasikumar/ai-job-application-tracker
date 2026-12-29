import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { FLOORS, STAGES, initials, isLate } from "../lib/applications.js";
import { calm, SETTLE, SPRING } from "../lib/motion.js";

/** Where each window sits inside the building, ignoring running animations. */
function measure(tower) {
  return new Map([...tower.querySelectorAll("[data-id]")].map(n => {
    const floor = n.closest(".floor");
    return [n.dataset.id, { n, x: floor.offsetLeft + n.offsetLeft, y: floor.offsetTop + n.offsetTop }];
  }));
}

/** The status pipeline, drawn as a building: one floor per status. */
export default function Tower({ apps, filter, popId, onFloor, onPane, onMove }) {
  const tower = useRef(null), torch = useRef(null), spots = useRef(null), dragged = useRef(null);
  const [drop, setDrop] = useState(null);
  const [boot, setBoot] = useState(true);

  useEffect(() => { const t = setTimeout(() => setBoot(false), 2400); return () => clearTimeout(t); }, []);
  useEffect(() => {
    const ro = new ResizeObserver(() => { spots.current = measure(tower.current); });
    ro.observe(tower.current);
    return () => ro.disconnect();
  }, []);

  // Windows travel from their old place to the new one, and new ones light up.
  useLayoutEffect(() => {
    const before = spots.current, now = measure(tower.current);
    spots.current = now;
    if (!before || calm) return;
    now.forEach(({ n, x, y }, id) => {
      const b = before.get(id);
      if (!b) { n.animate([{ opacity: .2, transform: "scale(.7)" }, { opacity: 1, transform: "none" }], { duration: 520, easing: SPRING }); return; }
      const dx = b.x - x, dy = b.y - y;
      if (Math.abs(dx) + Math.abs(dy) > 1) n.animate([{ transform: `translate(${dx}px,${dy}px)`, zIndex: 4 }, { transform: "none", zIndex: 4 }], { duration: 720, easing: SETTLE });
    });
  }, [apps]);

  // Windows light from the lowest floor up.
  const order = new Map([...FLOORS].reverse().flatMap(s => apps.filter(a => a.status === s)).map((a, i) => [a.id, i]));

  return (
    <div
      className={`tower glass${boot ? " boot" : ""}`} id="tower" role="group" aria-label="Status pipeline" ref={tower}
      onPointerMove={calm ? undefined : e => {
        const r = tower.current.getBoundingClientRect();
        torch.current.style.transform = `translate(${e.clientX - r.left}px,${e.clientY - r.top}px)`;
      }}
      onDragLeave={e => { if (!tower.current.contains(e.relatedTarget)) setDrop(null); }}
      onDragEnd={() => { dragged.current = null; setDrop(null); }}
    >
      <div className="torch" ref={torch} />
      {FLOORS.map((stage, i) => {
        const list = apps.filter(a => a.status === stage);
        const slots = Math.max(6, Math.ceil(list.length / 6) * 6);
        return (
          <div
            key={stage} className={`floor${filter === stage ? " on" : ""}${drop === stage ? " drop" : ""}`} data-stage={stage} style={{ "--i": STAGES.length - i }}
            onDragOver={e => { if (!dragged.current) return; e.preventDefault(); setDrop(stage); }}
            onDrop={e => {
              if (!dragged.current) return;
              e.preventDefault();
              const id = dragged.current;
              dragged.current = null; setDrop(null); onMove(id, stage);
            }}
          >
            <button className="floor-btn" type="button" aria-label={`${stage}: ${list.length}. Show in the list`} onClick={() => onFloor(stage)}><b>{list.length}</b><span>{stage}</span></button>
            <div className="panes">
              {list.map(a => (
                <button
                  key={a.id} type="button" draggable className={`pane${isLate(a) ? " late" : ""}`} data-id={a.id} data-s={stage} style={{ "--n": order.get(a.id) }}
                  title={`${a.company}: ${a.role}`} aria-haspopup="dialog" aria-expanded={popId === a.id}
                  aria-label={`${a.company}, ${a.role}, ${stage}${isLate(a) ? ", follow-up overdue" : ""}. Change status`}
                  onClick={() => onPane(a.id)}
                  onDragStart={e => { onPane(null); dragged.current = a.id; e.dataTransfer.setData("text/plain", a.id); e.dataTransfer.effectAllowed = "move"; }}
                >{initials(a.company)}</button>
              ))}
              {Array.from({ length: slots - list.length }, (_, k) => <i key={"empty-" + k} className="pane empty" aria-hidden="true" />)}
            </div>
          </div>
        );
      })}
    </div>
  );
}
