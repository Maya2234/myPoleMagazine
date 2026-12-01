# Run 2 · Change log (developer)

Written 2026-11-30. Built from `2-design-plan.md` in the order the coordinator asked for: fonts and colour tokens, header and favicon, login desktop, login phone, floating journal button, then the shell/cache step.

**How this was verified:** I could not use the browser in this run. Every status below comes from `npm run check` and from reading the code. "Built" means the code is in place and checked that way; **QA still needs to confirm each one visually** at 1280 × 800, 375 × 812, 320 px and in dark mode. Nothing was signed in or out, and no data was touched. The files in `assets/figma/` and `assets/fonts/` were used as they are; none was edited.

## Step log

### 1. Fonts and colour tokens
- `css/style.css`: four `@font-face` rules for IBM Plex Sans (Regular, Italic, SemiBold, SemiBold Italic) from `../assets/fonts/`, all `font-display: swap`. Regular covers weights 300–500 and SemiBold covers 600–700, so the existing 650/700 rules use the real SemiBold file instead of a synthesised bold.
- `--sans` is now `"IBM Plex Sans", system-ui, …`. `--serif` and `--display` are kept as names but are now `var(--sans)`, so no rule can fall back to a serif.
- The two `h1`-sized rules (`h1`, the collection-name edit input) were `700 … var(--serif)`; they're now `600 … var(--sans)`.
- Light tokens (both light blocks): `--ink` and `--bar` are `#0f0e1a` (were `#2c2a33` / `#1c1b20`). `--accent-ink` was already `#0f0e1a`. The three other uses of the run-1 charcoal (`--achieved-bg`, `--lvl3-bg`, `--lvl3-fill`) also became `#0f0e1a`, because the brief says board ink is for "text and dark surfaces"; no run-1 charcoal is left. Dark blocks unchanged.
- `js/app.js` `exportHtml` (the printable export) used the Iowan/Palatino serif for the brand and the title, and `#2c2a33` text. It now uses the IBM Plex Sans stack at 600 and `#0f0e1a`.
- No palette pairs needed changing: every existing pair still passes with the darker ink.

