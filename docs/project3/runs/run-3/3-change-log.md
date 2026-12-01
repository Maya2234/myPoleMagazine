# Run 3 · Change log (developer)

Written 2026-11-30. Tested on the **mock app at `http://localhost:8765`**, which runs the real code against an in-memory fake database (the real app on 8123 is signed out). I used headless Chrome at 1440 × 900, 1024 × 768, 375 × 812 and 320 × 640/700, in light and dark. I never typed into a login form.

The lead passed on these owner rulings, and they override the plan:
- The star wordmark stays in the signed-in header.
- Every status pill has the **same lilac fill**. Statuses are told apart by the marker and the word.
- The exact graphics `sparkle-outline.svg` (G2) and `at-icon.svg` (G3) are used. The heart is a magenta ♥ glyph (G1). The sticker uses the plan's lilac-patch stopgap in dark mode (G4).
- Jersey 25 is self-hosted.
- `supabase/notepads.sql` is written but not run.
- The Add goal sheet is restyled only. Its behaviour is unchanged.

## Order of work

1. **Tokens** (`css/style.css`, all four token blocks). Only palette colours now.
   - New tokens: `--deep`, `--on-deep`, `--on-tint`, `--ice`, `--lime`, `--win-tint`, `--win-border`, `--win-shadow`, `--bar-tip`.
   - Changed as in plan 1.1: `--surface`, `--surface-2`, `--line`, `--accent-soft`, `--danger`, `--bar-ink`, and the dark accents. The dark-only pinks `#f0409f`, `#ff9cc4` and `#3d2230` are gone.
   - Removed: `--accent-hover`, `--goal-*`, `--progress-*`, `--achieved-*`, `--lvl*`, `--bar-accent`.
   - Added shape tokens (`--radius-win/card/ctl/inner`, `--win-off`, `--shadow-win`, `--shadow-lift`, `--sp-1…6`) and `--font-head`.
   - Added the Jersey 25 `@font-face` ("MPM Heading"), with Plex SemiBold as the second source.
   - A script fixed text on lilac. Every rule that paints on `--accent-soft` now uses `--on-tint` text and a `--deep` edge (15 rules). Every `--muted` text on `--surface-2` became `--ink` (9 rules), because muted on lilac is 4.07:1.
2. **Shared components**: one "RUN 3: THE COMPONENT STANDARD" section at the end of `css/style.css` (windows, buttons, icon buttons, sheet strips, drawers, status pill, meter, chips, hint chip, tool bar), followed by the Home section.
3. **Header window and nav**.
4. **Home**.
5. **Tool bar and notepads**.
6. **Other screens switched** to the shared components.

## Acceptance criteria

