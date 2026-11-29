# Treanor Digital site

The treanordigital.com website. Static HTML, CSS and JS, no build step, deployed on Netlify (`netlify.toml` publishes the repo root).

## Layout

- `index.html` is the homepage
- `about/`, `apps/`, `perspectives/`, `privacy/`, `services/`, `seo-aeo-geo-audit/` hold the subpages
- `assets/` holds `style.css`, `main.js`, self-hosted fonts and images
- `robots.txt`, `sitemap.xml`, `llms.txt` and the favicons/OG image sit at the root

## Design

Uses the Treanor Digital (TD) design system: ink `#101114` / `#16181C`, warm off-white `#E6E2DC`, pure white `#FFFFFF` and gallery stone `#F3F3F1` grounds, with square accent markers (`#ED3F1C`, `#1D63D5`, `#F0B400`, `#1B8A5A`). One typeface, Inter Tight (self-hosted variable woff2, SIL OFL). Tokens live at the top of `assets/style.css`.

Homepage hero and footer photos are Unsplash placeholders until final licensed assets replace them. About and menu photos use Detroit Skyline at Night (William Duggan, Unsplash).

## Local preview

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.

## History

Moved out of the `AI-Workspace` repo on Nov 27, 2026 with `git subtree split`, so the commits from the brand identity through site v7 are kept here.
