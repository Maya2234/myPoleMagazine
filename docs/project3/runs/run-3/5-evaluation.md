# Run 3: UX evaluation

Evaluator: ux-evaluator (independent). Evaluated 2026-11-30 to 12-01 on build `mypolemagazine-v152` (uncommitted, after the QA fixes).

**App used:** the **mock app at `http://localhost:8765`** for every in-app screen. It runs the real code against fake in-memory data and is already signed in. The real app at `http://localhost:8123` is signed out, so I used it **only** for the login screenshot (`phone-00`). I typed nothing into it. Names and counts in the screenshots are the mock's fake data (user "maya.poles", moves Ayesha, Jade split and so on), so they differ from the baseline and run 1, which used the owner's real account.

## Method

- **Rubrics.** Same rubrics, scale and severity ratings as the baseline (`Project_3.md`) and run 1: Nielsen's 10 heuristics and Norman's 7 principles, each scored 1-5, with each problem rated 0-4. A score goes up only when the specific problem behind the earlier score is gone, and it goes down when a new problem appears.
- **Screens.** Same screens and file names as `docs/project3/original/`, at **375 × 812** (mobile emulation, device scale 2), saved in [`screens/`](screens/). Desktop shots are at 1280 × 800, as in run 1. Extra shots: Home at **1440 × 900** against the owner's frame, the **Warm-up** and **Conditioning** notepads (phone and 1440), plus a few dark-mode and mid-scroll shots.
- **Capture.** Headless Chrome over the DevTools protocol, a fresh profile, one page load per app. After that I moved around only by changing `location.hash`, so the mock data never reset mid-capture. I waited about 1 s before each shot and logged and checked each shot's route and title.
- **Stale cache in the pane.** The browser pane's existing tab on 8765 was running an **old stylesheet from its HTTP cache** (the QA-fix block was missing, and the body wasn't the scroll container). I refreshed it with a real reload before taking any measurement. Anyone checking this build in that pane should hard-reload first.
- **Independence.** I scored before reading `2-design-plan.md` or the main body of `3-change-log.md`. Before scoring I read only `1-user-needs.md`, `4-qa-report.md` and the change log's "QA fixes" section, which I needed for the scroll change. I read the plan and change log afterwards, for "Intended vs delivered".
- **Dark mode.** I set `html[data-theme="dark"]`, which is what Settings writes.
- **Interactions.** Mock only (fake data). I submitted Add move with an empty name, changed one goal's status, opened the remove-goal dialog and cancelled it, and used "Hide" on a move's photo box. The mock resets on reload, and nothing touched the real account. Run 1 couldn't test interactions that change data. Where a score now rests on one of these, the reason says so.
- **Not assessable on the mock:** whether data survives a reload, "Not rated" being stored (this needs `difficulty-optional.sql`), real save failures, and the notepads against the real table.

