"use client";
import { useLayoutEffect, useRef } from "react";

// The homepage entrance plays on the first homepage view of a browser session only.
// On full page loads the inline script decides before the first paint; on client-side
// navigations the script does not run, so the layout effect decides before paint instead.
// Without JavaScript nothing is decided and the hero simply stands still.
function decideEntrance(hero: HTMLElement | null) {
  if (!hero || hero.dataset.entrance) return;
  let seen = false;
  try {
    seen = sessionStorage.getItem("sage-home-entrance") === "1";
    sessionStorage.setItem("sage-home-entrance", "1");
  } catch {}
  hero.dataset.entrance = seen ? "done" : "play";
}

export function HeroEntrance() {
  const ref = useRef<HTMLScriptElement>(null);
  useLayoutEffect(() => {
    decideEntrance(ref.current?.closest<HTMLElement>(".home-hero") ?? null);
  }, []);
  // Rendered as text/plain on the client so React never runs or warns about it (Next.js
  // guide: preventing-flash-before-hydration).
  return (
    <script
      ref={ref}
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{
        __html: `(${decideEntrance})(document.currentScript&&document.currentScript.closest(".home-hero"))`,
      }}
    />
  );
}
