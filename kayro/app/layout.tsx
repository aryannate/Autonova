import type { Metadata, Viewport } from "next";
import { satoshi, notoJpKairo } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kayro: we get your work done",
  description:
    "Kayro is one team for your web, apps, SEO, marketing and AI work, made up of the best people from inside local agencies.",
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

/* Runs before first paint: marks the page for scroll reveals (skipped under reduced motion),
   so content that animates in is hidden from the start instead of flashing. A CSS failsafe
   shows everything after 3.5s if the motion script never starts. */
const motionFlag = `(function(d){try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;d.documentElement.classList.add('motion')}catch(e){}})(document)`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${satoshi.variable} ${notoJpKairo.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionFlag }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
