"use client";

import { useEffect } from "react";

/**
 * Loads GSAP, ScrollTrigger and Lenis after hydration (in their own chunk, so they stay out of
 * the first-load bundle) and starts every scroll effect. All of it is cleaned up on unmount.
 */
export default function MotionProvider() {
  useEffect(() => {
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    const start = () =>
      import("@/lib/animations").then(({ initMotion }) => {
        if (!cancelled) cleanup = initMotion();
      });
    // Wait for an idle moment after hydration (at most 1.2s), well inside the 3.5s CSS failsafe.
    const idle = window.requestIdleCallback?.(start, { timeout: 1200 });
    const timer = idle === undefined ? window.setTimeout(start, 200) : undefined;
    return () => {
      cancelled = true;
      if (idle !== undefined) window.cancelIdleCallback(idle);
      window.clearTimeout(timer);
      cleanup?.();
    };
  }, []);
  return null;
}
