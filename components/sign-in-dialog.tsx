"use client";
import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { Brand } from "./brand";

export type GoogleStatus = { available: boolean; reason: "ok" | "not-configured" };

const unavailableCopy: Record<GoogleStatus["reason"], string> = {
  ok: "",
  "not-configured": "Google sign-in isn’t switched on for this deployment yet, so additional checks aren’t available here yet.",
};

export function SignInDialog({ google, onClose }: { google: GoogleStatus | null; onClose: () => void }) {
  const card = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeButton.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      if (e.key !== "Tab" || !card.current) return;
      const items = [...card.current.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]")];
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); opener?.focus(); };
  }, [onClose]);

  return (
    <div className="backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="dialog" ref={card} role="dialog" aria-modal="true" aria-labelledby="signin-title" aria-describedby="signin-body">
        <button ref={closeButton} className="icon-button dialog-close" onClick={onClose} aria-label="Close"><X aria-hidden="true" /></button>
        <Brand />
        <h2 id="signin-title">You’ve used today’s free live checks</h2>
        <p id="signin-body">AuthPilot stays free. Without an account each network gets 10 live checks a day; sign in with Google for up to 50. The 100 library guides never need an account.</p>
        {google?.available ? (
          <a className="google" href="/api/auth/google?next=/"><span aria-hidden="true">G</span> Continue with Google</a>
        ) : (
          <>
            <button className="google" disabled aria-describedby="signin-note"><span aria-hidden="true">G</span> Continue with Google</button>
            <p id="signin-note" className="note">{google ? unavailableCopy[google.reason] : "Checking whether Google sign-in is available…"}</p>
          </>
        )}
        <button className="ghost" onClick={onClose}>Back to example guides</button>
      </div>
    </div>
  );
}
