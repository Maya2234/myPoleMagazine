# Run 4 · QA report (qa-developer)

Written 2026-12-02. Tested on the **mock app at http://localhost:8765** (the owner is signed out of 8123), build `mypolemagazine-v176`, in the browser pane. Owner rulings K1-K8 in the brief override the plan; criteria are judged against them.

## Automated checks

`npm run check`: **pass**. Palette check ok (27 colours, light/dark in step, braces balanced), 47 / 47 tests pass.

## Method notes

- Hard-reloaded `/js/app.js`, `/js/store.js`, `/css/style.css` with `{cache:'reload'}`, then reloaded; `sw.js` reports `mypolemagazine-v176`. No service worker is registered on 8765.
- The mock does not give form-created moves a `user_id`, so a new move opens as someone else's. To still exercise the flows, I wrapped the mock client **in the page only** (no file changed) so that `moves` / `categories` inserts get `user_id: 'u-maya'` (what the real column default does), and, for the failure path, so that `moves.update` can return an error on demand. Results that depend on this shim are marked **needs real DB** even when they behaved correctly on the mock.
- The mock has no NOT NULL constraint on `difficulty`, so it behaves like a database where `difficulty-optional.sql` has been run.
- Toasts were recorded with a MutationObserver on `#toast` for the whole session.

## Summary

**21 / 22 criteria pass on the mock (16 fully, 5 pass on the mock with one part that needs the real DB), 1 needs the real DB only (CG-4), 0 fail. 0 regressions. `npm run check` passes (47 / 47).** One minor bug (B1). TP-1 and GL-1 are judged as amended by owner rulings K1 and K3.

## Acceptance criteria (375 × 812 unless stated)

