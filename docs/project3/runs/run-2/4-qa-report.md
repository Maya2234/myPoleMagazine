# Run 2 · QA report

Tested 2026-11-30 on build v134. On 8123 I unregistered the service worker and cleared the v133 cache, then reloaded; afterwards the only cache was `mypolemagazine-v134`. Signed-in app at http://localhost:8123 (tab-1), signed-out login at http://localhost:8124 (tab-2). Phone tests at 375 × 812 unless noted. Nobody signed in or out, and nothing was typed into the 8124 login fields. Both tabs were reset to "desktop" at the end.

**Summary:** 10/11 criteria pass. JR-1 fails on one minor bug. 0 regressions. `npm run check` passes (47/47). Bugs: 0 blocker, 0 major, 1 minor. All QA test data was deleted.

## Automated checks
`npm run check`: **pass**. The palette check passes, and 47 of 47 tests pass.

## Acceptance criteria

| ID | Result | Evidence |
|---|---|---|
| LG-1 | pass | On `#/auth` and `#/forgot` every visible `<img>` comes from `assets/figma/` (`wordmark-star.svg`, `flourish.png`, `dancer-wordmark.png`, `wordmark-star-tagline.svg`, plus the on-dark variants in dark mode), and all of them load (`naturalWidth > 0`). There's no inline `<svg>` in `main` or `header` on either view. The pole is a CSS element, as the plan specifies. In dark mode the tagline is live italic text under `wordmark-star-on-dark.svg` (change log I2). That's text, not a stand-in graphic. |
| LG-2 | pass | At 1280 × 800 (headless Chrome capture, `qa/07-login-desktop-1280.png`), compared with `moodboard/03-login-v2-desktop.jpg`: the masthead has the small star wordmark on the left, "Need help?" on the right and a full-width 1 px ink rule. The flourish is top-left at low opacity. The pole runs from the rule (y 57) to the floor (y 799), at x 210–217, directly over the export's own pole. The dancer and the tall wordmark sit on a full-width ink floor line. The form column (x 584–964) has the 300 px star wordmark with the tagline, ice fields with labels above them, Show inside the password field, "Forgot your password?" right-aligned, a magenta pill with an ink label, and "New here? Create an account". "Remember me" and the Privacy/Terms footer are left out, as the plan says. There's no horizontal overflow. Only cosmetic difference: a 1 px seam where the CSS pole meets the export's pole, which you don't notice at normal size. |
| LG-3 | pass | At 375 × 812 (`qa/08-login-phone-375.jpg`): there's no top bar. The wordmark is at y 40–137, the email field at 194–244, the password field at 288–339 and Log in at 427–475, all above the fold. Inputs are 50 px tall and the button is 48 px. The dancer starts at y 603, below "Need help?" (about 540), so it overlaps nothing. At 320 × 640 (`qa/09-login-phone-320.jpg`): `scrollWidth` is 320, no element extends past the right edge, and the wordmark, fields and button are whole. Dark mode at 375 (`qa/10-login-dark-375.jpg`) reads well. |
| LG-4 | pass (Sign in not exercised) | Show switched the password field to `type=text` with "Hide" and `aria-pressed=true`, and Hide switched it back. "Create an account" switched to the sign-up form (Username, Email, Password, "Create account" and "Already have an account? Log in"), and "Log in" switched back. "Forgot your password?" opened `#/forgot` with "Send the link" and "Back to log in", and both work. "Need help?" opened `#/support`. Tapping Log in with empty fields was blocked by `required` validation, with focus on Email and no request sent. I couldn't run a real sign-in, because the rules forbid entering credentials. |
| LG-5 | pass | `document.fonts` on 8124 and 8123 show IBM Plex Sans 300–500 and 600–700 as loaded. The font requests go only to `localhost/assets/fonts/IBMPlexSans-*.woff2`. The only off-origin host on the page is `esm.sh` (the Supabase client), and there's no font CDN. A grep of `index.html`, `css/style.css` and `js/*.js` for googleapis, gstatic, typekit, use.adobe and `@import` finds nothing. The "Email" and "Password" labels compute to Plex 600. |
| JR-1 | **fail** (minor, BUG-1) | Most of it works. The button shows on Home, My moves, Dictionary, Account and Community, with `aria-label="Open journal"`. A tap opens the Journal drawer. A mouse drag left snapped it to the left edge (x 12) and saved `{x:0,…}` in localStorage, and after a reload it was still on the left. Dropping it didn't open the journal. Dragging onto the tab bar clamps it above (button bottom 733, tab bar top 745). Dragging to the top clamps it at y 63 (the header ends at 52). **But** after a touch-style drag, the next tap on the button does nothing (BUG-1). I put it back in the default bottom-right position afterwards (`{x:1,y:1}`). |
| JR-2 | pass | At 375 × 812, scrolled to the bottom of Home, My moves, Dictionary, Account and Community, a bounding-box check found no visible link, button, input or select overlapping the button (it sits at 311–363 × 681–733; `qa/02-moves-bottom-fab-375.jpg`). It's hidden over the Add goal sheet (`qa/03-add-goal-sheet-fab-hidden.jpg`), over the journal drawer, over the delete-confirm dialog and on the New move and Edit move forms. The same holds at 320 × 700 in dark mode (`qa/06-account-dark-320.jpg`), where "Log out" ends clear above it. |
| GL-1 | pass | In light mode `--ink` and `--bar` are `#0f0e1a`. Body text, h1/h3 and the header bar compute to rgb(15,14,26), and the label on the magenta "New move" button is rgb(15,14,26). Dark mode: `--ink` is #ececec, `--bar` #1a1a1a and the body rgb(18,18,18), all neutral greys. |
| GL-2 | pass | On Home, My moves, Dictionary, Account and Community, no visible element has a serif font family. h1 is Plex 600, and h2/h3 are Plex 650/700 (the SemiBold file covers 600–700). The only other family is Arial, on icon-only buttons with no text (grip, ×, search clear, avatar camera, switch), where it isn't visible. |
| GL-3 | pass | The header shows `heel-logo.svg` and `wordmark-star-on-dark.svg`, readable on the ink bar in light mode (`qa/01-home-light-375.jpg`) and on #1a1a1a in dark mode (`qa/04-home-dark-375.jpg`). At 320 px the heel is at x 16–44 and the wordmark at x 52–223, with nothing clipped. The favicon `<link rel=icon>` is `assets/figma/heel-logo.svg`. |
| GL-4 | pass | `npm run check` passes. `CACHE` is `mypolemagazine-v134`, and the live cache after the reload was v134. The stamp test ("CACHE was bumped for the files that changed") passes. |

