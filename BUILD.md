# Alvarez Junk Pros — Build Doc

> The history of how this was made. Update the Build Log every time the project is touched.

## What it is
One-page marketing site for Alvarez Junk Pros — Juan Alvarez (Steven's friend), junk removal + yard services, El Paso, TX (915-270-1342). Domain alvarezjunkpros.com (Steven's GoDaddy). Replaces his Craigslist post (id 8020071660) as the thing he can send people. Junk removal is the lead service; yard work (grass, palms, weeds, turf, bin cleaning, dog waste) is second. Bilingual EN/ES. Hosted on GitHub Pages under Steven's account.

## Stack & architecture
- Static: one `index.html`, `css/style.css`, `js/main.js`, `js/i18n.js`, `img/` — no build step, no framework.
- Motion: GSAP 3.12.5 + ScrollTrigger (jsDelivr CDN), Lenis 1.1.18 smooth scroll (CDN). Everything degrades to a plain static page if a CDN fails or `prefers-reduced-motion` is set (`html.no-motion`).
- Fonts: Google Fonts — Archivo (variable width/weight, display) + DM Sans (body).
- Icons: inline SVG sprite (Lucide, MIT) at the bottom of index.html.
- i18n: English lives in the markup; `js/i18n.js` holds the Spanish dictionary keyed by `data-i18n` / `data-i18n-html`. `main.js` snapshots the EN markup on load, swaps `innerHTML` on toggle, and re-splits the animated headings. Preference saved in `localStorage` (`alvarez-lang`).
- Sections: preloader → hero (word-reveal, Ken Burns) → marquee → Junk removal (bento grid + How it works) → Yard services (sticky parallax collage + list) → Before/After (2 drag sliders + 2 scroll-scrubbed wipes) → Gallery (lightbox) → Contact (giant phone number) → footer. Mobile: hamburger full-screen menu + sticky Call/Text bar.
- Images: Juan's Craigslist photos (21, pulled 2026-12-30, resized to ≤1400px, phone screenshots cropped) + 2 phone photos of his truck/dump trailer from Steven (hero desktop 3:2 crop upscaled 921→1600 w/ unsharp, hero-mobile 3:4 portrait via `<picture>`, work-truck + work-dump in gallery/CTA tile) + 5 Unsplash stock photos for the junk category cards (Unsplash licence, no attribution required).

## How to run, build, deploy
- Local: `cd ~/Projects/alvarez-junk-removal && python3 -m http.server 8765` → http://127.0.0.1:8765/
- Deploy: push `main` → GitHub Pages (branch `main`, path `/`, `.nojekyll` present, `CNAME` = alvarezjunkpros.com). No CI.
- Custom domain DNS (GoDaddy): A @ → 185.199.108.153 / .109.153 / .110.153 / .111.153, CNAME www → stevensamaniego.github.io. After GitHub's DNS check passes and the cert is issued: `gh api -X PUT repos/stevensamaniego/alvarez-junk-removal/pages -F https_enforced=true`.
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

### 2026-12-30 — v1.1 name, domain, real truck photos (Orion, MAC)
- Steven: business name is "Alvarez Junk Pros" (apostrophe as he typed it), he owns alvarezjunkpros.com (GoDaddy, parked), and pasted two phone screenshots of Juan's truck + dump trailer.
- Name applied to title/meta/JSON-LD/preloader/nav/footer; canonical + og:url/og:image absolute on the domain.
- Photos: trimmed phone bars (fuzz-trim), desktop hero = 3:2 crop of the loaded trailer upscaled to 1600 with unsharp; mobile hero = 3:4 portrait crop via `<picture>`; landfill dump shot → junk CTA tile background + gallery; truck shot → gallery (replaced the cleared-lot photo so the 4-col grid stays balanced). Removed unused stock (junk-fridge, junk-curb).
- CNAME file + Pages cname set via API. Mobile brand nowrap at 0.82rem (was wrapping at 390px).
- Pages note: every API change to the Pages config (cname) or push cancels the queued "pages build and deployment" run and re-queues it; GitHub's runner queue was slow today (10+ min). Don't poke it repeatedly.

