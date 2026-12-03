# Project 3: A multi-agent UI redesign of myPoleMagazine

I used a multi-agent system to redesign the UIs of myPoleMagazine. For this project, I created multiple agents to improve the app's UI for usability and aesthetics.

## Design

### The problem

myPoleMagazine allows pole dancers to record the moves they learn: entries, exits, combos, notes, difficulty, status, collections, etc. The app currently functions, but it has a plain, boring, and unengaging UI. Some actions are not intuitive, and don't feel smooth and natural. Some flows take more steps than they should, related controls look different on different screens, and the look doesn't follow one visual direction.

The goal is an app that:

- feels intuitive, so a dancer can log a move right after class without thinking about the interface
- matches the visual direction of the mood board
- is easy to use on a phone, with one hand, between runs at the pole
- is complete: every kind of note a pole dancer keeps about a move has a place

### Why a multi-agent system instead of a single agent

A redesign is a set of jobs that pull against each other:

- **Separation of concerns.** Deciding what a screen should be (design), building it (development) and checking that it works (QA) are different skills with different success criteria. One agent doing all three tends to drop the plan as soon as the code gets hard, and then grades its own work as passing.
- **Independent checking.** A QA agent that didn't write the code has no reason to overlook its bugs. The same goes for an evaluator who didn't make the design.
- **Focused context.** Each agent gets only the instructions and files its job needs: the designer gets the mood board and criteria, the developer gets the plan and the code. A single agent holding everything at once loses track of the details.
- **Visible hand-offs.** Each agent produces a document (a plan, a change log, a QA report, a score). That gives me something concrete to evaluate and refine at every iteration, which is what this assignment asks for.

The cost of this approach is more coordination and more tokens. It's discussed under Summative evaluation.

## Implement

### Agents and their roles

| Agent | File | Responsibility | Reads | Writes | Can edit code? |
|---|---|---|---|---|---|
| 1. **User advocate** | [`user-advocate.md`](.claude/agents/user-advocate.md) | Speaks for the app user. Writes personas from the user stories, a "complete documentation" checklist (must / should / could), and 5-7 real tasks, then walks through them on the live app, counting taps and noting friction. | Brief, README user stories, baseline, last run's findings | `1-user-needs.md` | No |
| 2. **Designer** | [`designer.md`](.claude/agents/designer.md) | Turns the mood board into a concrete visual language (hex values, type, radius, spacing as CSS variables) and writes screen-by-screen plans, Add move first, each ending in numbered, testable acceptance criteria. | Brief, mood board images, user needs, baseline, last run's QA and evaluation, current CSS | `2-design-plan.md` | No |
| 3. **Developer** | [`developer.md`](.claude/agents/developer.md) | Builds the plan in `js/app.js` and `css/style.css` while keeping every existing behaviour. Runs `npm run check`, bumps the shell cache, and checks the result in the browser. | Brief, design plan, last QA report, code | Code, plus `3-change-log.md` | **Yes** (the only one) |
| 4. **QA developer** | [`qa-developer.md`](.claude/agents/qa-developer.md) | Independently tests every acceptance criterion, a fixed regression list and edge cases (long names, 320 px, dark mode, console errors, keyboard focus) on the live app. Reports bugs; never fixes them. | Brief, design plan, change log (as claims to check) | `4-qa-report.md`, failure screenshots | No |
| 5. **UX evaluator** | [`ux-evaluator.md`](.claude/agents/ux-evaluator.md) | Re-scores the app with the same two rubrics as the baseline (Nielsen and Norman), plus mood-board fit and accessibility, from fresh screenshots. Doesn't read the plan or change log until after scoring. | Brief, baseline, mood board, the live app | `5-evaluation.md`, screenshots | No |

**Pipeline (one run):**

```
User advocate ──> Designer ──> Developer ──> QA developer ──> UX evaluator
      ^                            ^               │                 │
      │                            └── QA bugs ────┘                 │
      └──────────── findings start the next run ─────────────────────┘
```

I (with the main Claude Code session) act as the orchestrator. I start each agent in order, pass it the run number, and read its hand-off file before starting the next one. The agents never talk to each other directly. Everything goes through the files in `docs/project3/runs/run-N/`, which also makes up the record for this write-up.

### How the agents were specified

The agents are Claude Code subagents: one Markdown file per agent in [`.claude/agents/`](.claude/agents/). The front matter gives each one a name, a description (used to decide when to call it) and an **explicit list of tools**. The body is its standing instructions. All five share one brief, [`docs/project3/brief.md`](docs/project3/brief.md), which holds the goal, the design criteria, the constraints and the rules for testing on the real app, so a rule changes in one place for every agent.

My process for specifying each agent:

1. **One job and one output file per agent.** Each agent writes only its own file in the run folder. That makes it obvious who produced what, and keeps agents from quietly redoing each other's work.
2. **Limit power with tools, not just words.** Only the developer has `Edit`. The designer has no browser and no shell. QA and the evaluator can look at the app but can't change code. A rule like "QA reports bugs and never fixes them" is enforced by its tool list, not just requested.
3. **Build in independence.** QA is told to treat the change log as *claims to check*. The evaluator is told not to read the plan or change log until it has scored, so it judges what's on screen rather than what was intended.
4. **Make "done" testable.** The designer must end every screen with numbered pass/fail acceptance criteria. Those criteria are the developer's definition of done and QA's test cases, which ties the three agents together.
5. **Keep the measuring stick fixed.** The evaluator uses the same two rubrics, viewport and screens as the baseline every run, so score changes come from the app, not from a changed method.
6. **Protect real data and the owner's decisions.** Testing happens on my real account, so agents never sign in, name test items `QA test …` and delete only those. Conventions I chose earlier (dialog style, difficulty wording, dark mode) are listed in the brief, and the designer must flag a conflict with the mood board instead of overriding it.
7. **Close the loop.** Every agent reads the previous run's QA report and evaluation first, so each run starts from what the last one got wrong.

## Baseline: evaluation of the original application

### Design principles used

The baseline uses two well-known sets of criteria that look at the app from different angles:

1. **Jakob Nielsen's 10 usability heuristics** (Nielsen Norman Group): the most widely used checklist for judging how *usable* an interface is without user testing. This covers the "easy to use" goal.
2. **Don Norman's 7 fundamental principles of design** (*The Design of Everyday Things*): discoverability, affordances, signifiers, mapping, feedback, constraints and conceptual model. They judge whether someone can tell, just by looking, what they can do and what will happen. This covers the "feels intuitive" goal.

Both use the same scale. Each heuristic or principle gets a **compliance score from 1 to 5** (1 = the app often breaks it, 5 = no problems found). Each problem found gets Nielsen's **severity rating from 0 to 4** (0 = not a problem, 1 = cosmetic, 2 = minor, 3 = major, 4 = usability catastrophe). The redesign will be scored with both rubrics, on the same screens, at the same phone width.

**Setup:** the real app and my real account, in the browser at a 375 × 812 phone viewport (iPhone SE/mini width), plus a few desktop views. Evaluated on 2026-11-27, at commit `4a06688`.

### Original interfaces

All screenshots are in [`docs/project3/original/`](docs/project3/original/).

| Screen | Phone | Notes |
|---|---|---|
| Home / Current goals | ![](docs/project3/original/phone-01-home.jpg) | Goal cards with a status dropdown, drag handle and remove ×. |
| Add goal sheet | ![](docs/project3/original/phone-02-add-goal-sheet.jpg) | My moves / Dictionary switch and search. |
| My moves (top) | ![](docs/project3/original/phone-03-my-moves-collections.jpg) | Collection tiles. |
| My moves (list) | ![](docs/project3/original/phone-04-my-moves-list.jpg) | Search and move rows. |
| Move page (top) | ![](docs/project3/original/phone-05-move-page-top.jpg) | Difficulty, status, media, details. |
| Move page (bottom) | ![](docs/project3/original/phone-06-move-page-bottom.jpg) | Notes and collections. |
| **Add move** (top) | ![](docs/project3/original/phone-07-add-move-top.jpg) | Name, dictionary link, status, difficulty. |
| **Add move** (middle) | ![](docs/project3/original/phone-08-add-move-middle.jpg) | Exits, combos, notes, collections. |
| **Add move** (bottom) | ![](docs/project3/original/phone-09-add-move-bottom.jpg) | Photos and videos, Cancel / Add move. |
| Dictionary | ![](docs/project3/original/phone-10-dictionary.jpg) | Search, level filter, sort. |
| Trick page (top) | ![](docs/project3/original/phone-11-trick-page-top.jpg) | |
| Trick page (bottom) | ![](docs/project3/original/phone-12-trick-page-bottom.jpg) | Difficulty fold. |
| Community | ![](docs/project3/original/phone-13-community.jpg) | Activity feed. |
| Account | ![](docs/project3/original/phone-14-account.jpg) | |
| Settings | ![](docs/project3/original/phone-15-settings.jpg) | |
| Journal | ![](docs/project3/original/phone-16-journal.jpg) | Opened from the floating button. |

Desktop: [Home](docs/project3/original/desktop-01-home.jpg) · [My moves](docs/project3/original/desktop-02-my-moves.jpg) · [Add move](docs/project3/original/desktop-03-add-move.jpg). These were captured in a narrow browser pane, so they're small.

### Evaluation 1: Nielsen's 10 usability heuristics

