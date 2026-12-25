# Christmas Gift 2026

A build-ready specification for a small, festive Christmas gift-opening experience, prepared for GitHub Pages.

**The interactive experience has not been implemented yet.** The site currently serves as a project placeholder. See [SPEC.md](SPEC.md) for the product flow, animation, accessibility requirements, and acceptance criteria.

## GitHub Pages

The deployment workflow runs on pushes to `main` (including merged pull requests) and can also be started manually from the Actions tab. It checks out the repository and verifies that the root `index.html` exists before publishing. Configure Pages to use GitHub Actions under **Settings → Pages** if needed.

## Later implementation direction

The spec recommends a dependency-free static implementation with HTML, CSS, and JavaScript. No build step is needed; keep paths relative so the site works at the repository Pages URL.
