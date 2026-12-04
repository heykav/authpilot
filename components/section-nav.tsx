"use client";
import { useEffect, useState, type MouseEvent } from "react";

/** Sticky jump links for a long page; highlights the section you are reading. Opening "Sources" also unfolds it. */
export function SectionNav({ items }: { items: [id: string, label: string][] }) {
  const [current, setCurrent] = useState(items[0]?.[0]);
  const key = items.map(([id]) => id).join(",");

  useEffect(() => {
    const els = key.split(",").map((id) => document.getElementById(id)).filter((el): el is HTMLElement => Boolean(el));
    const io = new IntersectionObserver((entries) => {
      const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible[0]) setCurrent(visible[0].target.id);
    }, { rootMargin: "-130px 0px -55% 0px" });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [key]);

  const go = (id: string) => (e: MouseEvent) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    el.querySelector("details")?.setAttribute("open", "");
    el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", `#${id}`);
    setCurrent(id);
  };

  return (
    <nav className="section-nav" aria-label="On this page">
      {items.map(([id, label]) => (
        <a key={id} href={`#${id}`} aria-current={current === id ? "true" : undefined} onClick={go(id)}>{label}</a>
      ))}
    </nav>
  );
}