| # | Heuristic | Score (1-5) | What I found |
|---|---|---|---|
| 1 | Visibility of system status | 3 | On My moves, the move list arrives after the rest of the page with no loading state. For a moment the header reads "MOVES 6" over an empty space (sev 2). Selected status and difficulty are always shown clearly (good). |
| 2 | Match between system and the real world | 4 | It uses dancers' own words: entries, exits, combos, "How hard is it for you?". Personal difficulty (Easy…Brutal) is kept separate from community level (Beginner…Advanced), which is good. "Needs review" isn't explained anywhere (sev 1). |
| 3 | User control and freedom | 3 | Back, Cancel and × are everywhere. But the × on the move page's status bar and photo box hides those sections for that move, and the only way back is a "+ Add" row further down. That's easy to trigger by accident and hard to undo (sev 2). |
| 4 | Consistency and standards | 2 | The same move fields appear three different ways: a stack of form cards (Add move), "+ Add" attribute rows (move page), and "—" placeholders (trick page) (sev 2). The "New collection" tile is the same size and style as real collections (sev 1). The floating journal button sits on top of content: the dictionary's + buttons, the Account page's Log out button, and the Add goal sheet's footer (sev 2). |
| 5 | Error prevention | 3 | **Add move pre-selects "Challenging"**, so a dancer who skips the difficulty question saves a rating they never chose (sev 2). Deleting an account requires typing your username first (good). |
| 6 | Recognition rather than recall | 3 | The name field suggests dictionary tricks (good). Entries, exits and combos are free-text tags with no suggestions, so a dancer has to remember the exact trick name for it to link to the dictionary (sev 2). |
| 7 | Flexibility and efficiency of use | 2 | **Add move is about two full phone screens (1,574 px) across 7 cards**, yet only the name is required, and the form doesn't say so. Logging a move quickly after class means scrolling past every field (sev 3). There's no shortcut to add a move from a dictionary trick and set its status in one step (sev 1). |
| 8 | Aesthetic and minimalist design | 2 | At 375 px the collection tiles stack one per row, each almost a screen tall and mostly empty, which pushes the move list below the fold (sev 3). The username on Account breaks mid-word ("mayaOnlin / e") (sev 2). A journal video thumbnail shows as a solid black box (sev 2). The trick page shows four empty "—" sections before any content (sev 1). |
| 9 | Help users recognise, diagnose and recover from errors | 4 | Errors are shown inline in plain language (journal, setup hints), not as codes. Not tested exhaustively. |
| 10 | Help and documentation | 3 | Contact support is one tap from Account. There's no first-run guidance: what statuses mean, how linking to the dictionary works, or what Current goals is for (sev 1). |
|  | **Total** | **29 / 50** | |

**Biggest problems, ranked:**
1. Add move is long and treats every field as equally important (H7, sev 3).
2. Collection tiles take over the My moves page on small phones (H8, sev 3).
3. The same move details are shown three different ways across three screens (H4, sev 2).
4. The floating journal button covers buttons on several screens (H4, sev 2).
5. Difficulty is pre-selected on new moves (H5, sev 2).

### Evaluation 2: Norman's 7 principles of design

| # | Principle | Score (1-5) | What I found |
|---|---|---|---|
| 1 | **Discoverability**: can you tell what actions are possible? | 2 | Several features are hidden. The journal lives behind an unlabelled floating clipboard icon (sev 2). Changing a move's dictionary link needs a right-click or a 500 ms long press on the book icon, with nothing on screen hinting at it (sev 2). The journal button can be dragged to a new spot, but nothing says so (sev 1). On desktop the Home tab is an icon with no word, while every other tab has one (sev 1). |
| 2 | **Affordances**: does each control look like what it does? | 3 | Pills, round + buttons and chevron rows clearly look tappable (good). The difficulty dashes on the move page are buttons but look like a static meter, so few people would think to tap them (sev 2). The empty "Current goals" and "new" collection tiles look like placeholders rather than things you can open (sev 1). |
| 3 | **Signifiers**: do icons and labels say what will happen? | 2 | "+ Add" and "+ Add goal" are clear (good). Several icons are ambiguous: the book beside a move name (is it a link? a status?), the ↗ arrow on the trick page ("See in my moves"), and the pencil beside a trick name, which means "rename" for admins and "suggest a name" for everyone else (sev 2). The × on the move page's status bar and photo box reads as "clear" or "delete", but it actually hides the section (sev 2). |
| 4 | **Mapping**: does the layout match its effect? | 4 | Difficulty segments run left to right from Easy to Brutal, and the meter fills to match (good). The status choices read in progression order (Not started → In progress → Achieved → Needs review). Drag handles on goals map directly to reordering. On a phone, the four statuses wrap into a 2 × 2 grid, which weakens the left-to-right progression (sev 1). |
| 5 | **Feedback**: does every action get an immediate, visible result? | 3 | Selections update in place, and Add goal shows "Added" (good). Changing status or difficulty saves silently, with no sign that it saved or a way to tell it failed until a reload. That's an owner choice (no toasts), but it leaves no feedback at all (sev 2). The move list on My moves appears late with no loading state (sev 2). |
| 6 | **Constraints**: does the design prevent wrong actions? | 3 | Good constraints: deleting an account requires typing your username, and journal dates can't be in the future. Missing ones: Add move pre-selects "Challenging", so a skipped question still saves a rating (sev 2). Name is the only required field, but nothing marks it required or the rest optional (sev 2). |
| 7 | **Conceptual model**: can a dancer build an accurate picture of how the app works? | 2 | Three overlapping ideas are easy to confuse. **Current goals** is both the Home page and a collection tile on My moves (sev 2). **My move vs. dictionary trick**: the trick page was redesigned to look like the move page, so it's hard to tell "my notes on this move" from "the community's shared entry" (sev 2). **Status vs. goals**: a move can be a goal and "Not started" at the same time, and it isn't clear whether adding a goal changes its status (sev 1). |
|  | **Total** | **19 / 35** | |

