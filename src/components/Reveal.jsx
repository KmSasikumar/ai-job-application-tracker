import { useEffect, useRef, useState } from "react";
import { calm } from "../lib/motion.js";

/** Rises into place the first time it scrolls into view. */
export default function Reveal({ as: Tag = "div", className = "", delay, children, ...rest }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (calm || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) { setSeen(true); io.disconnect(); }
    }, { rootMargin: "0px 0px -6% 0px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref} className={`${className} rv${seen ? " in" : ""}`.trim()} style={delay ? { "--d": delay } : undefined} {...rest}>
      {children}
    </Tag>
  );
}
