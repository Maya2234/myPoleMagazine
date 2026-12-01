# Run 1: UX evaluation

Evaluator: ux-evaluator (independent). Evaluated on 2026-11-30, build `mypolemagazine-v133` (uncommitted), served from `http://localhost:8123` (signed in, owner's real account) and `http://localhost:8124` (signed-out copy, login screen only). Scored before reading `2-design-plan.md`, `3-change-log.md` or `4-qa-report.md`.

## Method

- Same rubrics, scale and severity ratings as the baseline in `Project_3.md`: Nielsen's 10 heuristics and Norman's 7 principles, 1-5 each; problems rated 0-4.
- Same screens and file names as `docs/project3/original/`, at 375 x 812, saved in [`screens/`](screens/). Desktop shots at 1280 x 800 (the baseline desktop files are 1280 x 800 scaled to 422 x 264; this run's are scaled to 359 x 224 because the browser pane is narrower today).
- About 1 second wait before each screenshot, each checked for the right page. The browser pane reported `visualViewport.scale = 1.028` on tab-1 at first (a stale pinch zoom that cropped the tab bar); a fresh navigation reset it to 1.0 before any shot was kept.
- No sign-in or sign-out, no typing into the login fields, no data created or edited. Add move and Edit move were opened and scrolled, never saved. Interactions that would change data (status change, difficulty change, saving a move, errors on save) were **not re-tested** in this run; where a score depends on them, it says so.
- Contrast was computed from `getComputedStyle` on every visible text node of each main route, in light and dark mode (WCAG 2.x formula, alpha blended against the real background).
- Extra shot, not part of the baseline set: [`extra-desktop-login.jpg`](screens/extra-desktop-login.jpg), used only for the mood-board fit of Login v2.

| Screen | File |
|---|---|
| Login (signed-out copy) | [phone-00-login.jpg](screens/phone-00-login.jpg) |
| Home / Current goals | [phone-01-home.jpg](screens/phone-01-home.jpg) |
| Add goal sheet | [phone-02-add-goal-sheet.jpg](screens/phone-02-add-goal-sheet.jpg) |
| My moves (top) | [phone-03-my-moves-collections.jpg](screens/phone-03-my-moves-collections.jpg) |
| My moves (list) | [phone-04-my-moves-list.jpg](screens/phone-04-my-moves-list.jpg) |
| Move page (top / bottom) | [phone-05](screens/phone-05-move-page-top.jpg) · [phone-06](screens/phone-06-move-page-bottom.jpg) |
| Add move (top / middle / bottom) | [phone-07](screens/phone-07-add-move-top.jpg) · [phone-08](screens/phone-08-add-move-middle.jpg) · [phone-09](screens/phone-09-add-move-bottom.jpg) |
| Dictionary | [phone-10-dictionary.jpg](screens/phone-10-dictionary.jpg) |
| Trick page (top / bottom) | [phone-11](screens/phone-11-trick-page-top.jpg) · [phone-12](screens/phone-12-trick-page-bottom.jpg) |
| Community | [phone-13-community.jpg](screens/phone-13-community.jpg) |
| Account | [phone-14-account.jpg](screens/phone-14-account.jpg) |
| Settings | [phone-15-settings.jpg](screens/phone-15-settings.jpg) |
| Journal (from the header Journal pill) | [phone-16-journal.jpg](screens/phone-16-journal.jpg) |
| Desktop | [desktop-01-home](screens/desktop-01-home.jpg) · [desktop-02-my-moves](screens/desktop-02-my-moves.jpg) · [desktop-03-add-move](screens/desktop-03-add-move.jpg) |

## Nielsen scores

| # | Heuristic | Score (1-5) | What I found |
|---|---|---|---|
| 1 | Visibility of system status | **4** | The baseline problem is gone: on My moves, skeleton/busy placeholders now show while the list loads, and the "MOVES" count appears only once the list arrives (DOM sampled at 0-150 ms after navigation; final state in `phone-03`). Selected status and difficulty are still shown clearly; a new move reads "How hard is it for you? Not rated" (`phone-07`). No new problems found. |
| 2 | Match between system and the real world | **4** | Unchanged: dancers' words (entries, exits, combos), personal difficulty kept apart from community level. "Needs review" is still not explained anywhere (`phone-05`, `phone-07`) (sev 1). |
| 3 | User control and freedom | **3** | Unchanged: the × beside the move page's status bar ("Hide the status bar") and photo box ("Hide the photo box") still hides those sections, with the way back only via "+ Add" further down (`phone-05`) (sev 2). Positive: the Edit move form now offers "Clear" for difficulty (seen on the edit screen, not a baseline screen). |
| 4 | Consistency and standards | **3** | Two of the three baseline problems are gone: the "New collection" tile is now a dashed outline with a +, clearly different from real collections (`phone-03`), and the floating journal button is gone, replaced by a labelled "Journal" pill in the top bar, so nothing is covered any more: the Add goal footer (`phone-02`), dictionary + buttons (`phone-10`) and Log out (`phone-14`) are all clear. Still there: a move's details look three different ways: form fields on Add/Edit move (`phone-08`), "+ Add" rows on the move page (`phone-05`/`06`) and "—" placeholders on the trick page (`phone-11`) (sev 2). New: drop-down selects (dictionary filters, `phone-10`) and the journal date (`phone-16`) now use the same ice-blue fill as text inputs, so selects and text fields look alike (sev 1). |
| 5 | Error prevention | **4** | Baseline problem gone: personal difficulty is no longer pre-selected; a new move shows "Not rated" with five empty segments (`phone-07`). The name field is marked "Required" and has `required` set. Deleting an account still needs the username typed. No new problems found; save-time errors not re-tested. |
| 6 | Recognition rather than recall | **4** | Baseline problem gone: Entries, Exits and Combos are now wired to the dictionary name list (`list="dict-names"`, 16 options), so the browser suggests trick names as you type (`phone-08`). Remaining: on Add move the five difficulty segments carry no words until one is picked, so a dancer has to remember which segment is "Tough" (`phone-07`) (sev 1). |
| 7 | Flexibility and efficiency of use | **3** | Mostly fixed: the first screen now says "Only the name is needed. Add the rest now or later.", marks Name "Required", and the sticky "Add move" button is visible on that first screen, so a move can be logged with a name in one screen (`phone-07`). But the optional fields are still all expanded underneath, the page is now **1,738 px** tall (baseline 1,574 px), and "Press Enter or comma to add each one." is repeated three times (`phone-08`, `phone-09`) (sev 2). No shortcut to add a dictionary trick and set its status in one step (not re-tested) (sev 1). |
| 8 | Aesthetic and minimalist design | **3** | The sev 3 is gone: collections are a single horizontal strip and the move list starts above the fold at 375 px (`phone-03`). The journal video thumbnail now shows a frame, not a black box (`phone-16`). Still there: the username breaks mid-word, "mayaOnlin / e" (`phone-14`; at 320 px it becomes "mayaO / nline") (sev 2), and the trick page still shows four empty "—" sections before any content (`phone-11`) (sev 1). New: the login silhouette is drawn as a stiff, angular shape that reads as a lever or a broken chair rather than a reclining dancer, both under the phone form (`phone-00`) and on wide screens, where its raised "leg" cuts straight through the condensed "myPoleMagazine" lettering (`extra-desktop-login.jpg`). The Figma Frame 1 also overlaps figure and wordmark, so the overlap itself is on-brief; the drawing is what misses (sev 1); the "Superman" row wraps its "Current goals" chip onto a second line, so rows have uneven heights (`phone-04`) (sev 1). |
| 9 | Help users recognise, diagnose and recover from errors | **4** | No change seen. Error paths (save failure, empty name submit) were not re-tested because they need a submit; score carried over, not re-verified. |
| 10 | Help and documentation | **3** | Small gain: Add move now explains that only the name is needed (`phone-07`). Still no first-run guidance on what the statuses mean, how dictionary linking works, or what Current goals is for (sev 1). |
|  | **Total** | **35 / 50** | Baseline 29 / 50 (+6). |

## Norman scores

| # | Principle | Score (1-5) | What I found |
|---|---|---|---|
| 1 | Discoverability | **3** | Baseline sev 2 gone: the journal is now a labelled "Journal" pill in the top bar on every screen (`phone-01`), and the hidden drag gesture went with the floating button (sev 1 gone). Still there: changing a move's dictionary link from the move page still relies on right-click / 500 ms long-press on the book icon (the visible "Change" link on Edit move existed at baseline too) (sev 2). On desktop the Home tab is still an icon with no word (`desktop-01-home`) (sev 1). |
| 2 | Affordances | **3** | "New collection" now looks like an action (dashed + tile) (`phone-03`), and the "Current goals" tile shows a count rather than an empty placeholder. Still there: the difficulty dashes on the move page are buttons (21 x 22 px) but look like a static meter (`phone-05`) (sev 2). New: selects and the date pill share the text-field ice fill (`phone-10`, `phone-16`) (sev 1). |
| 3 | Signifiers | **2** | Better: "Required" on Name, "Details · optional" and "Collections & media · optional" headings (`phone-07`-`09`), the labelled Journal pill, and dictionary rows that mark tricks already in your moves with a labelled check ("In your moves: Seahorse") (`phone-10`). Unchanged: the book beside a move name, the ↗ arrow and the pencil on the trick page (`phone-11`) are still ambiguous (sev 2), and the × on the status bar and photo box still reads as "clear/delete" but hides the section (`phone-05`) (sev 2). |
| 4 | Mapping | **4** | Unchanged: difficulty runs Easy → Brutal left to right; statuses read in progression order; the four statuses still wrap into a 2 x 2 grid on a phone (`phone-05`, `phone-07`) (sev 1). |
| 5 | Feedback | **3** | The loading-state problem is gone (skeletons on My moves). Status and difficulty changes still save silently (owner's no-toast choice); not re-tested here because it changes data (sev 2). |
| 6 | Constraints | **4** | Both baseline problems gone: no pre-selected difficulty ("Not rated", `phone-07`), and Name is marked Required while the rest sit under "optional" headings. No new problems found. |
| 7 | Conceptual model | **2** | Unchanged: "Current goals" is still both the Home page (`phone-01`) and a collection tile on My moves (`phone-03`) (sev 2). The trick page still looks like the move page (same title, photo box and attribute card, `phone-11` vs `phone-05`), so "my move" vs "the dictionary's trick" remains blurry (sev 2); the new "In your moves" check on dictionary rows helps a little. Status vs goals still unexplained (sev 1). |
|  | **Total** | **21 / 35** | Baseline 19 / 35 (+2). |

## Mood-board fit

**Overall: 3 / 5.** The login screen is a close match to Login v2; inside the app, the board's palette and shapes are applied, but the type and the "bold, playful, glam" feeling only partly arrive.

| Aspect | Score | Compared with the board |
|---|---|---|
| Palette | 4 | Paper `#fdfcfb`, magenta `#ec0e88`, deep magenta `#c2096f`, muted `#686480`, border `#8e86a0` and the ice field fill `#d3f0fe` are all live as CSS custom properties (checked with `getComputedStyle`). Magenta is used sparingly, as the board asks. Gaps: text ink stays `#2c2a33` and the bars stay `#1c1b20`, not Figma ink `#0F0E1A` (a known owner-convention conflict, so not penalised hard); lilac highlight cards and lime badges from `06-sample-move-log-card.jpg` don't appear anywhere (no `--lilac` / `--lime` tokens). |
| Type | 3 | The header wordmark is now a wide geometric sans with "Pole" in magenta, exactly the sample card's treatment (`phone-01`), and the login has the italic tagline (`phone-00`). But every page title ("Current goals", "My moves", "New move", "Dictionary", "Settings") is still the old serif, which the board never uses; the board's UI text is plain sans. The serif titles next to the geometric wordmark look like two brands (`phone-03`, `phone-07`). |
| Shape | 4 | Move rows are now separate ~12 px bordered cards like the sample's "Butterfly" card (`phone-04`); fields are ~6 px radius with ice fill and a 1 px border (`phone-07`); primary buttons are full pills (`phone-00`, `phone-07`). Consistent with the board. The sample's ~8 px "Log a move" button with white text on deep magenta was not used (pill with ink label instead); the board left that choice open. |
| Density | 4 | Mostly off-white paper, generous spacing, one accent per screen; My moves now reads like the sample's list of move cards. The ice fill on every select and date pill (`phone-10`, `phone-16`) adds more blue than the board's 2 % tint budget. |
| Overall feeling | 3 | Login gets the club-flyer energy (magenta star behind the wordmark, silhouette). Inside the app, apart from the wordmark and the colour swap, screens look like the previous app recoloured: no star, silhouette, lilac or lime accents anywhere in-app. |
| **Login v2 match** (owner's specific request) | 4 | Matches: wide wordmark with the magenta star behind "Mag", italic tagline "Log Moves, Track Progress, Browse Inspo", labels above ice-tint fields, full-width magenta pill "Log in" with an ink label (4.54:1), form first on a phone, illustration with pole and a faint pink flourish on wide screens with a top bar ("myPoleMagazine" … "Need help?"), as in the Figma (`phone-00`, `extra-desktop-login.jpg`). "Remember me" is left out, which the brief allows if it would be fake (the screen itself doesn't say so). Misses: the silhouette doesn't read as a dancer (see H8), and sign-up / forgot password / help links are kept (good) but restyled as underlined magenta links, so the bottom of the form is busier than the Figma. |

## Accessibility spot checks

**Text contrast** (every visible text node on `#/`, `#/moves`, `#/move/new`, a move page, `#/dictionary`, a trick page, `#/community`, `#/account`, `#/settings`, plus the login and the open journal):

| Mode | Lowest ratio found | Failures |
|---|---|---|
| Light | 4.54:1 (ink "Log in" / "Add entry" on magenta) | One: the decorative "+" glyph on the New collection tile, 4.21:1 at 22 px. It's an icon-like glyph next to a text label, so it only needs 3:1 as non-text; passes as non-text. |
| Dark (neutral `#121212` page, no colour cast) | 4.71:1 | None. |
| Login light / dark | 5.5:1 / 5.3:1 | None. |

Other computed pairs: placeholder `#686480` on ice `#d3f0fe` = 4.74:1 (passes); field border `#8e86a0` on paper = 3.38:1 (passes 3:1); **field border on its own ice fill = 2.91:1**, slightly under 3:1, though the fill itself marks the field; bare magenta `#ec0e88` on paper = 4.11:1 (only used as fill/large glyphs as far as seen; deep magenta `#c2096f` is used for text, 5.75:1).

**Tap targets** (44 x 44 px guideline). Login: all at least 44 px tall. Under 44 px in the app:
- Move page difficulty dashes **21 x 22 px** (`phone-05`), the worst; "Hide the status bar" × 30 x 30, "Hide the photo box" × 32 x 32, "+ Add" rows 67 x 32, collection chip and "+" 32 px tall (`phone-06`).
- Add move: difficulty segments 55 x 34, tag inputs 34 px tall, status options 145 x 38, collection chips 38 px tall (`phone-07`-`09`).
- Back / Edit 40 x 40; trick page "See in my moves" 36 x 36, "Rename" 34 x 34, creator avatar link 25 x 25 (`phone-11`).

**Visible focus.** Keyboard Tab on the login moves focus with a visible ring: inputs get a magenta border plus a 2.4 px ring at 28 % alpha (faint, but the border change carries it); links get a solid 1.6 px magenta outline. Passes.

**Labels on icon-only buttons.** Every icon-only control found has an accessible name: Back, "Edit Seahorse", "Open Seahorse in the dictionary", "Hide the status bar", "Hide the photo box", "Add or remove collections", "See Seahorse in my moves", "Rename Seahorse", the five difficulty buttons (Easy … Brutal), and the Add move difficulty radios (`aria-label`). The Home tab has text for screen readers but no visible word on desktop. The Add move photo file input has no label of its own (it is triggered by a labelled control). Passes.

**320 px.** No page scrolls sideways on any main route. Clipping: the My moves search placeholder is cut ("Search moves, entries, note…"), "My moves" wraps onto two lines, and the Account username breaks as "mayaO / nline". The collection strip is meant to scroll sideways.

## Comparison with the baseline and the last run

This is run 1, so there is no previous run; the "Previous run" column is the baseline.

### Nielsen

| # | Heuristic | Baseline | Previous run | Run 1 | Change | Cause |
|---|---|---|---|---|---|---|
| 1 | Visibility of system status | 3 | — | 4 | +1 | Loading skeletons on My moves. |
| 2 | Match with the real world | 4 | — | 4 | 0 | "Needs review" still unexplained. |
| 3 | User control and freedom | 3 | — | 3 | 0 | Hide-section × still on the move page. |
| 4 | Consistency and standards | 2 | — | 3 | +1 | Journal FAB gone (nothing covered); New collection tile distinct. Three-way field presentation remains; new select/text-field look-alike. |
| 5 | Error prevention | 3 | — | 4 | +1 | Difficulty no longer pre-selected. |
| 6 | Recognition rather than recall | 3 | — | 4 | +1 | Entries/exits/combos suggest dictionary names. |
| 7 | Flexibility and efficiency | 2 | — | 3 | +1 | Name-only logging in one screen with a sticky Add move button; optional fields still all expanded and the page got longer. |
| 8 | Aesthetic and minimalist design | 2 | — | 3 | +1 | Collection strip puts moves above the fold; video thumbnail fixed. Username break remains; new cosmetic issues (login silhouette, uneven rows). |
| 9 | Error recovery | 4 | — | 4 | 0 | Not re-tested (needs a submit). |
| 10 | Help and documentation | 3 | — | 3 | 0 | One-line hint on Add move; no first-run guidance. |
|  | **Total** | **29** | — | **35** | **+6** | |

### Norman

| # | Principle | Baseline | Previous run | Run 1 | Change | Cause |
|---|---|---|---|---|---|---|
| 1 | Discoverability | 2 | — | 3 | +1 | Labelled Journal pill replaces the unlabelled, draggable FAB. Long-press dictionary link and icon-only desktop Home remain. |
| 2 | Affordances | 3 | — | 3 | 0 | New collection tile fixed, but difficulty dashes still look like a meter; new select/field look-alike. |
| 3 | Signifiers | 2 | — | 2 | 0 | Required/optional labels added, but book, ↗, pencil and hide-× are unchanged. |
| 4 | Mapping | 4 | — | 4 | 0 | 2 x 2 status grid unchanged. |
| 5 | Feedback | 3 | — | 3 | 0 | Loading state fixed; silent saves remain (sev 2). |
| 6 | Constraints | 3 | — | 4 | +1 | No pre-selected difficulty; Name marked Required. |
| 7 | Conceptual model | 2 | — | 2 | 0 | Current goals still both a page and a collection; trick page still mirrors the move page. |
|  | **Total** | **19** | — | **21** | **+2** | |

**Did anything that worked before break?** Nothing broke among the things I could check without changing data: navigation, the Add goal sheet, the journal drawer, dark mode (still neutral grey), and 320 px (no sideways scroll). Status/difficulty saving and save errors were not re-tested. By the brief's rule (both scores hold or rise, at least one rises, nothing broken), run 1 counts as an improvement, with the caveat that the data-changing flows weren't verified by this evaluator.

### What the scores don't see (read after scoring)

The scores above are what I could verify on screen without saving data. Two problems that `4-qa-report.md` verified with saved test moves would lower three of them if counted. I didn't re-score, so the method stays unchanged between runs, but the owner should read the totals with these in mind:

- **"Not rated" isn't stored yet.** Until `supabase/difficulty-optional.sql` is run, a name-only move is saved as **Challenging** (QA AM-19, `qa/mm-02-after-save-first-row.jpg`). The form says "Not rated", then My moves and the move page say "Challenging", which is the baseline H5 / Constraints problem again, now with a form that implies otherwise. On edit, Clear + Save shows "Saved." while the old rating stays (QA notes). If counted: **H5 4 → 3, Norman Constraints 4 → 3.**
- **Save failure is invisible.** When a save fails, the "Couldn't save the move" banner is drawn at the end of a ~1,900 px page while the view stays at the top, so the button just resets (QA BUG-1, `qa/bug-save-error-offscreen.jpg`). The banner text also leaks "TypeError:" (BUG-14). If counted: **H9 4 → 3** (Norman Feedback already 3 for silent saves).

With these counted: **Nielsen 33 / 50 (+4), Norman 20 / 35 (+1)**. That's still above baseline on both, but the Add move gains are smaller than the screens suggest until the SQL is run and the error banner is moved.

## Intended vs delivered

Sources: `2-design-plan.md`, `3-change-log.md`, `4-qa-report.md`, read after scoring.

| Plan intent | Delivered on screen? | Evidence |
|---|---|---|
| Login matches Figma Login v2: wide wordmark + star, italic tagline, ice fields with labels above, magenta pill with ink label, no fake "Remember me", form first on phone | **Yes** | `phone-00`; contrast 4.54:1 on the button label; all targets ≥ 44 px |
| Desktop login "one canvas" illustration (pole, floor, reclining dancer, condensed wordmark, flourish) | **Partly.** All pieces are present, but the dancer doesn't read as a dancer and covers "myPoleMa" (QA BUG-7) | `extra-desktop-login.jpg` |
| Reduced silhouette under the phone form | **Partly.** Present, but reads as a lever shape | `phone-00` |
| Board palette through tokens; ink/bar kept (C1); neutral dark (C2); no lime (C3) | **Yes** | computed tokens; dark sweep |
| Header wordmark sans with magenta "Pole" | **Yes** | `phone-01` |
| Journal moved from FAB to a labelled header pill | **Yes**; nothing is covered any more | `phone-01`, `phone-02`, `phone-14` |
| Fields: ice fill, 1 px border, 6 px radius everywhere | **Partly.** Selects and the journal date are pills; journal textarea unstyled (QA BUG-4/5) | `phone-10`, `phone-16` |
| Add move: three cards, "optional" subheads, Required tag, lede, "Not rated", Clear, help line, Add button in tag fields | **Yes on screen** | `phone-07`-`09` |
| Add move: caret in Name on open (AM-1) | **No.** Focus lands on `main` (I saw the same as QA) | `document.activeElement` = `MAIN#app` |
| Add move: inline name error with red border (AM-10) | Not observed by me; QA: message yes, border stays pink while focused | QA BUG-3 |
| Add move: "Not rated" persists | **No**, blocked by schema; saves as Challenging | QA AM-19 |
| Add move: save failure banner visible | **No**, rendered off-screen | QA BUG-1 |
| Add move: shorter page | **No.** The page grew from 1,574 to 1,738 px; the gain is the one-screen name-only path and the labelled priority, not length | `phone-08`, `phone-09` |
| My moves: collection strip, moves above the fold, bordered move cards, "Updated" dates, skeleton loading | **Yes** | `phone-03`, `phone-04` |
| Move page, trick page, Home, Community, Account: "Later" (only tokens) | As planned, unchanged apart from colour, so their baseline problems (hide-×, ambiguous icons, trick vs move, username break) all remain | `phone-05`, `phone-11`, `phone-14` |
| Owner conflicts C1-C10 | Flagged in the plan, kept as conventions; the serif titles (C5) are the main thing holding mood-board fit back | — |

## Findings for the next run

Ranked by severity. Severity 0-4 as in the baseline.

| Rank | Problem | Breaks | Sev | Screenshot |
|---|---|---|---|---|
| 1 | **"Not rated" isn't saved.** Name-only moves save as Challenging until `supabase/difficulty-optional.sql` is run, and Clear + Save on edit says "Saved." but keeps the rating. Either the owner runs the SQL before run 2, or the form must not promise "Not rated" (and must not say "Saved." when Clear didn't take). | N5, N1; Norman: constraints, feedback | 3 | `phone-07` vs `qa/mm-02-after-save-first-row.jpg` |
| 2 | **Save failure is invisible.** Error banner off-screen at the page end; button simply resets; "TypeError:" in the copy. Put the banner above the sticky form bar (or scroll to it) and use plain language. | N9, N1; Norman: feedback | 3 | `qa/bug-save-error-offscreen.jpg` |
| 3 | **Move page and trick page untouched.** The hide-× on the status bar and photo box, the book / ↗ / pencil icons, and the trick page that mirrors the move page are the main reasons Norman signifiers (2) and conceptual model (2) didn't move. Give the trick page a distinct "Dictionary" identity, replace the hide-× with a labelled control, and put words on the icons. Also make the move page's details look like the Add/Edit form (three presentations today). | N3, N4; Norman: signifiers, conceptual model | 2 | `phone-05`, `phone-06`, `phone-11`, `phone-12` |
| 4 | **"Current goals" is both the Home page and a collection tile** on My moves, and the goal/status relationship is unexplained. | Norman: conceptual model; N10 | 2 | `phone-01`, `phone-03` |
| 5 | **Add move is still long, and Name doesn't get the caret.** 1,738 px with every optional field expanded; the "Press Enter or comma…" hint repeated three times; focus lands on `main`, so a dancer has to tap Name first. Collapse the optional cards (or show one at a time), show the hint once, and fix the focus order in `route()`. | N7, N8; Norman: discoverability | 2 | `phone-07`, `phone-08`, `phone-09` |
| 6 | **Small and misleading tap targets.** Move-page difficulty dashes are 21 x 22 px and look like a static meter; hide-× 30 px; "+ Add" 32 px; Add move difficulty 55 x 34; trick page avatar 25 px. | N7; Norman: affordances | 2 | `phone-05`, `phone-07`, `phone-11` |
| 7 | **Username breaks mid-word** ("mayaOnlin / e"; "mayaO / nline" at 320 px). | N8 | 2 | `phone-14` |
| 8 | **Mood-board gaps in-app.** Serif page titles clash with the geometric wordmark (C5); no lilac highlight or lime badge anywhere; the login silhouette doesn't read as a dancer on phone or desktop. Ask the owner about C5/C3 and redraw the silhouette. | Mood-board fit; N8 | 1 | `phone-03`, `phone-00`, `extra-desktop-login.jpg` |
| 9 | **Field styling inconsistent.** Selects and the journal date are ice pills that look like text fields; the journal textarea is unstyled; field border on ice is 2.91:1. | N4; Norman: affordances | 1 | `phone-10`, `phone-16` |
| 10 | Small leftovers: "Needs review" unexplained (N2); desktop Home tab still icon-only (Norman: discoverability); toast after adding to goals breaks the owner's no-toast convention (QA BUG-11, pre-existing); search placeholder clipped and "My / moves" wraps at 320 px; uneven My moves row heights when a chip wraps. | N2, N4, N8 | 1 | `desktop-01-home.jpg`, `phone-04` |
