import { useEffect, useLayoutEffect, useRef } from "react";
import { stats } from "../lib/applications.js";
import { calm, SPRING } from "../lib/motion.js";
import Tower from "./Tower.jsx";
import skyPhoto from "../../assets/city-apartments-at-dusk.jpg";

function Stat({ label, value, lit }) {
  const ref = useRef(null), last = useRef(value);
  useLayoutEffect(() => {
    if (last.current === value) return;
    last.current = value;
    if (!calm) ref.current.animate([{ transform: "translateY(-12px)" }, { transform: "none" }], { duration: 480, easing: SPRING });
  }, [value]);
  return <div className={lit ? "lit" : undefined}><dt>{label}</dt><dd ref={ref}>{value}</dd></div>;
}

export default function Hero({ apps, filter, popId, onFloor, onPane, onMove }) {
  const sky = useRef(null);
  const s = stats(apps);

  useEffect(() => {
    if (calm) return;
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (scrollY < innerHeight * 1.5) sky.current.style.transform = `translateY(${Math.min(scrollY * .14, 60)}px)`;
      });
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => { removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  }, []);

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="sky" ref={sky}><img src={skyPhoto} alt="Tall residential and office buildings in Bengaluru just after sunset, a scattering of warm lit windows against deep indigo facades, last mauve light at the horizon, photographed from a rooftop with an 85mm lens, calm and hopeful mood" data-image-type="hero" /></div>
      <div>
        <h1 id="hero-title">Every reply switches a light on.</h1>
        <p className="lead">This building is your job search. Each window is one application, and it moves up a floor when you do. Choose a window to change its status.</p>
        <a className="nudge" href="#followups">
          <span>{s.late ? `${s.late} follow-up${s.late === 1 ? " is" : "s are"} overdue` : "No follow-ups are overdue"}</span>
          <svg width="14" height="16" viewBox="0 0 14 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 1v13M1.5 9L7 14.500 12.500 9" /></svg>
        </a>
        <dl className="stats" aria-label="Overview">
          <Stat label="Total applications" value={s.total} />
          <Stat label="Interviews" value={s.interviews} />
          <Stat label="Offers" value={s.offers} lit />
          <Stat label="Response rate" value={s.rate} />
        </dl>
      </div>
      <Tower apps={apps} filter={filter} popId={popId} onFloor={onFloor} onPane={onPane} onMove={onMove} />
    </section>
  );
}
