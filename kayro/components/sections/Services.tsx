import { ArrowRight, Plus } from "lucide-react";
import { SERVICES, SERVICES_HEAD } from "@/lib/content";

/**
 * Numbered accordion rows (reference §1, row 4): number · title · category · +/− circle.
 * Native <details> with a shared name, so only one row is open at a time without JavaScript.
 * Like the reference, opening is instant; only the icon and the title hover move.
 */
export default function Services() {
  return (
    <section id="services" className="band bg-bg-subtle">
      <div className="wrap">
        <div className="head">
          <h2 data-reveal className="text-h2">
            {SERVICES_HEAD.title[0]}
            <br />
            {SERVICES_HEAD.title[1]}
          </h2>
          <p data-reveal className="lede">
            {SERVICES_HEAD.lede}
          </p>
        </div>

        <div className="svc">
          {SERVICES.map((s, i) => (
            <details key={s.title} name="services" open={i === 0} data-reveal>
              <summary>
                <span className="n">{String(i + 1).padStart(2, "0")}</span>
                <span className="t">{s.title}</span>
                <span className="c label">{s.category}</span>
                <span className="pm" aria-hidden="true">
                  <Plus size={16} strokeWidth={1.5} />
                </span>
              </summary>
              <div className="body">
                <p>{s.body}</p>
                <div className="side">
                  <ul className="chips" aria-label={`${s.title} deliverables`}>
                    {s.chips.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                  <a className="more" href="#contact">
                    Discuss this <ArrowRight className="ar" size={14} strokeWidth={1.5} aria-hidden="true" />
                  </a>
                </div>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
