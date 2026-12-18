import { PROCESS, PROCESS_HEAD, PROCESS_NOTE } from "@/lib/content";

/**
 * Horizontal timeline (reference §1, row 6). A hairline runs across the steps; a green line
 * fills it as you scroll ('top 78%' → 'bottom 53%'), and each step's dot fills as the line
 * passes it. Below 861px the line runs down the left edge.
 */
export default function Process() {
  return (
    <section id="process" className="band">
      <div className="wrap">
        <div className="head">
          <h2 data-reveal className="text-h2">
            {PROCESS_HEAD.title[0]}
            <br />
            {PROCESS_HEAD.title[1]}
          </h2>
          <p data-reveal className="lede">
            {PROCESS_HEAD.lede}
          </p>
        </div>

        <ol className="seq" data-process>
          {PROCESS.map((step, i) => (
            <li key={step.title} data-reveal>
              <p className="tm">{String(i + 1).padStart(2, "0")}</p>
              <h3>{step.title}</h3>
              <p className="s">{step.sub}</p>
              <p className="d">{step.body}</p>
            </li>
          ))}
        </ol>

        <p className="eta" data-reveal>
          <span className="label">{PROCESS_NOTE.label}</span>
          <span>
            {PROCESS_NOTE.text} <b>{PROCESS_NOTE.em}</b>
          </span>
        </p>
      </div>
    </section>
  );
}
