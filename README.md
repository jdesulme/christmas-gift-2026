# Christmas Gift 2026

A build-ready specification for a small, festive Christmas gift-opening experience, prepared for GitHub Pages.

**The interactive experience has not been implemented yet.** The site currently serves as a project placeholder. See [SPEC.md](SPEC.md) for the product flow, animation, accessibility requirements, and acceptance criteria.

## GitHub Pages

The included workflow publishes the repository root whenever changes are pushed to `main`. It attempts to enable GitHub Pages automatically; if repository or account policy prevents that, open **Settings → Pages**, select **GitHub Actions** as the build and deployment source, and rerun the workflow.

## Later implementation direction

The spec recommends a dependency-free static implementation with HTML, CSS, and JavaScript. No build step is needed; keep paths relative so the site works at the repository Pages URL.
