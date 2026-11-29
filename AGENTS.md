# Treanor Digital Website (`td-site`) Agent Instructions

This repository powers `https://www.treanordigital.com` (zero-build static HTML, CSS, and JS published from `.` on Netlify).

Before editing copy, layout, styles, or metadata, consult the authoritative **TD Design System** guide (`Treanor_Digital_Style_Guide.md` in the Treanor Digital brand guidelines workspace) and follow every guardrail below.

## Brand & Copy Rules

- **Zero em-dashes:** Never use em-dashes (`—`) in any HTML copy, titles, meta tags, JSON-LD, or `llms.txt`. Use commas, periods, or parentheses.
- **First-person voice:** Speak directly as Kevin Treanor ("I") across marketing pages, essays, and About. Reserve "we" for legal/entity notices (Privacy Policy, Treanor Digital LLC).
- **Terminology:** Refer to buyers as **clients** or **partners**, never "customers." Avoid consultant clichés (synergy, leverage, holistic, move the needle, ecosystem, best-in-class, game-changing, revolutionary, cutting-edge).
- **Confidentiality:** Never name Kevin's current day-job employer or reference proprietary employer data anywhere on the site.
- **Brand naming:** Use **Treanor Digital** and the **TD Design System** (never `exo` or `treanorcorp`, except the legacy server-side redirects in `netlify.toml`).

## TD Design System Rules

- **Typeface:** Self-hosted `Inter Tight` only (normal + italic variable `.woff2` in `assets/fonts/`). Zero Google Fonts CDN calls.
- **Surfaces:** Alternate Gallery White (`.band-chalk`, `#FFFFFF`), Gallery Stone (`.band-stone`, `#F3F3F1`), Ink (`.band-noir`, `#101114`), and Deep Ink (`#0B0C0E` footers).
- **Monochrome `1px` ink rules, color strictly in geometric squares:** All 3-column grids (`.cards-3`, `.process-steps`, `.exp-stats`) and callouts (`.takeaway-box`, `.policy-callout`) use `1px solid var(--ink)` structural top rules with `7px` to `15px` colored square markers (`Blue #1D63D5`, `Yellow #F0B400`, `Green #1B8A5A`, `Ink #101114`, and `Signal Red #ED3F1C` for logo/eyebrows only). Never use colored horizontal bars.
- **Subpage parity:**
  - Every page hero must include `id="top"` so the footer `Back to top` link works.
  - Service pages use clean dark typographic heroes (no stock `.service-strip` banners) and end with `.other-services` instead of duplicating the compact footer CTA.
  - Sticky `.toc-list` targets must include `tabindex="-1"` for accessible scrollspy (`scroll-target-group: auto` + `IntersectionObserver` fallback in `assets/main.js`).
  - Data tables (`.table-wrapper`) render at natural height with no vertical scroll trap and switch to container-query stacked cards below `680px`.
  - Keep `:last-child { border-block-end: 0; }` on ruled lists so horizontal lines never double up.
- **Structured data & SEO:** All `Organization` JSON-LD nodes must share `"@id": "https://www.treanordigital.com/#org"`. Keep `<title>` <= 60 chars and `<meta name="description">` <= 155 chars.
- **Deployment safety:** Never merge watermarked `_preview/` photography into `main`. Keep `main` production-ready and do redesign work on feature branches (`td-redesign`).