## Bugs

| ID | Severity | Steps to reproduce | Expected | Actual | Screenshot |
|---|---|---|---|---|---|
| BUG-1 | minor | 1. On a phone (touch), signed in, on any screen. 2. Press and drag the floating journal button somewhere else and let go. 3. Tap the button once. | The journal opens on the first tap. | Nothing happens. The second tap opens it. | `qa/bug-01-tap-after-drag-swallowed.jpg` |

**BUG-1 detail.** In `wireJournalFab` (`js/app.js`, around 4815–4829), `release()` sets `fab.dataset.moved = '1'` after any drag, and only the next `click` event clears it. With a mouse, the browser fires a click at the end of the drag, which clears the flag at once. On touch, a press that moves past the slop is a drag, not a tap, so normally no click follows. The flag then stays set and swallows the dancer's next real tap. I reproduced it in the 375 × 812 pane: I dragged with touch-type pointer events only (no click, which is how a touch drag behaves) and got `data-moved="1"`. One real tap then did nothing (no `dialog[open]`, flag consumed), and a second tap opened the journal. The same logic is in `HEAD`, so this came back with the restored button rather than being new in run 2. Please confirm on a real phone. A likely fix direction (for the developer, not done here) is to clear the flag on the next `pointerdown`, or after a short timeout, rather than only on `click`.

## Regression results

All at 375 × 812 on the real app, with items named "QA test".

