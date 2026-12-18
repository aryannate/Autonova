import { ArrowUp } from "lucide-react";
import { CONTACT_EMAIL, FOOTER } from "@/lib/content";

/** Brand + link columns, a full-width outline wordmark, and a small bottom row (reference §1, row 13). */
export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-line pt-[clamp(70px,8vw,110px)]">
      <div className="wrap grid grid-cols-1 gap-9 min-[421px]:grid-cols-2 lg:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))]">
        <div data-reveal className="min-[421px]:col-span-2 lg:col-span-1">
          <a href="#top" className="text-[26px] font-medium leading-none tracking-[-0.03em]" aria-label="Kayro, back to top">
            Kayro
          </a>
          <p className="mt-[18px] max-w-[26em] text-[15px] text-muted">{FOOTER.blurb}</p>
        </div>
        {FOOTER.columns.map((col) => (
          <nav key={col.title} data-reveal aria-label={col.title}>
            <h2 className="label mb-4 text-[11px] tracking-[0.22em]">{col.title}</h2>
            {col.links.map((l) => (
              <a key={l.label} href={l.href} className="block py-[5px] text-[15px] text-muted transition-colors duration-300 hover:text-ink">
                {l.label}
              </a>
            ))}
          </nav>
        ))}
        <div data-reveal>
          <h2 className="label mb-4 text-[11px] tracking-[0.22em]">Contact</h2>
          {/* [PLACEHOLDER] contact email */}
          <a href={`mailto:${CONTACT_EMAIL}`} className="block py-[5px] text-[15px] text-muted transition-colors duration-300 [overflow-wrap:anywhere] hover:text-ink">
            {CONTACT_EMAIL}
          </a>
        </div>
      </div>

      <div data-reveal className="giant mt-[clamp(60px,8vw,110px)] px-[var(--gut)] leading-none" aria-hidden="true">
        {/* viewBox = the word's ink bounds in Satoshi Medium at 1000 units (measured), plus a little room for kerning */}
        <svg viewBox="64 -740 2544 980" className="block h-auto w-full">
          <text x="0" y="0" fontSize="1000">
            Kayro
          </text>
        </svg>
      </div>

      <div className="wrap flex flex-wrap justify-between gap-x-6 gap-y-3 pb-[30px] pt-7 text-[12px] font-medium uppercase tracking-[0.12em] text-muted">
        <span>© 2026 Kayro</span>
        <a href="#top" className="inline-flex items-center gap-1.5 transition-colors duration-300 hover:text-ink">
          Back to top <ArrowUp size={13} strokeWidth={1.5} aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}
