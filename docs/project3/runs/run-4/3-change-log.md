# Run 4 · Change log (developer)

Written 2026-12-02, built in the plan's order (A1/A2, A3, C, B, E, D, A6). The owner's rulings K1-K8 in the brief override the plan: **no ice strip and no `--dict-tint` (K1)**, the three × stay bare `.meter-x` (K2), **Home keeps its bottom tool bar on desktop (K3)**, the tappable meter gets the ink outline and 2 px hard shadow (K4).

Tested on the **mock app at http://localhost:8765** (the owner is signed out of 8123).

## Progress (filled in as each part is finished)

### A1/A2 meters (done)
- `js/app.js`: new `meterEdit(value, { radios, id })` and `setMeterEdit(root, level)`; `diffPicker` now calls `meterEdit`. Add / Edit move uses the same component with native radios (`#form-diff`), so the old `.diff-pick` bars are gone from the markup (finishes run 3 QA B3). Unrated editable meter says **"Tap to rate"** (`--accent-strong`); the read-only `meter()` still says "Not rated".
- `css/style.css` (run 4 block at the end): `.meter-edit` box gets `1px var(--win-border)` + new `--shadow-key` (2 px hard shadow, K4); five 44 x 44 `.meter-hit` targets (box 230 px incl. border); 30 x 8 dashes; hover marks dashes up to the pointer; pressed dash moves 1 px and the box drops its shadow. `.meter-value` keeps the word and its clear-x together; on <= 700 px they wrap under the box. Read-only `.meter` gets `cursor: default` and stays flat.

### A3 save stamp (done)
- `js/app.js`: `saveMark` record + `saveStamp(key, { idle, cls })`, `paintStamp`, `markSave`, `stamped(key, fn)`. "Saving…" → tick + "Saved" for 2.5 s, 300 ms fade (none with reduced motion) → idle text; failure → "! Not saved. Try again." until the next change or a navigation (`route()` clears `saveMark` when the hash changes). The record survives the redraw that follows a save.
- `wireStatusSelects()` no longer goes through `attempt()` (so no error toast, K6); a failed save puts the pill back to `data-was` and shows the error stamp. The move page meter does the same and reverts the dashes on failure.

