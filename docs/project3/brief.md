# Redesign brief (shared by every agent)

Every agent reads this file before doing anything else. It's the single source of truth for the goal, the criteria, the constraints, and where each agent's work goes.

## Goal

Redesign the myPoleMagazine UI, starting with the **Add move** flow, so that the app:

1. **Feels intuitive.** A dancer can log a move right after class, one-handed on a phone, without thinking about the interface.
2. **Matches the mood board** in `docs/project3/moodboard/`.
3. **Is easy to use**: few steps, clear priorities, and nothing hidden that a dancer needs.
4. **Is complete**: every kind of note a pole dancer keeps about a move has a place.

## Design criteria (what "better" means)

The baseline is the two evaluations in `Project_3.md`: **Nielsen's 10 usability heuristics** (1-5 each, **29 / 50** for the original) for ease of use, and **Norman's 7 principles of design** (1-5 each, **19 / 35**) for intuitiveness. Every run is scored on both rubrics, with the same screens and a 375 × 812 phone viewport. A run is an improvement only if both scores hold or go up, at least one goes up, **and** nothing that worked before breaks.

Specific targets carried over from the baseline:

- Add move: a move can be logged with just a name in one screen, and optional fields don't get in the way.
- Personal difficulty isn't pre-selected on a new move.
- A move's details look and behave the same on Add move, the move page and the trick page.
- The floating journal button never covers another control.
- On a 375 px phone, My moves shows moves above the fold.
- Nothing breaks or clips at 320 px wide or in dark mode.
- Every action is discoverable without hidden gestures, and every icon-only control has a clear meaning (Norman: discoverability, signifiers).
- A dancer can tell "my move" from "the dictionary's trick", and "Current goals" from a collection (Norman: conceptual model).

## Constraints (do not break)

- **No build step.** The app is `index.html`, `css/style.css`, `js/app.js`, `js/store.js`, served as-is.
- **Data stays the same.** UI work must not change the database schema. If a design needs a new column, the designer marks it as *needs schema*, and the developer writes a separate `supabase/*.sql` file and lists it for the user to run. Never run SQL yourself.
- **Checks must pass.** Run `npm run check` (palette check plus tests) before handing off.
- **Shell cache.** After changing any file listed in `SHELL` in `sw.js`, bump `CACHE` in `sw.js`, then run `npm run stamp`.
- **Line endings.** Write `css/style.css` and `js/*.js` with LF endings (the palette check fails on CRLF).
- **Existing conventions** that the owner chose and that stay unless the mood board clearly contradicts them (if it does, the designer flags the conflict instead of silently changing it):
  - Dialogs close with an × in the sheet head; no Cancel buttons, except in confirm dialogs and full-page forms.
  - Personal difficulty words are Easy · Comfortable · Challenging · Tough · Brutal. Community levels are Beginner … Advanced. The two scales never share wording.
  - Dark mode uses neutral greys with no colour cast.
  - No toast after a status change, a difficulty change, or adding to goals.

## Owner direction for run 1 (2026-11-30)

The owner asked for two things in this run, on top of the targets above:

1. **The login page must match the Figma "Login v2 (one canvas)" design** (`moodboard/03-login-v2-desktop.jpg`, `03b-login-v2-closeup.jpg`). That means:
   - the wide "myPoleMagazine" wordmark with the magenta star behind it
   - the italic tagline "Log Moves, Track Progress, Browse Inspo"
   - ice-tint fields with labels above them, a "Remember me" row, and a full-width magenta pill "Log in" button with an ink label
   - the pole and dancer-silhouette illustration with the faint pink flourish on wide screens
   - on a phone, the form comes first and the illustration is reduced or dropped

   Keep the existing auth behaviour: sign-up, forgot password and the help links. Don't add a "Remember me" control unless it does something; if it would be fake, leave it out and say so.
2. **The rest of the app takes on the board's look.** Apply the palette in `moodboard/tokens.md` app-wide through the CSS custom properties, along with the wordmark treatment and card, field and button shapes. Use `06-sample-move-log-card.jpg` as the model for in-app screens. Add move still gets the deepest redesign.

