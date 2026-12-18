import { WORK, WORK_HEAD } from "@/lib/content";

/**
 * Bento grid (reference §1, row 7), 4 case-study slots. Each image placeholder opens with the
 * reference's mask wipe (clip from the bottom, image settles from 1.18× scale).
 *
 * [PLACEHOLDER] every name, image and summary in this section (see lib/content.ts).
 */
export default function Work() {
  return (
    <section id="work" className="band">
      <div className="wrap">
        <div className="head">
          <h2 data-reveal className="text-h2">
            {WORK_HEAD.title}
          </h2>
          <p data-reveal className="lede">
            {WORK_HEAD.lede}
          </p>
        </div>

        <div className="bento">
          {WORK.map((w) => (
            <article key={w.id} className={`tile ${w.id}`} data-reveal>
              <p className="label">{w.type}</p>
              <h3>{w.name}</h3>
              <p className="sum">{w.summary}</p>
              {/* [PLACEHOLDER] project image */}
              <div className="ph" data-reveal-media>
                <div className="ph-in">
                  <span className="label">Image placeholder</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
