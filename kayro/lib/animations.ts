/**
 * Shared GSAP + ScrollTrigger + Lenis setups.
 *
 * Every value here comes from the reference (Autonova's motion layer, itself built on
 * panthers.agency's motion system). See REFERENCE_NOTES.md §5–§6 for the source of each number.
 * Only transform, opacity and filter are animated.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

/** Reference values. */
export const MOTION = {
  lenis: { lerp: 0.075, wheelMultiplier: 0.95 },
  reveal: { start: "clamp(top 88%)", y: 40, stagger: 0.08, opacity: 0.75, rise: 0.95 },
  media: { clip: 0.95, scaleFrom: 1.18, scale: 1.15, scaleDelay: 0.08 },
  /** Pinned word scrub. Distance = paragraph height + 30% of the viewport (reference). */
  statement: { from: 0.15, extraVh: 0.3, wordStep: 0.1, wordFade: 0.3 },
  /** Process progress: p = (0.78vh − top) / (height + 0.25vh)  →  'top 78%' to 'bottom 53%'. */
  process: { start: "top 78%", end: "bottom 53%", lead: 0.02 },
} as const;

const REDUCED = "(prefers-reduced-motion: reduce)";
const FULL = "(prefers-reduced-motion: no-preference)";
const FINE_POINTER = "(hover: hover) and (pointer: fine)";

let registered = false;
function register() {
  if (registered) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  registered = true;
}

/* ------------------------------------------------------------------ */
/* Smooth scroll (desktop pointers only)                               */
/* ------------------------------------------------------------------ */
export function setupLenis(): () => void {
  const lenis = new Lenis({
    lerp: MOTION.lenis.lerp,
    wheelMultiplier: MOTION.lenis.wheelMultiplier,
    smoothWheel: true,
    anchors: true,
    autoRaf: false,
  });
  lenis.on("scroll", ScrollTrigger.update);
  const tick = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  return () => {
    gsap.ticker.remove(tick);
    gsap.ticker.lagSmoothing(500, 33);
    lenis.destroy();
  };
}

/* ------------------------------------------------------------------ */
/* Scroll reveal: fade + rise, with an optional media mask wipe        */
/* ------------------------------------------------------------------ */
type RevealEl = HTMLElement & { __playing?: boolean };

export function setupReveals(root: ParentNode = document): () => void {
  const els = Array.from(root.querySelectorAll<RevealEl>("[data-reveal]"));
  const { reveal, media } = MOTION;

  const partsOf = (el: HTMLElement) => {
    const clip = Array.from(el.querySelectorAll<HTMLElement>("[data-reveal-media]"));
    const grow = clip.map((c) => c.firstElementChild as HTMLElement).filter(Boolean);
    return { clip, grow };
  };

  els.forEach((el) => {
    el.__playing = false;
    gsap.set(el, { opacity: 0, y: reveal.y });
    const { clip, grow } = partsOf(el);
    if (clip.length) {
      gsap.set(clip, { clipPath: "inset(100% 0% 0% 0%)" });
      gsap.set(grow, { scale: media.scaleFrom });
    }
  });

  const finish = (el: HTMLElement) => {
    el.setAttribute("data-revealed", "");
    gsap.set(el, { clearProps: "opacity,transform" });
    const { clip, grow } = partsOf(el);
    if (clip.length) {
      gsap.set(clip, { clearProps: "clipPath" });
      gsap.set(grow, { clearProps: "transform" });
    }
  };

  const play = (batch: Element[]) => {
    const fresh = (batch as RevealEl[]).filter((el) => !el.__playing && (el.__playing = true));
    if (!fresh.length) return;
    const tl = gsap.timeline();
    let slot = 0;
    fresh.forEach((el) => {
      // Elements already scrolled past (after an anchor jump) appear at once and take no stagger slot.
      const b = el.getBoundingClientRect();
      if (b.bottom <= 0) return finish(el);
      const at = slot++ * reveal.stagger;
      const { clip, grow } = partsOf(el);
      tl.to(el, { opacity: 1, duration: reveal.opacity, ease: "power2.in", overwrite: true }, at);
      tl.to(el, { y: 0, duration: reveal.rise, ease: "power2.in" }, at);
      if (clip.length) {
        tl.to(clip, { clipPath: "inset(0% 0% 0% 0%)", duration: media.clip, ease: "power2.in" }, at);
        tl.to(grow, { scale: 1, duration: media.scale, ease: "power2.in" }, at + media.scaleDelay);
      }
      tl.call(finish, [el], at + (clip.length ? media.scaleDelay + media.scale : reveal.rise));
    });
  };

  ScrollTrigger.batch(els, { start: reveal.start, once: true, onEnter: play });

  // End-of-page sweep: hidden elements sit 40px low, so a trigger near the very bottom can become
  // unreachable. Reveal anything left on screen once the page bottom is reached.
  const sweep = () => {
    const se = document.scrollingElement || document.documentElement;
    if (window.scrollY + window.innerHeight < se.scrollHeight - (reveal.y + 24)) return;
    play(els.filter((el) => !el.__playing && el.getBoundingClientRect().top < window.innerHeight));
  };
  window.addEventListener("scroll", sweep, { passive: true });
  return () => window.removeEventListener("scroll", sweep);
}

