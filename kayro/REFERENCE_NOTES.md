# Reference notes: Autonova (for the Kayro landing page)

## 0. Sources and caveats

- **Reference studied:** `github.com/aryannate/autonova`, commit `1e2b92a` (the latest; the repo has 6 commits). It is a static site: one `index.html` with inline CSS/JS, plus a motion layer `assets/motion/panthers-motion.{js,css}` (GSAP 3.15.1 + ScrollTrigger + Lenis 1.3.30).
- **Motion layer = your uploaded `panthers-agency-v1.skill`.** The CSS is byte-identical. The JS differs in one place, Autonova's "Local patch": elements in a reveal batch that are already off-screen are shown at once and get no stagger slot. All timings below come from reading that code, not from guessing.
- **How measured:** I served the repo locally and rendered it in Chromium at 1440, 1280, 768 and 375 px, reading computed styles and taking screenshots. Satoshi loads from Fontshare, which this sandbox blocks, so the renders fell back to Manrope. Every size and spacing value below comes from the CSS, so the fallback does not affect them.
- **Your attached screenshot shows a different site.** It is light, with a blue accent, a 3×2 capability card grid and a vertical process timeline. Its sections roughly match (hero → stats → services → "one intelligent layer" → process → work → CTA), but no commit in the repo matches it. These notes use the **repo** as the spec, because it is the site you linked and the only one I can measure. See decision 1 at the end.
- **The reference is a dark site** (`#03040a`), with a later "aurora" colour layer: blue/violet/cyan gradients, glows and gradient text. The Kayro brief asks for white, black type and light green. So I copy layout, spacing, type and motion, and swap colour and atmosphere for your tokens. The aurora layer, WebGL planet and glowing orbit canvas fail your anti-slop list and are not carried over.

---

## 1. Sections, in order

| # | Section (id) | What it's for | Layout pattern | Kayro? |
|---|---|---|---|---|
| 1 | Nav (`.nav`) | Wordmark, section links, CTA | Fixed bar, 3 zones | Yes |
| 2 | Hero (`#top`) | Big claim + one-line lede + 2 CTAs; a 4-cell stats bar pinned to the bottom of the hero | Full-viewport (`min-height: max(720px,100svh)`), **centred** text column; WebGL planet-horizon canvas behind | Yes (green wash instead of WebGL) |
| 3 | Mission statement (`.mission`) | One large paragraph that lights up word by word as you scroll, then a small "as featured in" meta line under a hairline | Left-aligned, max-width 20em | Yes: the scroll text reveal |
| 4 | Services (`#services`, light band) | What they do | `.head` (H2 left, lede right) + a **numbered accordion list** of 6 rows (`<details>`): number · big title · category label · +/− circle; open row shows description, chips, "Discuss this →" link | Yes, same list pattern |
| 5 | Agents (`#agents`) | "One autonomous layer": a numbered list beside a canvas orbit animation that highlights list items in turn | 2 columns (list / canvas) | No (no matching Kayro content; the canvas is decorative) |
| 6 | Process (`#process`) | 4-stage "launch sequence" | `.head` + **horizontal 4-column timeline**: a hairline with a scroll-driven progress fill, a dot per step, mono label `T-03…T-00`, H3, subtitle, description. Then a bordered "ETA" strip | Yes, 5 steps |
| 7 | Work (`#work`) | Example systems | `.head` + **bento grid** (6 cols; tile A spans 4×2, the rest span 2) with CSS-drawn mock UIs inside tiles | Yes, 4 tiles, image placeholders |
| 8 | Founders (`#founder`) | Group photo, bio, team list, pull quote, press box | Wide photo, then 2 columns | No |
| 9 | Journey (`#journey`) | Milestone photos | Endless horizontal drift rail (18 px/s), drag + arrows + pause | No |
| 10 | Podcast (`#podcast`) | Video embed | 16:9 player with play button | No |
| 11 | FAQ (`#faq`) | Questions | 2 cols: H2 + lede / accordion | No (not in your section list) |
| 12 | Contact (`#contact`) | Closing CTA | Giant centred uppercase line, lede, planet-horizon arc, then 2 cols: facts list (email, studio, response time) / form | Yes: line + button + email placeholder (no form; see §9) |
| 13 | Footer | Brand + link columns + giant outline wordmark + bottom bar | 4-col grid, full-width outline logo, small mono bottom row | Yes |

