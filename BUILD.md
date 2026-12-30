# Alvarez Junk Removal & Yard Services — Build Doc

> The history of how this was made. Update the Build Log every time the project is touched.

## What it is
One-page marketing site for Juan Alvarez (Steven's friend), a junk removal + yard services operator in El Paso, TX (915-270-1342). Replaces his Craigslist post (id 8020071660) as the thing he can send people. Junk removal is the lead service; yard work (grass, palms, weeds, turf, bin cleaning, dog waste) is second. Bilingual EN/ES. Hosted on GitHub Pages under Steven's account.

## Stack & architecture
- Static: one `index.html`, `css/style.css`, `js/main.js`, `js/i18n.js`, `img/` — no build step, no framework.
- Motion: GSAP 3.12.5 + ScrollTrigger (jsDelivr CDN), Lenis 1.1.18 smooth scroll (CDN). Everything degrades to a plain static page if a CDN fails or `prefers-reduced-motion` is set (`html.no-motion`).
- Fonts: Google Fonts — Archivo (variable width/weight, display) + DM Sans (body).
- Icons: inline SVG sprite (Lucide, MIT) at the bottom of index.html.
- i18n: English lives in the markup; `js/i18n.js` holds the Spanish dictionary keyed by `data-i18n` / `data-i18n-html`. `main.js` snapshots the EN markup on load, swaps `innerHTML` on toggle, and re-splits the animated headings. Preference saved in `localStorage` (`alvarez-lang`).
- Sections: preloader → hero (word-reveal, Ken Burns) → marquee → Junk removal (bento grid + How it works) → Yard services (sticky parallax collage + list) → Before/After (2 drag sliders + 2 scroll-scrubbed wipes) → Gallery (lightbox) → Contact (giant phone number) → footer. Mobile: hamburger full-screen menu + sticky Call/Text bar.
- Images: Juan's Craigslist photos (21, pulled 2026-12-30, resized to ≤1400px, phone screenshots cropped) + 7 Unsplash stock photos for the junk-removal cards and hero (Unsplash licence, no attribution required). Craigslist images are 1200×900 max.

## How to run, build, deploy
- Local: `cd ~/Projects/alvarez-junk-removal && python3 -m http.server 8765` → http://127.0.0.1:8765/
- Deploy: push `main` → GitHub Pages (branch `main`, path `/`, `.nojekyll` present). No CI.
- Screenshots/QA: `/tmp/juan-site/shoot.mjs` pattern (Playwright from `~/Projects/ztex-utilityops/node_modules`, Chrome channel) — desktop 1440×900 + mobile 390×844, scrolls through to fire reveals.

## Configuration
None. No env vars, no secrets. GitHub Pages config lives on the repo (Settings → Pages).

## Key decisions
- 2026-12-30 — Plain HTML/CSS/JS, no framework — It's a one-pager on GitHub Pages; a build step adds nothing and Juan/Steven can edit text directly.
- 2026-12-30 — GSAP + Lenis from CDN rather than vendored — keeps the repo small; both are pinned to exact versions. Site still works without them.
- 2026-12-30 — EN in markup, ES as a dictionary — the page is indexable in English by default, Spanish is one tap away, and the content is in one file for edits.
- 2026-12-30 — Junk removal gets the hero, section 01, and the bento; yard services are section 02 — Steven's brief: "prioritizes junk removal".
- 2026-12-30 — Before/after uses real Craigslist pairs only where the camera angle matched (palm, lot, front yard, side yard). The red-gravel strip photos go in the gallery instead.
- 2026-12-30 — Contact is call/text only (tel:/sms: links) — Juan runs the business from his phone; no form backend on Pages, and a photo-by-text is his fastest quote path.

## Build log
### 2026-12-30 — v1 build (Orion, MAC)
- Pulled listing text + 21 photos from Craigslist post 8020071660; reviewed contact sheets, picked pairs; cropped the phone screenshots (black bars / browser chrome).
- Picked 7 Unsplash stock images via browser search (overloaded pickup = hero; appliances in the desert, furniture pile, scrap pile, storage unit, fridge, curb pile).
- Wrote index.html / style.css / main.js / i18n.js; local server + Playwright screenshots desktop + mobile, EN + ES, menu open.
- Bug found and fixed: split-text headings only showed the `<em>` words. Cause: CSS pre-hide `transform: translateY(110%)` on the word spans gets parsed by GSAP as a pixel `y` offset, and the tween only animated `yPercent` → words ended at 0% + 77px, still clipped. Fix: `gsap.set(inner, { y: 0, yPercent: 110 })` before the tween; also made `em` inner spans `inline-block` so they animate too.
- Hero title shrunk twice so the Call/Text buttons sit above the fold at 1440×900 and 1280×720.
- ES labels for the desktop nav/brand shortened (they wrapped); the mobile menu got its own longer keys (`menu.*`).
- Repo created, pushed, Pages enabled (see Current status for the URL).

## Current status & next steps
- Status: v1 live on GitHub Pages (project site under stevensamaniego.github.io). Custom domain not set — needs a domain from Steven/Juan + `CNAME` file + DNS.
- Open: confirm business name with Juan (site says "Alvarez Junk Removal & Yard Services" — his card just says "Yard Cleaning / Juan"); confirm service area wording; swap stock hero for a photo of Juan's actual truck when he has one; Google Business Profile link once he has one.

## Gotchas
- GSAP + CSS transforms: never pre-hide with a CSS `transform` and then animate `yPercent`/`xPercent` — GSAP reads the CSS transform as px and stacks the percent on top. Either animate the same unit you pre-set, or `gsap.set({ y: 0, yPercent: N })` first.
- The marquee duplicates its own innerHTML on load for the seamless loop — translations run before that (dictionary applies to the original spans; duplicated ones are copies of whatever was there). If you add marquee items, keep `data-i18n` keys on them.
- Playwright screenshots: wait ≥3.2 s after `networkidle` (preloader 1.3 s + hero intro), and scroll through the page before a full-page capture or every `[data-reveal]` is still at opacity 0.
