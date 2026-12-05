"use client";
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, BookOpen, LoaderCircle, Radar, Search } from "lucide-react";
import { matchGuide, resolveQuery, shortEffort, suggestFrom, type GuideCard } from "@/lib/catalog";
import { Meter } from "./meter";
import { AppIcon } from "@/components/app-icon";

type Props = {
  cards: readonly GuideCard[];
  value: string;
  onChange: (v: string) => void;
  onSubmit: (v: string) => void;
  running: boolean;
  placeholder: string;
  style?: CSSProperties;
};

/**
 * The one search box. As you type it suggests matching library guides, then offers a live check
 * for anything else. Follows the ARIA combobox pattern: ↑/↓ to move, Enter to choose, Esc to close.
 * Press "/" or ⌘K anywhere to jump here.
 */
export function SearchBox({ cards, value, onChange, onSubmit, running, placeholder, style }: Props) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const query = value.trim();
  // No prefix match? Offer the same typo fixes the server does ("spotfiy" → Spotify), labelled as a guess.
  const { matches, guessed } = useMemo(() => {
    const direct = suggestFrom(cards, query, 5);
    if (direct.length || query.length < 4) return { matches: direct, guessed: false };
    const r = resolveQuery(cards, query);
    return r.kind === "typo" ? { matches: r.options, guessed: true } : { matches: direct, guessed: false };
  }, [cards, query]);
  const exact = Boolean(matchGuide(cards, query));
  const showLive = query.length >= 2 && !exact;
  const count = matches.length + (showLive ? 1 : 0);
  const expanded = open && count > 0 && !running;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      const typing = el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable);
      if ((e.key === "/" && !typing) || (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey))) {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const choose = (i: number) => {
    setOpen(false);
    setActive(-1);
    if (i < matches.length) router.push(`/guides/${matches[i].slug}`);
    else onSubmit(query);
  };

  const onKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" && count) { e.preventDefault(); setOpen(true); setActive((a) => (a + 1) % count); }
    else if (e.key === "ArrowUp" && count) { e.preventDefault(); setOpen(true); setActive((a) => (a <= 0 ? count - 1 : a - 1)); }
    else if (e.key === "Escape") { setOpen(false); setActive(-1); }
    else if (e.key === "Enter" && expanded && active >= 0) { e.preventDefault(); choose(active); }
  };

  const optionId = (i: number) => `${listId}-o${i}`;

  return (
    <form className="search rise" style={style} role="search" onSubmit={(e) => { e.preventDefault(); setOpen(false); onSubmit(query); }}>
      <Search aria-hidden="true" />
      <label className="visually-hidden" htmlFor="app-input">App name or website</label>
      <input
        id="app-input" ref={inputRef} autoFocus autoComplete="off" spellCheck={false}
        role="combobox" aria-expanded={expanded} aria-controls={listId} aria-autocomplete="list"
        aria-activedescendant={expanded && active >= 0 ? optionId(active) : undefined}
        value={value} placeholder={placeholder}
        onChange={(e) => { onChange(e.target.value); setOpen(true); setActive(-1); }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
      />
      {!value && <kbd className="kbd-hint" aria-hidden="true">/</kbd>}
      <button className="primary" type="submit" disabled={running || query.length < 2}>
        {running ? <><LoaderCircle className="spin" aria-hidden="true" /> Checking</> : <>Get the guide <ArrowRight aria-hidden="true" /></>}
      </button>

      <ul id={listId} role="listbox" aria-label="Suggestions" className={`suggest${expanded ? " open" : ""}`} hidden={!expanded}>
        {matches.map((g, i) => (
          <li key={g.slug} id={optionId(i)} role="option" aria-selected={active === i} className={active === i ? "active" : ""}
            onMouseDown={(e) => e.preventDefault()} onMouseEnter={() => setActive(i)} onClick={() => choose(i)}>
            <AppIcon slug={g.slug} initials={g.initials} accent={g.accent} size="small" />
            <span className="s-text"><b>{g.name}</b><small>{guessed ? "Did you mean this? · " : ""}{g.fieldTested ? "Field-tested · " : g.tier === "anchor" ? "Deep guide · " : ""}{shortEffort(g.effort)}</small></span>
            <Meter value={g.difficulty} />
            <BookOpen className="s-kind" aria-hidden="true" />
          </li>
        ))}
        {showLive && (
          <li id={optionId(matches.length)} role="option" aria-selected={active === matches.length} className={`live${active === matches.length ? " active" : ""}`}
            onMouseDown={(e) => e.preventDefault()} onMouseEnter={() => setActive(matches.length)} onClick={() => choose(matches.length)}>
            <span className="app-icon small live-icon" aria-hidden="true"><Radar /></span>
            <span className="s-text"><b>Run a live check on “{query}”</b><small>An agent reads its public developer docs · about 15 seconds</small></span>
            <kbd aria-hidden="true">↵</kbd>
          </li>
        )}
      </ul>
    </form>
  );
}
