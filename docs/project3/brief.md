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

## Testing on the real app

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