/** Reduced motion: nothing is hidden, just mark reveals as done. */
export function markRevealed(root: ParentNode = document) {
  root.querySelectorAll("[data-reveal]").forEach((el) => el.setAttribute("data-revealed", ""));
}

/* ------------------------------------------------------------------ */
/* Statement: pinned, word-by-word opacity scrub (15% → 100%)          */
/* ------------------------------------------------------------------ */
export function setupStatement(section: HTMLElement) {
  const text = section.querySelector<HTMLElement>("[data-statement-text]");
  const words = section.querySelectorAll<HTMLElement>(".st-w");
  if (!text || !words.length) return;
  const { from, extraVh, wordStep, wordFade } = MOTION.statement;

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: section,
      start: "top top",
      end: () => `+=${text.offsetHeight + window.innerHeight * extraVh}`,
      pin: true,
      scrub: true,
      invalidateOnRefresh: true,
    },
  });
  tl.fromTo(words, { opacity: from }, { opacity: 1, ease: "none", duration: wordFade, stagger: wordStep });
}

/* ------------------------------------------------------------------ */
/* Process: progress line + active steps                               */
/* ------------------------------------------------------------------ */
export function setupProcess(list: HTMLElement) {
  const steps = Array.from(list.querySelectorAll<HTMLElement>(":scope > li"));
  const n = steps.length;
  const paint = (p: number) => {
    list.style.setProperty("--p", p.toFixed(3));
    steps.forEach((li, i) => li.classList.toggle("on", p >= i / n + MOTION.process.lead));
  };
  ScrollTrigger.create({
    trigger: list,
    start: MOTION.process.start,
    end: MOTION.process.end,
    onUpdate: (self) => paint(self.progress),
    onRefresh: (self) => paint(self.progress),
  });
}

/** Reduced motion: the timeline shows complete. */
export function showProcessComplete(list: HTMLElement) {
  list.style.setProperty("--p", "1");
  list.querySelectorAll(":scope > li").forEach((li) => li.classList.add("on"));
}

/* ------------------------------------------------------------------ */
/* Page setup                                                          */
/* ------------------------------------------------------------------ */
/**
 * Starts every scroll effect on the page. Returns a cleanup that kills all ScrollTriggers,
 * tweens, listeners and Lenis. Re-runs automatically if the reduced-motion setting changes.
 */
type Conditions = { full: boolean; reduce: boolean; fine: boolean };
const CONDITIONS = { full: FULL, reduce: REDUCED, fine: FINE_POINTER };

/** Hands control back to the browser between setup steps, so no single task blocks input. */
const yieldToMain = () =>
  new Promise<void>((resolve) => {
    const s = (globalThis as { scheduler?: { yield?: () => Promise<void> } }).scheduler;
    if (s?.yield) s.yield().then(resolve);
    else setTimeout(resolve, 0);
  });

export function initMotion(): () => void {
  register();
  const html = document.documentElement;
  const mm = gsap.matchMedia();
  const statement = document.querySelector<HTMLElement>("[data-statement]");
  const process = document.querySelector<HTMLElement>("[data-process]");
  let dead = false;

  // Each step is its own matchMedia handler: all of them re-run (in order) if the
  // reduced-motion setting changes, and mm.revert() undoes every one.
  const steps: Array<(c: Conditions) => void | (() => void)> = [
    ({ full, fine }) => {
      if (!full) {
        html.classList.remove("motion");
        markRevealed();
        if (process) showProcessComplete(process);
        return;
      }
      html.classList.add("motion");
      if (fine) return setupLenis();
    },
    // The pin goes before the triggers further down, so they measure its spacing.
    ({ full }) => {
      if (full && statement) setupStatement(statement);
    },
    ({ full }) => {
      if (full && process) setupProcess(process);
    },
    ({ full }) => (full ? setupReveals() : undefined),
  ];

  (async () => {
    for (const step of steps) {
      if (dead) return;
      mm.add(CONDITIONS, (ctx) => step(ctx.conditions as Conditions));
      await yieldToMain();
    }
    if (dead) return;
    html.classList.add("motion-ready");
    ScrollTrigger.refresh();
  })();

  return () => {
    dead = true;
    mm.revert();
    html.classList.remove("motion-ready");
  };
}