Scope note: a token-level restyle touches every screen. That's allowed in this run, but the **detailed screen plans** stay at about 3 screens: Login, Add move, and one more chosen from the user needs. Image assets (silhouette, star, flourish) must be drawn as inline SVG or CSS. Don't hotlink Figma, and don't copy the inspo photos into the app.

**Seeing the login page:** the owner stays signed in on port 8123. Never sign out. To see the login page, use the signed-out copy of the app at `http://localhost:8124` (launch config `mypolemagazine-signedout`). Browser storage is per port, so the login screen shows there. Never type anything into its email or password fields.

## Owner decisions after run 1 (2026-11-30)

These settle the run 1 design conflicts. They override the matching "existing conventions" above.

- **Black:** use the board's ink `#0F0E1A` for text and dark surfaces. It replaces the softened `#2c2a33` text and the charcoal `#1c1b20` bar (conflict C1).
- **Fonts:** use the exact Figma fonts, for titles too. Serif titles are gone (conflicts C4, C5). The font files are self-hosted in `assets/fonts/`, with no CDN.
- **Graphics:** the logos, wordmarks, heel logo, star and silhouettes are the exact files exported from Figma into `assets/figma/`. **No stand-in or placeholder graphics on the login screen**: no hand-drawn SVG imitations.
- **Journal:** keep the **floating** journal button, not the header pill (conflict C7). It must still never cover another control.
- **Tests:** the acceptance checklist covers only what's necessary (see the designer and QA agent files).

## Owner direction for run 3 (2026-11-30): one standard UI from the owner's Home frame

The owner designed the Home page in Figma: **`docs/project3/figma-models/owner/02-home.svg`** (render: `02-home.png`, close-ups: `02-home-closeup-heading.png`, `02-home-closeup-sidebar.png`). It is 1440 × 900 (desktop). **This frame is now the style source for the whole app.** It overrides the mood board wherever they differ.

