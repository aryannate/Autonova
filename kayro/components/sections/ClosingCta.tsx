import { ArrowRight } from "lucide-react";
import { CLOSING, CONTACT_EMAIL } from "@/lib/content";

/** Centred giant line, lede, button and email (reference §1, row 12, without the form). */
export default function ClosingCta() {
  return (
    <section id="contact" className="relative isolate overflow-hidden pb-[clamp(90px,10vw,130px)] pt-[clamp(110px,14vw,190px)]">
      <div className="hero-wash pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
      <div className="wrap text-center">
        <h2 data-reveal className="text-giant font-medium">
          {CLOSING.title[0]}
          <br />
          {CLOSING.title[1]}
        </h2>
        <p data-reveal className="lede mx-auto mt-[26px]">
          {CLOSING.lede}
        </p>
        <div data-reveal className="mt-10 flex flex-col items-center gap-5">
          <a href={`mailto:${CONTACT_EMAIL}`} className="btn btn-solid">
            Start a project <ArrowRight className="ar" size={16} strokeWidth={1.5} aria-hidden="true" />
          </a>
          {/* [PLACEHOLDER] contact email */}
          <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex min-h-11 items-center text-[17px] text-muted transition-colors duration-300 hover:text-ink">
            {CONTACT_EMAIL}
          </a>
        </div>
      </div>
    </section>
  );
}
