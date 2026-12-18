import { ArrowRight } from "lucide-react";
import HeroWord from "@/components/HeroWord";
import { HERO } from "@/lib/content";

/**
 * Full-viewport centred hero (reference §1, row 2): headline, lede, two CTAs, and a 4-cell
 * info bar along the bottom. The four first-screen elements enter with the reference's
 * staggered fade-up (0.15s, 0.23s, 0.31s, 0.39s).
 */
export default function Hero() {
  const sentence = `${HERO.before} ${HERO.words[0].text} ${HERO.after}`;
  return (
    <section id="top" className="hero-wash relative isolate flex min-h-[max(720px,100svh)] flex-col">
      <div className="flex flex-1 flex-col items-center justify-center px-[var(--gut)] pb-[8vh] pt-[120px] text-center min-[761px]:pb-[14vh]">
        <h1 data-hero-ui style={{ ["--d" as string]: "0.15s" }} className="text-display font-medium leading-[1]">
          <span className="sr-only">{sentence}</span>
          <span aria-hidden="true">
            {HERO.before}
            <br />
            <HeroWord words={HERO.words} /> {HERO.after}
          </span>
        </h1>
        <p
          data-hero-ui
          style={{ ["--d" as string]: "0.23s" }}
          className="mx-auto mt-[30px] max-w-[33em] text-[clamp(17px,1.45vw,20px)] leading-[1.6] text-muted"
        >
          {HERO.sub}
        </p>
        <div data-hero-ui style={{ ["--d" as string]: "0.31s" }} className="mt-10 flex w-full flex-wrap justify-center gap-3.5 max-[760px]:[&>a]:flex-[1_1_100%]">
          <a href="#contact" className="btn btn-solid">
            Start a project <ArrowRight className="ar" size={16} strokeWidth={1.5} aria-hidden="true" />
          </a>
          <a href="#services" className="btn">
            See services
          </a>
        </div>
      </div>

      <dl
        data-hero-ui
        style={{ ["--d" as string]: "0.39s" }}
        aria-label="Kayro at a glance"
        className="m-0 grid grid-cols-2 border-t border-line-strong xl:grid-cols-4"
      >
        {HERO.facts.map((f, i) => (
          <div
            key={f.label}
            className={`border-line px-[var(--gut)] pb-[26px] pt-[22px] ${
              ["", "border-l", "max-xl:border-t xl:border-l", "border-l max-xl:border-t"][i]
            }`}
          >
            <dt className="label text-[11px] tracking-[0.22em]">{f.label}</dt>
            <dd className="m-0 mt-2.5 text-[clamp(17px,1.5vw,22px)] font-medium leading-[1.2] tracking-[-0.02em]">{f.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