| Flow | Result | Notes |
|---|---|---|
| Create a move, double-tapping save | pass | I created "QA test move run 2" and later "QA test double tap" with a double-click on Add move. Each time exactly one move was created, and the app opened the new move's page. |
| Back after saving | pass | The in-app Back on the new move went to My moves. Browser Back twice went from the move to My moves, never back to the filled New move form. |
| Edit a move | pass | Renamed to a 60-character name ("QA test sixty character move name for edge checks abcdefghij"). It saved, showed "Saved.", and the title wraps onto three lines with no clipping (`qa/05-move-60char-375.jpg`). The name also truncates cleanly with an ellipsis in the Add goal sheet and wraps on the Home goal card. |
| Change status and difficulty | pass | On the move page I set the status to In progress and the difficulty to Easy. Both updated in place with no toast, and both still showed on the Edit form. |
| Add to Current goals | pass | Added from Home → Add goal → My moves. The goal card appeared with its status. |
| Add a journal entry | pass | Added "QA test journal entry run 2" from the floating button. It showed under "Today". |
| Search My moves | pass | "QA test" filtered the list to the one test move. |
| Delete a move | pass | Edit → Delete move → the confirm dialog named the move → Delete. It landed on My moves, and the move was gone from My moves and from Current goals. |
| Console | pass (no new errors) | Each save of a move with no rating logs a 400 plus an info line: that's the documented fallback until `supabase/difficulty-optional.sql` is run (from run 1, still pending for the owner). There was one `TypeError: Failed to fetch` in `saveMove` in the console buffer, but it didn't recur when I repeated the double-tap create. Every save I made succeeded, so it predates the flows I ran. Two `setPointerCapture` errors came from my own synthetic pointer events (a made-up pointer id), not from the app. The 8124 login page logged no errors. |

Edge checks on the changed screens (header, journal button, login): 320 px, dark mode and the 60-character name are all fine, as recorded under JR-2, GL-3, LG-3 and the regression table.

## Cleanup
- I deleted the moves "QA test sixty character move name for edge checks abcdefghij" (first created as "QA test move run 2", which also took it out of Current goals) and "QA test double tap".
- I deleted the journal entry "QA test journal entry run 2".
- The final state is the owner's 6 moves (Fonji, Superman, Chair spin, Ballerina, Brass Sit, Seahorse), Current goals 3, and the owner's collection "new" (0), all untouched.
- The journal button position is restored to the default `{x:1,y:1}`.

## Not tested / notes
- **Real sign-in and sign-up:** not exercised, because entering credentials is forbidden. Only the client-side validation and the mode switching were checked.
- **Desktop hover label on the journal button:** the CSS (`.journal-fab::after` with `content: attr(data-tip)`, shown on `:hover`/`:focus-visible` from 701 px with hover) and `data-tip="Journal"` are both present. But the pane couldn't render tab-1 faithfully at 1280 × 800 (the screenshot frame didn't match the viewport), so I didn't see the hover state.
- **Login phone captures** come from the pane's device emulation. Headless Chrome on Windows has a minimum window width of about 500 px, so I only used it for the 1280 px capture.
- **Pre-existing, not counted (same CSS in `HEAD`):** in dark mode the status pills on the Home goal cards show the dropdown chevron tiled across the whole pill, behind the text (`qa/04-home-dark-375.jpg`). The cause: `.status-pick select` sets `background: transparent`, which resets the repeat and position, and the dark-mode `select` rule (higher specificity) then puts the chevron image back. The text is still readable, but it looks broken. Worth fixing in a later run.
- **Pre-existing, not counted:** adding to Current goals shows the toast "Added to your current goals." The brief's conventions say there's no toast after adding to goals. The same `toast(\`Added to ${where}.\`)` is in `HEAD`.
- **By design (change log, JR-2 note):** if a dancer drags the button into the middle of a page, it can sit over a list row's chevron, for example. It's her choice, and it always snaps to a side edge.
- **Cosmetic, minor:** on `#/forgot` at 375 px, the masthead wordmark and the large tagline wordmark appear one above the other (change log I6).
