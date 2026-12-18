# Autonova AI website

The marketing site for Autonova AI (aiautonova.com). It is a static site: one `index.html` with its CSS and JavaScript inline, plus an `assets/` folder. There is no build step and nothing to install.

## Files

```
index.html                    the whole page
assets/favicon.svg            browser tab icon (also favicon.png, apple-touch-icon.png)
assets/autonova-logo-*.svg    full logo, white and black versions
assets/autonova-mark-*.svg    logo mark only, white and black versions
assets/team/                  founders group photo (WebP, two sizes)
assets/journey/               milestone photos (WebP, two sizes each)
assets/motion/                scroll motion layer (panthers-motion.js and .css)
assets/vendor/                GSAP 3.15.1, ScrollTrigger and Lenis 1.3.30, self-hosted
```

## Scroll motion

On desktop, Lenis smooths wheel scrolling and anchor links. Sections, cards, list rows and photos fade up as they enter the viewport. The founders photo and the milestone photos open with a mask wipe. Phones and tablets keep native scrolling but still get the reveals. Visitors whose system asks for reduced motion get no smooth scroll and no reveals.

- Everything added for this sits between `<!-- pm:start -->` and `<!-- pm:end -->` comments in `index.html` (one block in `<head>`, one before `</body>`). The four hero elements also carry a `data-hero-ui` attribute.
- To switch the motion off without deleting anything, add `data-motion="reduced"` to the `<html>` tag. To remove it completely, delete both blocks and the `assets/motion/` and `assets/vendor/` folders.
- What gets revealed is the selector list in the `reveal` array of `PanthersMotion.init(...)`.
- `assets/motion/panthers-motion.js` has one local change: elements that are already out of view when a reveal batch fires (after an anchor jump or a link such as `/#contact`) are shown at once, so the section on screen does not wait behind them. Search for "Local patch" in that file.
- Licenses: Lenis is MIT (see `assets/vendor/LICENSE-lenis.txt`). GSAP is under GreenSock's Standard "no charge" license (https://gsap.com/standard-license), which allows use on commercial websites.

## Run it locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Deploy

**Vercel:** import this repository, set Framework Preset to "Other", and leave the build command and output directory empty. Every push to `main` redeploys.

**Hostinger:** in hPanel open the website, then Advanced, then Git. Connect this repository, branch `main`, and deploy to `public_html` (it must be empty before the first deploy).

## Known gaps

- The contact form is not connected to an email service yet. Submitting it shows a message asking visitors to email autonovawork@gmail.com instead.
- Satoshi loads from Fontshare. If that request fails, the page falls back to Manrope.