### 2. Header and favicon
- `index.html`: the favicon `<link rel="icon">` is now `assets/figma/heel-logo.svg`. The text wordmark (`my<span class="brand-pole">Pole</span>Magazine`) is replaced by three `<img>`s inside the same `.brand` link (which keeps `aria-label="myPoleMagazine"`, so the images are `alt=""`): `heel-logo.svg`, `wordmark-star-on-dark.svg` and `wordmark-star.svg`.
- `css/style.css` `.brand` block: signed in (dark bar, both themes) shows the heel (36 px; 32 px on a phone) and the on-dark wordmark (44 px tall; 40 px on a phone; 34 px under 360 px). Signed out, the bar is the Login v2 masthead: paper, a 1 px **ink** rule (was `--line`), max width 1200 px, and the ink-lettered `wordmark-star.svg` at 30 px tall (about 150 px wide) with no heel. In dark mode (either the explicit `data-theme` or the media query) the signed-out masthead switches back to the on-dark export so the letters stay readable on the dark paper.
- Removed the `.brand em` and `.brand-pole` rules (nothing uses them now).
- `tests/support/repo.mjs`: added `'.woff2': 'font/woff2'` to the test server's `MIME` map. The smoke test fetches every SHELL file and failed on the new fonts only because its own map had no entry for that extension. This adds a type; it doesn't loosen any assertion (`npx serve` and Python's `http.server` both serve `.woff2` as `font/woff2`).

### 3–4. Login, desktop and phone
- `js/app.js`: removed the run-1 hand-drawn `loginWordmark` SVG, `DANCER_PATH`, `loginDancerSmall`, `HEART` and the SVG `loginCanvas`. New helpers, all `<img>`s of the exports:
  - `loginWordmark()`: `wordmark-star-tagline.svg` with `alt="myPoleMagazine — Log moves, track progress, browse inspo"`. For dark mode it also outputs `wordmark-star-on-dark.svg` (same alt) plus a `.tagline` span (`aria-hidden`) set in IBM Plex Sans SemiBold Italic, the face the tagline artwork is outlined from. CSS shows one pair or the other; see I2.
  - `loginDancer()`: `dancer-wordmark.png` inside `.auth-dancer-crop` (see I3).
  - `loginFlourish()`: `flourish.png`, `alt=""`, `aria-hidden`.
  - `loginCanvas()`: the desktop illustration column, `aria-hidden`: `.auth-stage` holding a CSS `.auth-pole` and the dancer.
- `viewAuth`: the canvas now holds the flourish, the illustration column and the form section. The separate `<p class="tagline">` went, because the tagline is part of the exported artwork. A phone-only `.auth-floor` (dancer on a 1 px ink floor line) closes the section. The form, the Show/Hide toggle, Forgot, Create account / Log in switching, Need help, the inline error and "Logging in…" are unchanged.
- `viewForgot` and `viewReset` use the same `loginWordmark()`, so no hand-drawn graphic remains anywhere.
- `css/style.css` login block, rewritten:
  - **Phone (< 960 px):** no top bar on `#/auth` (it was ≤ 700 px). The page is paper with `main` padding 0, and the canvas pads 40 px (plus the safe area) at the top and 20 px at the sides. `flourish.png` sits at the top right: 260 px, opacity .35, `right: -96px`, so it runs partly off-screen, behind the form (z-index 0, `pointer-events: none`), clipped by the canvas. The wordmark is 100% wide up to 320 px, centred, 28 px above the form. Labels are SemiBold .9 rem and inputs at least 48 px tall. Log in is 48 px. "Forgot your password?" is right-aligned in deep magenta, "New here? Create an account" is centred, and "Need help?" is centred in muted. The dancer comes last: full width up to 420 px, 24 px below the links, on a 1 px ink floor line, in normal flow, so it can't overlap the form and simply scrolls on a short screen.
  - **Desktop (≥ 960 px):** the signed-out top bar is the masthead: a 30 px tall (≈151 px wide) `wordmark-star.svg` at the left, "Need help?" at the right, and a 1 px ink rule full width (inner width up to 1200 px). The canvas is a grid, `minmax(0,2fr) 380px minmax(32px,1fr)` with 48 px gaps, at least the viewport height under the masthead, with a 1 px ink bottom border as the full-width floor line. The flourish is absolute top-left, `min(520px, 42vw)` at opacity .35, behind everything. In the illustration column, `.auth-stage` (`min(640px, 92%)` wide, inset `clamp(16px,5%,72px)`) runs from the masthead rule to the floor. The CSS pole runs its full height, and the dancer crop sits at its bottom on the floor line. The form column is vertically centred, with the wordmark 300 px wide, left-aligned.
  - Desktop rules are scoped to `.auth-canvas`, so the Forgot and Reset pages keep their centred 420 px column.
- **Need help** now shows under the form below 960 px (it was ≤ 700) and in the masthead from 960 px, so it appears in exactly one place at every width.

### 5. Floating journal button
Restored from `HEAD` (`JOURNAL_FAB_KEY`, `FAB_*`, `clamp`, `journalFabPos`, `saveJournalFabPos`, `placeJournalFab`, `journalButton`, `wireJournalFab`, and the `.journal-fab` CSS). The run-1 header pill (`#journal-btn`, `.journal-btn` and its topbar rule) is gone. Then the never-cover rules were added:
- **Band:** a new `journalFabBand()` (it replaces HEAD's `journalFabFloor`) measures the bottom of the sticky header as the ceiling, and the top of the fixed phone tab bar (or the bottom of the viewport on desktop) as the floor. `fabRoom()` now returns `{ top, x, y }`. Both placing and dragging keep the button inside that band, 12 px from each edge, so it can't sit over the header or the tab bar.
- **Default:** bottom right, above the tab bar (`{x:1, y:1}`). The tab bar's own padding already includes `env(safe-area-inset-bottom)`, so the button sits inside the safe area.
- **Snap:** on release, x is saved as 0 or 1 (the nearer side) and y as the fraction of the band. Older saved positions anywhere across the width are read as their nearer side. A tap still opens the journal, and only a drag of more than 6 px moves it; the click after a drag is swallowed (as in HEAD).
- **Hiding:** `body.on-form .journal-fab` (as in HEAD) and `body:has(dialog[open]) .journal-fab` (new). Every sheet, the confirm dialog and the journal drawer are native `<dialog>`s, so this covers them all.
- **Room at the bottom:** `renderNav` toggles `body.has-journal` when signed in. `body.has-journal:not(.on-form) main` gets `padding-bottom: 104px` on desktop and `calc(160px + safe area)` on a phone (the tab bar is about 64 px, plus 76 px for the button and its margins, plus 20 px). Scrolled to the bottom, the last control ends above the button.
- **Name:** `aria-label="Open journal"`, `aria-haspopup="dialog"`. On hover-capable screens from 701 px, a visible "Journal" label (`::after`, from `data-tip`) appears beside the disc on hover or keyboard focus, on the side away from the edge it's snapped to (`.on-left`).
- `renderNav` calls `placeJournalFab()` now and again on the next frame, as HEAD did.

### 6. Shell and cache
- `sw.js` `SHELL` gains the four font files and all six `assets/figma` files the app uses (`heel-logo.svg`, `wordmark-star.svg`, `wordmark-star-tagline.svg`, `wordmark-star-on-dark.svg`, `dancer-wordmark.png`, `flourish.png`). `assets/figma/_original/` and `OFL.txt` aren't loaded by the app, so they aren't cached.
- `CACHE`: `mypolemagazine-v133` → **`mypolemagazine-v134`**. `npm run stamp` was run (26 files at v134: 10 added, and `index.html`, `css/style.css` and `js/app.js` changed).

## Acceptance criteria

| # | Status | Notes |
|---|---|---|
| LG-1 | built | Every graphic on `#/auth`, `#/forgot` and `#/reset` is an `<img>` of a file in `assets/figma/`. `loginWordmark` (SVG), `DANCER_PATH`, `loginDancerSmall`, `HEART` and the SVG canvas are deleted. The only non-file element is the pole, which the plan specifies as a CSS element. |
| LG-2 | built, needs QA visual | Masthead with an ink rule, flourish top-left at .35, the CSS pole from the rule to the floor, the dancer on the full-width floor line, and the form column right of the illustration with the 300 px star wordmark and tagline. See I1 and I4 for where it differs from the plan's numbers. |
| LG-3 | built, needs QA visual | By arithmetic at 375 × 812, the bottom of the Log in button is about 425 px from the top. The dancer is in normal flow after the links, so it can't overlap. At 320 px the canvas has 280 px of content width, and the wordmark is `width:100%`. |
| LG-4 | built (code unchanged) | The submit, mode switch, Forgot link, Show/Hide and Need help handlers and markup are the same as run 1. Need help is in the masthead from 960 px and under the form below that. |
| LG-5 | built | `--sans` starts with `"IBM Plex Sans"`, and four `@font-face` rules load the woff2 files from `assets/fonts/`. There's no `@import` or font CDN URL anywhere in the CSS, HTML or JS (checked with grep). |
| JR-1 | built, needs QA | It shows when signed in (`renderNav`), opens `openJournal()`, can be dragged, and the position persists in `localStorage` under the same key as before run 1. |
| JR-2 | built, needs QA visual | The bottom padding and the band clamp keep it off the last controls and the bars. It's hidden while any `<dialog>` is open and on forms. If a dancer drags it up into the middle of the page, it can sit over content there by her choice. It still snaps to a side edge. |
| GL-1 | built | `--ink`, `--bar` and `--accent-ink` are `#0f0e1a` in both light blocks, and the dark blocks are unchanged. `npm run check` passes all contrast pairs. |
| GL-2 | built | `--serif`/`--display` alias `--sans`. `h1` and the collection-name input use `600 … var(--sans)`. The print export's serif is replaced too. A grep for `Iowan`, `Palatino`, `Georgia` or `serif` (apart from `sans-serif`) finds nothing in the CSS, JS or HTML. |
| GL-3 | built, needs QA visual | The header shows `heel-logo.svg` plus `wordmark-star-on-dark.svg` on the dark bar in both themes. The favicon is `heel-logo.svg`. |
| GL-4 | built | See the final check below. |

## Files and functions changed
- `css/style.css`: `@font-face` ×4, the font tokens, `--ink`/`--bar`/`--achieved-bg`/`--lvl3-*` in both light blocks, `h1`, `.collection-head .collection-name-edit input`, the signed-out topbar rules, the `.brand` block, the whole login block, and the journal block (`.journal-btn` replaced by `.journal-fab` and the never-cover rules).
- `js/app.js`: `renderNav`; new `WORDMARK_ALT`, `loginWordmark`, `loginDancer`, `loginFlourish`, `loginCanvas`; `viewAuth`; the journal section (`JOURNAL_FAB_KEY`, `FAB_SIZE`, `FAB_MARGIN`, `FAB_SLOP`, `notepadIcon`, `clamp`, `journalFabPos`, `saveJournalFabPos`, new `journalFabBand`, `fabRoom`, `placeJournalFab`, `journalButton`, `wireJournalFab`); the `exportHtml` inline styles.
- `index.html`: the favicon and the `.brand` markup.
- `sw.js`: `CACHE` and `SHELL`.
- `tests/shell-baseline.json`: re-stamped by `npm run stamp`.
- `tests/support/repo.mjs`: `.woff2` added to the test server's MIME map (see step 2).
- `js/store.js` and `tools/check-palette.mjs` aren't touched in this run. No palette pair was added, removed or loosened.

## Deviations and interpretations
- **I1. Pole thickness.** The plan says a 2 px pole. The dancer export has its own short pole, 27 px wide in a 2000 px image (about 7 px when shown at about 490 px). A 2 px line above a 7 px pole would look like two different objects. The CSS pole is therefore `width: 1.35%` of the dancer stage, placed at `left: 37.25%`, exactly over the export's pole (x 745–771 of 2000). It reads as one continuous pole from the masthead rule to the floor. To use a literal 2 px, change `.auth-pole { width }`.
- **I2. Dark mode wordmark on the login page.** `wordmark-star-tagline.svg` has black letters, which vanish on the dark page, and there's no on-dark export with the tagline. In dark mode the login shows `wordmark-star-on-dark.svg`, with the tagline as live text in IBM Plex Sans SemiBold Italic (the tagline artwork's own face). The masthead uses the on-dark export in dark mode for the same reason. The dancer PNG is shown with `filter: invert(1)` in dark mode so it reads as light ink, like the text. Nothing in the files was edited; light mode uses them as is. If the owner wants a dedicated dark export of the tagline wordmark, it can replace the live text.
- **I3. Cropping the dancer export.** The PNG continues 206 px below the dancer's floor (transparent, with a 1 px rule at the very bottom under the tall wordmark only). Placed as-is "on the floor line", she would float about 20% of the image height above it. `.auth-dancer-crop` (`aspect-ratio: 2000/779; overflow: hidden`) shows the image down to her floor (row 779, where the export's own pole ends), and the page draws the full-width 1 px floor line there. This is a CSS crop and the file is untouched.
- **I4. Column proportions.** The plan says the left column is about 60%, the right about 380 px, and the dancer about 640 px. In the Figma frame (`03-login-v2-desktop.jpg`), the form column starts at about 42% of the width with empty paper to its right, and the dancer graphic is about a third of the frame wide. I followed the frame: `minmax(0,2fr) 380px minmax(32px,1fr)`. At 1280 px that puts the form at about 41–71% of the width and the dancer at about 490 px (capped at 640 px on wider screens). The pole then lands at about 16% of the width (Figma: about 14%).
- **I5. Footer.** The app has no Privacy or Terms pages, so there are no links. The full-width floor line is the closing 1 px rule of the page, and no second empty footer band was added.
- **I6. Phone layout from 701 to 959 px.** The plan's phone layout applies below 960 px, so the top bar is now hidden on `#/auth` up to 959 px (it was ≤ 700 px) and "Need help?" sits under the form up to 959 px. `#/forgot` (signed out) still shows the paper masthead from 701 px, as in run 1.
- **I7. Achieved and level-3 fills.** These used the run-1 charcoal `#1c1b20` and now use the board ink. The plan didn't name them, but the brief says board ink is for "text and dark surfaces", and leaving them would have kept a second near-black.
- **No features removed.** Saving, dictionary linking, collections, media upload, status, the journal and every route are untouched. Sign-up, Forgot, Show/Hide and Need help keep their handlers.

## Owner must run
Nothing new. `supabase/difficulty-optional.sql` from run 1 is still pending, if it hasn't been run.

## Final `npm run check`
```
ok   light: :root === html[data-theme="light"]  (35 colours)
ok   dark: media query === html[data-theme="dark"]  (35 colours)
ok   light and dark name the same colours  (35 colours)
ok   braces balanced (1056)
ok   no font-weight above 700
css/style.css PASSES: four token blocks in step, every pair the app renders readable
ℹ tests 47
ℹ pass 47
ℹ fail 0
```

## Fix after QA (orchestrator)
- **BUG-1 (QA run 2, minor): a tap after a touch drag was swallowed.** In `wireJournalFab`, the `moved` flag set on release now also expires after 400 ms, because a touch drag usually sends no click to clear it. Verified in the browser at 375 × 812: after a touch-type drag, a tap 600 ms later opened the journal. CACHE v134 → v135, shell stamped, `npm run check` passes 47/47.