**Testimonials:** the reference has none. The closest thing is a single pull quote in the founders section, so there is no testimonials component to build and park.

---

## 2. Grid and spacing

- **Container `.wrap`:** `max-width: calc(1280px + 2 × gutter)`, `padding: 0 gutter`, centred. Gutter `--gut: max(20px, 5vw)`.

| Viewport | Gutter | Content width | Content left edge |
|---|---|---|---|
| 1440 | 72 px | 1280 px | 80 px |
| 1280 | 64 px | 1152 px | 64 px |
| 768 | 38.4 px | 691 px | 38 px |
| 375 | 20 px | 335 px | 20 px |

- **No global 12-column grid.** Each section has its own grid:
  - **Section intro `.head`:** `grid-template-columns: 1.15fr 1fr`, gap `24px clamp(32px,6vw,96px)`, `align-items: end` (H2 left, lede right, bottoms aligned), `margin-bottom: clamp(52px,7vw,96px)`. One column at ≤860.
  - **Service rows:** `64px | 1fr | 170px | 44px`, gap 16. ≤820: `40px | 1fr | 44px` (category hidden). ≤480: `1fr | 44px` (number hidden). The open body reuses the columns: description in col 2, chips + link in col 3.
  - **Process:** 4 equal columns, column gap `clamp(20px,3vw,44px)`. ≤860: one column with the rail running vertically down the left (7 px in), items indented 44 px, row gap 40.
  - **Bento:** 6 columns, gap 14, `grid-auto-rows: minmax(250px,auto)`. ≤1000: 2 columns. ≤640: 1.
  - **Contact:** `0.8fr | 1.2fr`, gap `clamp(36px,6vw,90px)`. ≤860: 1 col.
  - **Footer:** `1.6fr | 1fr | 1fr | 1fr`, gap 36. ≤860: 2 cols (brand spans both). ≤420: 1.
- **Section padding (top = bottom):**

| Block | Rule | 1440 | 1280 | 768 | 375 |
|---|---|---|---|---|---|
| Standard band | `clamp(100px,13vw,180px)` | 180 | 166 | 100 | 100 |
| Mission statement | `clamp(110px,15vw,210px)` | 210 | 192 | 115 | 110 |
| Contact | top `clamp(110,14vw,190)`, bottom `clamp(90,10vw,130)` | 190/130 | 179/128 | 110/90 | 110/90 |
| Footer | top `clamp(70,8vw,110)` | 110 | 102 | 70 | 70 |

- **Hero:** content column padding `120px gutter 14vh` (8vh at ≤760), vertically centred in the remaining height.
- **Breakpoints used:** 1100 (nav collapses), 1000, 960, 900, 860 (main 2-col → 1-col), 820, 760, 700, 640, 560 (nav CTA hidden), 480, 420. The motion layer uses 810 / 1200.
- `scroll-padding-top: 72px` (nav height) for anchor jumps; `overflow-x: clip` on body.

---

## 3. Type

The reference uses one sans family (Satoshi, Manrope fallback) for everything, plus **JetBrains Mono** for small labels. Weights 400 / 500 / 700. Tracking gets tighter as size grows; line-height goes as low as 0.9.

| Role | Size | Weight | Letter-spacing | Line-height | Case | Values at 1440 / 1280 / 768 / 375 |
|---|---|---|---|---|---|---|
| H1 (hero) | `clamp(48px, 8.8vw, 140px)` | 700 | −0.045em | 0.9 | UPPER | 126.7 / 112.6 / 67.6 / 48 |
| Closing CTA line `.big` | `clamp(56px, 11vw, 170px)` | 700 | −0.05em | 0.88 | UPPER | 158.4 / 140.8 / 84.5 / 56 |
| H2 | `clamp(38px, 5.2vw, 76px)` | 500 | −0.04em | 1.0 | Sentence | 74.9 / 66.6 / 39.9 / 38 |
| Statement paragraph | `clamp(30px, 4.3vw, 64px)` | 500 | −0.035em | 1.1 | Sentence | 61.9 / 55.0 / 33.0 / 30 |
| Service row title | `clamp(26px, 3.6vw, 54px)` | 500 | −0.035em | 1.05 | Title | 51.8 / 46.1 / 27.6 / 26 |
| Process step H3 | `clamp(26px, 2.4vw, 34px)` | 500 | −0.03em | 1.25 | — | 34 / 30.7 / 26 / 26 |
| H3 (cards) | 20–26 px | 500 | −0.015em | 1.25 | — | |
| Lede | `clamp(17px, 1.35vw, 19px)` (hero: up to 20) | 400 | normal | 1.6 | — | 19 / 17.3 / 17 / 17; max-width 34em, muted |
| Body | 17 px | 400 | normal | 1.6 | — | secondary text 15–16 px |
| Labels / meta | 11–13 px **mono** | 500 | 0.12–0.3em | 1–1.7 | UPPER | step labels 13 px/.16em; dt/kickers 11 px/.22em |
| Buttons, nav links | 12–13 px | 700 | 0.16em | 1 | UPPER | |

