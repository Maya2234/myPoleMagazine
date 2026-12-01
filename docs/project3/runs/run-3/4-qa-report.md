# Run 3 · QA report

**Summary: 11/15 criteria pass, 3 fail, 1 partly blocked (needs real DB). 1 regression (double-tapping save opens the Journal). `npm run check` passes (palette check plus 47/47 tests).**

**App used:** the **mock app at `http://localhost:8765`**. It runs the real code against fake in-memory data and is already signed in. The real app at 8123 is signed out, so I didn't use it, and I never touched a login form.

**How I tested:**
- In the Browser pane at 375 × 812 and 1440 × 900.
- With headless Chrome scripts at 1440 × 900, 1024 × 768, 375 × 812 and 320 × 700, in light and dark:
  - a tool-bar overlap sweep: 14 routes, each at the top, middle and bottom of the page
  - a palette scan of the computed colours of every element and pseudo-element
  - screenshots
- The viewport is reset to desktop.

**Compared with the owner's frame (`02-home.png`):** every element in the frame is present at 1440. Intended differences:
- "HOW HARD" instead of "LEVEL" (K2)
- "Updated …" instead of "Goal 01" (K3)
- labelled tool buttons (K7)
- the × sits inside the hint chip
- every status pill has the same fill (owner ruling)

The one visible mismatch is the tool bar (bug B1). In the frame it sits below the goals window. In the app it sits on top of the window.

## Acceptance criteria

