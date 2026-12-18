import { STATEMENT } from "@/lib/content";

/**
 * Pinned scroll statement (decision 2b in REFERENCE_NOTES.md). The section pins for
 * "paragraph height + 30% of the viewport" (the reference's reveal distance) while each word
 * scrubs from 15% to 100% opacity. Words are plain inline spans, so screen readers read the
 * sentence normally. Without JavaScript, or with reduced motion, all words are at full opacity.
 */
export default function Statement() {
  const words = STATEMENT.split(/\s+/);
  return (
    <section data-statement aria-label="How Kayro works" className="relative flex min-h-svh items-center py-[clamp(110px,15vw,210px)]">
      <div className="wrap">
        <p data-statement-text className="max-w-[20em] text-statement font-medium">
          {words.map((w, i) => (
            <span key={i}>
              <span className="st-w">{w}</span>
              {i < words.length - 1 ? " " : null}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