Numbers use `font-variant-numeric: tabular-nums`. Text is `-webkit-font-smoothing: antialiased`.

**Kayro adaptation (per the brief):** Satoshi for all text, mono labels included (they become Satoshi 500 uppercase with the same tracking). Weights are capped at 500, so the H1, the CTA line and buttons drop from 700 to 500 and get their weight from size and tracking. The sizes, clamps, tracking and line-heights above carry over as they are.

---

## 4. Navbar

- **Geometry:** `position: fixed`, height **72 px**, side padding = gutter. Logo left (26 px tall); links centred; right zone holds a small outline button "Start a project" (40 px tall).
- **Links:** 12 px, 700, uppercase, 0.16em tracking, 40 px tall hit area, 13 px side padding, 4 px gap.
- **On scroll:**
  - Over the hero at `scrollY ≤ 8`: fully transparent.
  - Past 8 px: solid, translucent background (`rgba(bg, .78)`) + `backdrop-filter: blur(18px) saturate(140%)` + a 1 px hairline drawn as `box-shadow: 0 1px 0 line`.
  - Over a light section: inverts to `rgba(243,243,241,.86)` with dark text (it checks which `[data-tone]` section sits under y = 36 px).
  - The bar transitions background/colour/shadow over 0.35 s. It **does not hide or shrink**. The motion library's hide-on-scroll is switched off (`header: false`).