| Screen | File |
|---|---|
| Login (real app 8123, signed out, view only) | [phone-00-login.jpg](screens/phone-00-login.jpg) |
| Home | [phone-01-home.jpg](screens/phone-01-home.jpg) |
| Add goal sheet | [phone-02-add-goal-sheet.jpg](screens/phone-02-add-goal-sheet.jpg) |
| My moves (top / list) | [phone-03](screens/phone-03-my-moves-collections.jpg) · [phone-04](screens/phone-04-my-moves-list.jpg) |
| Move page (top / bottom) | [phone-05](screens/phone-05-move-page-top.jpg) · [phone-06](screens/phone-06-move-page-bottom.jpg) |
| Add move (top / middle / bottom) | [phone-07](screens/phone-07-add-move-top.jpg) · [phone-08](screens/phone-08-add-move-middle.jpg) · [phone-09](screens/phone-09-add-move-bottom.jpg) |
| Dictionary | [phone-10-dictionary.jpg](screens/phone-10-dictionary.jpg) |
| Trick page (top / bottom) | [phone-11](screens/phone-11-trick-page-top.jpg) · [phone-12](screens/phone-12-trick-page-bottom.jpg) |
| Community / Account / Settings | [phone-13](screens/phone-13-community.jpg) · [phone-14](screens/phone-14-account.jpg) · [phone-15](screens/phone-15-settings.jpg) |
| Journal (from the tool bar) | [phone-16-journal.jpg](screens/phone-16-journal.jpg) |
| Warm-up / Conditioning (phone) | [extra-phone-warmup.jpg](screens/extra-phone-warmup.jpg) · [extra-phone-conditioning.jpg](screens/extra-phone-conditioning.jpg) · [dark](screens/extra-phone-warmup-dark.jpg) |
| Desktop 1280 × 800 | [desktop-01-home](screens/desktop-01-home.jpg) · [desktop-02-my-moves](screens/desktop-02-my-moves.jpg) · [desktop-03-add-move](screens/desktop-03-add-move.jpg) |
| Home 1440 × 900 vs frame | [extra-desktop-1440-home.jpg](screens/extra-desktop-1440-home.jpg) · [dark](screens/extra-desktop-1440-home-dark.jpg) |
| Notepads 1440 | [extra-desktop-1440-warmup.jpg](screens/extra-desktop-1440-warmup.jpg) · [extra-desktop-1440-conditioning.jpg](screens/extra-desktop-1440-conditioning.jpg) |
| Dark / mid-scroll (phone) | [home dark](screens/extra-phone-home-dark.jpg) · [add move dark](screens/extra-phone-add-move-dark.jpg) · [account mid-scroll](screens/extra-phone-account-midscroll.jpg) · [home mid-scroll](screens/extra-phone-home-midscroll.jpg) |

## Nielsen scores

| # | Heuristic | Run 1 | **Run 3** | Reason (one line) and evidence |
|---|---|---|---|---|
| 1 | Visibility of system status | 4 | **4** | Statuses and difficulty always show their word, and the notepads show "Nothing saved yet" / "Saved · updated …" (`extra-phone-warmup`). Status changes still save silently (sev 2, shared with Norman feedback). No new problems. |
| 2 | Match with the real world | 4 | **4** | "How hard" replaces "Level" for personal difficulty. Journal, Warm-up and Conditioning each say what they're for in plain words (`phone-16`, `extra-phone-warmup`, `extra-phone-conditioning`). "Needs review" is still never explained (sev 1). |
| 3 | User control and freedom | 3 | **3** | The move page's hide-× is now a worded "Hide", and the hidden photo box comes back as a "Photos & videos + Add" row in the same card (`phone-05`, checked on the mock). But the way back is still a different control lower down, with no undo, so the baseline problem is smaller, not gone (sev 1-2). Remove goal asks first: "It stays in My moves". |
| 4 | Consistency and standards | 3 | **4** | **Up.** The status pill and the ice-box meter are now identical on Home, My moves, the move page and Add move (`phone-01`, `phone-04`, `phone-05`, `phone-07`). The trick page's "—" placeholders are gone, and it now uses the same section card as the move page (`phone-06` vs `phone-12`). Selects no longer look like text fields (lilac pill with ▼). What's left is sev 1 only: about four chip styles, two card-border colours, the journal's date is an ice pill like a search field, Community has no page title, and the confirm dialog has no window strip. |
| 5 | Error prevention | 4 | **4** | No pre-selected difficulty ("Not rated", `phone-07`). Name is marked Required. Removing a goal confirms. Not re-verified here: "Not rated" being stored on the real database, and the double-tap guard (QA B2 fix). |
| 6 | Recognition rather than recall | 4 | **4** | The tools are labelled (Warm-up, Conditioning, Journal), and the notepads show an example routine as placeholder (`extra-phone-warmup`). The difficulty dashes still carry no words until one is picked (sev 1, `phone-07`). |
| 7 | Flexibility and efficiency of use | 3 | **3** | A name-only log is still one screen, and all three tools are one tap away on every phone page. But Add move is longer still (**1,813 px**, run 1 1,738), all optional fields are expanded, the "Press Enter or comma…" hint appears three times (`phone-08`), and the caret still doesn't start in Name (focus lands on `MAIN#app`) (sev 2). |
| 8 | Aesthetic and minimalist design | 3 | **3** | The trick page's empty "—" sections are gone (`phone-11`), and the windows look tidy. The **username still breaks mid-word**: I put the owner's real username into the Account heading, and it renders as two lines at 375 and as "mayaO / nline" at 320 (the wide Jersey font made this worse) (sev 2). New cosmetic issue: when you scroll, a fragment of the star strip pokes out under the pinned tab row (`extra-phone-account-midscroll`) (sev 1). |
| 9 | Error recovery | 4 | **4** | On the mock, an empty-name submit shows "Give the move a name." under the field and moves focus to it. The notepads' failure state keeps your text (QA, simulated). Real save failures not re-tested. |
| 10 | Help and documentation | 3 | **3** | Good one-line explanations on Add move, the journal and both notepads. Still no first-run guidance on statuses, dictionary linking, or goals vs collections (sev 1). |
|  | **Total** | **35** | **36 / 50** | +1 from run 1, +7 from the baseline (29). |

