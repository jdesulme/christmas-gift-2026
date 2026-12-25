# Christmas Gift 2026 — Product and Technical Specification

**Status:** Implemented; official brand image URLs and source pages verified
**Deployment target:** GitHub Pages (`.github/workflows/pages.yml` publishes root static files on pushes to `main` and manual dispatch)
**Current repository state:** Implemented with dependency-free static HTML, CSS, and vanilla JavaScript (`index.html`, `styles.css`, `gifts.js`, `app.js`).

## 1. Product summary

Create a warm, playful Christmas page where a visitor opens four illustrated presents one at a time. Each present animates open and reveals its gift details and message. The visitor controls the pace by clicking or activating a button; presents never open automatically.

The experience should feel like unwrapping a gift, work on phones and desktop, and remain usable with a keyboard, screen reader, or reduced-motion preference.

## 2. Goals and non-goals

### Goals

- Make the main action—opening the next present—immediately understandable.
- Build anticipation with a short, satisfying box-and-ribbon animation.
- Reveal the gift-specific message and real product or destination imagery in a predictable sequence.
- Keep the site fast, responsive, accessible, and simple to publish on GitHub Pages.

### Non-goals for the first version

- Accounts, analytics, APIs, a database, or server-side features.
- Automatic timed opening, random gift order, or simultaneous opening.
- Audio that plays without an explicit user action.

## 3. Audience and experience flow

1. **Arrive:** Show a Christmas greeting, a brief invitation, and the first wrapped present. Make the opening action visible without requiring scrolling on a typical phone.
2. **Open:** The visitor activates **Open gift 1**. Only the next unopened gift is actionable.
3. **Reveal:** The gift opens, then its message and associated imagery appear in a readable card. The opened gift remains visible as part of the scene.
4. **Continue:** After the animation completes, update the action to **Open gift 2**, **Open gift 3**, and **Open gift 4**. Keep the order fixed.
5. **Finish:** After the fourth gift, show a simple Christmas closing message and a **Start again** action. Restart resets the sequence to the first gift.

The sequence contains the four specified gifts below. Keep gift content data-driven so its order, message, and image references are separate from the interaction logic.

### Gift sequence and verified official imagery

| Order | Gift and reveal | Verified official imagery & source pages |
| --- | --- | --- |
| 1 | **KANE recovery sneakers.** Frame them as post-run footwear for long runs and women's marathon days; do not make unsupported medical or performance claims. | Official KANE Footwear product & lifestyle photos from `https://kanefootwear.com/products/white-black-speckle`, `https://kanefootwear.com/products/revive-marathon-fade-26`, and `https://kanefootwear.com/pages/recovery-shoes-for-women`. |
| 2 | **Coming soon: replacement Groove Life workout ring, All White Pearl.** Make the coming-soon status clear and preserve the user's exact color/name description. | Official Groove Life product photo (`Custom_Thin_Solid_Pearl_View_01-01.webp`) from `https://www.groovelife.com/products/groove-solid-silicone-ring-pearl`. |
| 3 | **Glen Ivy gift card.** Present it as a spa-day gift and show what to expect from the destination without inventing amenities or package details. | Three official Glen Ivy Hot Springs photos (resort aerial, Lounge Pool aerial, and sunlit mineral pools) from `https://glenivy.com/`, `https://glenivy.com/photos/`, and `https://glenivy.com/the-water/`. |
| 4 | **GhostBed Climate Pro™.** Active cooling and heating mattress cover with bedside Control Hub and free app; keep copy accurate to official product features without unsupported health claims. | Three official GhostBed Climate Pro™ photos (studio hub/cover/app hero, evening bedroom lifestyle, and bedside Control Hub) from `https://www.ghostbed.com/products/climate-pro`. |

Use the brand's own image assets, link each image to its source page, and provide descriptive alt text. Do not substitute generic stock photos or fabricate image URLs. Load external images with `referrerpolicy="no-referrer"` and retain gift copy and source links if an image fails to load.

## 4. Visual direction

- **Mood:** Cozy, celebratory, handmade, and clear—not a dense dashboard.
- **Palette:** Evergreen and midnight winter tones for the setting; warm cream for message cards; restrained cranberry and gold for gift accents. Maintain readable contrast for all text and controls.
- **Composition:** A centered greeting above a prominent gift area; keep the active present visually dominant. Show opened gifts, their real gift imagery, and revealed messages in a tidy sequence that reflows on narrow screens.
- **Illustration:** Construct boxes, lids, ribbons, bows, and small seasonal accents from CSS and/or inline SVG. Use official externally hosted images for the four real gifts; do not require external fonts or services.
- **Decoration:** Optional snow or sparkle effects must be subtle, nonessential to understanding, and disabled or reduced for visitors who prefer reduced motion.

## 5. Interaction and animation requirements

### Interaction rules

- Use one native button to open the next present; support pointer, touch, Enter, and Space activation.
- Keep the sequence deterministic and in the configured data order.
- During an opening animation, disable repeat activation and ignore duplicate input so a gift cannot be skipped or opened twice.
- Do not make locked or future presents appear actionable.
- After the reveal, make the next action clear. After gift 4, replace it with the completion and restart actions.
- Restart returns the page to the initial state without reloading.
- State is in memory only. Refreshing the page starts the sequence over; do not store gift progress or personal data.