- **Active section:** the link for the section under 40% of the viewport keeps its underline on.
- **Mobile (≤1100):** links hidden; a "Menu" text button with a two-line icon appears. At ≤560 the CTA hides too. The menu is a **right-hand drawer**: `width: min(380px, 90vw)`, slides in with `translateX(102% → 0)` over 0.45 s on `cubic-bezier(.2,.7,.2,1)`, with a scrim (`rgba(0,0,0,.6)`) fading in over 0.35 s. Inside: 22 px / 500 link rows, 56 px tall with hairline dividers, then a solid full-width CTA. Close with ×, scrim click, a link click or Escape. Focus moves to the first link; the drawer is `inert` while closed. No curtain or stagger animation (the library's `menu` option is not used).

---

## 5. Every animation

Easing names are the motion library's: `power2.in` is GSAP's quadratic ease-in (it accelerates; an unusual choice for entrances, but that is what ships). `--ease` = `cubic-bezier(.2,.7,.2,1)` is the site's own UI ease.

| Effect | Trigger | Duration | Easing | Stagger | Scrub / one-shot | Details |
|---|---|---|---|---|---|---|
| **Smooth scroll** (Lenis) | Always, desktop pointers only | — | lerp 0.075, wheelMultiplier 0.95 | — | — | Driven from `gsap.ticker`, `lagSmoothing(0)`; anchors glide. Off on touch (`hover:none` / `pointer:coarse`) and under reduced motion. |
| **Hero entrance** | Page load (elements hidden before first paint by a head script) | 0.9 s each | `power2.in` | Delays 0.15, 0.23, 0.31, 0.39 s (h1, lede, CTAs, stats bar) | One-shot | From opacity 0 + y 20 px to rest. Done ≈1.3 s after load. CSS failsafe un-hides at 3.5 s if JS dies. |
| **Section reveal** | `ScrollTrigger.batch`, start `clamp(top 88%)` | opacity 0.75 s; y 0.95 s | `power2.in` | 0.08 s per element in a batch (only on-screen elements get a slot) | One-shot | From opacity 0, y 40 px. Applied to: section-head children (H2, lede), each service row, each process step + ETA strip, each bento tile, footer columns, CTA heading/lede/columns. An end-of-page sweep catches stragglers. |
| **Image mask wipe** (inside reveals) | Same as the reveal | clip 0.95 s; scale 1.15 s (starts +0.08 s) | `power2.in` | as reveal | One-shot | Wrapper `clip-path: inset(100% 0 0 0) → inset(0)`; image `scale 1.18 → 1`. Only for images ≥120 px wide, alone in their wrapper. |
| **Statement word reveal** | Scroll position | — | — | per word | Scroll-linked, **not pinned** | See §6. |
| **Process progress line** | Scroll position (rAF-throttled scroll listener) | — | linear mapping | — | Scroll-linked (scrub, no lag) | `p = clamp((0.78·vh − top) / (height + 0.25·vh), 0, 1)`. A line over the hairline fills with `scaleX(p)` from the left (`scaleY` on mobile). Step *i* turns "on" when `p ≥ i/4 + 0.02`: its dot fills and gets a 6 px soft ring, its label darkens/brightens; 0.4 s transitions. |
| **Stat count-up** | 60% of a stat visible | 1.5 s | ease-out cubic | — | One-shot | Not used: no stats on Kayro. |
| **Service accordion** | Click | Icon 0.45 s; title hover shift 0.45 s | `--ease` | — | — | One row open at a time. Opening is **instant**: the library's 450 ms `fold` height animation exists but is not switched on here. |
| Agents orbit canvas, hero WebGL planet, journey drift rail | Continuous | — | — | — | Loops | Not carried over (no matching section, or decorative). |

Reduced motion (`prefers-reduced-motion: reduce` or `html[data-motion="reduced"]`): no Lenis, nothing pre-hidden, every reveal marked done, statement fully lit, all CSS transitions and animations off.

---

## 6. The scroll text reveal in detail

- **Not pinned.** The paragraph scrolls normally inside a section with 210 px top/bottom padding (at 1440).
- **Word by word.** The text is split on whitespace into `<span class="w">` words. Not by line, not by character.
- **How a word lights:** a scroll progress `p` sets how many words are lit, `n = round(p × N)`. Words `< n` get class `.on`, and each word's **colour** transitions over **0.35 s**. Each word steps from dim to full with a short fade; there is no continuous opacity interpolation.
- **Timing:** `p = clamp((0.82·vh − top) / (height + 0.3·vh), 0, 1)`, where `top` and `height` belong to the paragraph.
  - **Start:** when the paragraph's top reaches 82% of the viewport height.
  - **End:** after a further `paragraph height + 30% of the viewport` of scrolling. At 1440×900, with a 272 px paragraph, that is ≈542 px of scroll.
- **Opacity:** dim words are `rgba(255,255,255,.16)` on black, so **16% at the start**; lit words are solid, **100% at the end**. Four keywords get gradient text when lit (aurora layer, not carried over).
- **Also available in the same motion library, but not used on this page:**
  - Panthers' `scrub`: per **character**, from 40% to 100% opacity, `stagger 0.05`, `start top 80%` → `end top 10%`, `scrub: true`.
  - Panthers' `stack`: the statement section **pins** (sticky) while the next section slides over it, and it scales to 0.96 and dims to 35%.
- **Conflict with the brief:** you asked for a *pinned* paragraph with a per-word scrub from ~15% to 100% that matches the reference's timing exactly. The reference is unpinned. See decision 2.

---

## 7. Hover and focus states

- **Buttons:** 50 px tall (small: 40), padding 0 26 (small: 18), 1.5 px border, **2 px radius**, 13 px 700 uppercase with 0.16em tracking.
  - Outline button: on hover, fills with the ink colour and the text inverts (0.3 s on background/colour/border).
  - Solid button: on hover, becomes the outline style.
  - A trailing "→" nudges 4 px right on hover (0.3 s, `--ease`).
  - The aurora layer adds a coloured glow shadow and a gradient hover fill. Not carried over.
- **Nav links:** a 1.5 px underline grows from the left (`scaleX 0 → 1`, 0.35 s, `--ease`) on hover; it stays on for the active section.
- **Service rows:** the title slides 10 px right on hover (0.45 s). When open, the +/− circle (44 px, 1 px border) fills with ink and rotates 45° so the + becomes ×.
- **Text links ("Discuss this →"):** permanent 1.5 px underline; the arrow nudges on hover.
- **Bento tiles:** the hairline border darkens/brightens (0.4 s). No lift, no scale.
- **Images:** a slow zoom on hover (portrait: 1.04 → 1.07 over 1.4 s; cards: up to 1.035).
- **Footer links:** muted to full ink.
- **Focus:** `:focus-visible` gives a 2 px solid outline with a 3 px offset, in the colour that contrasts with the surface (white on dark, black on light). Inputs get a coloured bottom border plus a 1.5 px under-shadow. There is a skip link ("Skip to content") that drops in on focus.
- **Cursor:** the system cursor. No custom cursor or `[VIEW]` label (the library has one; it is switched off). Only the journey rail switches to grab/grabbing.

---

## 8. Small details

- **Radii:** effectively none. Buttons 2 px; cards, tiles, chips and the ETA strip are square. Only round things are round (the +/− circle, process dots).
- **Borders:** 1 px hairlines carry the structure: row dividers, the services list top and bottom, the ETA strip, tile outlines, the footer top border, the line above the statement meta. Light surfaces use `#d9d9d6`; dark ones use white at 13%.
- **Shadows:** none in the base design. Every shadow comes from the aurora glow layer, which Kayro drops.
- **Numbering:** services are `01`–`06` in mono 13 px, muted. Process steps count down as `T-03 … T-00` (mono 13 px, 0.16em). A boxed index-label component (`.idx`) is defined but not used in the markup.
- **Labels:** small uppercase mono metadata everywhere: the category on the right of each service row, kickers above tile titles, `dt` labels in the facts list and footer headings.
- **Chips:** 1 px bordered rectangles, mono 12 px, on white.
- **Section intro pattern:** almost every section opens with the same `.head`: big H2 on the left, muted lede on the right, aligned at the bottom.
- **ETA strip:** a bordered box below the process steps with a mono label, a sentence and one emphasised phrase.
- **Footer:** after the link columns comes a **full-width outline version of the wordmark** (stroke only, 0.45 px non-scaling stroke at 20% opacity), then a bottom row of mono 12 px text: copyright left, "Back to top ↑" right.
- **Icons:** no icon set. Arrows are text glyphs (→ ↑ ↗); plus, minus and the menu icon are drawn in CSS. For Kayro I'd use Lucide (1.5 px stroke) for arrow-right, plus, menu and x only.
- **Alignment:** the hero and the closing CTA line are **centred**; every other section is **left-aligned editorial**.

---

## 9. Kayro plan: section → reference pattern

| Kayro section | Built like |
|---|---|
| Nav | §4 exactly: transparent over the hero, then white at 78% opacity + blur + hairline. Kayro wordmark in Satoshi Medium. Drawer menu under 1100 px. |
| Hero | Centred hero, same H1 clamp/tracking and the same entrance stagger. Headline **"We get your work done."** After the entrance, only the word "work" loops through three states: **work → Kayro → カイロ → work…** (hold each ~2.5–3 s, 0.8 s swap). The rest of the line never moves. All three sit in one inline-grid cell as wide as the widest of them; カイロ is scaled to ~0.9× and baseline-aligned. Screen readers get "We get your work done." once; the animated layers are `aria-hidden`, and カイロ has `lang="ja"`. Reduced motion shows "work" (the sentence only reads correctly with it). Soft green radial wash replaces the WebGL. Info bar: see decision 3. |
| Scroll text reveal | §6, with the pinning choice from decision 2. |
| Services | The numbered accordion rows, each with a category label, a specific description, chips for deliverables and "Discuss this →". Rows reveal with a stagger. **9 rows** (the reference has 6; the list pattern takes more rows without changing). The reference's right-hand category column groups them:<br>01 Web Development · 02 App Development · 03 Android Apps · 04 iOS Apps (label **Build**)<br>05 SEO · 06 Social Media Marketing · 07 Performance Marketing (label **Grow**)<br>08 AI Integration · 09 AI Content & Ads (label **AI**)<br>The hero subhead names all of it in one line, e.g. "One team for your web, apps, SEO, marketing and AI work." |
| Process | The horizontal timeline with the scroll-driven progress line, 5 steps (Discovery, Plan, Build, Launch, Support), numbered `01–05`, then the ETA strip with a `[PLACEHOLDER]` duration. |
| Work | The bento grid with 4 tiles (one 4×2, two 2×1, one 6-wide), image placeholders inside the mask-wipe reveal, a project type and a one-line summary, all marked `[PLACEHOLDER]`. |
| Closing CTA + footer | Centred giant line, a "Start a project" button and an email placeholder, then the reference footer with columns, the giant outline "Kayro" wordmark and the bottom row. The contact form is left out, as your brief doesn't ask for one. |

### Narrative and copy direction

**The story:** every agency has a few A1 players, the people who do its best work. Kayro works with those people, from inside agencies across [CITY PLACEHOLDER]. So you don't spend weeks finding out which agency has them, or hope your project lands on their desk. You hand the work to Kayro, and they do it. The name is the promise: Kayro = work.

Drafts in that voice (plain, short sentences, none of the banned words):

- **Hero subhead:** "The best people inside [CITY PLACEHOLDER]'s agencies, working as one team on your web, apps, marketing and AI."
- **Scroll statement (pinned reveal):** "Every agency has a few people who do its best work. Finding them takes weeks, and even then your project may not reach them. They already work with Kayro. Brief us once, and they get it done."
- **Services intro:** H2 "Everything you'd hire four agencies for." Lede: "Build, grow and automate, from one brief and one team."
- **Process intro:** H2 "One brief. One team." Lede: "The same five steps for every project, from first call to ongoing support."
- **Closing CTA line:** "Skip the search. Send us the work."
- **Info bar (if decision 3b):** "Services: Build · Grow · AI" · "Platforms: Web · Android · iOS" · "One team, one point of contact" · "Reply time: [PLACEHOLDER]".

"Across [CITY PLACEHOLDER]": the brief says "locally" but doesn't name the place, so the city stays a placeholder until you give it.

## 10. What I can't match, or will change on purpose

- **Colour and atmosphere:** dark + aurora becomes white + light green (your brief). No glows, gradient text or WebGL.
- **Mono labels:** they become Satoshi (your brief: no other font).
- **700 weight:** capped at 500 (your brief).
- **Uppercase H1:** the reference's hero and CTA lines are uppercase. "We get your work done." with a word cycling through work / Kayro / カイロ reads better in sentence case, and uppercase would change each word's width. I plan sentence case and will keep the clamp and tracking unless you say otherwise.
- **Sections with no Kayro equivalent** (agents orbit, founders, journey, podcast, FAQ): left out. Their motion doesn't appear anywhere else, so no motion is lost.
- **The screenshot's design** (blue accents, 3×2 card grid, vertical process timeline, dark horizontal work slider): not used, since it isn't the repo's site. The services and process patterns above come from the repo.

## Decisions for you

**Resolved:** built with the recommended answers (1: the repo; 2: (b) pinned scrub; 3: (b) four true facts). See `README.md` for what was built and what differs.

1. **Reference:** follow the **repo** (`aryannate/autonova`), not the screenshot, which shows a different site. *(Recommended: the repo.)*
2. **Scroll text reveal:**
   - **(a)** Exactly as the reference: unpinned, word by word, 16% → 100%, starting when the paragraph's top reaches 82% of the viewport and running for its height + 30vh.
   - **(b)** As your brief says: pinned, with each word's opacity scrubbed continuously from 15% to 100%. The pin would hold for the same scroll distance as the reference (paragraph height + 30vh), with the paragraph centred.

   *(Recommended: (b), since it's what you asked for and keeps the reference's pacing, but it is not an exact match.)*
3. **Hero stats bar:** the reference has 4 numbers; your brief bans made-up stats.
   - **(a)** Drop the bar.
   - **(b)** Keep the bar's layout with four true, non-numeric facts (for example "Services: SEO · Web · AI · Apps", "Platforms: Web · Android · iOS", "One team, one contact", "Reply time: [PLACEHOLDER]").

   *(Recommended: (b), since it keeps the hero's rhythm.)*
4. **Satoshi files:** resolved. You allowed `api.fontshare.com` and `cdn.fontshare.com`, so I'll download the Light, Regular and Medium woff2 files into `/public/fonts` when the build starts.
