# Autonova AI website

The marketing site for Autonova AI (aiautonova.com). It is a static site: one `index.html` with its CSS and JavaScript inline, plus an `assets/` folder. There is no build step and nothing to install.

## Files

```
index.html                    the whole page
assets/favicon.svg            browser tab icon (also favicon.png, apple-touch-icon.png)
assets/autonova-logo-*.svg    full logo, white and black versions
assets/autonova-mark-*.svg    logo mark only, white and black versions
assets/team/                  founder portrait (WebP, two sizes)
assets/journey/               milestone photos (WebP, two sizes each)
```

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