### Animation sequence

Use CSS transforms and opacity where possible. Complete a typical opening in about 0.8–1.2 seconds, with a little overlap between motions so the sequence feels continuous:

1. **Start (0–150 ms):** The present lifts slightly to acknowledge activation.
2. **Unwrap (150–450 ms):** The bow loosens or separates and the ribbon recedes.
3. **Open (300–650 ms):** The lid tilts or rises away from the box as the box interior becomes visible.
4. **Reveal (500–1000 ms):** The message card rises from inside the box and fades into full visibility. Treat the message as revealed only when it is readable; then enable the next action or show completion.
5. **Celebrate (optional):** Brief, restrained sparkles may appear around the reveal, but must not obscure the message or delay the next action.

Use a short ease-out motion with a clear, stable final state for each opened present. Keep the message hidden from assistive technology until it is revealed, and prevent another opening from starting before the current reveal completes. If animation fails or is unavailable, show the same final open state and message without waiting for an animation event.

### Reduced motion

Respect `prefers-reduced-motion: reduce`. Replace movement and decorative effects with an immediate or very short state change; never delay access to a gift message for animation. The same information and controls must remain available.

## 6. Content model

Keep the four gifts in one plainly editable JavaScript data structure (or equivalent static data source). Each item contains:

| Field | Requirement |
| --- | --- |
| `id` | Stable, unique identifier |
| `label` | Short accessible label, such as “Gift 1” |
| `message` | The gift-specific text revealed when opened |
| `accent` | Optional theme token from a small approved palette |
| `images` | One or more official image URLs, each with descriptive alt text and a source-page URL |

Use the four gift descriptions in the sequence above; do not invent personal details, venue amenities, product specifications, or health benefits. Treat message text as plain text, not HTML. If no gifts are configured, show a helpful empty state rather than a broken control.

## 7. Accessibility and responsive behavior

- Use semantic headings, paragraphs, and native buttons with visible focus indicators.
- Give each opening button a specific accessible name (for example, “Open gift 2”).
- Announce each revealed message and the updated progress through a concise polite live region; do not announce every decorative animation step.
- Give each informative gift image useful alt text and make its source link available with a clear label. If an image fails to load, retain the gift name, message, and source link.
- Ensure all essential text and controls meet WCAG AA contrast targets. Do not use color alone to communicate locked, opened, or active states.
- Keep focus stable during the animation. After reveal, do not force focus into the message; the next button remains reachable in the natural reading order.
- Respect browser zoom and reflow without horizontal scrolling at a 320 CSS-pixel viewport.
- Ensure the gift remains understandable and operable if animation styles fail or motion is disabled.

## 8. Technical direction

- Use static HTML, CSS, and vanilla JavaScript; no framework, package manager, build step, API, or runtime dependency is required.
- Keep the implementation in the repository root (`index.html` plus local stylesheet/script files as needed) so GitHub Pages can publish it directly.
- Use relative asset paths so the same build works at `https://<owner>.github.io/christmas-gift-2026/`.
- Prefer CSS/inline SVG artwork and system fonts. Gift images may be loaded from official third-party hosts, but core gift names, messages, controls, and sequence behavior must work if those requests fail. External images expose a standard image request to their hosts; do not add tracking, cookies, or analytics.
- Represent the interaction with explicit states such as `ready`, `opening`, `revealed`, and `complete`; keep the current gift index as the single source of sequence truth.
- Separate gift content from rendering and animation logic. Avoid inserting message content as HTML.
- Keep this project static and privacy-preserving: no tracking, cookies, or persistence are needed.

## 9. Acceptance criteria

The implementation is ready when all of the following are true:

1. A first-time visitor sees a Christmas greeting, one clear opening button, and a wrapped present.
2. Activating the button opens exactly one present and reveals its matching message; repeated activation during animation cannot skip a present.
3. The experience contains the four specified gifts and opens them in order, one at a time.
4. Opened gifts and messages remain visible until restart or page refresh; restart restores the initial state.
5. An empty gift list produces a useful empty state, not an exception or dead button.
6. All controls work by keyboard and touch, expose meaningful accessible names, and provide a polite announcement when a message is revealed.
7. Reduced-motion mode removes or minimizes movement without hiding content or changing the flow.
8. The layout works at 320 CSS pixels and larger, with no horizontal overflow; messages remain readable at zoom.
9. Each gift uses real imagery from its official source, with a verified image URL, a link to the source page, and meaningful alt text. If an image host fails, gift copy and controls remain usable.
10. Once GitHub Pages is explicitly configured with the intended visibility, the workflow can publish the static site without a build step or third-party runtime code dependency.

### Deployment visibility

The current repository is a private personal repository. GitHub Pages private visibility requires a GitHub Enterprise Cloud organization; do not enable Pages on this repository unless public site access is acceptable or the repository is moved into an eligible organization. Keep the deployment workflow manual-only until visibility is decided.

## 10. Suggested implementation checks

- Manually test the four-gift sequence, restart, and empty list.
- Verify keyboard-only operation and the reduced-motion setting.
- Check a narrow mobile viewport and desktop layout for overflow, readable message cards, and image fallback behavior.
- Confirm the Pages workflow succeeds from the repository's default branch and the published page loads at its repository URL.