## Norman scores

| # | Principle | Run 1 | **Run 3** | Reason (one line) and evidence |
|---|---|---|---|---|
| 1 | Discoverability | 3 | **3** | The desktop Home tab now has a word and a sparkle (`desktop-01-home`), and the three tools are labelled on every phone page. Still there: on the move page, changing the dictionary link still needs a right-click or a 500 ms long-press on the book (sev 2). New on desktop: at 1280 × 800 the tool bar sits entirely below the fold, and at 1440 × 900 only its top 44 px show, so the tools need a scroll (sev 1, `desktop-01-home`, `extra-desktop-1440-home`). |
| 2 | Affordances | 3 | **3** | Selects now read as dropdowns (lilac pill with ▼), so that sev 1 is gone. But the **same meter is read-only on Home and My moves and tappable on the move page and Add move**, so the move page's dashes still look like a static gauge (sev 2, `phone-01` vs `phone-05`). The desktop window boxes (− □ ×) look like buttons but do nothing (sev 1, `extra-desktop-1440-home`). |
| 3 | Signifiers | 2 | **3** | **Up.** The hide-× is now the word "Hide" (`phone-05`), the tools have labels, and every × closes or removes exactly one thing. Still ambiguous: the book beside the move name, the trick page's ↗ and pencil (`phone-11`), and Account's lone pencil (`phone-14`) (sev 2). |
| 4 | Mapping | 4 | **5** | **Up.** The 2 × 2 status grid is gone (one select, options in progression order). Difficulty fills from left to right, drag handles reorder, and the desktop columns MOVE / STATUS / HOW HARD line up with their controls (`extra-desktop-1440-home`). No problems found. |
| 5 | Feedback | 3 | **3** | The notepads have clear save states. Status and difficulty changes still save silently: on the mock, a status change redraws the pill with no confirmation (owner's no-toast choice) (sev 2). |
| 6 | Constraints | 4 | **4** | Nothing pre-selected, Name Required, and removal confirms. Whether "Not rated" is stored on the real database is still unverified (needs SQL). |
| 7 | Conceptual model | 2 | **2** | The journal, a dated diary, and the two notepads, standing plans, are well separated by their wording. But "Current goals" is still both Home and a collection tile on My moves (`phone-03`), and the trick page still mirrors the move page (same window, Jersey title, photo box and section card; only the strip's "/ Dictionary" differs) (`phone-11` vs `phone-05`) (both sev 2). |
|  | **Total** | **21** | **23 / 35** | +2 from run 1, +4 from the baseline (19). |

## Mood-board fit (judged against the owner's Home frame `figma-models/owner/02-home.png`)

**Overall: 4 / 5** (run 1 was 3 / 5 against the old board). Home at 1440 is a close match. The rest of the app clearly belongs to the same system, with a few component drifts.

| Aspect | Score | Compared with the frame |
|---|---|---|
| Palette | 5 | Only the nine palette colours in light mode (QA's palette scan agrees). Lilac strips, ice meter boxes, lime hint and journal tool, deep-magenta primaries, magenta accents. Dark mode uses neutral greys plus palette accents, as allowed. Small outliers (translucent shadows, QA B5) aren't visible as colour. |
| Type | 4 | Jersey 25 with wide tracking on every page heading and window title ("Current goals", "My moves", "Dictionary", "Warm-up"), IBM Plex for everything else, as in the frame. The page headings on the move and trick pages use Jersey without the sparkle, and Community has no heading at all. |
| Shape | 5 | Windows with a 1 px ink border, 8 px radius, a hard offset ink shadow and a lilac strip, on every page and every sheet or drawer (`phone-02`, `phone-16`). Pill buttons, the bordered goal row cards with a magenta left bar, the ice-box meter and the round tool buttons all match the frame. |
| Density | 4 | Desktop matches the frame's airy layout. The phone is busier: the header window, the greeting window and the main window strip take about 375 px before the first goal, so only **two** goals are fully visible at 375 × 812 (`phone-01`). |
| Overall feeling | 4 | It reads as the owner's retro-desktop "windows" look across the whole app, not just Home: the star strip, sparkles, sticker and lime chip are all there. Some drift: the chip styles vary, and the Conditioning drawer's lilac icon disc vanishes on its lilac strip (`extra-phone-conditioning`). |

### How closely Home matches the frame (1440 × 900)

Compare `extra-desktop-1440-home.jpg` with `02-home.png`.

- **Matches:** the header window with the "myPoleMagazine / Home" strip and decorative boxes; the star wordmark; the active Home tab (lilac, magenta edge, sparkle) with the other tabs' first letters underlined; the "@ My profile" box; the lilac sidebar ("HI, …" in deep magenta caps, ice dotted avatar frame, "Back to the POLE" sticker, "ON YOUR LIST 04 goals to work towards" stat card, "You are my other me" with a magenta heart); the main window with the star strip, the ice sparkle and the Jersey "Current goals"; the deep-magenta "+ Add goal" pill; muted caps column labels; row cards with a magenta left bar, grip, large name and muted subline; lilac status pills with a ▼; the ice-box meters; ink ×s; the lime "Drag to reorder" chip; and a dark bar with the tip and three round tools (ice, lilac, lime).
- **Intended differences (they read as improvements):** "HOW HARD" instead of "LEVEL"; "Updated …" instead of "Goal 01"; a word beside each meter; a status marker (ring or half dot) inside the pill; the hint's × inside the chip; labels under the tool buttons.
- **Mismatches:**
  1. With four goals the page is 960 px tall, so at 900 px the tool bar is cut off at the bottom: the tip and labels sit below the fold until you scroll 60 px. In the frame the bar is fully visible. With three goals, as in the frame, it would fit.
  2. The status pills all share one fill (owner ruling), as in the frame.
  3. The avatar is the mock's pink heel rather than the owner's orange one. That's data, not design.

**Verdict:** about 95 % visual match on the elements, and every mismatch is minor.

### Component standard: where it is and isn't consistent

| Component | Consistent? | Notes |
|---|---|---|
| Window (strip, border, hard shadow) | **Yes** | Header and main window on every page; sheets and drawers have the lilac strip (`phone-02`, `phone-16`). Exception: the confirm dialog has no strip. |
| Nav | **Yes** | Active tab lilac with a deep edge on all routes, including My profile on Account and Settings (`phone-14`, `phone-15`). No sparkle on phone, as designed. |
| Primary button | **Mostly** | Deep magenta with white label in-app (Add goal, New move, Add move, Add entry, + Add move in the sheet). The login keeps the Login v2 magenta-with-ink button (`phone-00`), so there are two primary looks app-wide. |
| Secondary and text buttons | **Mostly** | Outline pills (Contribute, Cancel, + Add, Download my data). Text buttons ("Hide", "Clear", "Link", "JSON file") are a third button look, which is acceptable. |
| × | **Yes** | One ink × for close and remove; the browser's blue search × is gone (B4 fix confirmed in `phone-02`). |
| Status picker | **Yes** | The same pill on Home, the move page and Add move. |
| Meter | **Yes (look)** / **No (behaviour)** | It looks the same everywhere, including Add move after the B3 fix (`phone-07`), but it's display-only on Home and lists and tappable on the move page and Add move, with nothing to show the difference. |
| Chips | **No** | At least four styles: ink-outline tag chips (move page, My moves); lilac-bordered pills (Add move collections, Community filters, Settings theme buttons); square ink level chips (Dictionary); and the lilac "✓ Added" pill with a deep edge. ADMIN is a fifth (lilac outline caps). |
| Cards | **Partly** | Goal rows, move rows and collection tiles use the grey-violet border; detail cards (move page, trick page, Add move, Dictionary list, Settings) use a faint lilac border. |
| Headings | **Partly** | Jersey with the sparkle on Home, My moves, Dictionary, New move and Settings; Jersey without the sparkle on the move, trick and Account pages; none on Community. |
| Tool bar | **Yes on phone** | Fixed, labelled, and present on every signed-in page except Add/Edit move. On desktop it sits in the page flow under the main window, so it's often off-screen. |

## Accessibility spot checks

**Text contrast.** I checked every visible text node on 9 routes (`#/`, `#/moves`, a move page, Add move, `#/dictionary`, a trick page, `#/community`, `#/account`, `#/settings`), plus the Journal, Warm-up and Conditioning drawers, in light and dark. I used `getComputedStyle` with alpha blended over the real background and the WCAG 2.x formula.

| Mode | Lowest text ratio | Failures |
|---|---|---|
| Light | 4.11:1 (♥ glyph) | **"HI, MAYA.POLES" and the "04" count in deep magenta on the lilac greeting window: 4.25:1 at 20 px weight 600.** That isn't large text under WCAG (large means 24 px, or 18.66 px at weight 700 or more), so it fails AA on both phone and desktop. The ♥ (4.11:1) and the New collection "+" (4.11:1) are icon glyphs and pass the 3:1 non-text rule. |
| Dark | 3.96:1 (New collection "+") | No text failures. The ♥ is 4.45:1 and the "+" 3.96:1, both glyphs, so they pass as non-text. |
| Drawers, light / dark | 5.5:1 / 5.75:1 | None. The notepad placeholder is 4.74:1 (light) and 6.53:1 (dark). |

**Tap targets** (44 × 44 guideline) at 375 px. Fixed since run 1:
- goal × and grip 44 × 44
- move-page "Hide" 42 × 44
- difficulty dashes now 22 × 44 (run 1: 21 × 22)
- status pills 44 px tall
- tool bar cells at least 44 × 64

Still under 44 px:
- difficulty dashes only **22 px wide**, on the move page and Add move
- trick page creator avatars **25 × 25**, "See in my moves" 36 × 36
- Account "Change avatar" 28 × 28, "Edit profile" 40 × 40
- Back 40 × 40
- tag inputs 34 px tall and collection chips 38 px tall on Add move
- the Add goal sheet's and Dictionary's round "+" buttons are 32 × 32 drawn, with a `::after` extension
- Community's Activity / Members tabs 38 px tall
- goal-name links 22 px tall (wide, but short)

**Visible focus.** Real Tab presses on Home: links and the status pill get a solid 1.6 px magenta outline with a 1.6 px offset, and `:focus-visible` is true. The Add goal sheet's × shows a magenta focus ring when the sheet opens (`phone-02`). This passes, though the 1.6 px ring is thin against lilac fills.

**Labels on icon-only buttons.** Every icon-only button on the 9 routes has a name that says what it acts on: "Remove Ayesha from current goals", "Reorder Ayesha: drag, or use the arrow keys", "Dismiss tip", "Close Warm-up", "Open Ayesha in the dictionary", "See Ayesha in my moves", "Edit profile", "Change avatar", and the dashes "Easy, 1 of 5" … "Brutal, 5 of 5". The window boxes are hidden on phone. Gaps:
- On Community and Account, the avatar links in the feed (`a.feed-who` with `img alt=""`) have **no accessible name** (12 on Community). They duplicate the name link beside them, but they're still focusable and unnamed (sev 1).
- The Add goal sheet's row "+" buttons are all named just "Add to current goals", with no move name (QA note, not re-checked).

**320 px.** No sideways scroll on any of the 9 routes. Things that clip or wrap:
- **username** breaks mid-word ("mayaO / nline", tested by substitution)
- **headings wrap to two lines:** "My moves", "Dictionary", even "maya.poles"
- **placeholders cut off:** My moves search "Search moves, entries, notes…" and the Add move entries and exits placeholders

## Phone scrolling change from the QA fixes

At ≤ 700 px the body is now the scroll container, sized to end where the fixed tool bar starts.

- **What I could observe:**
  - **Nothing can slide under the bar.** At the top, middle and bottom of Home and Account, content is cut off cleanly above the bar (`phone-01`, `extra-phone-account-midscroll`, `extra-phone-home-midscroll`). This fixes the run 3 QA problem where the bar sat over a row mid-scroll.
  - **Tab row and navigation.** The tab row stays pinned at the top inside the body scroller (`phone-04`, `phone-06`), and each navigation opens at the top.
  - **Add move is unaffected.** It keeps its full height and its own action bar.
  - **Back.** Going back to My moves after scrolling opens it at the top rather than where you were. I checked desktop width, where the window still scrolls, and the same happens there: the router always resets scroll. So this isn't caused by the change, but it's still a minor annoyance on long lists (sev 1).
  - **Cosmetic.** A fragment of the star strip shows under the pinned tab row mid-scroll (`extra-phone-account-midscroll`) (sev 1).
- **What I couldn't observe** (needs a real phone; flagged, not scored):
  - whether mobile Safari and Chrome still collapse their address bar on scroll (they usually don't for an inner scroller)
  - tapping the iOS status bar to scroll to the top
  - pull-to-refresh, now off because of `overscroll-behavior-y: contain`
  - smooth momentum scrolling

  These are typical side effects of an inner scroll container. The owner should try them on a phone.

## Comparison with the baseline and the last run

Run 2 has no evaluation, so "previous run" is run 1.

### Nielsen

| # | Heuristic | Baseline | Run 1 | Run 3 | Change vs run 1 | Cause |
|---|---|---|---|---|---|---|
| 1 | Visibility of system status | 3 | 4 | 4 | 0 | Status changes still save silently; the notepads' save states are good. |
| 2 | Match with the real world | 4 | 4 | 4 | 0 | "Needs review" still unexplained. |
| 3 | User control and freedom | 3 | 3 | 3 | 0 | "Hide" is labelled now, but recovery is still a different control lower down. |
| 4 | Consistency and standards | 2 | 3 | **4** | **+1** | One status pill and one meter everywhere; trick page and move page share a section card; selects no longer look like fields. Only sev 1 drifts are left. |
| 5 | Error prevention | 3 | 4 | 4 | 0 | Unchanged; "Not rated" storage still unverified. |
| 6 | Recognition rather than recall | 3 | 4 | 4 | 0 | Unlabelled difficulty dashes remain. |
| 7 | Flexibility and efficiency | 2 | 3 | 3 | 0 | Add move grew to 1,813 px; no caret in Name; the tools are one tap away on phone. |
| 8 | Aesthetic and minimalist design | 2 | 3 | 3 | 0 | The "—" placeholders are gone, but the username still breaks mid-word (sev 2). |
| 9 | Error recovery | 4 | 4 | 4 | 0 | Inline name error confirmed on the mock. |
| 10 | Help and documentation | 3 | 3 | 3 | 0 | No first-run guidance. |
|  | **Total** | **29** | **35** | **36** | **+1** | |

### Norman

| # | Principle | Baseline | Run 1 | Run 3 | Change vs run 1 | Cause |
|---|---|---|---|---|---|---|
| 1 | Discoverability | 2 | 3 | 3 | 0 | Desktop Home tab fixed and tools labelled, but the dictionary-link long-press remains (sev 2); new: the desktop tool bar sits below the fold (sev 1). |
| 2 | Affordances | 3 | 3 | 3 | 0 | Select look fixed; the same meter is display-only in some places and tappable in others (sev 2); inert window boxes on desktop (sev 1). |
| 3 | Signifiers | 2 | 2 | **3** | **+1** | Hide-× replaced by the word "Hide"; tool labels added. Book, ↗ and pencils remain. |
| 4 | Mapping | 4 | 4 | **5** | **+1** | 2 × 2 status grid gone. |
| 5 | Feedback | 3 | 3 | 3 | 0 | Silent status and difficulty saves. |
| 6 | Constraints | 3 | 4 | 4 | 0 | Unchanged. |
| 7 | Conceptual model | 2 | 2 | 2 | 0 | "Current goals" is both a page and a collection; the trick page still looks like the move page. |
|  | **Total** | **19** | **21** | **23** | **+2** | |

### Does run 3 count as an improvement under the brief's rule?

**Yes.** Both scores rose (Nielsen 35 → 36, Norman 21 → 23), and I found nothing that worked in run 1 that is now broken:
- navigation and the active tab on every route
- the Add goal sheet
- the journal opens, now from the tool bar
- moves above the fold on My moves (`phone-03`)
- name-only logging on one screen
- no pre-selected difficulty
- neutral dark mode
- no sideways scroll at 320 px

Two caveats:
- **Desktop journal access is weaker.** The run 2 floating journal button was always on screen. On desktop the tool bar now sits under the main window and is off-screen at rest at 1280 × 800. It isn't broken, because a scroll reaches it, but it's less direct (sev 1).
- **Data-changing flows were only checked on the mock.** Persistence after a reload and saving "Not rated" are unverified (QA lists them as "needs real DB").

### What the scores don't see (read after scoring)

- The change log says the **Add goal sheet still saves `difficulty: 3`** when you add a dictionary trick as a goal, an owner ruling not to change the sheet. That pre-selects a rating the dancer never chose, which is the baseline H5 / Constraints problem through another door. I couldn't observe it, because the mock's `user_id` gap hides such moves. If it were counted: **H5 4 → 3 and Constraints 4 → 3.**
- `difficulty-optional.sql` and `notepads.sql` are still not run on the real database. Until they are, "Not rated" saves as Challenging there, and the notepads show their setup hint.

## Intended vs delivered

Sources, read after scoring: `2-design-plan.md`, `3-change-log.md` and `4-qa-report.md`.

| Plan intent | Delivered on screen? | Evidence |
|---|---|---|
| Home matches the frame at 1440 (HM-1) | **Yes**, apart from the bar being cut off at 900 px with four goals | `extra-desktop-1440-home` |
| Phone Home: "**three goals fully visible**" at 375 × 812 (plan 4.2) | **No: two** full goals plus part of the third (the change log admits this) | `phone-01` |
| One bottom bar on phone; nav moved into the header and pinned (K4) | **Yes** | `phone-01`, `phone-04` |
| Four status looks, with a different fill per status (K1) | **Replaced by owner ruling**: one lilac fill plus a marker per status. The scan by colour is lost, but the markers are readable. | `phone-01` |
| "HOW HARD" label, "Updated …" subline, labelled tools (K2, K3, K7) | **Yes** | `extra-desktop-1440-home` |
| Greeting legible: "20 px SemiBold = large text, 3:1 enough" (K5) | **No.** 20 px at weight 600 isn't large text under WCAG; 4.25:1 fails AA | contrast sweep |
| Window boxes inert and hidden on phone (K12) | **Yes** (QA checked `aria-hidden`; not visible at 375) | `phone-01` |
| Move page: hide-× becomes the word "Hide"; "the status picker no longer has a hide control next to it" (K13) | **Partly.** Both are now "Hide", but a "Hide" still sits beside the status pill | `phone-05` |
| One meter everywhere, including Add move (GL-2, QA B3) | **Yes** after the QA fix | `phone-07`, `extra-phone-add-move-dark` |
| One × language; no browser search × (GL-3, B4) | **Yes** | `phone-02` |
| One chip style (3.8) | **No.** Four or five chip styles remain | `phone-07`, `phone-09`, `phone-10`, `phone-13`, `phone-14` |
| Tool bar never covers a control (B1 fix) | **Yes** on phone at every scroll position I sampled; on desktop it's in the page flow (never covers anything, but often off-screen) | `extra-phone-account-midscroll`, `desktop-01-home` |
| Notepads: one tap, opens to existing text, autosave with a visible state, private marker, example placeholder (NP-2…5) | **Yes** for what's visible on the mock; real-table behaviour not assessable | `extra-phone-warmup`, `extra-phone-conditioning` |
| Conditioning strip shows its tool icon on a disc, like Warm-up and Journal | **No.** The lilac disc vanishes on the lilac strip | `extra-phone-conditioning` |

## Findings for run 4 (ranked)

| Rank | Problem | Breaks | Sev | Screenshot |
|---|---|---|---|---|
| 1 | **Trick page still looks like the move page, and "Current goals" is both Home and a collection tile.** These are the two reasons conceptual model is still 2 / 5 after three runs. Give the trick page a distinct dictionary identity (e.g. ice strip, "Dictionary entry" label, community stats first, no personal photo box). Either drop the Current goals tile from My moves or mark it as "your Home list". | Norman: conceptual model | 2 | `phone-11` vs `phone-05`, `phone-03` |
| 2 | **The same meter is read-only in some places and tappable in others,** and the move page's dashes are 22 px wide. Give the editable meter a visible cue (e.g. an "Edit" or hover edge, a border, or the radios' focus) or make the editable version look different, and widen the hit areas. | Norman: affordances; N7 | 2 | `phone-01` vs `phone-05`, `phone-07` |
| 3 | **Add move is still long, and Name doesn't get the caret.** 1,813 px with every optional field open; the hint appears three times; focus lands on `MAIN#app`. Collapse the optional cards, show the hint once, and focus Name when the page opens. | N7, N8 | 2 | `phone-07`-`09` |
| 4 | **The dictionary link on the move page can only be changed by long-press or right-click.** Add a visible "Change" (as on Edit move). Also give the book, ↗ and pencil icons words or clearer labels. | Norman: discoverability, signifiers | 2 | `phone-05`, `phone-11` |
| 5 | **Username breaks mid-word** ("mayaO / nline" at 320, two lines at 375 with the real username). The Jersey heading in a ~140 px column is too narrow; let the name span the full width above the avatar, or shrink it to fit. | N8 | 2 | `phone-14` (with substitution) |
| 6 | **Greeting contrast fails AA:** deep magenta on lilac 4.25:1 at 20 px / 600. Use weight 700 (then it's large text) or ink text. | Accessibility | 2 | `phone-01`, `extra-desktop-1440-home` |
| 7 | **Silent status and difficulty saves** (owner's no-toast rule). A quiet inline "Saved" tick on the pill, rather than a toast, would satisfy both. | N1; Norman: feedback | 2 | `phone-01` |
| 8 | **Chip and card styles aren't one system yet:** four or five chip styles and two card borders. Collapse them onto plan 3.8, and give the confirm dialog a window strip and Community a page title. | N4; mood-board fit | 1 | `phone-07`, `phone-09`, `phone-10`, `phone-13` |
| 9 | **Desktop tools off-screen.** At 1280 × 800 the tool bar is entirely below the fold, and at 1440 × 900 it's cut off. Consider a sticky bar that reserves its own space (padding) rather than floating over content, or put the tools in the sidebar. | Norman: discoverability | 1 | `desktop-01-home`, `extra-desktop-1440-home` |
| 10 | Small items: the Conditioning icon disc is invisible on the strip; a star-strip fragment shows under the pinned nav; unnamed feed avatar links; the sheet's "+" buttons don't name the move; placeholders cut off at 320; Back doesn't restore list scroll; "Needs review" unexplained; check the inner body scroller on a real phone (address bar, status-bar tap, pull-to-refresh). | N2, N4, N8; accessibility | 1 | `extra-phone-conditioning`, `extra-phone-account-midscroll` |
