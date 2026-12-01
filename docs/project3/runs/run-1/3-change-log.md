# Run 1 · Change log (developer)

Written 2026-11-30. Built from `2-design-plan.md` in the order the coordinator asked for: tokens and global styles, Login, Add move, My moves, then the cache bump.

**How this was verified:** I could not use the browser tools in this run. Every status below comes from `npm run check`, from reading the code, and, where noted, from `node` scripts that evaluate the new helpers. **"Built" means the code is in place and checked that way. QA still needs to confirm each one in the browser** at 375 × 812, 320 px, desktop and dark mode. Nothing was signed in or out, and no data was touched.

## Acceptance criteria

### App-wide (GL)
| # | Status | Notes |
|---|---|---|
| GL-1 | built | `npm run check` passes. Eight new pairs were added to `tools/check-palette.mjs`: TEXT ink/field, muted/field, bar-accent/bar, accent-ink/accent-hover; SHAPE border/paper, border/surface, ink/star, star/paper. All pass in both themes. |
| GL-2 | built | The light tokens match the plan's table exactly (both light blocks). |
| GL-3 | built | Dark `--paper #121212`, `--surface #1e1e1e`, `--field #242424`, `--border #7a7a7a`. |
| GL-4 | built | The header wordmark is `my<span class="brand-pole">Pole</span>Magazine` in `--display` 500, not italic, with "Pole" in `--bar-accent`. |
| GL-5 | built | `.btn` uses `--radius-pill` with a 1 px `--border` outline. Primary is magenta with an `--accent-ink` label. |
| GL-6 | built | All text inputs, selects, textareas, `.tag-input` and the search box get the `--field` fill, 1 px `--border`, `--radius-field` (6 px; the search box stays a pill) and min-height 48. Done in the global field rule, so the journal, Account and Dictionary search pick it up too. |
| GL-7 | partly built | `--radius` is 12 px. Move cards on My moves and collection tiles use the `--border` outline; `.form-card` keeps `--line`. Other tappable lists still use the grouped `.list-group` with hairlines: collection pages, user profiles and the Dictionary. They're out of this run's detailed scope. |
| GL-8 | built | No lime anywhere. |
| GL-9 | built | h1 is unchanged (serif). |
| GL-10 | built | The floating, draggable `.journal-fab` has been removed: JS, CSS and the `JOURNAL_FAB_KEY` storage code. A `#journal-btn` "Journal" pill (icon + word, `aria-haspopup="dialog"`) now sits in the top bar and opens the same `openJournal()`. See deviation D1 for where it sits on desktop. |
| GL-11 | not verified | Needs browser checks at 320 px. Long names on My moves cards are ellipsised, and the collection strip scrolls inside itself. |
| GL-12 | unchanged | The `:focus-visible` ring is still `--focus`, which is now `#ec0e88`. |
| GL-13 | built | Follows from GL-10: nothing floats over content any more. |
| GL-14 | built | The placeholder rule is now `opacity: 1`. |
| GL-15 | built | `CACHE` changed from `mypolemagazine-v132` to **`mypolemagazine-v133`**, and `npm run stamp` was run. |

### Login (LG)
| # | Status | Notes |
|---|---|---|
| LG-1 | built | Adds `body.on-auth` (signed out on `#/auth`). At ≤700 px it sets `.topbar { display:none }`. |
| LG-2 | built | Inline SVG `loginWordmark()` with `role="img"` and `aria-label="myPoleMagazine"`. The star polygon is exactly as in the plan and uses `fill: var(--star)`; the text uses `textLength="400"`. |
| LG-3 | built | `<p class="tagline">`, italic 600. |
| LG-4 | built | The labels sit above the fields and the placeholders are as specified. The fill comes from the global field rule. |
| LG-5 | built | `#pw-toggle` swaps `type` and the text Show/Hide, and sets `aria-pressed`. |
| LG-6 | built | `.auth-forgot`, right-aligned, links to `#/forgot`. |
| LG-7 | built | `.auth-submit` is min-height 48 px and full width. |
| LG-8 | built | No Remember me control, because it would do nothing (C10). There's a comment in `viewAuth`. |
| LG-9 | built | The mode button reads "Create an account" or "Log in", and the Username field appears in sign-up mode. The typed email is now kept when switching (before, it was only kept after a sign-up). |
| LG-10 | built | Below the form at ≤700 px (`.auth-help`). From 701 px it moves to the top bar as `.bar-help`, which is in `index.html` and only shown when signed out. |
| LG-11 | not verified | Needs a browser check. |
| LG-12 | built (code) | Show/Hide, Forgot, the mode link-button and Need help? all have min-height 44. |
| LG-13 | built | From 960 px: `.auth-canvas` two-column grid with one decorative SVG (`loginCanvas()`) containing the flourishes and hearts, the condensed wordmark with a magenta block, the pole with its glint, the floor line and the dancer. See D3. |
| LG-14 | built | `loginDancerSmall()`: 200 px silhouette on a 240 px `--line` floor, hidden from 960 px. |
| LG-15 | not verified | The wordmark is `max-width:100%`; needs a check at 320 px. |
| LG-16 | built (tokens) | Dark field, star and label colours come from the tokens. |
| LG-17 | built (code reading) | Supabase's "Invalid login credentials" maps to the plan's message. Other errors show "Couldn't log in: … Try again in a moment." The message appears in `#auth-error` (`role="alert"`) under the button, and fields get `aria-invalid`. The button reads "Logging in…" and is disabled with `aria-busy` during the request. No toast. |

