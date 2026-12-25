# Christmas Gift 2026

A build-ready specification for a small, festive Christmas gift-opening experience, prepared for GitHub Pages.

**The interactive experience has not been implemented yet.** The site currently serves as a project placeholder. See [SPEC.md](SPEC.md) for the product flow, animation, accessibility requirements, and acceptance criteria.

## GitHub Pages

The included workflow publishes the repository root whenever changes are pushed to `main`. To enable it after creating the GitHub repository, open **Settings → Pages** and select **GitHub Actions** as the build and deployment source. The workflow can then be run from the Actions tab or triggered by a push.

## Later implementation direction

The spec recommends a dependency-free static implementation with HTML, CSS, and JavaScript. No build step is needed; keep paths relative so the site works at the repository Pages URL.
