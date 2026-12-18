"use client";

import { useEffect, useRef } from "react";

type Word = { text: string; lang?: string };

/** Timings from the brief: each version holds ~2.8s, the swap takes 0.8s (0.65s + 0.15s offset). */
const HOLD_MS = 2800;
const SWAP_MS = 800;
/** The h1 entrance (CSS, 0.15s delay + 0.9s) finishes before the first hold starts. */
const ENTRANCE_MS = 1050;

/**
 * The one animated word in the hero headline. All versions are stacked in one inline-grid cell,
 * so the cell is as wide as the widest and the rest of the sentence never shifts.
 * The parent h1 carries the readable sentence; this whole component is aria-hidden.
 */
export default function HeroWord({ words }: { words: readonly Word[] }) {
  const cell = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = cell.current;
    if (!el) return;
    const layers = Array.from(el.children) as HTMLElement[];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const hero = el.closest("section") ?? el;

    let current = 0;
    let onScreen = true;
    let timer: number | undefined;
    let resetTimer: number | undefined;

    const show = (i: number) => layers.forEach((l, j) => l.setAttribute("data-s", j === i ? "in" : "below"));

    const swap = () => {
      const prev = current;
      current = (current + 1) % layers.length;
      layers[prev].setAttribute("data-s", "out");
      layers[current].setAttribute("data-s", "in");
      // Park the outgoing word below once it has faded, ready for its next turn.
      resetTimer = window.setTimeout(() => {
        if (layers[prev].getAttribute("data-s") === "out") layers[prev].setAttribute("data-s", "below");
      }, SWAP_MS + 50);
      schedule(HOLD_MS + SWAP_MS);
    };

    const running = () => !reduce.matches && onScreen && document.visibilityState === "visible";

    function schedule(delay: number) {
      window.clearTimeout(timer);
      timer = running() ? window.setTimeout(swap, delay) : undefined;
    }

    const stop = () => {
      window.clearTimeout(timer);
      timer = undefined;
    };

    const update = () => {
      if (reduce.matches) {
        stop();
        current = 0;
        show(0);
      } else if (running()) {
        if (timer === undefined) schedule(HOLD_MS);
      } else {
        stop();
      }
    };

    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    });
    io.observe(hero);
    document.addEventListener("visibilitychange", update);
    reduce.addEventListener("change", update);

    show(0);
    if (!reduce.matches) schedule(ENTRANCE_MS + HOLD_MS);

    return () => {
      stop();
      window.clearTimeout(resetTimer);
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
      reduce.removeEventListener("change", update);
    };
  }, []);

  return (
    <span ref={cell} className="swap" aria-hidden="true">
      {words.map((w, i) => (
        <span key={w.text} lang={w.lang} className={w.lang === "ja" ? "swap-jp" : undefined} data-s={i === 0 ? "in" : "below"}>
          {w.text}
        </span>
      ))}
    </span>
  );
}