### C move page (done)
- `viewMove()`: page bar "Edit move" is now a worded `.btn.small` with the pencil. Eyebrow line: "MY MOVE" (@ glyph, lilac) plus "✓ Current goal" chip linking to `#/` when the move is a goal; another dancer's move shows "{USERNAME}’S MOVE" (username is the link) instead of the old "by …" line. h1 with no book after it. Dictionary line (`dictState()`, shared with the form): book on an ice disc, "In the dictionary as **X**" (underlined link) + "Change", or "Not in the dictionary" + "Link"; one tap opens the existing Dictionary link sheet. The book's long-press / right-click code is removed (K7).
- Status row: label "STATUS" · save stamp · hide-× at the right end of the label line (`aria-label` "Hide the status on this page"). How-hard row: "HOW HARD FOR YOU" · stamp, then the editable meter; another dancer's move: "HOW HARD FOR THEM" + read-only meter. Desktop (>= 960) shows the two rows side by side.
- Collections chips no longer include Current goals (for anyone's move). The Collections sheet shows it as the check row "Add to Current goals on Home" at the top (`goalCheckRow()`), still a `cat` checkbox so saving is unchanged.

### B Add / Edit move (done)
- "MY MOVE" eyebrow above the h1; dictionary line uses the shared `dictState()`; new check row "Add to Current goals on Home" after Status (ticked when opened with `?cat=<goals id>` from the Add goal sheet, or on Edit when the move is a goal); Current goals removed from the Collections chips; one "Press Enter or comma to add each one." line under "Details · optional", with each tag input's `aria-describedby="tags-help"`.
- Home greeting "HI, …" and the phone goal count now weight 700 (EV-6 contrast fix).

### E one "Current goals" (done)
- Home: each goal row's subline is now the row's save stamp (`saveStamp('status:<id>', { idle: updatedLabel(...), cls: 'goal-sub' })`): "Saving…" → "✓ Saved" → back to "Updated today" after the redraw. No toast. The meter on Home stays the flat read-only one.
- My moves (`viewMoves`): the "Current goals" tile is gone from the Collections grid. `moveCard()` takes `goalsId`: a goal shows the "✓ Current goal" chip first (text inside the row link), and Current goals is left out of the collection tags.
- `viewCollection()`: your own goals collection's address (`#/collection/<goals id>`) does `location.replace('#/')`, so it opens Home.
- Add goal sheet (`wireAddPanel`): the Dictionary group lists only tricks you don't already log; the My moves filter also matches the linked trick's name and its aliases. Empty Dictionary group with matches already yours: "All matching tricks are in your moves above." A tap adds in place (`addInPlace`): the + shows "Adding…" (taps ignored), then the row becomes the pink check circle (`aria-disabled`, focus moves to it), a visually hidden live line says "Added {name} to Current goals.", and nothing is redrawn or re-sorted (verified: scrollTop stayed at 300). A failure keeps the + and adds "! Couldn’t add. Try again." under the name, no toast. `afterGoalChange()` was removed (its redraw is what made the list jump); Home updates from the sheet's existing close handler. Non-default collections use the same panel and keep their existing toasts.
- No invented rating: a dictionary trick added from the sheet is saved with `difficulty: null` (was 3); `store.copyToMine()` (+ Save to my moves) likewise (`js/store.js`, one value). Until `supabase/difficulty-optional.sql` is run, `store.saveMove` still falls back to 3 on the real database (K8).

### D trick page (done)
- `viewEntry()` reordered: eyebrow "DICTIONARY ENTRY" (ice chip with the book; "Pending review" tag beside it) → h1 with **no** icons (the ↗ / + and the pencil are gone; `arrowOutIcon` deleted) → community line (level badge or "Unrated" · "Logged by N dancers", then up to 5 avatars at 32 px, not overlapping, each link a 44 x 44 target, "+N" keeps its existing list) → "You contributed it" → Also known as → the **"Your move" card** (lilac, `--deep` left bar, ink border): "You log it as **X**" with the read-only mini meter and status word + "See in my moves" (full width on a phone), or "Not in your moves yet" + "+ Add to my moves" (`#/move/new?entry=`) → **"What dancers log"** with the explanatory line; members get a worded **"Suggest"** text button per row (replaces the + and the pencil); admins see "—" when empty → **"Photos & videos from dancers"**: the stage when there is media, otherwise a one-line row "No photos or videos yet" + "+ Add" → the level fold → **"Change the dictionary entry" / "Suggest a change"** section at the bottom with "Changes here are seen by every dancer.", "Rename for everyone" / "Suggest a new name", and (admin) "Delete trick from the dictionary" with the existing confirm.
- `levelSection()`: summary "Community level"; intro "Tap the level most dancers would need for it."; the voted row shows a "Your vote" tag; sr-only legend "Your vote for the community level of {trick}". "Your level" appears nowhere.
- Desktop (>= 960): community facts on the left, the Your move card on the right (min 280 px).
- **K1:** the strip stays lilac; no `--dict-tint`, no `on-dict` body class.
- New classes are `.trick-facts`, `.entry-titlebar`, `.entry-community`, `.your-move`, `.entry-section`, `.media-none`, `.vote-tag`, `.row-suggest` (the old `.entry-facts` / `.entry-head` names were already taken by older rules).

### A6 tool bar (done, as the owner ruled in K3)
- No change at >= 960 px: Home keeps the frame's bottom bar under the goals window; other pages keep the sticky right-hand column; My profile / Account keeps no tool bar (owner, 2026-12-01). Home's and My profile's tools were **not** moved into the column.
- **701-959 px** (new block at the end of `css/style.css`): the bar is now fixed at the bottom of the screen with the body as the scroll container above it (the phone rule, with the desktop bar's size and tip). Checked at 800 x 1000: bar at y 900-988, the move page's last control ends at y 843 when scrolled to the end, so nothing is covered; hidden on Add / Edit move.

### Shell cache
- `sw.js` CACHE `mypolemagazine-v175` → **`mypolemagazine-v176`**, then `npm run stamp` (css/style.css, js/app.js, js/store.js changed).

## Acceptance criteria

| # | Status | Notes (mock app, 8765) |
|---|---|---|
| AM-1 | **Partly built / partly verified** | Name-only save, "Not started", the goal box unticked (so not on Home), and "Tap to rate" for an unrated move are all built. On the mock a move made through the form has no `user_id`, so it opens as someone else's move; check on the real app. "Tap to rate" after a reload needs `difficulty-optional.sql` (K8) |
| AM-2 | Built | Ink outline + 2 px key shadow; five dashes measured 44 x 44; tapping the 4th shows "Tough" + ×, the × returns "Tap to rate" and unchecks the radios. 320 px light and dark: no sideways scroll (scrollWidth 320), meter box right edge at 278 px. With a mouse the × shows on hover / focus (owner's existing reveal); on touch it is always shown |
| AM-3 | Built | Collections chips exclude Current goals; the check row is ticked when opened with `?cat=c-goals&name=…` (the sheet's New move link) and on Edit for a goal; it is a `cat` checkbox so saving puts the move in the goals collection. Seeing the saved move on Home needs the real DB (mock `user_id` gap) |
| MP-1 | Built | Linked: "In the dictionary as Ayesha · Change"; unlinked (`m5`): "Not in the dictionary · Link"; one tap opens "Dictionary link"; picking a trick and saving updated the line to "In the dictionary as … · Change". No book after the name |
| MP-2 | Built (mock); reload persistence needs real DB | Status and dash both show "✓ Saved" on their own label line, no toast, gone after ~3 s. The mock answers too fast to catch "Saving…" on screen (it is painted before the request). Failure simulated by patching the mock client's `moves.update`: the pill and the dashes reverted, "! Not saved. Try again." on each row, no toast |
| MP-3 | Built | Own move: outlined, "Tap to rate" when unrated. Home, My moves, another dancer's move (`j1`, "HOW HARD FOR THEM"), the trick page card: flat `role="img"` meter, "Not rated", nothing to press |
| MP-4 | Built | Clear-× directly after the word (`.meter-value`); status hide-× at the right end of the "STATUS" label line; photo-box × top-right; hiding the status brings back a "+ Status" row, and its + restores it (verified) |
| MP-5 | Built | "MY MOVE" and "✓ Current goal" (links to `#/`). 320 px dark: no sideways scroll; "Change" wraps to its own line |
| TP-1 | **Partly built (K1)** | "DICTIONARY ENTRY" vs "MY MOVE", the level and "Logged by N dancers" before photos, and the one-line empty photo row are built. **No ice strip** by the owner's ruling K1, so that half of the criterion is intentionally not built |
| TP-2 | Built | Linked trick (`d3`): "You log it as Ayesha" + "See in my moves" → `#/move/m1`. Unlinked (`d8`): "Not in your moves yet" + "+ Add to my moves" → `#/move/new?entry=d8`. No ↗ anywhere |
| TP-3 | Built | Nothing beside the title. Admin: "Change the dictionary entry" / "Rename for everyone" / "Delete trick from the dictionary" (existing confirm). Member (simulated by setting `isAdmin = false` in the page): "Suggest a change" / "Suggest a new name", and a "Suggest" text button on each What-dancers-log row |
| TP-4 | Built | "Community level" summary, "Your vote" tag on the chosen row, legend "Your vote for the community level of Ayesha"; `innerText` has no "Your level" |
| TP-5 | Built | 320 px dark: scrollWidth 320; avatar links measured 44 x 44 |
| CG-1 | Built | No tile on My moves; `#/collection/c-goals` lands on `#/`; no picker lists it as a chip; goal rows on My moves show "✓ Current goal" |
| CG-2 | Built | Dictionary group lists only tricks you don't log; searching "fireman" shows "Fireman spin" once under My moves and "All matching tricks are in your moves above." |
| CG-3 | Built (mock) | Scrolled the list to 300 px, tapped a dictionary row: scrollTop stayed 300, the row turned into the pink check circle and took focus, live text "Added Allegra to Current goals.", no toast. The new move then does not show on Home on the mock (mock `user_id` gap); adding one of your own moves does |
| CG-4 | **Built, needs real DB** | Sheet and `copyToMine` now send `difficulty: null`; the owner must run `supabase/difficulty-optional.sql` or the store's fallback still writes 3 |
| CG-5 | Built (mock); reload needs real DB | Goal row subline: "✓ Saved" then back to "Updated today" after the redraw, no toast |
| GL-1 | **Partly built (K3)** | Right-hand column unchanged on My moves, move, Dictionary, trick, Community. Home keeps its bottom bar (below the fold at 1280 x 800) and Account has no bar, both by owner ruling. 701-959 px: fixed bottom bar, verified at 800 x 1000 |
| GL-2 | Built | `[title]` count on the pages checked: 0. All new controls are worded |
| GL-3 | Built | Status, difficulty and goal adds never call `toast()` now (success or failure); collections other than Current goals keep their old toasts |
| GL-4 | Built (palette check passes) | Only existing tokens; one new non-colour token `--shadow-key`. Home greeting at weight 700. Dark mode fixed for the Your move card (ink text, not on-tint). 320 px checked on move, trick, Add move, My moves |

## Files and functions changed
- `js/app.js`: `saveMark` / `saveStamp` / `paintStamp` / `markSave` / `stamped` (new), `wireStatusSelects`, `statusSelect` (`data-was`), `moveCard` (`goalsId`), `route` (clears `saveMark` on navigation), `pickRow`, `addPanelHtml` (live line), `wireAddPanel` (`addInPlace`, dictionary dedupe, new empty text), `afterGoalChange` (removed), `viewHome` (stamp subline), `viewMoves` (no goals tile, goal chip), `meterEdit` / `setMeterEdit` / `editWord` (new), `diffPicker`, `eyebrow` / `atGlyph` / `dictState` (new), `viewMove`, `moveFieldDialog` (goal check row), `goalCheckRow` (new), `viewMoveForm`, `viewCollection` (redirect), `levelSection`, `viewEntry`; `arrowOutIcon` removed.
- `js/store.js`: `copyToMine` saves `difficulty: null` instead of 3 (one value; no new function).
- `css/style.css`: `--shadow-key` in `:root`; `.home-hi` / `.home-hi-count b` weight 700; a "Run 4" block at the end (editable meter, save stamp, eyebrow chips, move-page rows, dict line, goal check row, sheet busy/error, trick page, Suggest rows, 701-959 px tool bar).
- `sw.js`: CACHE v176. `tests/shell-baseline.json`: re-stamped by `npm run stamp`.

## Deferred or interpreted differently
- **K1 / K3** as ruled: no ice strip or `--dict-tint`; Home keeps the bottom bar; no column on My profile.
- **Plan §1.5 "pencil now always with a word":** only the page-bar pencil became "Edit move". The small pencils at the end of filled detail rows on your own move (Entries / Exits / Combos / Notes) are unchanged: they are not in the plan's screen sections or GL-2's list. Worth a look next run.
- **Hover reveal of the clear-×** with a mouse is kept (owner's build); on touch it is always visible.
- **"+N" avatars** keep their existing hover / focus list.
- Another dancer's move: the read-only meter's accessible name still says "How hard … is for you" (existing `meter()` wording); the visible label says "HOW HARD FOR THEM".
- The goals collection's address redirects only for **your own** goals collection; another dancer's (not reachable from the UI) still renders as before.
- Only one save stamp speaks at a time: a new status or difficulty change clears the other row's stamp.

## Owner must run
- **`supabase/difficulty-optional.sql`** (existing file, not new; K8). Without it, a goal added from the dictionary and "+ Save to my moves" are still saved as difficulty 3 by `store.saveMove`'s fallback, so CG-4 and the "Tap to rate after a reload" half of AM-1 can't pass on the real database.
- `supabase/notepads.sql` is still pending from run 3 (unrelated to this run).
- No new SQL this run.

## Not verified (need the real app at 8123, signed in)
- Persistence after a reload (MP-2, CG-5), new moves appearing on Home / My moves (AM-1, AM-3, CG-3), CG-4. The mock resets on reload and doesn't fill `user_id` for new moves.
- "Saving…" was not seen on screen (the mock replies instantly); the error path was simulated.

## Final `npm run check`
```
css/style.css PASSES: four token blocks in step, every pair the app renders readable
ℹ tests 47
ℹ pass 47
ℹ fail 0
```

## After QA (2026-12-02)

- **B1 fixed:** the trick page's visible "Logged by N dancers" is now `aria-hidden`, so a screen reader hears it once (from the avatar row's sr-only text). CACHE v177, stamp run, `npm run check` passes (47 / 47).
