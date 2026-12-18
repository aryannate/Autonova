# Kayro landing page

Next.js (App Router) + TypeScript + Tailwind CSS 4, with GSAP + ScrollTrigger and Lenis for motion.
Layout, type and motion follow the Autonova reference (see `REFERENCE_NOTES.md`); all content is Kayro's own.

## Run it

```bash
cd kayro
npm install
npm run dev        # http://localhost:3000
npm run build && npm start   # production
```

## Structure

```
app/layout.tsx            fonts, metadata, the pre-paint motion flag
app/fonts.ts              Satoshi (300/400/500) and the カイロ subset of Noto Sans JP, via next/font/local
app/globals.css           design tokens (CSS variables + Tailwind @theme), type scale, component styles
app/page.tsx              section order
components/sections/*     Nav, Hero, Statement, Services, Process, Work, ClosingCta, Footer
components/HeroWord.tsx   the work → Kayro → カイロ loop
components/MotionProvider.tsx   loads lib/animations.ts after hydration
lib/animations.ts         shared GSAP setups: Lenis, reveals, pinned statement, process line
lib/content.ts            all copy
public/fonts/             Satoshi woff2 (Fontshare) and NotoSansJP-kairo.woff2 (3 glyphs, 2.6 KB)
```

## Before launch: placeholders

Everything marked `[PLACEHOLDER]` in the code:

- **Contact email:** `CONTACT_EMAIL` in `lib/content.ts` is `hello@example.com`.
- **City:** the hero subhead says "local agencies"; swap in the city name once confirmed.
- **Work section:** all four names, images and summaries are slots. There are no client names, logos or numbers anywhere on the page.
- **The name:** as far as I know, カイロ isn't the Japanese word for "work" (that's usually 仕事, shigoto). The headline doesn't claim a translation, so it reads as wordplay. Don't add a line saying "Kayro means work in Japanese" without a source.

## Checks run (Chromium, production build)

- **Fonts:** every text node renders in Satoshi, except the three カイロ glyphs (Noto Sans JP), as reported by DevTools' rendered-font data. Weights in use: 400 and 500, plus 580 on the カイロ variable font.
- **Layout:** 375 / 768 / 1280 / 1440: no horizontal overflow, no console errors, every reveal completes.
- **Lighthouse:**

  | | Performance | Accessibility | Best Practices | SEO |
  |---|---|---|---|---|
  | Mobile (3 runs) | 98–99 | 96 | 100 | 100 |
  | Desktop | 100 | 96 | 100 | 100 |

- **Layout shift:** CLS 0 on load.
- **Reduced motion:** no Lenis, no pin, no loop. Nothing hidden or dimmed, no inline styles left on elements, and the process timeline shows complete.
- **Hero loop:** cycles every ~3.6 s and pauses when the hero is off-screen; it also pauses when the tab is hidden (via `visibilitychange`).
- **Mobile menu:** focus moves into the drawer, Escape closes it and returns focus, and the closed drawer is `inert`.

## What I couldn't match in the reference, and why

1. **Colour and atmosphere.** The reference is dark with blue/violet "aurora" gradients, glows, a WebGL planet and an orbit canvas. The brief asks for white, black and light green, and the anti-slop list rules out the rest. Only layout, type and motion carry over.
2. **Fonts and weights.** The reference sets its labels in JetBrains Mono and its headline, CTA line and buttons at weight 700. Here everything is Satoshi at 500 or less, as briefed; sizes, tracking and line-heights are the reference's.
3. **Headline case and line-height.** The reference H1 is all caps at line-height 0.9. "We get your work done." is sentence case, and at 0.9 the descenders of "get your" hit line 2, so it uses 1.0.
4. **Scroll statement.** The reference doesn't pin: each word switches on (16% → 100%) with a 0.35 s fade as the paragraph's top passes 82% of the viewport. Per decision 2b, this version pins the section and scrubs each word's opacity continuously from 15% to 100%. The scroll distance (paragraph height + 30% of the viewport) is the reference's; the start point is different, because the scrub begins when the pin begins.
5. **Contrast of the dim words.** Before they're scrolled to, the statement's words sit at 15% opacity, and Lighthouse flags that state (it's the only accessibility issue; the score is 96). Each word reaches full contrast as it's revealed, and reduced motion shows them at full opacity. Passing the automated check at load would mean starting at about 45%, which mostly removes the effect.
6. **Hero entrance.** It uses the same values as the reference (0.9 s, quadratic ease-in, delays 0.15 / 0.23 / 0.31 / 0.39 s, rising 20 px), but runs in CSS instead of GSAP, so it starts at first paint rather than after JavaScript loads.
7. **Swapping word.** No per-letter stagger: animating letters separately breaks kerning in "Kayro" at display size, and the brief marked the stagger optional. The cell is as wide as カイロ (the widest version), so the sentence never moves, but when "work" shows, line 2 sits about 40 px right of centre at 1440 px.
8. **Info bar.** The reference shows four numbers; Kayro shows four true facts, because made-up stats are banned. Text runs longer than numbers, so the bar stays 2×2 up to 1000 px; the reference goes four-across from 761 px.
9. **Green wash on narrow screens.** The briefed `60% 60%` gradient becomes a tall oval on phones and tablets, which reads as a blob. Below 1001 px it's a low, wide wash instead.
10. **Sections left out:** the agents orbit, founders, milestone photos, podcast, FAQ and the contact form. None has a Kayro equivalent in the brief. The reference has no testimonials block, so there was no component to build and park.
11. **Colour tokens.** Green-500 `#3FB765` is 2.6:1 on white, too low for text or a focus ring. Green-600 `#2F9A52` (focus ring, process line) and green-700 `#1E7A3C` (green text) were added; green-500 is used only for decoration.
12. **Not tested:** Safari, Firefox and real phones. Everything above was checked in Chromium only.
