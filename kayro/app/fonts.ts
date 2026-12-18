import localFont from "next/font/local";

/** Satoshi (Fontshare, ITF Free Font License). Only Light, Regular and Medium are used. */
export const satoshi = localFont({
  src: [
    { path: "../public/fonts/Satoshi-Light.woff2", weight: "300", style: "normal" },
    { path: "../public/fonts/Satoshi-Regular.woff2", weight: "400", style: "normal" },
    { path: "../public/fonts/Satoshi-Medium.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-satoshi",
  display: "swap",
  adjustFontFallback: "Arial",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

/**
 * Noto Sans JP, subset to the three glyphs カ, イ, ロ (plus space). Variable weight axis, so the
 * hero can match Satoshi's optical weight. Used only by the swapping word in the hero.
 */
export const notoJpKairo = localFont({
  src: "../public/fonts/NotoSansJP-kairo.woff2",
  weight: "100 900",
  variable: "--font-jp-kairo",
  display: "swap",
  preload: true,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0020, U+30A4, U+30AB, U+30ED" }],
});