| ID | Result | Evidence |
|---|---|---|
| AM-1 | **pass (mock) / needs real DB** | Typed only "QA test name only", **double-tapped** Add move: exactly one move was saved and its page opened. It showed "MY MOVE", status "Not started" and "Tap to rate", and it was not on Home (it was on My moves). This needed the `user_id` shim; reload persistence of "no rating" needs `difficulty-optional.sql` (K8). `qa/am1-mp-move-page-new-375.jpg` |
| AM-2 | pass | The meter box has a 1 px ink outline and a `2px 2px 0 0` ink shadow. All five dash targets measure 44 × 44. Tapping the 4th shows "Tough ×" (× right after the word). The × brings back "Tap to rate" with no radio checked. At 320 light and dark: scrollWidth 320, meter box right edge 258 px inside a 304 px window. `qa/am2-add-move-meter-tough-375.png`, `qa/am2-add-move-320-dark.jpg` |
| AM-3 | **pass (mock) / needs real DB** | The Collections chips are Floorwork / Inverts / Spring showcase, with no "Current goals". "Add to Current goals on Home" is unticked on a plain New move. It is **ticked** when New move is opened from the Add goal sheet (`?cat=c-goals&name=…`) and on Edit for a goal. Saved with the box ticked, "QA test goal tick" and "QA test from sheet" both appeared on Home (with the shim) |
| MP-1 | pass | Linked (Ayesha): "In the dictionary as **Ayesha** · Change". Unlinked: "Not in the dictionary · Link". One tap on Link opened the "Dictionary link" sheet; picking Cupid and saving changed the line to "In the dictionary as Cupid · Change" with no toast. No svg or button inside or after the h1. `qa/mp-move-page-linked-375.jpg` |
| MP-2 | **pass (mock) / reload needs real DB** | Status change: the stamp went "Saving…" → "✓ Saved" (recorded by a MutationObserver), then blank about 3 s later, with no toast. A dash tap did the same on the "HOW HARD FOR YOU" line. With `moves.update` forced to fail, the pill went back to its old value, the dashes went back to Comfortable, and each row showed "! Not saved. Try again." with no toast. `qa/mp2-status-saved-375.png`, `qa/mp2-difficulty-failure-375.png` |
| MP-3 | pass | Own move: the meter is outlined and reads "Tap to rate" when unrated. Another dancer's move (`j2`): "HOW HARD FOR THEM", a flat meter (`role="img"`, tabIndex -1, cursor default, no border, no shadow); tapping a dash did nothing. Home, My moves and a collection page: read-only meters only (0 `.meter-edit`), "Not rated" for unrated goals. `qa/mp3-other-dancer-move-375.jpg` |
| MP-4 | pass | Clear-× at x 72-96, directly after "Tough" (word ends at x 68). Status hide-× at the right end of the STATUS label line (y 410, same line as the label, 143 px right of the pill, not on the pill's line). Photo-box × in the box's top-right corner. Hiding the status left a "STATUS +" row in the detail list; its + brought the pill back with the value intact. All three × have 44 × 44 hit areas |
| MP-5 | pass | "MY MOVE" above the name and "✓ Current goal" on goals; tapping the chip opened Home. At 320 light and dark, and with a 60-character name: scrollWidth 320, the name wraps, "Change" drops to its own line, nothing clipped. `qa/mp5-move-page-goal-chip-375.jpg`, `qa/mp5-move-page-320.jpg`, `qa/mp5-move-page-320-dark.jpg` |
| TP-1 | pass (as ruled by K1) | Lilac strip (K1: no ice strip). "DICTIONARY ENTRY" (ice chip with book) on the trick page vs "MY MOVE" on the move page, both visible in the first screen. The level chip and "Logged by 2 dancers" come first. The empty photo area is the one-line "No photos or videos yet · + Add" row, below "What dancers log". `qa/tp1-trick-page-linked-375.jpg` |
| TP-2 | pass | d3: "Your move · You log it as **Ayesha**" with a read-only mini meter and status word; "See in my moves" → `#/move/m1`. d8: "Not in your moves yet" with "+ Add to my moves" → `#/move/new?entry=d8`, where the name was "Iguana" and the line read "In the dictionary as Iguana". No ↗ on any page checked |
| TP-3 | pass | Nothing interactive in the title block. Admin: "Change the dictionary entry" / "Changes here are seen by every dancer." / "Rename for everyone" / "Delete trick from the dictionary". Delete opened the existing confirm ("Delete “Iguana” from the dictionary?" … Delete trick / Keep it); I chose Keep it. Member (simulated `isAdmin = false` in the page): "Suggest a change" / "Suggest a new name", and a worded "Suggest" on each Entries / Exits / Combos row |
| TP-4 | pass | Summary "COMMUNITY LEVEL", intro "Tap the level most dancers would need for it.", a "YOUR VOTE" tag on the voted row, sr legend "Your vote for the community level of Ayesha". `textContent` (sr-only included) has no "Your level" |
| TP-5 | pass | 320 light and dark: scrollWidth 320 on d3 and d8. Avatar links measure 44 × 44, not overlapping. Dark "Your move" card readable. `qa/tp5-trick-page-320-dark.jpg` |
| CG-1 | pass | No "Current goals" tile on My moves; goal rows show the "✓ Current goal" chip first. `#/collection/c-goals` lands on `#/`, and browser Back from there returns to My moves (no loop). No chip in Add move, Edit move or the move page's Collections sheet (the sheet has the "Add to Current goals on Home" check row at the top). `qa/cg1-my-moves-375.jpg` |
| CG-2 | pass | The Dictionary group listed only the 6 tricks not in my moves. "fireman" → "Fireman spin" once under My moves, Dictionary 0, "All matching tricks are in your moves above." I linked "QA test name only" to Cupid, then searched "cupid": it was found under My moves only, matched by the dictionary name |
| CG-3 | **pass (mock) / Home part needs real DB** | Scrolled the list to 252 of 503, tapped "Allegra" (dictionary): scrollTop stayed 252, the row became the pink check in place and took focus, `aria-disabled="true"`, live text "Added Allegra to Current goals.", no toast. A second tap on the row did nothing. After closing, Allegra was on Home (with the shim). `qa/cg3-sheet-added-in-place-375.jpg` |
| CG-4 | **needs real DB** | On the mock (no NOT NULL, with the shim): Allegra from the sheet saved `difficulty: null`; Home showed "Not rated" and its page "Tap to rate". "+ Save to my moves" on Rae's Superman saved `difficulty: null` and opened as "Tap to rate". On the real DB this depends on `difficulty-optional.sql` (K8) |
| CG-5 | **pass (mock) / reload needs real DB** | Jade split on Home: "✓ Saved" under the name, then "Updated today" 3.5 s later, with no toast. Forced failure: the pill went back to "Not started" and the row read "! Not saved. Try again.", with no toast. `qa/cg5-home-status-saved-375.jpg`, `qa/cg5-home-status-failure-375.jpg` |
| GL-1 | pass (as ruled by K3) | At 1280 × 800 on My moves, a move page, Dictionary, a trick page and Community, the right-hand column is at x ≈ 1130, y 207-491, fully visible without scrolling. Home keeps its bottom bar (below the fold) and Account has no tools: both are K3 / owner rulings. At 800 × 1000 all pages show the fixed bottom bar at y 903-985. Scrolled to the end, the last control on Home, the move page, the trick page and My moves ends at y ≤ 843, so nothing is covered. Hidden on Add / Edit move |
| GL-2 | pass | `[title]` count was 0 on Home, My moves, own / other move, New / Edit move, Dictionary, trick page, Community, Account and a collection. Change, Link, See in my moves, Suggest, Rename for everyone and Edit move are all worded. No ↗ anywhere |
| GL-3 | pass | The toast recorder caught nothing for status changes (Home and move page), difficulty changes, clearing a rating, or sheet adds, in success or failure. See note N2 on "+ Save to my moves" |
| GL-4 | pass | The palette check passes. Dark mode at 320 on the move page, trick page, Add move, Home and the sheet: neutral greys, all text readable. 320 sideways scroll: none on any changed screen (My moves' collection tiles are an intended horizontal scroller). I did not recompute the §1.2 contrast ratios by hand |

## Bugs

| ID | Severity | Steps to reproduce | Expected | Actual | Screenshot |
|---|---|---|---|---|---|
| B1 | minor | 1. With a screen reader, open a trick that dancers log, e.g. `#/dictionary/d3` (Ayesha). 2. Read the community line and the avatars. | "Logged by 2 dancers" is announced once. | It is announced twice: once from the new visible `<span>Logged by …</span>` in `viewEntry()` (app.js ~3501), and again from the older sr-only `<span class="sr-only">Logged by …</span>` inside `loggerRow()` (app.js 348). Sighted dancers see it once. | (screen-reader only, no visual) |

No blocker or major bugs found.

## Regression pass (375 × 812 unless stated)

| Flow | Result |
|---|---|
| Create a move (name only, double-tap Add move) | pass: one move saved, its page opens. Browser Back from My moves goes to the move page, not the form |
| Edit a move (rename, double-tap Save changes) | pass: saved once, lands on the move page; the in-app Back goes to My moves |
| Delete a move | pass: the confirm "Delete this move?" (Delete / Cancel), then My moves; the move is gone |
| Change status / difficulty | pass, with inline stamps and no toasts (see MP-2, CG-5) |
| Add to Current goals (sheet) | pass: rows show names only, my moves first, pink check circle on added rows, already-added rows sorted last on reopen |
| Journal | pass: opens; search "elbow" filtered to the one matching entry; added "QA test journal entry" (shown, box cleared) |
| Notepads | pass: Warm-up and Conditioning both open with their title, the private hint and the box form, and close from the × |
| Search My moves | pass: "QA test" matched only my test moves; "chopper" also matches moves that list it in entries / exits (intended "move components" search) |
| Navigation and active tab | pass at 1280: Home, Moves (also on a move page), Dictionary (also on a trick page), Community and My profile each highlight correctly |
| Logout × (1280) | pass: opens "Log out?" with a sheet-head × (aria-label "Cancel") and a "Log out" button, with no Cancel button. The × closed it and I stayed signed in. At 375 the strip boxes are hidden (as before) |
| No `title` tooltips | pass (0 on 11 screens) |
| No toasts after status / difficulty / add-to-goals | pass |
| 320 px sideways scroll | pass on Home, My moves, move pages, New move, Dictionary, trick pages, Community and Account (scrollWidth 320) |
| Dark mode | pass: readable, neutral greys |
| Console | No new errors. The only errors are 3 × "An unknown error occurred when fetching the script" (the harness 404s `sw.js` on 8765, as expected) and the "Network down (QA sim)" errors I injected for the failure tests |

## Notes (not counted as bugs)

- **N1, pre-existing:** at 701-959 px (e.g. 800 × 1000) Home's status pills are fixed at 136 px with the desktop padding, so the word is cut: "In progres", "Not starte" (text 73-74 px in 66 px of room). The rule `.goal-status .status-pick { width: 136px }` (style.css ~3279) predates this run. The pill still works. Worth fixing now that this width range is a supported phone-bar layout.
- **N2, owner question:** "+ Save to my moves" on another dancer's move still shows the toast "Saved to your moves." (pre-existing). That action also puts the move into Current goals, so a strict reading of "no toast after adding to goals" would drop it. It's a save of a new move, so I didn't count it against GL-3.
- **N3:** the "✓ Current goal" chip's hit area is about 40 px tall (`::after` resolves to top / bottom -8 px), not the 44 px in plan §5.1. The chip is still easy to tap.
- **N4, pre-existing:** browser Back right after saving an **edit** stays on the same move page once, because the form's history entry is replaced with the move page that was already behind it. The in-app Back arrow works. `returnFromForm()` is unchanged from HEAD.
- The Edit move form keeps the "MY MOVE" eyebrow and shows "Add to Current goals on Home" ticked for a goal (checked on Ayesha).

## Not tested, and why

- **Persistence after a full reload** (MP-2, CG-5, AM-1's "no rating" after reload): the mock resets on reload. Needs the real app at 8123, signed in.
- **New moves reaching Home / My moves on the real DB** (AM-1, AM-3, CG-3) and **CG-4**: only verified through the in-page `user_id` shim on the mock. CG-4 also needs the owner to run `supabase/difficulty-optional.sql` (K8).
- **"Saving…" on screen:** the mock answers instantly. It was recorded in the DOM by an observer but couldn't be seen in a screenshot.
- **Real network-off failure:** simulated by making the mock's `moves.update` return an error, not by turning the network off.
- **1440 × 900 and 1024 × 768** (GL-1): I checked only 1280 × 800 and 800 × 1000.
- **Contrast ratios** in plan §1.2: covered by the palette check; I didn't recompute them.

## Clean-up

Deleted every `QA test` item I created: "QA test edited" through the UI's Delete move, and "QA test goal tick", "QA test from sheet", the 60-character move and "QA test journal entry" through the store. Then I fully reloaded the mock, which also resets the Allegra / Superman goals and the status changes made during testing. The viewport is back to desktop and the colour scheme to light.