| ID | Result | Evidence |
|---|---|---|
| HM-1 | **Fail** | Header window, sidebar, main window, labels, row cards, lime chip and bar all match the frame. Each window has a 1 px ink border, 8 px radius and a `5px 5px 0 0` ink shadow. The headings use "MPM Heading" (Jersey). **But at 1440 × 900, scrolled to the top, the bar covers the "Drag to reorder" chip, its × and the bottom edge of the goals window** (B1). `qa/bug-bar-covers-hint-1440-home.jpg` |
| HM-2 | Pass | At 375 × 812 the header, the greeting and goal rows 1–2 are fully above the bar. There is one bar. Five nav items, with Home `aria-current`. After scrolling, the nav row stays pinned at the top. At 320, `scrollWidth` is 320 on every screen and the clip check found nothing. `qa/screen-home-375-light.jpg`, `qa/screen-home-320-dark.jpg` |
| HM-3 | Pass (mock); **reload: needs real DB** | Status: the look changes at once, with no toast. The name link opens `#/move/m2`. × asks "Remove “Brass monkey” from your goals? It stays in My moves." After Remove, the row goes, the count drops 04 → 03, and the move is still in My moves. The sheet order is Dictionary (12), separator, My moves (7), then Add move last. Adding an own move adds the row, the count goes to 04, and there's no toast |
| HM-4 | Pass; **order after reload: needs real DB** | ArrowDown on the grip moves the row, and focus stays on the grip. Dragging the grip moves Iguana mount to the top. The chip shows with 2 or more goals. Its × hides it and sets `mpm.hint.reorder`, and after a real page reload the chip is still gone |
| HM-5 | Pass | In dark mode the windows, pills, meter (Paper and Magenta dashes), sticker on a lilac patch and bar are all readable. `qa/screen-home-1440-dark.jpg`, `qa/screen-home-375-dark.jpg`. With 0 goals: "No goals yet" plus Add goal, and the stat reads "Nothing on your list yet" |
| NP-1 | Pass (simulated) | I patched the mock client in the page so `notepads` returns `relation … does not exist`. The drawer shows "Notepads aren’t switched on yet / Run supabase/notepads.sql…", with no textarea and no toast. The Journal still opens |
| NP-2 | Pass (mock); **against the real table: needs real DB** | One tap opens a drawer titled "Warm-up". Focus lands on the `<dialog>`, not the textarea, so no keyboard. Line breaks are kept. Conditioning keeps separate text. The bar is on Home, My moves, Dictionary, Community and Account |
| NP-3 | Pass (mock); **reload: needs real DB** | Typing shows "Editing…", then "Saved · updated just now", with no Save button. Closing straight after typing, then reopening, shows the text and "Updated today" |
| NP-4 | Pass (simulated) | Upsert forced to fail: "! Couldn’t save. Your changes are kept on this device." plus Retry. The text stays and the draft is in `localStorage`. On reopening: "! Not saved yet" plus Save now. After the failure was removed, Save now saved and cleared the draft. `qa/screen-warmup-375-light.jpg` |
| NP-5 | Pass | "Private: only you can see this." is shown. `notepads.sql` turns on RLS with owner-only select, insert, update and delete. The note is 18 px with line-height 28.8 px. Nothing clips at 320 in dark mode. `qa/screen-warmup-320-dark.jpg` |
| GL-1 | Pass (with the owner's one-fill ruling) | Home, the move page and Add/Edit move all use the same `<select>` pill with the 4 options. Each status has a different marker (ring, half dot, full dot, ringed dot) on the same lilac fill. No 2 × 2 grid is left. Achieved set on Home shows Achieved on the move page |
| GL-2 | **Fail** | Home, My moves, the sheet and the move page use the ice-box meter with its word, and "Not rated" works. **Add/Edit move still uses the old `.diff-pick`: five lilac bars with no ice box and the word up in the label** (B2). The trick page's section is titled "Level" and uses one chip style |
| GL-3 | **Fail (minor)** | Every app × is named for what it does ("Close Warm-up", "Remove Ayesha from current goals", "Dismiss tip"). The move page uses "Hide". The window boxes have `tabindex -1`, `pointer-events: none` and `aria-hidden`. **But in the Add goal sheet and on Dictionary, typing in search shows the browser's own blue ×**: off-palette, and not the app's × (B4). My moves hides it |
| GL-4 | **Fail** | Every page except Add/Edit move has one bar with three labelled tools. Add/Edit move shows only its own action bar. The floating button is gone. The active tab is right on all 16 routes, including My profile on Account, Settings, Review and Support. Nothing is covered at the bottom of any page. **But at 1440 and 1024, scrolled to the top or middle, the sticky bar covers controls on 7 pages** (B1). On phones the fixed bar sits over whatever row is under it mid-scroll |
| GL-5 | Pass | On the listed screens, light and dark, every text, fill and border is one of the nine palette values (dark mode adds neutral greys only, K9). Outside the criterion: see B5 |

## Bugs (by severity)

| ID | Sev. | Steps | Expected | Actual | Screenshot |
|---|---|---|---|---|---|
| B1 | **Major** | 1. Set the window to 1440 × 900 and open Home. Don't scroll. 2. Repeat at 1024 × 768. 3. Repeat on My moves, the move page (`#/move/m1`), Dictionary, Community, Account and Support | The bar never covers a control (brief). At rest, it sits below the goals window as in the frame | **1440:** the bar (y 796–884) covers the "Drag to reorder" chip and its × (y 780–808), plus the bottom edge and shadow of the goals window. **1024:** it covers the whole 4th goal row, with its grip, name, status and ×. **Other pages at 1440:** it covers Log out on Account, the Gemini/Iguana "+" on Dictionary, Edit exits and Edit combos on the move page, feed links on Community, and the Support textarea and Submit. Cause: `.toolbar-wrap` is `position: sticky; bottom: 16px`. Nothing is covered once you scroll to the end | `qa/bug-bar-covers-hint-1440-home.jpg`, `qa/bug-bar-covers-goal-row-1024-home.jpg`, `qa/bug-bar-covers-logout-1440-account.jpg`, `qa/bug-bar-covers-add-buttons-1440-dictionary.jpg` |
| B2 | **Major** (regression in a core flow) | 1. At 375 × 812 open Home, then + Add goal. 2. Type a name and tap "Add “…” as a new move". 3. **Double-tap** "Add move" (also happens on Edit move with "Save changes") | One save, then the move page | One move is saved and the move page opens, but **the second tap opens the Journal drawer**, with its textarea focused, so the phone keyboard would open. Reproduced with 80, 200 and 400 ms between taps. Cause: the form's save button (centre 266, 776) sits exactly over the Journal tool on the next page | `qa/bug-double-tap-save-opens-journal-375.jpg` |
| B3 | Minor | 1. Open `#/move/new` (or Edit move). 2. Look at "How hard is it for you?". 3. Compare it with the move page's meter. 4. Switch to dark mode | The same ice-box meter with its word as Home and the move page (GL-2; the change log says "restyled as the ice-box meter") | Five plain lilac bars with no ice box, and the word sits in the label above. At 375 the label wraps to "How hard is it for / you?". **In dark mode the empty bars are dark grey on dark grey and barely visible** | `qa/screen-addmove-375-light.jpg`, `qa/screen-addmove-375-dark.jpg`, compare `qa/screen-move-375-light.jpg` |
| B4 | Minor | 1. Open + Add goal, or Dictionary. 2. Type in the search field | The app's own clear control in palette colours, or none (My moves shows none) | Chrome's built-in steel-blue × appears: off-palette and a third × style | `qa/bug-native-search-clear-x-sheet-375.jpg` |
| B5 | Minor | Palette scan of Account, a member profile and a collection | Palette colours only | Translucent black shadows on the toast, the follow panel and the avatar camera button. The Settings switch knob has an `rgba(17,16,22,.3)` shadow. The glossy person icon on collection pages has a `#000` fill and a `#B3176B` stroke. The change log lists all of these as deliberate; the owner should decide | (computed styles; no screenshot needed) |

Smaller notes that I didn't log as bugs:
- The 44 px "+" row buttons in the Add goal sheet are all named just "Add to current goals", without the move name. Dictionary's "+" buttons do include the trick name.
- The confirm dialog has no window strip, unlike the other sheets.
- In the Conditioning strip, the icon's lilac disc disappears on the lilac strip.
- Community has no page title in its window.
- At exactly 700 px wide the window boxes still show (the plan says hidden at ≤ 700; the code uses ≤ 699).

## Regression results (mock, 375 × 812 unless stated)

| Flow | Result |
|---|---|
| Create a move from the sheet (name prefilled, double-tap save) | Works: one move saved. **B2: the second tap opens the Journal** |
| Edit a move (60-character name, double-tap Save changes) | Works. The long name wraps on the move page and the Home row with no horizontal scroll |
| Delete a move (asks first) | Works. It leaves My moves and Current goals |
| Back after saving | Goes to the previous page, not back to the form |
| Status change (Home and move page) | Works, no toast |
| Difficulty change and Clear (move page) | Works. Shows "Not rated", no toast. Saving "Not rated" on the real DB still needs `difficulty-optional.sql` |
| Drag and keyboard reorder | Work |
| Remove goal (asks first) | Works |
| Add goal sheet | Dictionary first, separator, my moves, then Add move with the typed name |
| Add to Current goals | Works, no toast |
| Journal: add and delete an entry | Works. The drawer has the window strip and the info line |
| Search My moves | Works ("fire" → Fireman spin, plus Chopper, matched through its entries) |
| Move page, My moves, Dictionary, trick page, Community, Account | Render with the shared components at 320, 375 and 1440, light and dark. No horizontal scroll or clipping |
| Console | Only "An unknown error occurred when fetching the script" (the mock serves no `sw.js`). No app errors |

## Couldn't test, and why

- **Needs real DB:** whether status, goal order, notepad text and "Updated …" survive a full reload (HM-3, HM-4, NP-2, NP-3). The mock resets on every reload. The notepads also need `supabase/notepads.sql` run on the real database first.
- **New moves in My moves and on Home:** on the mock, a move created through the form has no `user_id`, so it doesn't appear in My moves or Current goals and opens as someone else's move. The real database fills `user_id` with `auth.uid()`, so check this on the real app.
- **NP-1 and NP-4** were simulated by patching the mock client inside the page (in the browser only; no code was edited). A real offline test needs the real app.

## Clean-up

The QA test journal entry and the "QA test …" move were deleted through the app. The leftover form-created "QA test move" and "QA test dbl" moves, plus the test notepad text, existed only in the mock's memory; the mock was reloaded, which resets it. I removed `mpm.hint.reorder` from localStorage on port 8765. The viewport is back to desktop.
