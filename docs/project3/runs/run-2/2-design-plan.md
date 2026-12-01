# Run 2 design plan: owner-directed refinement

This plan comes from the owner's direct direction after run 1 (see "Owner decisions after run 1" in `docs/project3/brief.md`). The orchestrator wrote it from the owner's Figma frame **"myPoleMagazine — Login v2 (one canvas)"** (`docs/project3/moodboard/03-login-v2-desktop.jpg`, `03b-login-v2-closeup.jpg`) and the files the owner exported.

## Assets (exact Figma exports; use only these, no stand-in drawings)

| File | What it is | Where it's used |
|---|---|---|
| `assets/figma/wordmark-star-tagline.svg` (1633×497) | Gear Wide "myPoleMagazine" + magenta star + tagline in IBM Plex Sans italic, text outlined | Login form header (desktop and phone). `alt="myPoleMagazine — Log moves, track progress, browse inspo"` |
| `assets/figma/wordmark-star.svg` (1633×325) | Same wordmark + star, without the tagline | Login masthead (on paper) |
| `assets/figma/wordmark-star-on-dark.svg` | The same shapes with the black letters recoloured to paper `#FDFCFB` | App header bar (signed in, on the dark bar) |
| `assets/figma/dancer-wordmark.png` (2000×985, transparent) | Reclining dancer silhouette, short pole and the tall condensed "myPoleMagazine" | Login illustration |
| `assets/figma/flourish.png` (709×492, transparent) | Pink floral flourish | Login background decoration |
| `assets/figma/heel-logo.svg` (527×602) | Heel app icon on a paper rounded square | Favicon (`<link rel="icon" type="image/svg+xml">`) and the signed-in header, before the wordmark |

Remove the hand-drawn SVG wordmark, star and silhouette that run 1 added to the login and header. Every graphic on the login screen must come from the files above.

## Fonts
- `assets/fonts/IBMPlexSans-{Regular,SemiBold,Italic,SemiBoldItalic}.woff2` (SIL OFL; licence in `assets/fonts/OFL.txt`). Add `@font-face` rules with `font-display: swap`.
- `--sans` becomes `"IBM Plex Sans", system-ui, …`.
- **All titles become IBM Plex Sans SemiBold.** The serif is gone (owner decision). Set `--serif` to the same stack, or replace its uses.
- Gear Wide appears **only** inside the exported SVGs (it's an Adobe font, with no web licence).
- Add the font files and the figma assets the app uses to `SHELL` in `sw.js`.

## Colour
- **Ink = board black `#0F0E1A`.** Use it for `--ink` (text), `--bar` (header/tab bar) and `--accent-ink` (label on magenta), in light mode. The run-1 `#2c2a33` / `#1c1b20` values go.
- Everything else stays as run 1 built it (paper `#FDFCFB`, magenta `#EC0E88`, deep magenta `#C2096F`, muted `#686480`, border `#8E86A0`, ice `#D3F0FE`).
- Dark mode keeps its neutral greys.
- Update the palette check's pairs if any change.

## Screen 1: Login (`#/auth`, plus the matching forgot/reset views)

### Desktop (≥ 960 px), matching Login v2
- **Masthead:** at the top, `wordmark-star.svg` small (~150 px wide) on the left and "Need help?" on the right. A 1 px ink rule runs full width under it.
- **Left column (~60%):**
  - `flourish.png` sits top-left behind everything, at about 35% opacity as in Figma, roughly 520 px wide.
  - A thin vertical **pole** (2 px ink, a CSS element) runs from the masthead rule down to the floor line, at about 28% of the column width.
  - `dancer-wordmark.png` sits at the bottom of the column, about 640 px wide, on the **floor line**. The floor line is a 1 px ink rule across the full width at the bottom of the illustration. Position the image so its own short pole lines up under the CSS pole.
  - The whole illustration is `aria-hidden`.
- **Right column (~380 px):**
  - `wordmark-star-tagline.svg` at about 300 px wide.
  - The form:
    - "Email" label (SemiBold, small) above an ice field with placeholder `you@example.com`.
    - "Password" label above an ice field with placeholder `Enter your password` and a "Show" text button inside the field on the right.
    - Below that, a row with "Forgot your password?" right-aligned in deep magenta.
    - A full-width magenta pill "Log in" button with an ink label.
    - Centred under it: "New here? **Create an account**", with the link in deep magenta.
  - No "Remember me": the app already keeps the dancer signed in, so the checkbox would be fake.
- **Footer:** a 1 px rule. Add "Privacy · Terms" only if the app already has those pages. Don't create fake links.

### Phone (< 960 px), new, built from the same pieces
Top to bottom, paper background, no dark top bar on this screen:
1. `flourish.png` positioned top-right, about 260 px wide at 35% opacity, partly off-screen, behind the content (`aria-hidden`).
2. `wordmark-star-tagline.svg`, 100% wide with a 320 px maximum, centred, about 40 px from the top.
3. The form exactly as on desktop: full width, inputs at least 48 px tall, the Log in pill 48 px tall.
4. The links: "Forgot your password?" (right-aligned under the password field), "New here? Create an account" (centred), and "Need help?" (centred, muted).
5. `dancer-wordmark.png` as the closing illustration: full width, maximum 420 px, on a 1 px ink floor line, with about 24 px above it. It must never overlap the form. On short screens it simply scrolls below.

The error and loading states built in run 1 stay: inline error under the button, "Logging in…" while busy.

### Acceptance criteria (essential only)
- **LG-1:** Every graphic on the login screen comes from `assets/figma/`; none of the run-1 hand-drawn SVG remains.
- **LG-2:** At 1280×800 the layout matches the Login v2 frame: masthead with rule, pole, dancer graphic on the floor line, flourish, and the form column on the right with the star wordmark and tagline.
- **LG-3:** At 375×812 the star wordmark, both fields and the Log in button are visible without scrolling. The dancer graphic sits below and overlaps nothing. Nothing clips at 320 px.
- **LG-4:** Sign in, Create account, Forgot password, Show/Hide and Need help all still work.
- **LG-5:** The text is IBM Plex Sans, loaded from `assets/fonts/`, and no request goes to a font CDN.

## Screen 2: Journal button (app-wide)
- Restore the **floating, draggable** journal button from before run 1 (see `git show HEAD:js/app.js`, `JOURNAL_FAB_KEY`) and remove the header "Journal" pill.
- Fix the reason it was moved: it must **never cover a control**.
  - Its default position sits above the phone tab bar, at the bottom-right inside the safe area.
  - The page gets enough bottom padding that the last controls can scroll clear of it.
  - When dragged, it snaps to the left or right edge, and is constrained to the area above the tab bar and below the header.
  - It hides while a sheet or dialog is open (e.g. the Add goal sheet).
- Give it an accessible name, "Open journal", and a visible label or tooltip on desktop.

### Acceptance criteria
- **JR-1:** A floating journal button shows on every signed-in screen, opens the journal drawer, and can be dragged; its position persists.
- **JR-2:** At 375×812, scrolled to the bottom of Home, My moves, Dictionary and Account, the button covers no tappable control, and it isn't visible over an open sheet.

## App-wide
- **GL-1:** Light-mode text, the header bar and the label on magenta use `#0F0E1A`; dark mode is unchanged and neutral.
- **GL-2:** No serif font remains anywhere. Titles are IBM Plex Sans SemiBold.
- **GL-3:** The signed-in header shows the heel logo and the exported star wordmark, readable on the bar in light and dark mode. The favicon is the heel logo.
- **GL-4:** `npm run check` passes, with CACHE bumped and the shell stamped.
