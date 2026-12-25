# Christmas Gift 2026

A cozy, zero-dependency static Christmas gift-opening experience built with HTML, CSS, and vanilla JavaScript, ready to publish via GitHub Pages.

## Structure

- `index.html` — Semantic page structure, illustrated gift stage, progress indicator, and closing greeting.
- `styles.css` — Evergreen/midnight/cream holiday theme, bespoke gift wrapping styles, choreographed unwrapping animations, responsive 320px+ layout, and `prefers-reduced-motion` support.
- `gifts.js` — Plainly editable gift data in reveal order (1. KANE recovery sneakers, 2. Coming soon: replacement Groove Life workout ring — All White Pearl, 3. Glen Ivy gift card, 4. GhostBed Climate Pro™ active cooling & heating mattress cover) with verified official brand imagery and source links.
- `app.js` — Explicit state machine (`ready` → `opening` → `revealed` → `complete`), inline multi-photo gallery switcher, image fallbacks, polite screen-reader announcements, and restart flow.
- `SPEC.md` — Product and technical specification.

## GitHub Pages

The deployment workflow (`.github/workflows/pages.yml`) runs on pushes to `main` (including merged pull requests) and can also be started manually from the Actions tab. All asset paths are relative so the site works cleanly at `https://<owner>.github.io/christmas-gift-2026/`.