### Add move (AM)
| # | Status | Notes |
|---|---|---|
| AM-1 | built | "New move" heading and lede. `nameInput.focus()` on a new, empty move (as before). |
| AM-2 | built | `<span class="req">Required</span>` appears on Name only. |
| AM-3 | built | A new move defaults to `difficulty: null`, so no radio is checked and the label reads "Not rated". |
| AM-4 | built | Choosing a bar shows its word and the `#diff-clear` button; Clear unchecks all bars and shows "Not rated". |
| AM-5 | built | Status is unchanged; `goal` (Not started) is the default. |
| AM-6 | built | Three `.form-card`s, with the subheads "Details · optional" and "Collections & media · optional", in the plan's field order. |
| AM-7 | built | `.field-help` "Press Enter or comma to add each one." under each tag field. `tagInput()` now adds a round `.tag-add` button (44 × 44, `aria-label="Add to entries"` and so on). It shows while there's typed text and commits a chip without losing focus. The same helper is used in the move-page field dialogs and dictionary requests, so they get the button too. |
| AM-8 | built | The Notes placeholder has been updated. |
| AM-9 | built | A new move saved from My moves, or with no origin (`backHref` is `#/moves` or `#/`), now runs `returnFromForm('#/move/<id>')`. The form history entry is replaced, so Back goes to My moves. |
| AM-10 | built | An empty name shows `#name-error` "Give the move a name." with a red border (`aria-invalid`) and focuses the field. No toast. |
| AM-11 | built | Cancel (the bar button and the page-bar back link) asks through `confirmDialog` only if the form has had any input or change event, or files are picked: "Discard this move?" / "Discard" / "Keep editing". On an edit the title is "Discard your changes?". |
| AM-12 | built | The button reads "Adding…" (or "Saving…" on an edit), is disabled and has `aria-busy`. |
| AM-13 | built (code) | The Dictionary and trick paths are unchanged: `backHref` isn't `#/moves`, so they return there with "Move added.". |
| AM-14 | built | `html:has(body.on-form) { scroll-padding-bottom: 150px }`. Needs a browser check. |
| AM-15 | built | The form-bar primary button is min-height 48 and the secondary 44. The DOM order is Cancel then Add move, so Add move is on the right. |
| AM-16 | built | Chips inside `.tag-input` use the `--surface` fill with a 1 px `--border`. |
| AM-17 | not verified | Needs a check at 320 px. |
| AM-18 | built (tokens) | |
| AM-19 | blocked by schema | Code is in place (`levelOf` returns null; the move page shows "Not rated"). It takes effect once `supabase/difficulty-optional.sql` has been run. |
| AM-20 | built | Edit mode is unchanged: "Edit move", the saved level and "Save changes", returning to the move page. |

Also on Add move: a save failure now shows `#save-error` (`role="alert"`) above the form bar with "Couldn't save the move: {message}. Nothing you typed is lost.", and the button re-enables. Before, this was the generic `attempt()` toast.

### My moves (MM)
| # | Status | Notes |
|---|---|---|
| MM-1 | not verified | The layout follows the plan; the above-the-fold count needs a browser check. |
| MM-2 | built | At ≤700 px `.coll-grid` is a horizontal scroll-snap flex row of 136 × 84 tiles, with "New collection" first, bleeding to the screen edges. |
| MM-3 | built | From 701 px it's a grid of `minmax(160px,1fr)` with min-height 96. |
| MM-4 | built | `.move-list` is a grid with an 8 px gap. Each `.move-row` has its own 1 px `--border` and 12 px radius. |
| MM-5 | built | `updatedLabel()` was tested with node: today, yesterday, weekday, "10 Nov", "12 Nov 2025". Only My moves passes `updated: true`. |
| MM-6 | built | No status on rows (C8). |
| MM-7 | built (code) | The list is sorted by `updated_at` desc (unchanged). Before the schema change the row shows "Challenging", because the fallback saves 3. |
| MM-8 | built | The no-match state shows "No moves match "q"." and a "Clear search" `.btn-text` (44 px). |
| MM-9 | built | Follows from GL-10. |
| MM-10 | built | Unchanged. |
| MM-11 | built | Cards are min-height 64 and tiles 84. The search clear button gets a `::before` hit area of 44 × 44. |
| MM-12 | built | The name uses one line with an ellipsis. Needs a check at 320 px. |
| MM-13 | built (tokens) | |
| MM-14 | built | `viewMoves` draws three skeleton cards (`aria-busy="true"`) and a block head without a count before fetching. There's also an error state ("Couldn't load your moves: … " plus a "Try again" button that re-routes). The skeleton is skipped when the screen is redrawn in place, such as after declining an invitation, so scroll isn't lost. |

