import MotionProvider from "@/components/MotionProvider";
import Nav from "@/components/sections/Nav";
import Hero from "@/components/sections/Hero";
import Statement from "@/components/sections/Statement";
import Services from "@/components/sections/Services";
import Process from "@/components/sections/Process";
import Work from "@/components/sections/Work";
import ClosingCta from "@/components/sections/ClosingCta";
import Footer from "@/components/sections/Footer";

/*
 * Section order follows the reference: hero → statement → services → process → work → CTA → footer.
 * No testimonials: the reference has no testimonials block (see REFERENCE_NOTES.md §1).
 */
export default function Home() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Nav />
      <main id="main">
        <Hero />
        <Statement />
        <Services />
        <Process />
        <Work />
        <ClosingCta />
      </main>
      <Footer />
      <MotionProvider />
    </>
  );
}