### 2026-12-30 — v1.2 logo integration (Orion, MAC)
- Steven sent Juan's badge logo (1254×1254 PNG, alpha). It reads "ALVAREZ JUNK PROS" (no apostrophe) → site name switched to "Alvarez Junk Pros" to match the logo + domain.
- Assets: img/logo.webp + logo.png (900px), logo-sm.webp/png (160px nav/footer mark), favicon-64.png, apple-touch-icon.png (favicon.svg removed). Schema `logo` added.
- Placements: preloader (badge scales in, then wipe), nav mark + footer mark, hero right column (desktop; float + scroll parallax; order -1 at 128px on mobile), hero gradient darkened on the right so the badge sits on a quieter background.
- Services aligned to the logo's six: "Cleanouts" (home/garage/estate/storage), "Lawn services", new "Tree & brush removal" (lucide tree icon), marquee items added; ES strings added.
- Verified: desktop 1440×900 (CTA above fold with badge), mobile 390×844 and 390×700 (Call button above fold), preloader frame, services list, footer.

## Current status & next steps
- Status: v1.1 pushed; GitHub Pages serving at stevensamaniego.github.io/alvarez-junk-removal/ once the Actions queue clears; custom domain alvarezjunkpros.com set on Pages + CNAME file, WAITING on Steven's GoDaddy DNS change, then enforce HTTPS.
- Open: Google Business Profile link once Juan has one; more real job photos as he sends them.

## Gotchas
- GSAP + CSS transforms: never pre-hide with a CSS `transform` and then animate `yPercent`/`xPercent` — GSAP reads the CSS transform as px and stacks the percent on top. Either animate the same unit you pre-set, or `gsap.set({ y: 0, yPercent: N })` first.
- The marquee duplicates its own innerHTML on load for the seamless loop — translations run before that (dictionary applies to the original spans; duplicated ones are copies of whatever was there). If you add marquee items, keep `data-i18n` keys on them.
- Playwright screenshots: wait ≥3.2 s after `networkidle` (preloader 1.3 s + hero intro), and scroll through the page before a full-page capture or every `[data-reveal]` is still at opacity 0.

### 2026-12-30 — Deploy moved to self-hosted runner (GitHub hosted-runner outage)
- GitHub-hosted runners stopped assigning jobs account-wide (~18:39Z); `pages-build-and-deployment` sat queued 3h+. Control rebuild on salsironworks stuck identically; unrelated accounts reported the same. Not a repo/billing/DNS issue.
- Fix: Pages `build_type` switched legacy → `workflow`; added `.github/workflows/deploy-pages.yml` running on a self-hosted runner (`orion-macmini`, labels `self-hosted,orion`) on Orion's Mac mini. Tarball built with bsdtar (upload-pages-artifact needs GNU tar) → `upload-artifact` as `github-pages` → `deploy-pages@v4`.
- Runner is temporary: remove it (and optionally switch build_type back to legacy) once GitHub's hosted runners recover. Workflow triggers only on push to main / manual dispatch.

### 2026-12-30 — Hero image replaced (AI-generated, matched to Juan's rig)
- Steven: the phone-photo hero (921px upscaled, trailer only, "no coolness factor") had to go. Stock search (Unsplash/Pexels, ~300 results) had nothing usable — foreign plates, fences across the frame, competitor branding, farm trailers.
- Generated with OpenAI gpt-image-2 (OpenClaw `image_generate`, review mode). Prompt describes Juan's actual setup — black Ford crew cab + black tandem dump trailer heaped with palm fronds/brush/mattress/dresser — on an El Paso street: brick ranch, palms, Franklin Mountains, golden hour, rig on the right, quiet left for the headline. 3 landscape candidates → kept the one with the calmest sky behind the headline; 2 portrait → 9:16 for mobile. Source renders + the old files: `~/Projects/_assets/alvarez/hero-gen/` (outside the repo).
- Files: `img/hero.jpg` 1920×1081 (Lanczos up from 1672 + light unsharp, q82, 312 KB), `img/hero-mobile.jpg` 1080×1919 (q80, 378 KB). Same filenames → browsers that saw the old hero need a hard refresh (GitHub Pages caches 10 min).
- CSS: hero img anchored right (`object-position: 100% 42%; transform-origin: 100% 50%`) so the truck's front never clips under the 1.12 Ken Burns zoom at any width; mobile breakpoint resets the origin to center. Overlay gradient lightened (0.94/0.78/0.38/0.62 → 0.92/0.72/0.28/0.42, vertical top 0.55 → 0.45) so the sunset reads; headline side stays ≥0.72.
- Alt text now describes the picture. Verified 1440×900, 1920×1080, 390×844 via Playwright against the local server.

