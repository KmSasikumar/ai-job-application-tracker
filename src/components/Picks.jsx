import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { QUALITY_PICKS } from "../data.js";
import { calm } from "../lib/motion.js";
import { knows, score } from "../lib/skills.js";
import Reveal from "./Reveal.jsx";
import streetPhoto from "../../assets/office-street-at-night.jpg";

const clamp = n => Math.max(0, Math.min(1, n));

/** Scrolling switches on one window at a time, up to the match score. */
function light(skyline) {
  skyline.querySelectorAll(".block").forEach(block => {
    const r = block.getBoundingClientRect();
    const p = calm ? 1 : clamp((innerHeight * .98 - r.bottom + r.height * .55) / (innerHeight * .5));
    const have = block.querySelectorAll('[aria-pressed="true"]').length;
    let i = 0;
    block.querySelectorAll(".skill").forEach(b => {
      b.lastElementChild.style.opacity = b.getAttribute("aria-pressed") === "true" ? clamp((p * (have + .5) - i++) * 2.2) : 0;
    });
  });
}

function Pick({ pick, index, skills, saved, onSkill, onSave }) {
  const { pct, lack } = score(skills, pick.skills);
  return (
    <Reveal as="article" className="pick" delay={index * .09 + "s"}>
      <div className="block glass">
        <div className="pct"><span>{pct}%</span><small>match</small></div>
        <ul className="skills">
          {pick.skills.map(s => {
            const known = knows(skills, s);
            return <li key={s}><button className="pane skill" type="button" aria-pressed={known} aria-label={`${s}: ${known ? "you have this skill" : "to learn"}`} onClick={() => onSkill(s)}><span>{s}</span><i aria-hidden="true">{s}</i></button></li>;
          })}
        </ul>
      </div>
      <div className="ground">
        <h3>{pick.role}</h3>
        <p className="quiet">{pick.company}, {pick.location}</p>
        <p className="why">{pick.why}</p>
        <p className="learn">{lack.length ? `To learn: ${lack.join(", ")}` : "You have every skill listed."}</p>
        <button className="btn line" type="button" disabled={saved} aria-label={`${saved ? "Saved: " : "Save "}${pick.role} at ${pick.company}`} onClick={() => onSave(pick, pct)}>{saved ? "In your building" : "Save this role"}</button>
      </div>
    </Reveal>
  );
}

export default function Picks({ apps, skills, onSkill, onSave }) {
  const skyline = useRef(null);
  const update = useCallback(() => light(skyline.current), []);

  useLayoutEffect(update); // after every change to skills or to the page above
  useEffect(() => {
    let frame = 0;
    const onScroll = () => { frame ||= requestAnimationFrame(() => { frame = 0; update(); }); };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); cancelAnimationFrame(frame); };
  }, [update]);

  return (
    <section className="picks" id="picks" aria-labelledby="picks-title">
      <div className="street"><img src={streetPhoto} alt="A quiet street of modern mid-rise glass offices at night after light rain, amber interior light spilling onto wet paving, deep navy sky, wide 24mm view from across the road, inviting and still mood" data-image-type="background" /></div>
      <Reveal className="picks-head">
        <h2 id="picks-title">Quality Picks</h2>
        <p>Each building is a role and each window is a skill it asks for. Lit means you have it, dark means it is next to learn. Learned something new? Choose its window and your match updates.</p>
      </Reveal>
      <div className="skyline" ref={skyline} tabIndex={0} role="group" aria-label="Recommended roles">
        {QUALITY_PICKS.map((p, i) => <Pick key={p.id} pick={p} index={i} skills={skills} saved={apps.some(a => a.pick === p.id)} onSkill={onSkill} onSave={onSave} />)}
      </div>
    </section>
  );
}
