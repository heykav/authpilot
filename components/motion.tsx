"use client";
import { useEffect, useRef, useState } from "react";

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * One observer for the whole app:
 * - `.reveal` elements fade up the first time they scroll into view (new ones are picked up as they mount);
 * - `.spot` elements get --mx/--my so a soft glow follows the pointer.
 * With reduced motion everything is simply shown.
 */
export function MotionLayer() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("js");
    if (reduced()) { root.classList.add("still"); return; }

    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    const watch = (scope: ParentNode) => scope.querySelectorAll(".reveal:not(.in)").forEach((el) => io.observe(el));
    watch(document);
    const mo = new MutationObserver((muts) => { for (const m of muts) m.addedNodes.forEach((n) => { if (n instanceof Element) { if (n.matches(".reveal:not(.in)")) io.observe(n); watch(n); } }); });
    mo.observe(document.body, { childList: true, subtree: true });

    const move = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.(".spot") as HTMLElement | null;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    document.addEventListener("pointermove", move, { passive: true });
    return () => { io.disconnect(); mo.disconnect(); document.removeEventListener("pointermove", move); };
  }, []);
  return null;
}

/** Counts up to `to` once visible. Server and first paint render the final number, so nothing is ever wrong or blank. */
export function CountUp({ to, duration = 900 }: { to: number; duration?: number }) {
  const [value, setValue] = useState(to);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - start) / duration);
        setValue(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      setValue(0);
      raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [to, duration]);
  return <span ref={ref}>{value}</span>;
}

/** Cycles through example names in a placeholder, typing them out. Static text when motion is reduced. */
export function useTypewriter(words: string[], fallback: string) {
  const [text, setText] = useState(fallback);
  useEffect(() => {
    if (reduced()) return;
    let w = 0, i = 0, deleting = false, timer = 0;
    const step = () => {
      const word = words[w];
      i += deleting ? -1 : 1;
      setText(word.slice(0, i) || "​");
      let delay = deleting ? 35 : 75;
      if (!deleting && i === word.length) { deleting = true; delay = 1400; }
      else if (deleting && i === 0) { deleting = false; w = (w + 1) % words.length; delay = 250; }
      timer = window.setTimeout(step, delay);
    };
    timer = window.setTimeout(step, 900);
    return () => window.clearTimeout(timer);
  }, [words]);
  return text;
}
