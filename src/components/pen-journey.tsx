"use client";
import { useEffect, useRef } from "react";

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));
const ease = (v: number) => v * v * (3 - 2 * v);
const ARRIVAL = "-54 -38 140 140";

// The homepage hero. The nib from the seal stands in the centre, nib down, in a 32 x 64
// drawing with its breather hole at (16, 37). Scrolling zooms the view box into that hole
// (crisp at any size), so the visitor flies through it onto the gold ink line. The line then
// runs down the page: each [data-ink="segment"] draws as the ink reaches it and each
// [data-ink="star"] lights once. Under reduced motion the hero is one still screen (the
// pinning lives in a CSS media query) and the stars only fade in.
export function PenJourney() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const track = ref.current;
    const page = track?.closest("main");
    if (!track || !page) return;
    const get = <T extends Element>(selector: string) =>
      track.querySelector<T>(selector)!;
    const stage = get<HTMLElement>(".pen-stage");
    const pen = get<SVGSVGElement>(".pen-hero");
    const line = get<HTMLElement>(".pen-far-line");
    const eyebrow = get<HTMLElement>(".hero-eyebrow");
    const cue = get<HTMLElement>(".hero-cue");
    const [left, right] = track.querySelectorAll<HTMLElement>(".hero-title > span");
    const segments = [...page.querySelectorAll<HTMLElement>('[data-ink="segment"]')];
    const stars = [...page.querySelectorAll<SVGElement>('[data-ink="star"]')];
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let raf = 0;

    const frame = () => {
      raf = 0;
      // Read everything first, then write, so the browser lays out once per frame.
      const ih = window.innerHeight;
      // The ink runs to 62% of the screen, and catches up with the bottom edge as the page runs out.
      const front =
        ih - Math.min(Math.max(0, page.getBoundingClientRect().bottom - ih), ih * 0.38);
      const tr = track.getBoundingClientRect();
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      const pin = parseFloat(getComputedStyle(stage).top) || 0;
      // offsetHeight ignores the segment's own scaleY; the top stays put because it scales from the top.
      const drawn = segments.map((el) =>
        clamp((front - el.getBoundingClientRect().top) / el.offsetHeight, 0, 1),
      );
      const reached = stars.map((el) => el.getBoundingClientRect().top < front);

      if (motion.matches) {
        const p = clamp((pin - tr.top) / (tr.height - h), 0, 1);
        const m = Math.min(w, h);
        const k0 = m / 140;
        const x = clamp((p - 0.04) / 0.9, 0, 1);
        // The view box shrinks from 140 units to one where the hole covers the whole screen.
        const S = 140 * Math.pow((2.6 * m) / Math.hypot(w / 2, h / 2) / 140, ease(x));
        const k = m / S;
        // The hole starts just below the centre of the screen and drifts to it as we close in.
        const hole = h / 2 + 5 * k0 * (1 - ease(clamp(x / 0.4, 0, 1)));
        const cy = 37 - (hole - h / 2) / k;
        pen.setAttribute("viewBox", `${16 - S / 2} ${cy - S / 2} ${S} ${S}`);
        // The far line shows through the hole: it starts at the hole's top edge.
        line.style.transform = `scaleY(${(h - clamp(hole - 2.8 * k, 0, h / 2)) / (h / 2)})`;
        // The headline parts like doors: sideways on wide screens, up and down on tall ones,
        // where the eyebrow rides on the top door.
        const door = 1 - Math.pow(1 - clamp(p / 0.3, 0, 1), 3);
        const tall = h >= w;
        const move = (dir: number) =>
          tall
            ? `translateY(${dir * door * h * 0.15}px)`
            : `translateX(${dir * door * w * 0.2}px)`;
        left.style.transform = move(-1);
        right.style.transform = move(1);
        eyebrow.style.transform = tall ? move(-1) : "";
        left.style.opacity = right.style.opacity = String(1 - door);
        eyebrow.style.opacity = cue.style.opacity = String(1 - clamp(p / 0.15, 0, 1));
        segments.forEach((el, i) => {
          el.style.transform = `scaleY(${drawn[i]})`;
        });
      }
      // Each star lights once, when the ink reaches it.
      stars.forEach((el, i) => {
        if (el.dataset.lit !== "1") el.dataset.lit = reached[i] ? "1" : "0";
      });
    };
    const tick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    // Turning reduced motion on mid-visit hands everything back to the still layout.
    const reset = () => {
      for (const el of [left, right, eyebrow, cue, line, ...segments]) {
        el.style.transform = "";
        el.style.opacity = "";
      }
      pen.setAttribute("viewBox", ARRIVAL);
      tick();
    };

    window.addEventListener("scroll", tick, { passive: true });
    window.addEventListener("resize", tick);
    motion.addEventListener("change", reset);
    tick();
    return () => {
      window.removeEventListener("scroll", tick);
      window.removeEventListener("resize", tick);
      motion.removeEventListener("change", reset);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className="pen-track" ref={ref} aria-labelledby="home-title">
      <div className="pen-stage">
        <span className="pen-far-line" aria-hidden="true" />
        <svg className="pen-hero" viewBox={ARRIVAL} aria-hidden="true">
          <defs>
            <linearGradient id="pen-barrel-fade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="currentColor" stopOpacity="0" />
              <stop offset="1" stopColor="currentColor" />
            </linearGradient>
          </defs>
          <rect x="10" y="0" width="12" height="16" fill="url(#pen-barrel-fade)" />
          <rect x="5.5" y="14.5" width="21" height="5.5" rx="2.75" fill="currentColor" />
          <path
            fill="currentColor"
            fillRule="evenodd"
            d="M24 21C27.8 24 29.5 27.5 29.5 31.5C29.5 39 20.5 52 16 64C11.5 52 2.5 39 2.5 31.5C2.5 27.5 4.2 24 8 21ZM15.3 39.71A2.8 2.8 0 1 1 16.7 39.71L16.7 61.6A0.7 0.7 0 0 1 15.3 61.6Z"
          />
        </svg>
        <p className="eyebrow hero-eyebrow">
          Universidad de Dagupan · Scholars’ Association for Greater Excellence
        </p>
        <h1 id="home-title" className="hero-title">
          <span>
            Scholars <br />
            Today.
          </span>{" "}
          <span>
            Leaders for <br />
            Tomorrow.
          </span>
        </h1>
        <p className="hero-cue" aria-hidden="true">
          Scroll to Enter
        </p>
      </div>
    </section>
  );
}
