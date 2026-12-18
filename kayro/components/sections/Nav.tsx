"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { NAV_LINKS } from "@/lib/content";

/**
 * Fixed 72px bar (reference §4). Transparent over the hero; past 8px of scroll it turns into a
 * 78% white bar with an 18px backdrop blur and a hairline. It never hides or shrinks.
 * Below 1101px the links move into a right-hand drawer.
 */
export default function Nav() {
  const [solid, setSolid] = useState(false);
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);
  const drawer = useRef<HTMLElement>(null);
  const menuBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let pending = false;
    const update = () => {
      pending = false;
      setSolid(window.scrollY > 8);
      // Active section: the one under 40% of the viewport height.
      const mid = window.innerHeight * 0.4;
      let cur = "";
      for (const { href } of NAV_LINKS) {
        const s = document.querySelector(href);
        if (!s) continue;
        const r = s.getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid) cur = href;
      }
      setActive(cur);
    };
    const onScroll = () => {
      if (!pending) {
        pending = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const close = useCallback((refocus = true) => {
    setOpen(false);
    if (refocus) menuBtn.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    drawer.current?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  const barSolid = solid || open;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 flex h-[var(--nav-h)] items-center justify-between gap-4 px-[var(--gut)] transition-[background-color,box-shadow,backdrop-filter] duration-[350ms] ${
          barSolid
            ? "bg-white/[.78] shadow-[0_1px_0_var(--border)] backdrop-blur-[18px] backdrop-saturate-[1.4]"
            : "bg-transparent"
        }`}
      >
        <a href="#top" className="inline-flex flex-none items-center py-2 text-[22px] font-medium leading-none tracking-[-0.03em]" aria-label="Kayro, back to top">
          Kayro
        </a>

        <nav aria-label="Sections" className="hidden items-center gap-1 nav:flex">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} className="nav-link" aria-current={active === l.href ? "true" : undefined}>
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <a href="#contact" className="btn btn-sm hidden sm:inline-flex">
            Start a project
          </a>
          <button
            ref={menuBtn}
            type="button"
            className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 border-0 bg-transparent py-0 pl-3 pr-1 text-[12px] font-medium uppercase leading-none tracking-[0.16em] nav:hidden"
            aria-controls="drawer"
            aria-expanded={open}
            onClick={() => setOpen(true)}
          >
            Menu <i className="menu-lines" aria-hidden="true" />
          </button>
        </div>
      </header>

      <div
        className={`fixed inset-0 z-[60] bg-black/40 transition-opacity duration-[350ms] ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
        onClick={() => close()}
        aria-hidden="true"
      />
      <aside
        id="drawer"
        ref={drawer}
        aria-label="Menu"
        inert={!open}
        data-lenis-prevent
        className={`fixed inset-y-0 right-0 z-[61] flex w-[min(380px,90vw)] flex-col overflow-y-auto bg-bg px-7 pb-7 pt-[88px] shadow-[-1px_0_0_var(--border)] transition-transform duration-[450ms] ease-[var(--ease)] ${
          open ? "translate-x-0" : "translate-x-[102%]"
        }`}
      >
        <button
          type="button"
          className="absolute right-4 top-3.5 grid size-11 cursor-pointer place-items-center border-0 bg-transparent"
          aria-label="Close menu"
          onClick={() => close()}
        >
          <X size={20} strokeWidth={1.5} aria-hidden="true" />
        </button>
        {NAV_LINKS.map((l) => (
          <a
            key={l.href}
            href={l.href}
            onClick={() => close(false)}
            className="flex min-h-14 items-center justify-between border-b border-line text-[22px] font-medium tracking-[-0.01em]"
          >
            {l.label}
          </a>
        ))}
        <a href="#contact" onClick={() => close(false)} className="btn btn-solid mt-7">
          Start a project
        </a>
      </aside>
    </>
  );
}
