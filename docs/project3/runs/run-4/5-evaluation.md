# Run 4: UX evaluation

Evaluator: ux-evaluator (independent). Evaluated 2026-12-02 on build `mypolemagazine-v177` (uncommitted; QA's B1 fix included).

**App used:** the **mock app at `http://localhost:8765`** for every in-app screen. It is the real code against an in-memory fake database, already signed in, with fake data (user "maya.poles", moves Ayesha, Jade split …), so names and counts differ from the baseline. The real app at `http://localhost:8123` is signed out; I loaded it **only** for the login screenshot (`phone-00`), in a fresh headless profile, and typed nothing.

## Method

Same method as run 3, unchanged:

- **Rubrics.** Nielsen's 10 heuristics and Norman's 7 principles from `Project_3.md`, 1-5 each, problems rated 0-4. A score goes up only when the specific problem behind the earlier score is gone; it goes down when a new problem appears.
- **Screens.** Same file names as `docs/project3/original/`, at **375 × 812** (mobile emulation, device scale 2), in [`screens/`](screens/). Desktop at **1280 × 800** (the three `desktop-*` files) and **1440 × 900** (Home against the owner's frame, plus the move and trick pages).
- **Capture.** Headless Chrome over the DevTools protocol with a fresh profile (so no stale HTTP cache; `sw.js` is 404 on the mock), one page load, then navigation by `location.hash` only, so the mock data never reset mid-run. About 1.3 s wait before each shot; every shot's route and title was logged and checked. I also refreshed the browser pane's copy with `fetch(…, {cache:'reload'})` for `/js/app.js`, `/js/store.js`, `/css/style.css`, `/sw.js` and reloaded before using it for interaction checks.
- **Independence.** I scored from the screenshots and my own interactions before opening `2-design-plan.md`, `3-change-log.md` or `4-qa-report.md`. I read them afterwards for "Intended vs delivered".
- **Dark mode:** `html[data-theme="dark"]`, as Settings writes it.
- **Interactions (mock only):** changed a goal's status on Home; changed difficulty on the move page; opened the dictionary-link "Change" sheet and closed it; hid the move page's status with its × and brought it back; added a dictionary trick (Allegra) from the Add goal sheet; submitted Add move with an empty name; tabbed through Home and into the move page's meter.
- **Mock gap (not scored as a defect):** moves created by the form or the sheet have no `user_id` on the mock, so they never reach Home or My moves. I could therefore **not observe** what difficulty a dictionary trick added as a goal gets. Also not assessable on the mock: persistence after reload, "Not rated" being stored on the real DB (`difficulty-optional.sql`), real save failures, notepads against the real table.
- **Owner choices** (no hover tooltips, no toasts after status/difficulty/add-to-goals, rulings K1-K4) are scored as what the dancer sees; where they have a cost I say so.

| Screen | File |
|---|---|
| Login (8123, signed out, view only) | [phone-00-login](screens/phone-00-login.jpg) |
| Home | [phone-01-home](screens/phone-01-home.jpg) |
| Add goal sheet (top / dictionary group) | [phone-02](screens/phone-02-add-goal-sheet.jpg) · [extra-phone-add-goal-sheet-dictionary](screens/extra-phone-add-goal-sheet-dictionary.jpg) |
| My moves (top / list) | [phone-03](screens/phone-03-my-moves-collections.jpg) · [phone-04](screens/phone-04-my-moves-list.jpg) |
| Move page (top / bottom) | [phone-05](screens/phone-05-move-page-top.jpg) · [phone-06](screens/phone-06-move-page-bottom.jpg) |
| Add move (top / middle / bottom) | [phone-07](screens/phone-07-add-move-top.jpg) · [phone-08](screens/phone-08-add-move-middle.jpg) · [phone-09](screens/phone-09-add-move-bottom.jpg) |
| Dictionary | [phone-10](screens/phone-10-dictionary.jpg) |
| Trick page (top / middle / bottom) | [phone-11](screens/phone-11-trick-page-top.jpg) · [extra-phone-trick-page-middle](screens/extra-phone-trick-page-middle.jpg) · [phone-12](screens/phone-12-trick-page-bottom.jpg) |
| Community / Account / Settings | [phone-13](screens/phone-13-community.jpg) · [phone-14](screens/phone-14-account.jpg) · [phone-15](screens/phone-15-settings.jpg) · [extra-phone-account-bottom](screens/extra-phone-account-bottom.jpg) |
| Journal / Warm-up / Conditioning | [phone-16](screens/phone-16-journal.jpg) · [extra-phone-warmup](screens/extra-phone-warmup.jpg) · [extra-phone-conditioning](screens/extra-phone-conditioning.jpg) |
| Interaction states | [home status saved](screens/extra-phone-home-status-saved.jpg) · [difficulty saved](screens/extra-phone-move-page-difficulty-saved.jpg) · [change link sheet](screens/extra-phone-move-page-change-link.jpg) · [status hidden](screens/extra-phone-move-page-status-hidden.jpg) · [Add move error](screens/extra-phone-add-move-error.jpg) · [meter keyboard focus](screens/extra-phone-move-page-meter-focus.jpg) |
| Dark (375) | [home](screens/extra-phone-home-dark.jpg) · [move page](screens/extra-phone-move-page-dark.jpg) · [trick page](screens/extra-phone-trick-page-dark.jpg) · [add move](screens/extra-phone-add-move-dark.jpg) |
| 320 px | [move page](screens/extra-phone-320-move-page.jpg) · [trick page](screens/extra-phone-320-trick-page.jpg) · [home dark](screens/extra-phone-320-home-dark.jpg) · [add move dark](screens/extra-phone-320-add-move-dark.jpg) |
| Desktop 1280 × 800 | [desktop-01-home](screens/desktop-01-home.jpg) · [desktop-02-my-moves](screens/desktop-02-my-moves.jpg) · [desktop-03-add-move](screens/desktop-03-add-move.jpg) · [move page](screens/extra-desktop-1280-move-page.jpg) · [trick page](screens/extra-desktop-1280-trick-page.jpg) |
| Desktop 1440 × 900 | [home](screens/extra-desktop-1440-home.jpg) · [home dark](screens/extra-desktop-1440-home-dark.jpg) · [move page](screens/extra-desktop-1440-move-page.jpg) · [trick page](screens/extra-desktop-1440-trick-page.jpg) · [my moves](screens/extra-desktop-1440-my-moves.jpg) |

## Nielsen scores

| # | Heuristic | Run 3 | **Run 4** | Reason and evidence |
|---|---|---|---|---|
| 1 | Visibility of system status | 4 | **5** | **Up.** The run 3 problem (status and difficulty save silently, sev 2) is gone: changing a goal's status replaces "Updated yesterday" with a deep-magenta "✓ Saved" for about 2.5 s, then "Updated today" (`extra-phone-home-status-saved`); a difficulty change shows "✓ Saved" beside HOW HARD FOR YOU (`extra-phone-move-page-difficulty-saved`). Both are in an `aria-live="polite"` region. Notepads keep "Nothing saved yet" / "Saved · …". The add-to-goals sheet turns the row's + into a pink check in place. Not a toast, so the owner rule holds. No status problem left that I could find. |
| 2 | Match with the real world | 4 | **4** | New wording reads naturally: "In the dictionary as Ayesha", "Logged by 2 dancers", "What dancers log", "Rename for everyone · Changes here are seen by every dancer" (`phone-05`, `phone-11`, `phone-12`). "Needs review" is still never explained (sev 1). |
| 3 | User control and freedom | 3 | **3** | Unchanged problem in a new form: the move page's status hide is now a **bare ×** beside STATUS (`phone-05`). Tapping it removes the status block with no undo; the way back is a "STATUS (+)" row lower in the page, below the photo box (`extra-phone-move-page-status-hidden`). Same for the photo box ×. Remove goal still confirms. (sev 2) |
| 4 | Consistency and standards | 4 | **4** | One status pill and one meter look everywhere. The editable meter is now deliberately different (outline + hard shadow) from the read-only one, which is a consistent rule, not a drift (`phone-05` vs `phone-01`). Remaining sev 1 drifts: about five chip/label styles (MY MOVE lilac tag, DICTIONARY ENTRY ice tag, "Current goal" pill with deep edge, ink-outline chips, square level chips, Settings pills); the three small × are bare on the status line and meter but sit on a white disc on the photo box (`phone-05`); Community still has no page title (`phone-13`); My profile pages now end in an empty paper band where the tool bar used to be (`extra-phone-account-bottom`). |
| 5 | Error prevention | 4 | **4** | Add move has nothing pre-selected ("Tap to rate", `phone-08`) and Name has the asterisk. Remove goal confirms. **Not observed** (mock gap): the difficulty saved when a dictionary trick is added as a goal, and "Not rated" being stored on the real DB. |
| 6 | Recognition rather than recall | 4 | **4** | The empty meter now says "Tap to rate", and the word appears as soon as a dash is picked (`phone-08`, `extra-phone-add-move-error`). The dashes themselves still have no words before you pick, so you can't see which dash is "Challenging" without trying (sev 1). The sheet groups my moves and the dictionary with counts (`phone-02`). |
| 7 | Flexibility and efficiency of use | 3 | **3** | Better: "Press Enter or comma…" now appears once (`phone-08`); Add move has an "Add to Current goals on Home" checkbox; a sheet row adds with one tap anywhere on the card; on desktop the tools are a column beside every non-Home page. Still there (sev 2): Add move is **1,867 px** tall (run 3: 1,813) with every optional field open, and the caret still doesn't start in Name (focus lands on `MAIN#app`). |
| 8 | Aesthetic and minimalist design | 3 | **3** | Still there: the username breaks mid-word ("mayaOnlin / e" at 375 with the real username substituted, sev 2). The run 3 star-strip fragment under the pinned nav no longer shows. New cosmetic issues (sev 1 each): an empty band about 80 px tall below Account and Settings (`phone-14`, `phone-15`); with both sheet groups open, My moves shrinks to a one-row inner scroller showing a cut-off row (`extra-phone-add-goal-sheet-dictionary`); the My moves search placeholder is cut off at 375 ("Search moves and move compo…", `phone-03`). |
| 9 | Error recovery | 4 | **4** | Empty-name submit shows "Give the move a name." under the field and moves focus to it (`extra-phone-add-move-error`). Inline save failures for status and difficulty exist per QA (`qa/cg5-home-status-failure-375.jpg`, `qa/mp2-difficulty-failure-375.png`); I couldn't trigger a real failure on the mock. |
| 10 | Help and documentation | 3 | **3** | More inline help: "Tap to rate", "Tap the level most dancers would need for it", "Changes here are seen by every dancer", "Only the name is needed" (`phone-07`, `phone-12`). Still no first-run guidance on what statuses mean or how goals relate to statuses (sev 1). |
|  | **Total** | **36** | **37 / 50** | +1 from run 3, +8 from the baseline (29). |

## Norman scores

| # | Principle | Run 3 | **Run 4** | Reason and evidence |
|---|---|---|---|---|
| 1 | Discoverability | 3 | **4** | **Up.** Both run 3 problems are fixed or mostly fixed. The dictionary link is now a visible line, "In the dictionary as Ayesha · **Change**", which opens a "Dictionary link" sheet with a select, "Remove link" and Save (`phone-05`, `extra-phone-move-page-change-link`); the long-press is gone. On desktop, every non-Home page has the tools as a column at the right, fully in view (`desktop-02-my-moves`, `extra-desktop-1280-move-page`). Still there (sev 1): on desktop **Home** the bottom tool bar is entirely below the fold at 1280 × 800 and cut off at 1440 × 900 (`desktop-01-home`, `extra-desktop-1440-home`; owner ruling K3 keeps it there). New (sev 1, desktop only): the clear-difficulty × is invisible until you hover over or focus the meter. |
| 2 | Affordances | 3 | **4** | **Up.** The run 3 sev 2 is gone: the tappable meter (move page, Add move) has an ink outline and a 2 px hard shadow, so it reads as a pressable control, while the read-only meters on Home, My moves and the trick page stay flat (`phone-05`, `phone-08` vs `phone-01`, `phone-04`, `phone-11`). Each dash is a 44 × 44 target (run 3: 22 × 44), and the meter gets a magenta focus ring (`extra-phone-move-page-meter-focus`). The sheet rows are full-width cards. Still there (sev 1): the desktop − and □ window boxes look like buttons and do nothing. |
| 3 | Signifiers | 3 | **3** | **Fixed:** the book is now a worded line ("In the dictionary as … Change"), the trick page's ↗ is a "See in my moves" button, its pencil is "Rename for everyone", and the move page's pencil is "Edit move" (`phone-05`, `phone-11`, `phone-12`). **New, so no net change:** the status line's "Hide" word from run 3 is back to a **bare ×** next to STATUS, and it hides the block rather than clearing the status. This is exactly the baseline problem ("× reads as clear or delete but hides the section", sev 2). Three small × now mean three things by placement alone: hide status, clear rating, hide photo box (`phone-05`; owner ruling K2). Also sev 1: the move page's photo box lost its words and is now only a camera and a + (`phone-05`); "Also known as" is a bare + (`phone-11`); Account still has a lone pencil (`phone-14`). |
| 4 | Mapping | 5 | **5** | Difficulty fills left to right; status options run in progression order; each small × sits next to the thing it acts on; desktop columns MOVE / STATUS / HOW HARD line up (`extra-desktop-1440-home`). On the trick page, "Your move" sits beside the dictionary facts on desktop, so mine and everyone's are spatially separate (`extra-desktop-1280-trick-page`). No problems found. |
| 5 | Feedback | 3 | **4** | **Up.** Silent saves are fixed with an inline "✓ Saved" next to what changed, in a polite live region (`extra-phone-home-status-saved`, `extra-phone-move-page-difficulty-saved`). Adding from the sheet turns the row into a pink check in place. Remaining (sev 1): on Home the cue appears under the move name rather than on the pill you just changed, and it's small and lasts about 2.5 s, so it's easy to miss; failure cues only verified by QA. |
| 6 | Constraints | 4 | **4** | Nothing pre-selected on Add move; Name required; removal confirms; the dictionary-link sheet uses a select, not free text. The run 3 hidden issue (sheet saving difficulty 3 for a dictionary goal) **could not be observed** on the mock (no `user_id`), so it neither raises nor lowers the score. Not verified: "Not rated" on the real DB. |
| 7 | Conceptual model | 2 | **4** | **Up by two:** both run 3 sev 2 problems are gone. (a) **Mine vs the dictionary's:** the move page carries an "@ MY MOVE" tag, the personal status and "How hard for you", and Edit move. The trick page carries a "DICTIONARY ENTRY" tag, the community level, "Logged by 2 dancers", "What dancers log", "Photos & videos from dancers", a lilac "Your move" card that links back ("You log it as Ayesha … See in my moves"), and "Change the dictionary entry · seen by every dancer" (`phone-05` vs `phone-11`, `extra-phone-trick-page-middle`, `phone-12`). Same window and strip (K1), but at a glance they are clearly different things. (b) **Current goals:** the collection tile is gone from My moves; goals appear only as Home's list, with a "✓ Current goal" chip on the move and its row that links to Home (`phone-03`, `phone-05`), and Add move says "Add to Current goals on Home". Remaining (sev 1): a move can be a goal and "Not started" at once, and nothing explains how goals and status relate. |
|  | **Total** | **23** | **28 / 35** | +5 from run 3, +9 from the baseline (19). |

## Mood-board fit (judged against the owner's Home frame `figma-models/owner/02-home.png`, as in run 3)

**Overall: 4 / 5** (run 3: 4 / 5). Run 4 changed little visually, and what it added uses existing tokens and components.

| Aspect | Score | Compared with the frame and board |
|---|---|---|
| Palette | 5 | A computed-style scan of text, fill, border and outline colours on 9 routes in light mode found **only palette colours** (plus pure white/black inside graphics). The new tags use existing tints: MY MOVE on lilac, DICTIONARY ENTRY on ice (a tag, not a strip, which respects K1). The "Saved" cue is deep magenta. Dark mode is neutral greys with palette accents. |
| Type | 4 | Jersey 25 for page and window titles, IBM Plex for the rest, as in the frame. Unchanged gaps: the move and trick pages' Jersey title has no sparkle, and Community has no heading. The new tags use small tracked caps, like the frame's column labels. |
| Shape | 5 | Windows (1 px ink, 8 px radius, hard ink shadow, lilac strip) on every page and sheet. The editable meter's outline and 2 px hard shadow reuse the window's language, so it fits (`phone-05`). The "Your move" card reuses the goal row's magenta left bar (`phone-11`). |
| Density | 4 | Desktop Home still matches the frame's airy layout. The phone is unchanged: only two goals fully above the bar at 375 × 812 (`phone-01`). The move page's top got taller (tag row and dictionary line), but it reads cleaner. The empty band on My profile pages looks unfinished. |
| Overall feeling | 4 | Still clearly the owner's retro-desktop "windows" system. The board's sample card (`moodboard/06`) pairs "Ayesha / Held 4 seconds" with "Butterfly / View in trick dictionary", which is close in spirit to the new "In the dictionary as …" line and "Your move" card. Minor drift: the number of small tag and chip styles keeps growing. |

### Home vs the frame at 1440 × 900

Same as run 3 (`extra-desktop-1440-home` vs `02-home.png`): header window, nav (active Home tab with sparkle, underlined first letters, "@ My profile" box), lilac sidebar with greeting, sticker and "ON YOUR LIST 04" card, main window with star strip, sparkle and Jersey "Current goals", "+ Add goal", column labels, row cards with magenta bar, grip, lilac status pill with ▼, ice meter, ×, lime "Drag to reorder" chip. Mismatch unchanged: with four goals the bottom tool bar starts at 857 px, so only its top edge shows at 900 px (the frame shows it whole). K3 keeps it there, so this is a known cost, not a new defect.

## Accessibility spot checks

**Text contrast** (`getComputedStyle`, alpha blended over the real background, WCAG 2.x). I checked every visible text node on 9 routes (`#/`, `#/moves`, `#/move/m1`, `#/move/new`, `#/dictionary`, `#/dictionary/d3`, `#/community`, `#/account`, `#/settings`), plus the Journal, Warm-up, Conditioning drawers and the Add goal sheet, at 375 in light and dark.

| Mode | Lowest text ratio | Failures |
|---|---|---|
| Light | 4.25:1 ("HI, MAYA.POLES", deep magenta on lilac) | **None.** The greeting is now **20 px at weight 700**, which counts as large text (≥ 18.66 px bold), so 4.25:1 passes AA (3:1). This fixes run 3's only failure. Every other text is ≥ 5.5:1. |
| Dark | 5.75:1 (button labels "Add goal", "New move", "Add move") | None. Most pages bottom out at 7.0:1. |
| Drawers and sheet | same minima as their page (4.25 light / 5.75 dark) | None. |

**Tap targets** (44 × 44 guideline) at 375 px.

Fixed since run 3:
- difficulty dashes **44 × 44** (run 3: 22 × 44)
- dictionary link "Change" 61 × 44; "See in my moves" is now a full-width button
- the three small × are 24 × 24 drawn with a `::after` that extends them to 44 × 44
- sheet rows are full-width 374 × 52 cards
- My moves has no target under 44 at all

Still under 44 px:
- Back 40 × 40; "Edit move" 112 × 32; goal-name links 22 px tall (199 px wide)
- Dictionary list "+" 32 × 32 (extends to 40 with `::after`); "added" check chips 36 × 36
- Account "Change avatar" **28 × 28** (no extension), "Edit profile" 40 × 40, Followers / Friends / Following summaries 24 px tall
- Community Activity / Members tabs 38 px tall, Everyone / Following 32 px tall
- Add move tag inputs 34 px tall, collection chips 38 px tall
- trick page "+ Add" (photos) 74 × 32

**Visible focus.** Real Tab presses on Home: every stop (Add goal, grips, goal links, status selects, remove ×) shows a **2 px solid magenta outline** with a 2 px offset (−2 px inset on icon buttons), and `:focus-visible` matches. That's thicker than run 3's 1.6 px. On the move page, tabbing into the meter rings the whole meter in magenta (`extra-phone-move-page-meter-focus`). The Add goal sheet's × gets the ring when the sheet opens (`phone-02`). Pass. On desktop, focusing the meter also reveals the hover-only clear ×.

**Labels on icon-only buttons.** Every icon-only button on the 9 routes has an accessible name that says what it acts on: "Hide the status on this page", "Clear how hard it is (Challenging)", "Hide the photo box", "Add photos or videos", "Change the dictionary trick for Ayesha", "Add another name", "Add or remove collections", "Edit entries", "Dismiss tip", "Remove Ayesha from current goals", and the dashes "Easy, 1 of 5" … "Brutal, 5 of 5". The sheet rows are now named per move ("Allegra: Add to current goals"), which fixes the run 3 note. Remaining gap (unchanged from run 3): the feed avatar links `a.feed-who` (image `alt=""`) have **no accessible name**: 12 on Community and 3 on Account (sev 1).

**320 px.** No sideways scroll on any of the 9 routes. Unchanged: the username heading breaks mid-word; long placeholders are cut off (My moves search; Add move entries, exits and notes). The move page wraps "Change" onto its own line under "In the dictionary as Ayesha", which still reads fine (`extra-phone-320-move-page`). Dark at 320 is clean (`extra-phone-320-home-dark`, `extra-phone-320-add-move-dark`).

## Comparison with the baseline and the last runs

Run 2 has no evaluation. "Last run" is run 3; run 1 is shown for the trend.

### Nielsen

| # | Heuristic | Baseline | Run 1 | Run 3 | **Run 4** | Change vs run 3 | Cause |
|---|---|---|---|---|---|---|---|
| 1 | Visibility of system status | 3 | 4 | 4 | **5** | **+1** | Inline "✓ Saved" for status and difficulty, in a live region; silent saves gone |
| 2 | Match with the real world | 4 | 4 | 4 | 4 | 0 | Clearer wording, but "Needs review" is still unexplained |
| 3 | User control and freedom | 3 | 3 | 3 | 3 | 0 | Hiding status or photos still has no undo; the way back is lower down (now from a bare ×) |
| 4 | Consistency and standards | 2 | 3 | 4 | 4 | 0 | Meters follow one rule (editable vs read-only); chip and tag styles still multiply; × styling varies slightly |
| 5 | Error prevention | 3 | 4 | 4 | 4 | 0 | Unchanged; the dictionary-goal rating fix couldn't be observed on the mock |
| 6 | Recognition rather than recall | 3 | 4 | 4 | 4 | 0 | "Tap to rate" helps; dashes still unworded before picking |
| 7 | Flexibility and efficiency | 2 | 3 | 3 | 3 | 0 | Hint shown once and a goal checkbox added, but Add move is 1,867 px and Name gets no caret |
| 8 | Aesthetic and minimalist design | 2 | 3 | 3 | 3 | 0 | Username still breaks; the star fragment is gone, but there's a new empty band on My profile and a squeezed sheet group |
| 9 | Error recovery | 4 | 4 | 4 | 4 | 0 | Unchanged; inline failure states exist (QA) |
| 10 | Help and documentation | 3 | 3 | 3 | 3 | 0 | More inline help; still no first-run guidance |
|  | **Total** | **29** | **35** | **36** | **37** | **+1** | |

### Norman

| # | Principle | Baseline | Run 1 | Run 3 | **Run 4** | Change vs run 3 | Cause |
|---|---|---|---|---|---|---|---|
| 1 | Discoverability | 2 | 3 | 3 | **4** | **+1** | Long-press replaced by a visible "Change"; desktop tool column in view on non-Home pages. Home's desktop bar is still below the fold (K3) |
| 2 | Affordances | 3 | 3 | 3 | **4** | **+1** | Editable meter outlined and shadowed with 44 px dashes; read-only meters flat. Inert − □ remain |
| 3 | Signifiers | 2 | 2 | 3 | 3 | 0 | Book, ↗ and pencils replaced by words, but "Hide" is back to a bare × that reads as clear or delete (owner's K2 / standard-× change); the photo box lost its words |
| 4 | Mapping | 4 | 4 | 5 | 5 | 0 | No problems found |
| 5 | Feedback | 3 | 3 | 3 | **4** | **+1** | Inline save stamp replaces silent saves; the cue is small, short and on Home sits under the name |
| 6 | Constraints | 3 | 4 | 4 | 4 | 0 | Unchanged on screen; the dictionary-goal rating can't be seen on the mock |
| 7 | Conceptual model | 2 | 2 | 2 | **4** | **+2** | MY MOVE vs DICTIONARY ENTRY, "Your move" card and community sections; Current goals only on Home |
|  | **Total** | **19** | **21** | **23** | **28** | **+5** | |

### Does run 4 count as an improvement under the brief's rule?

**Yes.** Norman rose by 5 (23 → 28), Nielsen didn't drop (36 → 37), and I found nothing that worked in run 3 that is now broken:
- navigation and the active tab
- the Add goal sheet: adds in place, rows named per move
- Journal, Warm-up and Conditioning open from the bar
- moves above the fold on My moves (`phone-03`)
- name-only logging on one screen
- no pre-selected difficulty
- neutral dark mode
- no sideways scroll at 320
- run 3's only contrast failure is now fixed

Two caveats on "nothing breaks":
- **The move page's status hide went from the word "Hide" back to a bare ×.** That reverses part of run 3's Signifiers gain. The brief lists the standard `.meter-x` as an owner change since run 3, not a regression, so I don't count it as a break, but it cost this run a point: without it, Signifiers would be 4 and Norman 29.
- **My profile / Account / Settings on a phone now end in an empty band of about 80 px** where the hidden tool bar used to be (`extra-phone-account-bottom`). This side effect of the owner's "no tool bar on My profile" change makes the page end early, but nothing is lost or unreachable (sev 1).

Data-changing flows are still verified only on the mock, as in run 3.

## Intended vs delivered

Sources, read after scoring: `2-design-plan.md`, `3-change-log.md`, `4-qa-report.md`. Owner rulings K1-K4 override the plan.

| Plan intent | Delivered on screen? | Evidence |
|---|---|---|
| A1/A2: read-only meter flat; editable meter with ink outline, hard shadow, 44 × 44 dashes, "Tap to rate" (K4) | **Yes** | `phone-01` vs `phone-05`, `phone-08`; dashes measured 44 × 44 |
| A3: inline save stamp "Saving… → ✓ Saved → idle", no toast, failure inline | **Yes** for "Saved" (I saw it on Home and the move page). "Saving…" isn't visible on the mock (it replies instantly). Failure only seen in QA's simulated shots | `extra-phone-home-status-saved`, `extra-phone-move-page-difficulty-saved` |
| A4 / K2: × meaning by placement only (clear after the word; hide at the section's corner) | **Delivered as specified**, but placement alone doesn't carry "hide". The status × at the right end of the STATUS label reads like "remove status", and the photo box's × sits on a white disc while the other two are bare | `phone-05` |
| A5: MY MOVE / DICTIONARY ENTRY eyebrows; "Your move" card on the trick page; ice strip (overridden by K1) | **Yes**, with a lilac strip per K1. The distinction holds without the ice strip | `phone-05`, `phone-11`, `extra-desktop-1280-trick-page` |
| A6 / K3: desktop tools reachable without scrolling | **Partly, as ruled.** Yes on every non-Home page (right column). Home keeps the bottom bar, below the fold at 1280 × 800 and cut off at 1440 × 900. My profile has no tools | `desktop-01-home`, `desktop-02-my-moves`, `extra-desktop-1440-home` |
| Add move (B): one hint line, goal check row, no Current goals chip, same meter | **Yes.** But the plan didn't shorten the form: 1,867 px (+54 vs run 3), and Name still doesn't get the caret | `phone-07`-`09` |
| Move page (C): worded "Edit move", "In the dictionary as … · Change", no book after the name, "✓ Current goal" chip | **Yes** | `phone-05`, `extra-phone-move-page-change-link` |
| Trick page (D): community facts first, one-line empty photo row, no ↗ or pencil, "Change the dictionary entry" section at the bottom, "Community level" / "Your vote" | **Yes** | `phone-11`, `extra-phone-trick-page-middle`, `phone-12` |
| E: no Current goals tile; sheet adds in place, named rows, dictionary group excludes tricks you log | **Yes.** Side effect: with both groups open, the My moves group shrinks to a one-row inner scroller | `phone-03`, `phone-02`, `extra-phone-add-goal-sheet-dictionary` |
| K8 / CG-4: no invented rating when a dictionary trick becomes a goal | **Not observable** on the mock (the new move doesn't reach Home). QA saw `difficulty: null` with a shim; on the real DB it still needs `difficulty-optional.sql` | — |
| GL-4: Home greeting at weight 700 passes AA | **Yes**: 4.25:1 at 20 px / 700 counts as large text | contrast sweep |
| Deferred: small pencils on detail rows; hover-only clear-× on desktop | As stated: unchanged pencils; clear-× hidden until hover or focus with a mouse | `phone-06`, `extra-desktop-1280-move-page` |

## Findings for run 5 (ranked)

| Rank | Problem | Breaks | Sev | Screenshot |
|---|---|---|---|---|
| 1 | **Add move is still long, and Name doesn't get the caret.** 1,867 px with every optional field open; focus lands on `MAIN#app`. Fold "Details" and "Collections & media" into closed groups that show what's inside (e.g. "Entries, exits, combos, notes"), and focus Name when the page opens. This is now the biggest Nielsen item left (H7) and was rank 3 in run 3. | N7, N8 | 2 | `phone-07`-`09` |
| 2 | **Hiding the status (and the photo box) is a bare × with no undo.** It reads as "clear" or "delete", not "hide", and the way back is a "STATUS +" row further down the page. Within the owner's K2, the cheapest fixes are: an in-place "Status hidden · **Show**" line where the block was (undo), or the plan's approved fallback word "× Hide". This would lift Signifiers and H3. | Norman: signifiers; N3 | 2 | `phone-05`, `extra-phone-move-page-status-hidden` |
| 3 | **Username breaks mid-word** ("mayaOnlin / e" at 375 with the real username). Open since the baseline. Put the name full-width above the avatar, or use `overflow-wrap: normal` plus a fitted font size. | N8 | 2 | `phone-14` (substitution) |
| 4 | **Desktop Home tools are below the fold** (1280 × 800 entirely; 1440 × 900 cut off). K3 keeps the bottom bar, so make it fit instead: make the bar `position: sticky; bottom` inside the main column, or tighten the goals window so four goals plus the bar fit in 800 px. | Norman: discoverability | 1 | `desktop-01-home`, `extra-desktop-1440-home` |
| 5 | **Empty band at the bottom of My profile pages on a phone** (about 80 px). The body scroller still reserves the hidden tool bar's space. Release `--bar-space` when the bar is hidden. | N8, N4 | 1 | `phone-14`, `phone-15`, `extra-phone-account-bottom` |
| 6 | **Icon-only controls without words:** the move page's empty photo box (camera +; run 3 said "Add photos or videos"), "Also known as" +, the notepads' +, Account's lone pencil, the detail-row pencils. Each needs a word ("Add photos", "+ Add name", "+ Add box", "Edit profile"). | Norman: signifiers; N6 | 1 | `phone-05`, `phone-11`, `extra-phone-conditioning`, `phone-14` |
| 7 | **Add goal sheet with both groups open:** My moves collapses into a one-row inner scroller with a cut-off row. Use one scroll for the whole sheet with sticky group headers. | N8; Norman: mapping | 1 | `extra-phone-add-goal-sheet-dictionary` |
| 8 | **Save cue is easy to miss on Home:** small, 2.5 s, and under the name rather than next to the pill you changed. Consider placing it beside the pill, or holding it until the next interaction. | Norman: feedback | 1 | `extra-phone-home-status-saved` |
| 9 | **Tap targets still under 44 px:** Account "Change avatar" 28 × 28, Followers / Friends / Following 24 px tall, Community tabs 38 / 32 px tall, "Edit move" 32 px tall, Back 40 × 40, Dictionary list + 32 (40 with extension), Add move tag inputs 34 px tall. | Accessibility | 1 | `phone-14`, `phone-13`, `phone-05`, `phone-10` |
| 10 | Small items: <ul><li>feed avatar links have no accessible name (12 on Community)</li><li>My moves search placeholder cut off at 375</li><li>"Needs review" unexplained, and no word on how goals relate to statuses (a goal can be "Not started")</li><li>desktop clear-× only on hover</li><li>inert − □ window boxes</li><li>Home status pills truncated at 701-959 px (QA N1)</li><li>five or more chip/tag styles</li><li>Community has no page title</li><li>phone Home shows only two goals above the bar</li></ul> | N2, N4, N8, N10; accessibility | 1 | `phone-13`, `phone-03`, `phone-01` |