| # | Status | Notes |
|---|---|---|
| HM-1 | **Built** | At 1440 × 900 Home matches the frame. **Header window:** strip "myPoleMagazine / Home", the decorative boxes, the star wordmark, the active Home tab with `sparkle-outline.svg`, first-letter underlines, and "My profile" with `at-icon.svg`. **Sidebar:** lilac, with the greeting, the ice dotted avatar frame, the sticker, the "ON YOUR LIST 04" stat card and the heart line. **Main window:** the star strip, the sparkle and "Current goals" in Jersey 25, "+ Add goal" at the top right, the MOVE / STATUS / HOW HARD labels, and row cards with a deep left bar. **Below that:** the lime hint chip and the ink tool bar with the tip and three labelled tools. Every window has a 1 px ink border, 8 px radius and a hard 5 px shadow. |
| HM-2 | **Built** | At 375 × 812 the header, the greeting window and the first two goal rows are fully visible above the bar (the third row is partly visible). There is one bottom bar. All five tabs are visible, with exactly one active. After scrolling, the tab row stays pinned at top 0 (measured on 7 routes). At 320 px, `scrollWidth` is 320 and there are no clipped pills, meter words or buttons. At 320, "+ Add goal" wraps under the title, as the plan allows. |
| HM-3 | **Built** | Checked by script on the mock. **Status:** a change redraws the pill at once, with no toast. **Name:** tapping it is a link to the move. **×:** it asks "Remove “Jade split” from your goals? It stays in My moves.", and after Remove the row leaves and the count drops from 04 to 03. **+ Add goal:** the sheet shows Dictionary, My moves, then "Add move", and typing prefills "Add “QA test move” as a new move". **Adding an own move:** the new row and the count (05) appear with **no toast**. **Survives a reload:** not checkable, because the mock resets on reload. It uses the same `store.setStatus` path as before. |
| HM-4 | **Built** | ArrowDown on a grip moves the row, and focus follows the grip. Dragging uses the existing code, unchanged, with `[data-goal-card]` and `[data-grip]` kept. The "Drag to reorder" hint shows with 2 or more goals. Its × sets `mpm.hint.reorder`, the chip stays gone after a redraw, and focus moves on to the next control. **Order surviving a reload:** not checkable on the mock. The store path is unchanged. |
| HM-5 | **Built** | **Dark mode:** the windows, the pills (one tiled-chevron bug found and fixed, see below), the meter (empty dashes are Paper, filled ones are Magenta), the sticker on a lilac patch, and the bar are all readable. **With 0 goals:** the window shows "No goals yet" with Add goal, and the greeting and stat read "Nothing on your list yet". |
| NP-1 | **Built** | I simulated the missing table by making the mock client's `from('notepads')` return `relation "public.notepads" does not exist`. The drawer opens with "Notepads aren’t switched on yet / Run `supabase/notepads.sql` once…", with no text box and no toast. The Journal still opens. |
| NP-2 | **Built** (on the mock) | One tap on Warm-up opens a drawer titled "Warm-up" showing the saved text with its line breaks. Focus lands on the drawer itself, not the textarea, so the keyboard stays closed. Conditioning keeps separate text. The tool bar is on Home, My moves, Dictionary, Community and Account. **Against the real table:** this needs the SQL to be run first. |
| NP-3 | **Built** (on the mock) | **Typing:** shows "Editing…", then "Saving…", then "Saved · updated just now" (1.5 s debounce). **Closing with × straight after typing:** it saves on close, and on reopening it shows the text and "Updated today". **Reload:** not checkable on the mock. |
| NP-4 | **Built** | I simulated a failed upsert. The state shows "! Couldn’t save. Your changes are kept on this device." with Retry. The draft is kept in `localStorage` (`mpm.notepad.draft.<kind>`). On reopening, the unsaved text is shown with "! Not saved yet" and "Save now". After the failure was removed, "Save now" saved the text and cleared the draft. |
| NP-5 | **Built** | The drawer says "Private: only you can see this." `notepads.sql` turns on RLS with owner-only select, insert, update and delete, and the security test passes. The note text is 18 px with line-height 1.6. I checked 375 in light and dark. |
| GL-1 | **Built** | Home, the move page and Add/Edit move all use the same pill `<select>` with the four options. **Each status has its own marker** (empty ring, half dot, full dot, ringed dot) but **the same fill**, per the owner's ruling, which overrides the plan's four fills. The move page's 2 × 2 segmented control and its hide × are gone. The status reads the same on both screens. |
| GL-2 | **Built** | The meter (dashes in an ice box, plus the word) is on Home (large on desktop, stacked at ≤ 1199 px), My moves, collection and profile lists via `moveCard` (mini), Add goal sheet own-move rows (mini), and the move page (a picker for your own move with Clear, a display for others). `null` now renders "Not rated", never "Challenging". The trick page's fold is titled "Level", and every community level uses one chip style. **Add/Edit move:** the picker keeps its radios and is restyled as the ice-box meter. **Not done:** the plan's arrow-key radiogroup on the move page (see Deferred). |
| GL-3 | **Built** | Every × closes its window (and is named after it, e.g. "Close Warm-up", "Close Add to current goals") or removes its item ("Remove Seahorse from current goals", "Dismiss tip"). On the move page, the status and photo-box ×s are now "Hide" text buttons. The header's window boxes are `aria-hidden` and `pointer-events: none`, and are hidden at ≤ 699 px. |
| GL-4 | **Built** | At 375 every signed-in page except Add/Edit move has one bar with three labelled tools. Scrolled to the bottom of Home, the move page, Settings, a member profile, Review and a collection, at 320 and 375, **no control intersects the bar**. Add/Edit move shows only its own action bar, now at bottom 0. The floating journal button is gone. The active tab is right on every page, including My profile on Account, Settings and Review. |
| GL-5 | **Partly built** | All token colours are palette values. I also replaced the off-palette literals `#fff`, `#000`, `#f2f2f5` and `rgb(28 27 32)` with palette values. **Still off-palette, deliberately:** <br>• Translucent black soft shadows and backdrops on some panels. <br>• The glossy pink person icon gradients in `index.html`. That icon was the owner's 2026-11-10 choice, now used only in Community/Share (it is no longer in the nav). |

## Files and functions changed

- **`css/style.css`**
  - Token blocks rewritten, plus the Jersey `@font-face`.
  - Header and nav section rewritten: the header window, the sticky phone header, and the old bottom tab bar removed.
  - Status picker block rewritten (one fill, markers, one caret, and an `!important` fix for the dark chevron).
  - Badge/level ramps collapsed into one level-chip style.
  - Floating journal CSS removed.
  - Component standard and Home sections appended, along with small switch-over rules: the dictionary "✓ Added" chip, the row "+", Community's view switch, "+ Add" buttons, the form bar, and profile heads.