The empty-state copy has been updated to "Log the first move you're working on. Only the name is needed." Invitations now sit as full-width cards (`.invite-list`) above the strip instead of inside the grid.

## Files changed
- `css/style.css`:
  - all four token blocks; new tokens `--border`, `--field`, `--star`, `--bar-accent`, `--radius-field`, `--radius-pill`, `--display`
  - `.brand`, the topbar heights and the signed-out bar; `.bar-help`
  - `.btn`, the global field rule, `.field-error`/`.form-error`, the placeholder opacity
  - `.search-box`/`.search-clear`, `.tag-input` and the new `.tag-add`
  - the login block (`.auth`, `.wordmark`, `.tagline`, `.pw-*`, `.auth-*`, `.link-btn`, the desktop canvas)
  - the journal pill (replaces `.journal-fab`)
  - Add move rules (`.req`, `.form-subhead`, `.diff-clear`, `.save-error`, `.form-bar`, scroll padding)
  - My moves rules (`.move-list`, skeleton, `.invite-list`, collection strip and grid)
- `js/app.js`:
  - `renderNav` (journal pill, `body.signed-out`) and `route` (`body.on-auth`)
  - new `loginWordmark`, `DANCER_PATH`, `loginDancerSmall`, `loginCanvas`; `viewAuth` rewritten
  - `viewForgot` and `viewReset` headings use the new wordmark
  - `levelOf` (now returns null), new `levelWord`, `diffBars`, `diffPicker`
  - new `updatedLabel`, `moveCard` (`updated` option), `viewMoves`, `tagInput` (Add button), `viewMoveForm`
  - journal section: removed `JOURNAL_FAB_KEY`, `FAB_*`, `clamp`, `journalFabPos`, `saveJournalFabPos`, `journalFabFloor`, `fabRoom`, `placeJournalFab` and `wireJournalFab`; `journalButton` rewritten
- `js/store.js`: `saveMove` (null difficulty, plus the NOT NULL fallback); new `DIFFICULTY_SETUP_HINT` and `isDifficultyNotNull`.
- `index.html`: the header wordmark markup and the "Need help?" `.bar-help` link.
- `tools/check-palette.mjs`: eight new contrast pairs (added only; nothing removed or loosened).
- `sw.js`: `CACHE` set to `mypolemagazine-v133`; the stamp baseline was updated by `npm run stamp`.
- `supabase/difficulty-optional.sql`: new (not run).

## Deviations and interpretations
- **D1. Desktop position of the Journal pill.** The plan puts it "as the last item before the account icon". The account icon is inside `#nav`, so the pill sits right after the nav, which puts it after the account icon. Placing it between would mean putting a non-link inside the `<nav>` list or splitting the nav. I chose not to; it's easy to revisit.
- **D2. The "Need help?" link under the form** is hidden from 701 px up, not only from 960 px, because the paper top bar shows "Need help?" from 701 px (plan §1.4). Without this, the 701–959 px range would show the link twice.
- **D3. Desktop illustration geometry.** Everything is drawn in one `0 0 600 700` SVG (`xMidYMax meet`) instead of separately positioned pieces. The condensed wordmark is scaled ×1.6 so it reads behind the dancer. The dancer gets a 2 px paper outline (`paint-order: stroke`) so she separates from the ink letters behind her. The hair is a simple tear subpath.
- **D4. Discard confirm on edits too.** The plan specifies it for a new move. Edits also ask, using the title "Discard your changes?", so behaviour is consistent; they still go straight back if nothing has changed.
- **D5. "Move added." toast** is skipped when the new move opens on its own page, because the page is the feedback. It's kept on the Dictionary, trick and collection paths, as the plan says.
- **D6. The book icon on linked rows** ("as now") isn't shown, because today's `moveCard` doesn't show one either. Nothing was removed.
- **No features removed.** Saving, dictionary linking and suggestions, collections, media upload, status, the journal and every route are unchanged. The only removal is the floating journal button's drag-to-position behaviour, which the plan replaces with the header pill (C7). Its saved position key in localStorage is simply no longer read.

## Schema: how "not rated" works before the SQL is run
`store.saveMove` sends `difficulty: null` when no bar is chosen. If the write fails with a NOT NULL error (Postgres code `23502`, or a message matching `null value in column "difficulty"`), it retries once:
- a **new move** is saved with `difficulty: 3`, which is today's behaviour, so a name-only move still saves
- an **edit** drops `difficulty` from the update, so the rating it already had is kept

It also writes a `console.info` hint naming the SQL file. Any other error is thrown as before. `levelOf` and every display treat null as "not rated" (no word in lists; "Not rated" with no bars on the move page).

## Owner must run
- `supabase/difficulty-optional.sql`: `alter table public.moves alter column difficulty drop not null; … drop default;`

## Final `npm run check`
```
ok   light: :root === html[data-theme="light"]  (35 colours)
ok   dark: media query === html[data-theme="dark"]  (35 colours)
ok   light and dark name the same colours  (35 colours)
ok   braces balanced (1012)
ok   no font-weight above 700
ℹ tests 47
ℹ pass 47
ℹ fail 0
```