1. **Home matches the frame** at desktop width, and adapts sensibly to a 375 px phone (the frame has no phone version: the designer decides the phone layout and says so).
2. **Standardise every component app-wide on the frame's styling.** All buttons, × close/remove buttons, status pickers, level meters, chips, cards, panels, headers and nav across every screen use the same few components, so the app looks like one system. Reuse one component wherever two screens do the same job.
3. **Colours: only the palette.** Paper `#FDFCFB`, Ink `#0F0E1A`, Magenta `#EC0E88`, Deep magenta `#C2096F`, Muted `#686480` (the frame's `#6B6480` is the same token), Border `#8E86A0`, Lime `#D0EC21`, Lilac tint `#F4D0F2` (frame: `#F4D0F3`), Ice tint `#D3F0FE` (frame: `#D4F0FF`). **No other colours in the UI.** Exact graphic files (stickers, wordmarks) keep their own colours.
4. **What the frame shows, read from the file:**
   - **Windows.** The page header and each main panel are "windows": 1 px ink border, 8 px radius, a **hard ink shadow offset 4–5 px with no blur**, and a lilac title strip. The header's strip reads "myPoleMagazine / Home" (the page name changes per page) with minimise / maximise / close boxes at the right: **decoration only** (not focusable, hidden from screen readers).
   - **Nav.** Active tab: lilac fill, magenta border, a 4-point sparkle icon, ~8 px radius. Other tabs: plain ink text with the **first letter underlined** (Moves, Dictionary, Community). "My profile": an outlined box with a magenta @ icon, at the right.
   - **Sidebar (Home).** A lilac window: "HI, <USERNAME>" in deep-magenta caps; the avatar in an ice-tint frame with a dotted pattern; the "Back to the POLE" sticker; a stat card "ON YOUR LIST / 03 / goals to work towards" (big deep-magenta number); "You are my other me" with a heart.
   - **Main panel.** A lilac strip with the three-star line at its top-left; the heading "Current goals" in **Jersey 25** (wide letter spacing) with the 4-point sparkle (ice fill, ink outline) before it; a deep-magenta pill "+ Add goal". Column labels MOVE / STATUS / LEVEL in small muted caps. Each goal is a row card: 1 px border, a **magenta bar on its left edge**, a drag handle, the name large, "Goal 01" under it in muted, a **lilac status pill with a ▼ caret**, the **level meter** (magenta dashes in an ice-tint box), and an ink ×.
   - **Hint chip.** "Drag to reorder" on lime, with a × to dismiss it.
   - **Bottom bar.** A dark ink bar with a tip ("Remember to practice both sides.") and three round buttons: **stretch** (ice), **dumbbell** (lilac), **journal** (lime).
5. **Two new features: Warm-up and Conditioning notepads.** The stretch button opens a **Warm-up** notepad and the dumbbell opens a **Conditioning** notepad: two separate features where a dancer saves their warm-up and conditioning details (routines, sets/reps, stretches, notes). They are private to the dancer, like the journal. They need a new table: **needs schema**. The developer writes `supabase/notepads.sql` for the owner to run, and the app shows a clear setup hint (like the journal's) until it is run.
6. **Journal.** The journal moves into the bottom bar, next to the two notepads. Owner's earlier "floating journal button" decision is superseded by this frame; the designer states whether the bar shows on every signed-in page (preferred: yes, so the three tools are always one tap away) and makes sure it never covers another control.
7. **Owner decisions taken with this run:** the red emoji heart is off-palette, so use a **magenta heart** instead; the sticker keeps its own colours (it is an exact graphic).

**Exact graphics (in `assets/figma/`, cut from the owner's frame, vectors unchanged):** `back-to-the-pole.svg` (sidebar sticker), `star-strip.svg` (three stars on a line), `sparkle.svg` (4-point sparkle, ice fill), `sparkle-outline.svg` (the active nav tab's deep-magenta outline sparkle), `at-icon.svg` (the magenta "@" on My profile). Existing: `wordmark-star.svg` / `wordmark-star-on-dark.svg`, `heel-icon.svg`, `asterisk.svg`. Icons for the bar (match the journal icon's style, 24 px grid, 2 px round strokes): `docs/project3/figma-models/icons/stretch.svg`, `dumbbell.svg`, `notepad.svg`. **Do not redraw any of these.** If a graphic is needed that isn't here, say so in your report; the owner will export it.

**Fonts:** headings use **Jersey 25** (Google Fonts, OFL), self-hosted as `assets/fonts/Jersey25-Regular.ttf` (in place; licence `assets/fonts/OFL-Jersey25.txt`, from google/fonts). `@font-face` falls back to IBM Plex Sans SemiBold while it loads. Everything else stays IBM Plex Sans.

**Scope for this run:** Home (full), the app-wide component standard (every screen picks up the shared components and tokens), and the two notepads. Other screens are restyled through shared components only, not redesigned.

## Owner direction for run 4 (2026-12-02): optimise for Norman's 7 principles

**Run 4 is judged mainly on Norman's 7 principles** (discoverability, affordances, signifiers, mapping, feedback, constraints, conceptual model). Run 3 scored **23 / 35**. Nielsen is still scored and must not drop, but the design work goes where Norman is weakest. The starting list is **"Findings for run 4"** at the end of `runs/run-3/5-evaluation.md`; the Norman items there, in order:

1. **Conceptual model (2 / 5).** The trick page (dictionary) still looks like the move page (mine), and "Current goals" is both Home and a collection tile on My moves. A dancer must be able to tell "my move" from "the dictionary's trick", and Home from a collection, at a glance.
2. **Affordances.** The difficulty meter is read-only in some places and tappable in others but looks the same; the editable one needs a visible cue and bigger hit areas.
3. **Discoverability and signifiers.** Changing a move's dictionary link needs a long-press or right-click; make it a visible control. The book, ↗ and pencil icons need words or clearer meaning.
4. **Feedback.** Status and difficulty changes save silently. Toasts stay banned for these, so use a quiet inline cue (for example a "Saved" tick on the pill).
5. **Discoverability on desktop.** The tool bar must be reachable without scrolling.
6. **Constraints.** Adding a dictionary trick as a goal must not save a difficulty the dancer never chose.

**Owner changes since run 3 (already built; keep them, and do not count them as regressions):**
- **No hover tooltips anywhere.** Every `title` attribute was removed on purpose. An icon's meaning must come from a visible word, a clearer icon, or its placement, never a tooltip. Accessible names stay as `aria-label`.
- The header strip's **× logs out** after a confirm. That confirm has a sheet-head × instead of a Cancel button (Cancel stays in other confirms). The − and □ boxes are still decoration.
- **Add-to-goals sheet:** my moves first, then the dictionary, in collapsible groups; the whole card taps to add; rows show **only the name**; an already-added row shows a **pink check circle** (soft lilac fill, deep-magenta outline and check). The dictionary list's "already in my moves" mark is the same pink check circle.
- **Journal has a search box** above past entries (matches text and dates).
- **Dictionary names are saved in Title Case** ("fireman spin" → "Fireman Spin").
- Desktop shell: a lilac "Hi, …" sidebar on every page except My profile / account; on non-Home pages the tool bar is a sticky vertical column on the right.
- `.meter-x` is the standard small × (difficulty, status, empty photo box). Required fields use the chunky asterisk. Notepads hold up to 8 titled boxes. "Private: only you can see this" is a dismissible hint chip.

**Owner rulings on the run 4 plan's conflicts (2026-12-02).** These override `runs/run-4/2-design-plan.md` where they differ:
- **K1: no ice strip.** Dictionary pages keep the standard **lilac** strip. Tell a trick from a move with the "DICTIONARY ENTRY" / "MY MOVE" labels, the layout and the worded actions only. Do not add `--dict-tint`.
- **K2: placement only.** The three small × stay bare `.meter-x`; their meaning comes from where each sits, as the plan says.
- **K3: keep Home's bottom bar.** On desktop, Home keeps the Figma frame's bottom tool bar; the right-hand tool column stays on the other pages (as today). Do not move Home's tools into the column.
- **K4: yes.** The tappable meter gets the ink outline and the 2 px hard shadow; read-only meters stay flat.
- K5–K7 go ahead as planned (Current goals shown only as Home's list; inline save failures for status and difficulty; the book icon and its long-press go). K8: the owner still has to run `supabase/difficulty-optional.sql` for "no rating" to save on the real database.

**Scope:** the Norman findings above, on the screens they name (Home, My moves, move page, trick page, Add move, the add-to-goals sheet, desktop tool bar). Use the existing shared components; no new colours or fonts. **Needs schema** rules are unchanged.

## Testing on the real app

**Run 3 note:** if the real app at `http://localhost:8123` shows the login page (the owner is signed out), test on the **mock app at `http://localhost:8765`** instead. It is the real code with an in-memory fake database (fake data, no account, nothing to sign in to; data resets on a full page reload, so navigate with links rather than reloading mid-test). Say in your report which one you used.


- The app runs at `http://localhost:8123` (launch config `mypolemagazine` in `.claude/launch.json`) against the owner's **real** Supabase account, already signed in by the owner in the browser pane.
- **Never sign in, sign out, or type a password.** If the app shows the login screen, stop and report that the owner needs to sign in.
- Any move, collection or journal entry an agent creates for testing must have a name starting with **`QA test`**. Delete only items that start with `QA test` and that you created in this run. Never edit or delete the owner's other data.
- Browser pane screenshots can lag one step behind: wait about 1 second before each screenshot and check that it shows the page you expect.

## Where work goes

Each run gets a folder `docs/project3/runs/run-N/`. Each agent writes only its own file there:

| Agent | Writes |
|---|---|
| user-advocate | `runs/run-N/1-user-needs.md` |
| designer | `runs/run-N/2-design-plan.md` |
| developer | code, plus `runs/run-N/3-change-log.md` |
| qa-developer | `runs/run-N/4-qa-report.md` and screenshots in `runs/run-N/qa/` |
| ux-evaluator | `runs/run-N/5-evaluation.md` and screenshots in `runs/run-N/screens/` |

Later agents read the earlier files in the same run folder. Findings from `5-evaluation.md` and `4-qa-report.md` feed the next run.