- **`index.html`**: header strip markup (`.app-strip`, `#strip-page`, decorative boxes); light and dark star wordmarks; `theme-color` set to `#fdfcfb`.
- **`js/app.js`**
  - `meter()` added. `diffMeter`, `diffBars` and `diffPicker` now render it.
  - `statusSelect()` relabelled "Status of {move}". `wireStatusSelects()` now changes the look at once and sets `aria-busy`.
  - `renderNav()` rewritten, plus `NAV_NAMES`. `route()` lights My profile for your own profile and toggles `body.on-home`.
  - Added `hintChip()` and `wireHints()`.
  - `viewHome()` rebuilt.
  - Add goal sheet:
    - no toast when the target is Current goals (it still toasts for collections)
    - "Search moves" placeholder
    - mini meter on own-move rows
    - close named after the sheet
  - `moveCard()` now uses the mini meter.
  - `viewMove()`: status pill plus "Hide", photo-box "Hide", Clear on difficulty.
  - `viewMoveForm()`: status `<select>` pill.
  - Dictionary row "✓ Added" chip.
  - Trick fold renamed "Level".
  - `confirmDialog()`: the confirm button is always primary (K10).
  - Floating journal code removed (`JOURNAL_FAB_KEY`, `journalButton`, `wireJournalFab`, `placeJournalFab` and helpers).
  - Added `toolBar()`, `TOOLS`, the stretch, dumbbell and notepad icons, the notepad drawer (`NOTEPADS`, `padDialog`, `padState`, `padCount`, `savePadNow`, `loadNotepad`, `openNotepad`), and the journal drawer's window strip and info line.
- **`js/store.js`**: `NOTEPAD_KINDS`, `NOTEPAD_MAX`, `NOTEPADS_HINT`, `getNotepad(kind)`, `saveNotepad(kind, body)`. A missing table throws an error with `setup: true`.
- **`supabase/notepads.sql`** (new): the table, `unique (user_id, kind)`, a 5,000-character check, an `updated_at` trigger, grants, RLS and four owner-only policies. Safe to re-run.
- **`sw.js`**: `CACHE` set to `mypolemagazine-v151`. Added `Jersey25-Regular.ttf`, `wordmark-star.svg`, `sparkle.svg`, `sparkle-outline.svg`, `at-icon.svg`, `star-strip.svg` and `back-to-the-pole.svg` to `SHELL`. `npm run stamp` was run.
- **`tools/check-palette.mjs`**: pairs updated **because the plan changed what the tokens mean** (plan 1.2).
  - "Label on a primary button" is now `--on-deep` on `--deep`.
  - "accent-strong on accent-soft" is replaced by `--on-tint` on `--accent-soft`, because `--accent-soft` is lilac in both themes.
  - Dropped the goal, progress, achieved, level, hovered-button and `--bar-accent` pairs, because those tokens no longer exist.
  - Added: `--accent-ink` on `--accent` (the login button), `--on-tint` on `--ice` and on `--lime`, `--ink` on `--win-tint`, `--bar-tip` on `--bar`, and the shapes `--accent` on `--ice`, `--accent` on `--accent-soft` and `--win-border` on `--paper`.
  - The pink-on-pink rule is **stricter**: it now also fails `--accent-strong`, `--ink` or `--muted` text on an `--accent-soft` fill, which would be lilac-on-lilac or light-on-lilac in dark mode.
  - No pair was loosened.
- **`tests/support/repo.mjs`**: added `'.ttf': 'font/ttf'` to the static-server MIME map, so the smoke test can serve the Jersey font that is now in `SHELL`. No assertion was changed.

## Deferred or interpreted differently

- **Status fills:** one lilac fill for every status (owner ruling), not the plan's four fills. Markers and words carry the difference.
- **Header strip page names:** Home / Moves / Dictionary / Community / My profile. Own-profile links still redirect to Home, as before.
- **Bar icons:** the three icons are inlined path for path from `docs/project3/figma-models/icons/`, so they take the tool's ink colour. They were not copied to `assets/figma/icons/`.
- **Desktop tool bar:** `position: sticky` at the bottom of the content column. On a long page it floats over content while you scroll, and at the end of the page it sits clear below the window. Nothing is covered once you have scrolled to the end.
- **Move-page difficulty picker:** still five buttons with `aria-pressed` (existing behaviour), now drawn as the ice-box meter with Clear. It is not a radiogroup with arrow keys.
- **Add goal sheet:** adding a dictionary trick still saves `difficulty: 3` (unchanged behaviour, owner ruling not to change the sheet). Making it unrated needs `supabase/difficulty-optional.sql` first.
- **Mock limitation:** the mock database doesn't fill `user_id` by default, so a dictionary trick added from the sheet doesn't show on mock Home. The real database defaults `user_id` to `auth.uid()`. Adding one of your own moves was verified.
- **Desktop header:** not sticky. The phone header is sticky with only the tab row pinned, as the plan says.
- **Not redesigned (outside the switch lists):** the trick-page icon row, the photo-box look, and the date formats (plan "Later").
- **Dead code:** the `segmented()` helper in `js/app.js` is now unused. I left it in case the owner wants it back.