### 2026-12-30 — Self-hosted runner removed; Pages back to the standard builder
- The self-hosted runner was a diagnostic: a job pinned to an online, idle runner on the Mac mini still never dispatched, which proved the stall was GitHub's job-assignment backlog (confirmed by GitHub's incident "Run start delays for Actions runners", opened 20:10Z) and not this repo. Steven: no local runners now that the cause is known.
- Reverted: runner `orion-macmini` unregistered and deleted, `~/actions-runner` trashed, `.github/workflows/deploy-pages.yml` removed, Pages `build_type` set back to `legacy` (branch `main`, path `/`). Deploys are GitHub's built-in `pages-build-and-deployment` again — nothing to maintain.

### 2026-12-30 — Hero reframed on the trailer; badge scroll bug fixed
- Steven after seeing it live: truck shouldn't be center stage — "just the trailer part, zoomed." Regenerated with gpt-image-2 using the previous hero as a style reference, prompt reframed tight on the heaped dump trailer. Picked the cleanest of 3; the model put the truck at the trailer's door end (physically wrong), so the right ~13% is cropped off — truck is fully out of frame now. `img/hero.jpg` 1920×1242, 3:2-ish, q82. Mobile hero unchanged (already trailer-forward). Sources in `~/Projects/_assets/alvarez/hero-gen/`.
- Bug: the badge vanished for good after scrolling down and back up. Cause: the scrub tween (`gsap.to('.hero__logo', { opacity: 0.15 … })`) captured its start opacity at page load, which is 0 (`.hero__logo` starts hidden for the intro), so scrolling back to top restored opacity 0. Fix in `js/main.js`: `gsap.fromTo` with explicit start values (`opacity: 1, yPercent: 0`), `immediateRender: false`, and no opacity fade at all — only a slight upward drift; the float/bounce is untouched. Verified in Playwright: opacity stays 1 at 0 / 700 / 1600 / 3000 px and back at top, including scrolling during the intro.

### 2026-12-30 — Mobile hero: badge centered and larger
- Steven: on phones the badge was small and left-aligned at the top. ≤860px: `.hero__logo` now `clamp(200px, 58vw, 260px)` and `margin: 0 auto` (was 128px, left); hero copy, eyebrow, CTAs and chips centered to match. Short phones (≤700px tall, iPhone SE class) get a 150–180px badge and tighter title/sub margins so the Call button stays above the fold. Verified with a Node+Playwright shoot (`/tmp/hero-shots/shoot.js`, real clock) at 375×667, 390×844, 430×932 — headless Chrome's `--virtual-time-budget` stalls the GSAP intro, so don't trust those captures for this page.

### 2026-12-30 — Bento: debris + trash cards get photos
- The two `card--icon` tiles (Construction debris, Trash & yard waste) were a deliberate photo/icon mix in the original bento; Steven read them as unfinished next to five photo tiles. Converted both to `card--photo` with the same body structure (icon + h3 + p). Images generated with gpt-image-2 in the hero's style (El Paso, golden hour): `img/junk-debris.jpg` (drywall/lumber/tile/rubble + torn-out cabinet in a driveway) and `img/junk-trash.jpg` (contractor bags + palm fronds + brush at a curb), 1400×933 q80. Sources in `~/Projects/_assets/alvarez/cards-gen/`. `.card--icon` CSS left in place (unused) in case a tile ever goes back to icon-only.

### 2026-12-30 — Mobile regression fixed (results 2×2, sticky bar gone) + yard collage overlap
- Regression: the 16:50 "short phones" edit put the new `@media (max-width: 860px) and (max-height: 700px)` block's opening *inside* the 860px block, so every rule after `.hero__sub` (hero overlay, marquee, steps, `.results { 1fr }`, gallery, contact grid, `.stickybar`, footer padding) only applied to phones ≤700px tall. On a 390×844 phone the before/after section rendered as a 2×2 grid of 164px sliders with tags/handle/caption piled up. Fixed the nesting; the short-phone block now holds only its three hero rules and sits after the 860 block. Lesson: after editing media queries, check brace balance *and* a tall-phone viewport, not just the SE.
- Yard collage on ≤860px: tile 3 (`grid-row: 4/7`) intentionally overlapped tile 2 (`1/5`) for the desktop layered look, and the ±10–12% parallax drift made it worse in a 320px strip — read as a bug on phones. Now `.yard__img--2 { grid-row: 1/4 }` on ≤860px (clean 2-up top row + full-width bottom), and the `[data-parallax]` tweens are only created at ≥861px.
- Verified with Node+Playwright at 390×844 and 375×667: no tile overlaps, `.results` single column (350px sliders), stickybar `display:grid`, Call button above the fold on both.