**What the two evaluations agree on.** Both point to the same root problems: hidden or ambiguous controls (Nielsen H4/H6, Norman 1/3), a long Add move form with unclear required fields (Nielsen H7, Norman 6), and a muddled picture of goals vs. collections vs. dictionary (Norman 7). Norman's principles also catch things Nielsen's scores spread thin, mainly hidden gestures and icons that don't say what they do. Those matter most for the "feels intuitive" goal.

**Baseline totals:** Nielsen **29 / 50** · Norman **19 / 35**.

### Completeness for a pole dancer's documentation (baseline)

The Add move form currently records: name, dictionary link, status, personal difficulty, entries, exits, combos, notes, collections, and photos/videos. A dancer might also want to record the things below. They're not confirmed needs yet; they're for the User advocate to test against the user stories:

- which side (left / right / both), and whether it's done on a static or spinning pole
- grip used
- date first achieved (the database stores `achieved_at`, but the form doesn't show it)
- prerequisites and conditioning drills
- safety notes (spotter, crash mat)
- the teacher or class where it was learned

## Test and evaluate

### Run 1 (2026-11-30)

**Input.** The mood board was the owner's Figma file, captured as screenshots plus a token sheet in [`docs/project3/moodboard/`](docs/project3/moodboard/). The owner also gave a direction for this run: the login page must match the Figma "Login v2" design, and the rest of the app should take on the board's look.

**What each agent produced** (all in [`docs/project3/runs/run-1/`](docs/project3/runs/run-1/)):

| Step | Agent | Output | Result |
|---|---|---|---|
| 1 | User advocate | `1-user-needs.md` | Seven tasks walked at 375 px. Top priorities: a name-first Add move with no pre-selected difficulty; Login v2; **My moves** as the third screen, since moves started 1.3 screens down; showing the stored-but-hidden dates; an app-wide restyle that stays readable. |
| 2 | Designer | `2-design-plan.md` | A token plan mapping every CSS custom property to the board palette, plus detailed plans for Login, Add move and My moves. **66 acceptance criteria**, 10 conflicts for the owner (C1–C10), and 1 schema need (difficulty must allow null). |
| 3 | Developer | Code, plus `3-change-log.md` | Changed `css/style.css`, `js/app.js`, `js/store.js`, `index.html`, `tools/check-palette.mjs` and `sw.js` (CACHE v133). Wrote `supabase/difficulty-optional.sql` without running it, with a fallback so the app still works on the current schema. `npm run check` passes: 47/47 tests, palette ok. |
| 4 | QA developer | `4-qa-report.md`, `qa/` (27 shots) | **61 pass, 4 fail, 1 blocked** of 66. 14 bugs (1 major, 8 minor, 5 cosmetic), 5 of them pre-existing. No regressions. All QA test data deleted. |
| 5 | UX evaluator | `5-evaluation.md`, `screens/` (21 shots) | Nielsen **35 / 50**, Norman **21 / 35**, mood-board fit **3 / 5** (login 4 / 5). |

**Scores against the baseline**

| Rubric | Baseline | Run 1 (on screen) | Run 1 (counting QA's two verified problems) |
|---|---|---|---|
| Nielsen's 10 heuristics | 29 / 50 | **35 / 50** (+6) | 33 / 50 (+4) |
| Norman's 7 principles | 19 / 35 | **21 / 35** (+2) | 20 / 35 (+1) |

Nielsen improved on H1 (loading placeholders), H4 (the journal button no longer covers controls), H5 (no pre-selected difficulty), H6 (trick-name suggestions), H7 (a name-only log on the first screen) and H8 (moves above the fold). Norman improved on discoverability (a labelled Journal button) and constraints. Signifiers and conceptual model didn't move, because the move page and trick page were outside run 1's scope. By the brief's rule (both scores hold or rise, at least one rises, nothing breaks), **run 1 counts as an improvement**.

**Weaknesses found**

1. **"Not rated" isn't actually saved** until the owner runs `supabase/difficulty-optional.sql`. Until then, a name-only move is stored as Challenging.
2. **A failed save is invisible.** The error message is drawn below the fold (QA BUG-1, major).
3. **The cursor doesn't start in Name** on Add move. The router steals focus. This was already broken in the original app, and the change log missed it.
4. **The move page and trick page are unchanged.** That covers the × that hides sections, the unclear icons, and the two page types still looking alike.
5. **The restyle is incomplete in places:**
   - the journal and some Dictionary and profile fields
   - serif titles next to the sans wordmark
   - the desktop login dancer drawn over the wordmark
   - many tap targets under 44 px

**What the agents caught that a single pass would have missed.**
- QA found 4 failures and 14 bugs in work the developer had reported as built. One of them, the AM-1 focus bug, the change log had described as "as before".
- The evaluator, scoring without reading the plan, marked down the dancer illustration and the serif/sans clash, both of which the designer had specified with confidence.
- The two scoring views (on screen vs counting QA's verified problems) show the value of keeping QA and evaluation separate.

## Refine

### Process changes made during run 1

- **Agents stalled on large files.** The designer and the developer each stopped for 10 minutes (the platform's watchdog limit) while reading or writing `css/style.css` and `js/app.js`. Both were resumed with instructions to read in chunks and make small, focused edits, checking after each step. QA and the evaluator were told the same up front and to write their reports as they went; neither stalled. **For run 2:** add this "small steps, incremental report" rule to every agent's file. It was given in every agent's prompt from run 2 on, and written into all five agent files on 2026-12-02.
- **The login page couldn't be tested while the owner was signed in.** Agents mustn't sign out, so a second copy of the app now runs on port 8124 (`mypolemagazine-signedout` in `.claude/launch.json`). Browser storage is kept per port, so that copy always shows the login screen. Added to the brief.
- **The owner's direction is recorded in the brief**, so every agent reads the same instructions rather than relying on its own prompt.

### Owner feedback after run 1, and the changes it caused

The owner reviewed run 1 and asked for:
- the **exact Figma graphics and fonts** instead of the designer's drawn imitations
- the **board black**
- the **floating** journal button back
- a **leaner test checklist**

Changes to the system:
- **The checklist is leaner.** The designer agent now writes at most 5 acceptance criteria per screen, and only ones whose failure would hurt a dancer. QA runs a 6-flow core regression pass instead of the long list, and reports only bugs a dancer would notice. Run 1 had 66 criteria and 14 bugs; run 2 had 11 criteria.
- **The owner's decisions went into the brief** ("Owner decisions after run 1"), which settles design conflicts C1, C4, C5 and C7 in favour of the board.
- **The real assets** were exported from Figma by the owner into `assets/figma/`. The browser pane was too narrow to drive Figma's editor, and the Figma connector was out of calls. The fonts are IBM Plex Sans, self-hosted under the SIL OFL in `assets/fonts/`, and Gear Wide, an Adobe font with no web licence, which is used only inside the outlined SVG wordmarks.

### Run 2 (2026-11-30)

| Step | Agent | Result |
|---|---|---|
| Design | Orchestrator, from the owner's Login v2 frame | `runs/run-2/2-design-plan.md`: Login (desktop, plus a new phone layout), the floating journal button, and app-wide fonts and black. **11 criteria.** |
| Build | Developer | All built; `npm run check` 47/47. Recorded where it departed from the plan: pole width, dancer crop, column proportions, and the dark-mode tagline as live text. |
| QA | QA developer | **10 / 11 pass.** 1 minor bug: a tap after a touch drag was swallowed. That logic came back with the restored button. No regressions. Test data cleaned up. |
| Fix | Orchestrator | BUG-1 fixed and verified in the browser (CACHE v135). |

Screenshots of the new login are in `runs/run-2/screens/` (`login-phone.jpg`, `login-desktop.png`).

## Iterate

Each later round: what changed and how performance moved.

### Score progression

| Rubric | Baseline | Run 1 | Run 3 | Run 4 |
|---|---|---|---|---|
| Nielsen's 10 heuristics | 29 / 50 | 35 / 50 | 36 / 50 | **37 / 50** |
| Norman's 7 principles | 19 / 35 | 21 / 35 | 23 / 35 | **28 / 35** |
| Mood-board fit | n/a | 3 / 5 | 4 / 5 | 4 / 5 |

Run 2 was a login rebuild directed by the owner and wasn't re-scored. Every scored run met the brief's rule: both scores held or rose, at least one rose, and nothing that worked before broke.

### Run 3 (2026-11-30): one standard UI from the owner's Home frame

**Input.** I designed the Home page myself in Figma ([`docs/project3/figma-models/owner/02-home.svg`](docs/project3/figma-models/owner/02-home.svg)), and the brief made that frame the style source for the whole app, overriding the mood board where they differ. It also asked for two new features: private **Warm-up** and **Conditioning** notepads, opened from a bottom tool bar that replaces the floating journal button.

**What each agent produced** (all in [`docs/project3/runs/run-3/`](docs/project3/runs/run-3/)):

| Step | Agent | Output | Result |
|---|---|---|---|
| 1 | User advocate | `1-user-needs.md` | Top priorities: notepads that open on what you saved, one tap from anywhere, with words on the buttons; one status picker and one difficulty meter everywhere; stop "level" and "difficulty" sharing words; one meaning per ×; Home on a phone keeps goals above the fold. |
| 2 | Designer | `2-design-plan.md` | Home (desktop and a new phone layout), an app-wide component standard, and the notepads. **15 acceptance criteria**, 12 conflicts for the owner (K1–K12), 1 schema need (`public.notepads`). |
| 3 | Developer | Code, plus `3-change-log.md` | Y2K "window" panels (ink border, hard ink shadow, lilac strip), Jersey 25 headings, one shared set of components, the bottom tool bar, and the notepads with `supabase/notepads.sql` written but not run. CACHE v151. |
| 4 | QA developer | `4-qa-report.md`, `qa/` (67 shots) | **11 / 15 pass, 3 fail, 1 needs the real database.** 2 major bugs: the tool bar covered controls on desktop (B1), and double-tapping Save opened the Journal (B2, a regression). 3 minor bugs. |
| 5 | Fix | Developer | B1–B4 fixed (CACHE v152). B5, a few leftover translucent shadows, was left for the owner. |
| 6 | UX evaluator | `5-evaluation.md`, `screens/` (31 shots) | Nielsen **36 / 50**, Norman **23 / 35**, mood-board fit **4 / 5**. |

**What moved.** Norman rose on signifiers (the hide-× became the word "Hide", and the tools got labels) and mapping (the 2 × 2 status grid became one ordered select). Nielsen rose by one. Conceptual model stayed at 2 / 5: the trick page still looked like my own move page, and "Current goals" was both Home and a collection tile.

**My rulings on run 3's conflicts.**
- All status pills share one lilac fill, told apart by a marker and a word.
- A magenta heart replaces the red emoji, which was off-palette.
- The window boxes (− □ ×) are decoration.
- The star wordmark goes in the signed-in header, and the login page keeps the starless one.

**Changes to the agents' instructions for run 3, and their effect.**

| Weakness seen | Change to specified behaviour | Effect |
|---|---|---|
| Run 1's 66 acceptance criteria took QA a long time and buried the important failures | The designer's file limits it to **at most 5 criteria per screen**, only ones whose failure would hurt a dancer (made for run 2, kept since) | 66 criteria in run 1, 11 in run 2, 15 in run 3. QA's report got shorter, and its 3 failures were all real problems a dancer would hit. |
| I was signed out of the real app, and QA's file said to stop if it saw the login screen | The brief gained a rule: test on the **mock app** (the real code on fake in-memory data, port 8765) and mark data-dependent checks "needs real DB" instead of failing them | QA and the evaluator could finish the run. The cost: saving after a reload couldn't be checked. |
| Agents stalled on the 3,000-line files in run 1 | The "small steps, written as you go" rule went into every agent's prompt (and, on 2026-12-02, into every agent's file) | No agent stalled in run 4, and every report was written section by section. |

### Owner changes between run 3 and run 4

I used the app between runs and changed things directly, without the pipeline. The brief lists them so that run 4's agents would keep them and not count them as regressions.

- **Add-goal sheet:** my moves come first, then the dictionary, in collapsible groups. The whole card taps to add, rows show only the name, and an already-added row shows a pink check circle.
- **No hover tooltips anywhere.** I removed every `title` attribute, so icons have to explain themselves on screen. A test now enforces this.
- **The header's ×** logs out after a confirm, and that confirm closes with an × instead of a Cancel button.
- **Smaller changes:**
  - journal search
  - dictionary names saved in Title Case
  - a lilac "Hi, …" sidebar on desktop
  - one standard small × (`.meter-x`)
  - notepads with up to 8 titled boxes
  - a dismissible "Private" hint

### Run 4 (2026-12-02): optimising for Norman's 7 principles

**Input.** I asked for a run judged mainly on Norman's principles, because Norman had moved least (19 → 23), while Nielsen still mustn't drop. The brief's "Owner direction for run 4" gave the agents run 3's Norman findings as their starting list:
- conceptual model (my move vs the dictionary's trick; Home vs a collection)
- affordances (which meters you can tap)
- discoverability (a long-press to change a move's dictionary link)
- feedback (silent saves)
- constraints (a difficulty the dancer never chose)

**What each agent produced** (all in [`docs/project3/runs/run-4/`](docs/project3/runs/run-4/)):

| Step | Agent | Output | Result |
|---|---|---|---|
| 1 | User advocate | `1-user-needs.md` | Walked seven tasks at 375 px and 1280 px. Top priorities: make the trick page clearly "the dictionary"; one "Current goals", and it's Home; a quiet "Saved"; make the editable meter look editable; show the dictionary link in words. |
| 2 | Designer | `2-design-plan.md` | **22 acceptance criteria** over Add move, the move page, the trick page, Current goals and app-wide. 8 conflicts for the owner (K1–K8), no new schema, colours, fonts or graphics. |
| 3 | Owner | Rulings in the brief | K1 **no** ice-blue strip for the dictionary (labels and layout do the work instead); K2 the three small × told apart by placement only; K3 Home keeps my frame's bottom tool bar on desktop; K4 **yes** to an outline and shadow on the tappable meter. |
| 4 | Developer | Code, plus `3-change-log.md` | All built (CACHE v176). `npm run check` 47/47. |
| 5 | QA developer | `4-qa-report.md`, `qa/` (21 shots) | **21 / 22 pass** on the mock app; the last one (CG-4) can only be judged on the real database. 1 minor bug (B1, a screen reader read "Logged by N dancers" twice), fixed by the orchestrator (CACHE v177). No regressions. |
| 6 | UX evaluator | `5-evaluation.md`, `screens/` (46 shots) | Nielsen **37 / 50**, Norman **28 / 35**, mood-board fit **4 / 5**. |

**What was built, by principle.**
- **Conceptual model (2 → 4).**
  - Pages are labelled "MY MOVE", "{USERNAME}'S MOVE" or "DICTIONARY ENTRY".
  - The trick page leads with community facts and a "Your move" card, and renaming and deleting a trick sit in their own section, which warns "Changes here are seen by every dancer".
  - "Current goals" appears only as Home's list: its tile on My moves is gone, and Add move has an "Add to Current goals on Home" tick box instead.
- **Affordances (3 → 4).** The tappable difficulty meter has an ink outline, a 2 px hard shadow and five 44 × 44 targets, and reads "Tap to rate" when empty. Read-only meters stay flat.
- **Discoverability (3 → 4).** The book icon and its long-press became the line "In the dictionary as X · Change". The lone pencil became an "Edit move" button.
- **Feedback (3 → 4).** Status and difficulty changes show "Saving…", then "✓ Saved", or "! Not saved. Try again.", inline and announced to screen readers, with no toast (my rule).
- **Constraints (4 → 4).** Adding a dictionary trick as a goal, or "+ Save to my moves", now saves no rating instead of Challenging. The mock app can't show this, so it wasn't scored. On the real database it needs `supabase/difficulty-optional.sql` run.
- **Signifiers (3 → 3).** The icons became words, but the status "Hide" is a bare × again (my ruling K2), which reads as clear or delete. The evaluator says Norman would be 29 without it.

**What still needs work (findings for run 5).**
1. Add move is still long.
2. Hiding the status or the photo box is a bare × with no undo.
3. My username breaks mid-word on My profile.
4. On desktop Home the tool bar is below the fold (my ruling K3 keeps it there, so it needs to fit instead).
5. On a phone, My profile pages end in an empty band of about 80 px.

**Limits of this run.** I was signed out of the real app, so every check used the mock app: the real code running on fake in-memory data. Three things are still unverified on my real data:
- whether changes are still there after a reload
- new moves showing up on Home
- the no-rating goal

The user advocate and the evaluator also disagree on whether Add move puts the cursor in Name, which is the first thing to check in run 5.

**What the agents caught.** The evaluator, scoring before reading the plan, marked down a choice I made myself (the bare ×), which shows that the independent score covers the owner's decisions too, not only the agents'. My rulings also changed the plan before it was built (the ice strip and Home's tool column), which is the "human in the loop" step the pipeline was designed to allow.

**Changes to the agents' instructions for run 4, and their effect.**

| Weakness seen | Change to specified behaviour | Effect |
|---|---|---|
| Norman moved only 19 → 21 → 23 over three runs; conceptual model stayed at 2 / 5 throughout | The brief's run 4 direction made **Norman the primary criterion** and gave every agent run 3's Norman findings as its starting list | Norman **+5**, the biggest jump of any run; conceptual model **2 → 4**. Nielsen still rose by 1. |
| My changes between runs (no tooltips, the logout ×, …) risked being "fixed" back by the designer or scored as regressions | Every agent's file now says the owner's latest direction and rulings in the brief override its defaults, and an owner decision is never a defect to fix | Nothing I changed was undone. The evaluator still scored what it saw, so my bare × cost a point, but it wasn't called a regression. |
| In run 3 the designer resolved some conflicts itself and the developer built them before I saw them | **A new step between design and build:** the designer lists conflicts (K1–K8) with a recommendation ("flag, don't decide", now in its file), I rule on them, and the rulings go into the brief, which the developer and QA read | I overruled 2 of the 4 biggest conflicts before any code was written, and QA judged the build against my rulings, not the original plan. |
| QA's minor bugs waited for a whole new run | The orchestrator fixes minor QA bugs before the evaluator scores, and logs the fix in the change log | B1 was fixed in minutes, and the evaluator scored the corrected build. |

### Why I stopped after run 4

I'm satisfied with where the system has got to:
- **Both scores rose every run:** Nielsen 29 → 35 → 36 → 37 / 50 and Norman 19 → 21 → 23 → 28 / 35. Every principle that was weakest in the baseline is now at 4 or 5 / 5, except signifiers, which is held at 3 by my own ruling.
- **The process stopped producing regressions.** Run 3 had one; run 4 had none, and QA passed 21 of 22 criteria, with the last one needing real data rather than a fix.
- **What's left is small or outside the pipeline:**
  - The run 5 findings are mostly severity 1–2 polish.
  - The real-data checks need me to sign in and run two SQL files.
  - Class sign-ups and instructor lesson plans (the README's "Future Changes") are new features, not a redesign.

**One change after run 4, made directly and not scored.** I found the phone layout "chunky, squished, and unnatural" next to desktop, so the phone styles (700 px and below) were scaled to desktop's proportions. The header, tool bar, buttons, status pills and difficulty meters are smaller; goal rows are two slim lines; and all four goals now fit on the first screen, where two did before. Desktop is unchanged. It was checked at 375 and 320 px in light and dark mode, with all 47 tests passing. The run 4 screenshots below are from before this change. Most tap targets are now 28–36 px, under the 44 px guideline, so a run 5 evaluation would likely mark accessibility down.

### What a run cost

I only measured run 4, from the agents' own usage reports:

| Agent | Tokens | Time |
|---|---|---|
| User advocate | 131k | 6 min |
| Designer | 191k | 9 min |
| Developer | 251k | 18 min |
| QA developer | 183k | 12 min |
| UX evaluator | 208k | 12 min |
| **Total** | **≈ 964k** | **≈ 58 min** |

On top of that came the orchestrator's own work (briefing, hand-offs, the B1 fix) and about five minutes of my time to rule on the conflicts. Runs 1 and 3 were the same five agents on bigger scopes (run 1 had 66 criteria), so they probably cost at least as much, but I didn't record them. The developer is the most expensive agent because it reads and edits the biggest files.

### Before and after (phone, 375 × 812)

The original app ([`docs/project3/original/`](docs/project3/original/)) next to run 4 ([`docs/project3/runs/run-4/screens/`](docs/project3/runs/run-4/screens/)), on the same screens and viewport the evaluator scores. Both columns are shown at the same width (the run 4 shots were captured at twice the resolution).

| Screen | Original | Run 4 |
|---|---|---|
| Log in | <img src="docs/project3/original/phone-00-login.jpg" width="280" alt="Log in, original"> | <img src="docs/project3/runs/run-4/screens/phone-00-login.jpg" width="280" alt="Log in, run 4"> |
| Home / Current goals | <img src="docs/project3/original/phone-01-home.jpg" width="280" alt="Home / Current goals, original"> | <img src="docs/project3/runs/run-4/screens/phone-01-home.jpg" width="280" alt="Home / Current goals, run 4"> |
| Add move | <img src="docs/project3/original/phone-07-add-move-top.jpg" width="280" alt="Add move, original"> | <img src="docs/project3/runs/run-4/screens/phone-07-add-move-top.jpg" width="280" alt="Add move, run 4"> |
| Move page | <img src="docs/project3/original/phone-05-move-page-top.jpg" width="280" alt="Move page, original"> | <img src="docs/project3/runs/run-4/screens/phone-05-move-page-top.jpg" width="280" alt="Move page, run 4"> |
| Trick page (dictionary) | <img src="docs/project3/original/phone-11-trick-page-top.jpg" width="280" alt="Trick page (dictionary), original"> | <img src="docs/project3/runs/run-4/screens/phone-11-trick-page-top.jpg" width="280" alt="Trick page (dictionary), run 4"> |

Desktop: [original Home](docs/project3/original/desktop-01-home.jpg) · [run 4 Home at 1440](docs/project3/runs/run-4/screens/extra-desktop-1440-home.jpg) · [new login, desktop](docs/project3/runs/run-2/screens/login-desktop.png) (rebuilt in run 2; the original was not captured on desktop).

## Summative evaluation

An external reviewer might criticise the following. Each point is followed by how I would respond.

1. **"These aren't really different agents. They are the same model with different prompts."**
   That's true, and it's the point. Each agent's value comes from a narrower context and a different success criterion, not from a different brain. The evidence belongs in the iteration log: every bug QA catches that the developer reported as done, and every design choice the evaluator marks down that the designer was confident about, is something a single agent would have had to catch on its own. In run 1, QA failed 4 of the 66 criteria the developer reported as built and logged 14 bugs, and the independent evaluator marked down 2 design choices the designer had specified. In run 3, QA failed 3 of 15 criteria and caught a regression the developer hadn't seen (double-tapping Save opened the Journal). In run 4, the evaluator marked down a choice I had made myself (the bare ×), so the independent score checks the owner as well as the agents.

2. **"AI agents grading AI work is circular."**
   The evaluator scores against two fixed, published rubrics (Nielsen's heuristics and Norman's principles, the same ones used on the original app), works from screenshots rather than the agents' own claims, and never sees the designer's reasoning. I also check the scores myself, and the before/after screenshots (under Iterate, "Before and after") let a reader judge directly.

3. **"Aesthetic quality is subjective, and the mood board is just one person's taste."**
   The mood board is the brief for this product. I'm the target user and the owner of the app, so matching it is the correct goal. Usability is measured separately from aesthetics, on the heuristic scale, so a pretty but harder-to-use screen still scores worse.

4. **"A multi-agent pipeline is overkill. It costs more and moves slower than one agent."**
   For a one-line change, yes. For a redesign across many screens with competing goals, the overhead buys plans and reports I can evaluate and refine. Without them there would be nothing to iterate on except the final code. I report the number of runs and what run 4 cost (about 964k tokens and an hour of agent time; see "What a run cost"), so the trade-off is visible. That cost bought a +5 on Norman with no regressions, plus a written plan, change log, QA report and score I could act on.

5. **"No real users tested it."**
   That's a real limitation. The user advocate agent and my own testing as a dancer stand in for user testing. A proper next step would be a short task-based test with dancers from my studio, using the same tasks as the user advocate's walkthroughs.

6. **"Agents can break working features while restyling."**
   The QA developer runs the existing test suite (`npm run check`) on every iteration and re-tests flows outside the screens that changed. Regressions are logged in the iteration section rather than hidden.

7. **"Run 4 was only tested on fake data."**
   That's fair. I was signed out of the real app, and the agents are never allowed to sign in, so QA and the evaluator used the mock app: the real code running on an in-memory fake database. It tests every screen and interaction, but not saving after a reload, or what the real database stores. QA marked those checks "needs real DB" instead of passing them, and the write-up lists them. The fix is cheap: I sign in and re-run QA's real-data checks.

8. **"The owner overrode the agents, so the scores reflect your taste, not the system's."**
   Partly true, and visible on purpose. I ruled on the designer's conflicts before the build, and one of my rulings (the bare ×) cost a Norman point, which the evaluator recorded instead of hiding. The pipeline is meant to keep a human in charge of the product: the agents' job is to make the trade-offs explicit and measured, and the scores show what each of my choices costs.