## Owner must run

- **`supabase/notepads.sql`**: until it is run, Warm-up and Conditioning show the setup hint. The Journal works without it.
- Still pending from earlier runs: `supabase/difficulty-optional.sql` (saving "Not rated").

## Graphics still wanted

- **G1:** a magenta heart file. Today it is the ♥ glyph in `--accent`.
- **G4:** an on-dark version of the "Back to the POLE" sticker. Today it sits on a lilac patch in dark mode.

## Final `npm run check`

```
css/style.css PASSES: four token blocks in step, every pair the app renders readable
ℹ tests 47
ℹ pass 47
ℹ fail 0
```

## QA fixes (after `4-qa-report.md`)

These were tested on the mock app at `http://localhost:8765` in headless Chrome. `CACHE` is now `mypolemagazine-v152` and `npm run stamp` was run.

| Bug | Fix | How I verified it |
|---|---|---|
| **B1** (major): the tool bar covered controls | **Wide screens (≥ 701 px):** `.toolbar-wrap` is no longer sticky. It sits in the flow at the end of the content column, under the main window, as the frame draws it. On Home it lines up with the goals window, not the sidebar. **Phones (≤ 700 px):** the bar stays fixed at the bottom, but the body is now the page's scroll container. It is `height: calc(100dvh - bar band)` with `overflow-y: auto`, so the page scrolls only in the space above the bar and no row can slide under it. `route()` also resets `document.body.scrollTop` on navigation. The sticky header still pins the tab row inside the body scroller. Add/Edit move keeps the full height and its own bar. | I wrote a script that loads 14 pages: Home, My moves, move page, collection, Dictionary, trick page, Community activity and members, a member profile, Account, Settings, Support, Review and Studio. On each page it scrolls to the **top, middle and bottom**. At each position it lists every visible link, button, field and summary in the page and nav that intersects the bar, clipped to what is actually visible. Result: **0 pages with a covered control** at 1440 × 900, 1024 × 768, 375 × 812 and 320 × 640. The checker skips inputs inside a closed `<details>`: they still report a box but aren't drawn or tappable. Screenshots confirmed Home at 1440 (the bar sits under the window with "Drag to reorder" clear) and Account at 375 scrolled to the middle in dark mode (the page is cut off above the bar, and the tab row stays pinned). After scrolling and then navigating, the page opens at the top. |
| **B2** (major): a double-tap on Save opened the Journal | When `route()` leaves a form for a page that isn't a form, it sets `toolbarQuietUntil = now + 700 ms`. The bar's click handler ignores taps until then. A deliberate tap comes later than this window, so it isn't delayed. | At 375 × 812 I sent real touch events to Add move on `#/move/new?name=QA test…`, double-tapping at the button centre (266, 776) with 80, 200 and 400 ms between taps. Each time one move was saved, the move page opened, and **neither the Journal nor a notepad opened**. A deliberate tap on Journal straight afterwards opened it. The test moves exist only in the mock's memory. |
| **B3** (minor): the Add/Edit move picker was still the old lilac bars | The picker is now the shared meter. The five radios are drawn as dashes in a 146 × 36 ice box: empty dashes are Paper in both themes and filled ones are Magenta. The word ("Tough" / "Not rated") sits beside the box and is muted when unrated, with Clear after it. The legend is just "How hard is it for you?". Radios, names ("Tough, 4 of 5"), Clear and saving behave as before. | Screenshot of Edit move at 375 in dark mode: the box is ice, the empty dash is visible, and "Tough" and Clear sit beside it. |
| **B4** (minor): the native blue search × | `input[type="search"]::-webkit-search-cancel-button { display: none }` now applies to every search field: the Add goal sheet, Dictionary and the rest. My moves already did this. | Screenshot of the Add goal sheet at 375 with "ch" typed: no browser ×. |
| **B5** | Left as is, as asked. The owner will decide on the translucent shadows, the switch knob and the glossy person icon. | n/a |

**Files changed:** `css/style.css` (QA fixes block at the end), `js/app.js` (`route()`, `toolBar()`, `toolbarQuietUntil`, and the difficulty markup and label class in `viewMoveForm()`), `sw.js` (`CACHE` set to v152), `tests/shell-baseline.json` (re-stamped).

**`npm run check` after the fixes:**
```
css/style.css PASSES: four token blocks in step, every pair the app renders readable
ℹ tests 47
ℹ pass 47
ℹ fail 0
```
