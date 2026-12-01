# Run 1 · QA report (qa-developer)

Written 2026-11-30. Build under test: uncommitted working tree, `CACHE = 'mypolemagazine-v133'`.
Signed-in app: http://localhost:8123 (tab-1). Signed-out login: http://localhost:8124 (tab-2).

**Summary:** **61/66 criteria pass, 4 fail (AM-1, AM-10, GL-6, GL-11), 1 blocked by schema (AM-19).** 0 regressions in the regression pass. 14 bugs logged (1 major, 8 minor, 5 cosmetic; 5 of them pre-existing: BUG-2, 9, 10, 11, 12). `npm run check`: pass (palette ok, 47/47 tests).

By area: Login 17/17 · Add move 17/20 (2 fail, 1 blocked) · My moves 14/14 · App-wide 13/15.

## Automated checks
`npm run check`: **pass**. Palette check ok in both themes (35 colours, braces 1012, no weight above 700, all contrast pairs ok); `node --test` 47 / 47 pass, 0 fail. `sw.js` line 3 reads `const CACHE = 'mypolemagazine-v133';`.

## Progress notes (working log)
- Service worker unregistered and caches (`mypolemagazine-v132`) deleted on both tabs, then reloaded: the v133 build shows (new wordmark on 8124).
- LG block tested on tab-2 at 375×812, 320×700, 800×800, 1280×800, light and dark. No console messages on 8124.

## Acceptance criteria: Login (LG)

| id | result | evidence |
|---|---|---|
| LG-1 | pass | 375×812: `body.signed-out.on-auth`, `.topbar` computed `display:none`. The only visible wordmark is the SVG; the header `.brand` has no client rects. `qa/lg-01-login-375.jpg` |
| LG-2 | pass | Accessibility tree: `heading "myPoleMagazine"` > `img "myPoleMagazine"`. SVG polygon `points="244,4 …"` with fill `rgb(236,14,136)`, drawn before the text, peaking at y=4 above the letters (baseline 66) behind "Ma". |
| LG-3 | pass | `.tagline` text is exactly "Log Moves, Track Progress, Browse Inspo", computed `font-style: italic`. |
| LG-4 | pass | Labels "Email" (y 154) and "Password" (y 249) sit above the inputs (y 182 / 277). Input bg `rgb(211, 240, 254)`, 1 px border `rgb(142,134,160)` (computed 0.8px = 1 CSS px snapped at the pane's DPR), radius 6px. Placeholders "you@example.com" / "Enter your password". |
| LG-5 | pass | `#pw-toggle` inside the field at the right (x 299, 54×44). Click: "Hide", `type=text`, `aria-pressed=true`. Click again: "Show", `password`, `false`. Field left empty. |
| LG-6 | pass | `.auth-forgot` link right edge at x 355 (= field right edge), under Password. Clicking opens `#/forgot` ("Reset your password"). |
| LG-7 | pass | `button[type=submit]` 335×48 at 375 px (400×48 on desktop), bg `rgb(236,14,136)`, label `rgb(15,14,26)`, radius 999px. |
| LG-8 | pass | No checkbox in the DOM, no "remember" text on the page. |
| LG-9 | pass | "Create an account" shows Username (with the help text), the "Create account" button and "Already have an account? Log in". "Log in" switches back. `qa/lg-03-signup-375.jpg`. Keeping the typed email was not tested, because typing in the email field isn't allowed; the code at app.js:629 copies the value. |
| LG-10 | pass | 375: `.auth-help` link visible under the form; clicking opens `#/support`. 800 and 1280: `.bar-help` is visible top-right (44 px tall) and the in-form one is hidden. Only one is visible at each width. |
| LG-11 | pass | 375×812: "Create an account" bottom at y 523, well above 812. |
| LG-12 | pass | Show 54×44, Forgot 146×44, Log in 335×48, Create an account 132×44, Need help? 72×44. The desktop bar's small wordmark link is 164×19, but it's the logo link, not a criterion target. |
| LG-13 | pass (with bug) | 1280×800: paper top row (`rgb(253,252,251)`) with the wordmark on the left and "Need help?" on the right; form column on the right; pole, floor line, dancer with platform heels, condensed wordmark with magenta block, and pink swirls top-left are all present. But the dancer is drawn on top of the condensed wordmark, ink on ink, so "myPoleMa" can't be read. See **BUG-1**. `qa/lg-05-login-1280.jpg`, `qa/bug-lg13-desktop-illustration-overlap.png` |
| LG-14 | pass | 375: `.auth-art` (canvas) has no client rects; `.auth-dancer` is visible at 200 px wide, below the links, `aria-hidden="true"`. |
| LG-15 | pass | 320×700: `scrollWidth` 320; wordmark 280 px wide (x 20–300); the tagline wraps to 2 lines and is fully visible. `qa/lg-02-login-320.jpg` |
| LG-16 | pass | Dark: body `rgb(18,18,18)`, field `rgb(36,36,36)` with text `rgb(236,236,236)`, star `rgb(194,9,111)`, wordmark letters `rgb(236,236,236)`, Log in label `rgb(18,18,18)` on `rgb(240,64,159)`. `qa/lg-04-login-dark-375.jpg` |
| LG-17 | pass (code reading) | app.js:665–676: an "invalid login credentials" error sets `#auth-error` (`role=alert`, under the button) to the plan's text and `aria-invalid` on both fields; no `toast` call in that path. Lines 643–645 disable the button, set `aria-busy`, label "Logging in…". Not exercised live (typing credentials isn't allowed). |

- Signed-in app (tab-1) checked at 375×812 light: My moves, Add move, move page, trick page, collection, Home goals, journal.
- QA data created so far: move "QA test name only" (renamed to "QA test long name abcdefghijklmnopqrstuvwxyz 0123456789 ABCD", id 8cb33012…), collection "QA test collection" (327c8f46…), journal entry "QA test journal entry" (already deleted), goal membership (already removed; goal order back to Seahorse, Superman, Fonji).

## Acceptance criteria: Add move (AM)

Tested at 375×812 on tab-1, opened from My moves "+ New move" unless noted.

| id | result | evidence |
|---|---|---|
| AM-1 | **fail** | Heading "New move" and lede "Only the name is needed. Add the rest now or later." are correct, but `document.activeElement` is `main#app`, not `#move-name`, both after a click and after a hash change. A focus spy shows `viewMoveForm` focusing `#move-name` (app.js:2211), then `route()` calling `app.focus({preventScroll:true})` (app.js:529) after the view resolves. Typing without a tap goes nowhere. **BUG-2**. `qa/am-01-new-move-375.jpg` |
| AM-2 | pass | `.req` "Required" appears only in the Name label. |
| AM-3 | pass | All 5 `input[name=difficulty]` unchecked; legend reads "How hard is it for you? Not rated". |
| AM-4 | pass | Clicking "Challenging" checks bar 3, fills bars 1–3 pink, legend shows "Challenging", and `#diff-clear` "Clear" is visible (46×44). Clear unchecks all, shows "Not rated" and hides itself. `qa/am-03-difficulty-challenging.jpg` |
| AM-5 | pass | `status=goal` ("Not started") is checked. |
| AM-6 | pass | 3 `.form-card`s; subheads "Details · optional" and "Collections & media · optional"; label order Name, Status, How hard is it for you?, Entries, Exits, Combos, Notes, Collections, Photos & videos. |
| AM-7 | pass | Help "Press Enter or comma to add each one." under all 3 tag fields. Typing "QA test hook" in Entries shows a 44×44 magenta `.tag-add` ("Add to entries") inside the field. Tapping it makes a chip, empties the input, keeps focus and hides the button again. `qa/am-02-tag-chip-375.jpg` |
| AM-8 | pass | Notes placeholder is "Side, grip, cues, what to work on next". |
| AM-9 | pass | "QA test name only" → Add move → `#/move/8cb33012-…`, h1 "QA test name only". Browser Back → `#/moves` with that move as the first card ("Challenging · Updated today"). `qa/am-04-saved-move-page.jpg`, `qa/mm-02-after-save-first-row.jpg` |
| AM-10 | **fail** | Empty Name + Add move: "Give the move a name." shows in red (`rgb(195,40,77)`), `aria-invalid=true`, focus moves to Name, nothing is saved, no toast. But the border is **pink** (`rgb(236,14,136)`, the focus style), not red: the danger border only appears after blur. **BUG-3**. `qa/bug-am10-name-error-pink-border.jpg` |
| AM-11 | pass | After typing, both the bar Cancel and the top back link ask "Discard this move?" / "What you've typed won't be saved." with Discard and Keep editing. Keep editing keeps the name and the chip; Discard leaves and saves nothing. With nothing typed, Cancel leaves straight away (no dialog). `qa/am-05-discard-confirm.jpg` |
| AM-12 | pass | MutationObserver on the submit button recorded "Adding…", `disabled=true`, `aria-busy=true`, then reset. A real double-click on Add move created **one** move only. |
| AM-13 | pass | Dictionary → + on Fireman spin opens `#/move/new?entry=…` with name "Fireman spin" and "In the dictionary as Fireman spin". Renamed to "QA test fireman" (link kept) → Add move returns to `#/dictionary` with the "Move added." toast and the row now shows ✓. `qa/am-07-dictionary-add-return.jpg` |
| AM-14 | pass | Real Tab from the top: Entries focused at y 343–391 and Notes at 342–467, with the form bar top at 677. `scroll-padding-bottom: 150px` on html. (A scripted `el.focus()` from scrollY 0 left Entries at 750–798 under the bar, but real keyboard focus scrolls correctly.) |
| AM-15 | pass | Cancel 135×48 at 320 px (also 48 at 375), Add move 48 tall and on the right (x 165 vs 20). |
| AM-16 | pass | Fields `rgb(211,240,254)`, 1 px `#8e86a0`, radius 6px; chips in the tag field white with a 1 px `#8e86a0` border. |
| AM-17 | pass | 320×700: `scrollWidth` 320; status pills 117 px each, labels not clipped; difficulty bars x 39–281 within the card. `qa/am-08-new-move-320.jpg` |
| AM-18 | pass | Dark: Name/Notes/tag fields `rgb(36,36,36)`, text `rgb(236,236,236)`, placeholder `rgb(168,168,168)`. `qa/am-06-new-move-dark.jpg` |
| AM-19 | **blocked by schema** | As expected before `supabase/difficulty-optional.sql` is run. The fallback works: a name-only save returns a 400 for the `difficulty: null` insert, the console logs the hint naming the SQL file, and the move saves as Challenging (My moves "Challenging · Updated today", move page "Challenging"). No error is shown to the user. On edit, Clear + Save keeps the old rating ("Challenging") and toasts "Saved.". |
| AM-20 | pass | Edit shows "Edit move", bar 3 checked ("Challenging", Clear visible), "Save changes", and "Delete move". Saving returns to `#/move/<id>`. |

## Acceptance criteria: My moves (MM)

| id | result | evidence |
|---|---|---|
| MM-1 | pass | 375×812 with 6 moves: first card at y 387–460; cards end at 460, 566, 646, 726, all above the tab bar (top 745), so 4 full cards show. `qa/mm-01-my-moves-375.jpg` |
| MM-2 | pass | `.coll-grid` is `display:flex; overflow-x:auto; scroll-snap-type:x mandatory`; tiles 136×84; "New collection" first (dashed); the third tile is cut at the right edge; strip `scrollWidth` 464 > 375; page `scrollWidth` 375. |
| MM-3 | pass | 1280×800: `display:grid`, 4 columns of 187.5 px, tiles 96 px tall. |
| MM-4 | pass | `.move-list` gap 8px; each `.move-row` has a 1 px `rgb(142,134,160)` border and a 12px radius on white. |
| MM-5 | pass | Rows read "Updated 11 Nov", "Updated 21 Oct"; the move saved today reads "Updated today". |
| MM-6 | pass | Row text has only the difficulty, "Updated …" and collection tags; no status words. |
| MM-7 | pass | After AM-9, "QA test name only" is the first card and shows "Challenging" (before schema). |
| MM-8 | pass | "zzzz" shows "MOVES 0 of 6", "No moves match “zzzz”." and a "Clear search" `.btn-text` (93×44). It empties the search and brings back 6 rows. `qa/mm-03-no-match.jpg` |
| MM-9 | pass | No `.journal-fab` in the DOM; the only fixed elements are the topbar, the nav and the toast. The Journal pill (`<button aria-haspopup="dialog">`, 99×44) opens the journal drawer. |
| MM-10 | pass | "+ New move" → `#/move/new`, "New move" form. |
| MM-11 | pass | Cards 72–98 px tall, tiles 84 (phone) / 96 (desktop); search clear is 32×32 with a `::before` hit area of 44×44. |
| MM-12 | pass | 320: no page scroll (`scrollWidth` 320); `.move-row-title` is `nowrap` + `text-overflow: ellipsis`, so the 60-character name shows "QA test long name abcdefg…" on one line. |
| MM-13 | pass | Dark: cards `rgb(30,30,30)`, border `rgb(122,122,122)`, sub-line `rgb(168,168,168)`. `qa/mm-04-my-moves-dark.jpg` |
| MM-14 | pass (simulated) | With `window.fetch` delayed 3 s in the page: `.move-list[aria-busy=true]` holds 3 `.move-row.skeleton` cards, and the block head reads "MOVES" with no number. After load: 8 rows, "MOVES 8". DevTools "Slow 3G" throttling isn't available in this harness. |

## Acceptance criteria: App-wide (GL)

| id | result | evidence |
|---|---|---|
| GL-1 | pass | `npm run check` passes (see top), including the new pairs. |
| GL-2 | pass | Computed on `:root` (light): `--paper #fdfcfb`, `--accent #ec0e88`, `--accent-strong #c2096f`, `--accent-ink #0f0e1a`, `--muted #686480`, `--border #8e86a0`, `--field #d3f0fe`, `--accent-soft #f8ddf6`, `--ink #2c2a33`. |
| GL-3 | pass | Settings → Dark: `--paper #121212`, `--surface #1e1e1e`, `--field #242424`, `--border #7a7a7a` (equal R=G=B). |
| GL-4 | pass | `.brand` "myPoleMagazine" in `"Century Gothic", Futura, …` 500, `font-style: normal`, colour `rgb(247,246,248)`; `.brand-pole` `rgb(240,64,159)`; bar `rgb(28,27,32)`. |
| GL-5 | pass | Every visible `.btn` on Home, My moves, Add move, collection, Dictionary and Account has a 999px radius. Primary: `rgb(236,14,136)` fill with a `rgb(15,14,26)` label. Secondary (Cancel, Log out, Suggest, Following): white with a 1 px `rgb(142,134,160)` border. |
| GL-6 | **fail** | Add move, Account (username, poling since, Instagram, studio search) and the Dictionary search are correct. But the **journal composer textarea** is transparent, with no border and a 3px radius, and the journal date input is a 999px pill (**BUG-4**). The **Dictionary level/sort selects** are 999px pills, not 6px, and the edit-profile studio name/city inputs have a transparent fill (**BUG-5**). `qa/bug-gl6-journal-textarea.jpg`, `qa/bug-gl6-dictionary-select-pill.jpg` |
| GL-7 | pass | Move cards and collection tiles: 12px radius, `#8e86a0` border. `.form-card` and the move page `dl.detail-list`: 12px radius, `#e9e7ee` hairline. |
| GL-8 | pass | No `d0ec21`/lime in `css/style.css`, `js/app.js` or `index.html`, and none in the loaded CSSOM. |
| GL-9 | pass | h1 font family `"Iowan Old Style", "Palatino Linotype", …, serif`, 700. |
| GL-10 | pass | No floating button on any screen visited. "Journal" pill (icon + word) in the top bar at 375 and 1280; it opens the drawer (right-hand 440 px drawer on desktop). Desktop position follows deviation D1 (after the account icon). |
| GL-11 | **fail** (cosmetic) | 320×700: `scrollWidth` = 320 on Home, My moves, Add move, Dictionary, move page, Account, Community and Settings. But on My moves the search placeholder is cut mid-word ("Search moves, entries, note"), with no ellipsis. **BUG-6**. `qa/bug-gl11-my-moves-320-placeholder-clipped.jpg` |
| GL-12 | pass | Real Tab through Home: goal links, reorder handles, remove buttons, Add goal, brand, the 5 nav links and Journal all show `outline: solid rgb(236,14,136)` with `:focus-visible`. (The goal-status `<select>` has a grey inset ring instead; see BUG-13.) |
| GL-13 | pass | No floating button exists. Dictionary + buttons at x 306; Account Log out at y 700–744, above the tab bar at 745; the Add goal sheet footer "Not logged yet? + New move" is fully visible at y 675. |
| GL-14 | pass | `::placeholder` opacity 1 (Login, My moves search). |
| GL-15 | pass | `sw.js` `CACHE = 'mypolemagazine-v133'`; the "CACHE was bumped for the files that changed" test passes. |

## Bugs

Ranked by severity. "Pre-existing" means the same behaviour is in the committed `HEAD` code or the `original/` screenshots, so it isn't a regression from this run.

| id | severity | steps to reproduce | expected | actual | screenshot |
|---|---|---|---|---|---|
| BUG-1 | **major** | 375×812. My moves → + New move → type a name → make the save fail (I made `window.fetch` reject in the page, which simulates going offline) → tap Add move. | The "Couldn't save the move…" banner is visible next to the bar the dancer just tapped (plan: "banner above the form bar"). | `#save-error` is rendered at the end of the form (y 1636 in a 1886 px page) while the viewport stays at scrollY 0. Nothing visible changes: the button just goes back to "Add move". Only `role=alert` announces it. A sighted user can't tell the save failed. | `qa/bug-save-error-offscreen.jpg` |
| BUG-2 | minor | 375×812. My moves → + New move. Without tapping, type letters. | Caret is in Name and typing fills it (AM-1). | Focus is on `main#app`; typing does nothing. `route()` (app.js:527–530) calls `app.focus()` after `viewMoveForm` has focused `#move-name` (app.js:2211). Same order in `HEAD`, so it's pre-existing, but the change log's "as before" hides that AM-1 never worked. | `qa/am-01-new-move-375.jpg` |
| BUG-3 | minor | My moves → + New move → leave Name empty → tap Add move. | Name gets a red (`--danger`) border plus the caret (AM-10). | The message is red, but the border shows the pink focus colour (`rgb(236,14,136)`) because focus moves into the field; red `rgb(195,40,77)` only appears after blur. The `input[aria-invalid="true"]` rule loses to the focus rule. | `qa/bug-am10-name-error-pink-border.jpg` |
| BUG-4 | minor | Tap the Journal pill (light mode). | The composer textarea and date field follow the global field style: ice fill, 1 px `#8e86a0`, 6 px radius (GL-6). | Textarea: `background transparent`, `border 0 none`, radius 3px. Date input: radius 999px (pill). | `qa/bug-gl6-journal-textarea.jpg` |
| BUG-5 | cosmetic | Open the Dictionary; inspect the "Any level" and "Rank by level" selects. Also Account → edit profile → studio name/city inputs (computed style). | Selects have a 6 px radius (GL-6); every text input has the ice fill. | Dictionary selects have a 999px radius. `studio-name` and `studio-city` have `background-color: transparent`. | `qa/bug-gl6-dictionary-select-pill.jpg` |
| BUG-6 | cosmetic | 320×700, open My moves. | No clipped text (GL-11). | Search placeholder cut mid-word: "Search moves, entries, note". | `qa/bug-gl11-my-moves-320-placeholder-clipped.jpg` |
| BUG-7 | minor | Open http://localhost:8124/#/auth at 1280×800. | Desktop illustration like Login v2: the dancer reclines in front of a readable condensed wordmark. | The dancer path (ink) is drawn on top of the condensed wordmark (ink) across "myPoleMa", so those letters can't be read. The raised leg reads as a diagonal bar ending in an arrow-like shoe, and the magenta block sits behind "P", not the first letters. Geometry (D3): dancer x 202–516, y 574–697 overlaps the wordmark at x 217–659. Rendered at 1:1 from the live SVG. | `qa/bug-lg13-desktop-illustration-overlap.png`, `qa/lg-05-login-1280.jpg` |
| BUG-8 | minor | 375×812, + New move, measure the difficulty bars. | Tap targets at least 44 px (brief, smoothness check). | Each bar's label is 55×34. This is on the redesigned Add move screen. | — |
| BUG-9 | minor (pre-existing) | Open any move page and measure controls. | Targets at least 44 px. | Difficulty bar buttons 21×22, status-bar × 30×30, status radios 38 tall, back and edit icons 40×40. | `qa/am-04-saved-move-page.jpg` |
| BUG-10 | minor (pre-existing) | Open the Journal; open Home → Add goal; open the Dictionary. | Targets at least 44 px. | Journal Close 34×34, entry edit 32×32, Add entry 94×36; Add-goal/Add-to-collection "+" 32×32; Dictionary row "+"/✓ 32×32; "Suggest" 36 tall; Home reorder 34×34, remove 36×36. | `qa/reg-home-goals.jpg` |
| BUG-11 | minor (pre-existing) | Home → Add goal → + on a move. | No toast after adding to goals (brief, existing conventions). | Toast "Added to your current goals." (`toast(\`Added to ${where}.\`)`, app.js:952; also in HEAD at 861). | — |
| BUG-12 | cosmetic (pre-existing) | Account at 375 or 320 px. Also open the "1 Following" list. | Long usernames wrap at a sensible point or ellipsise. | The h1 breaks "mayaOnline" as "mayaOnlin / e", and the following list breaks "neonclair / e". Same in `original/phone-14-account.jpg`. | `qa/bug-account-username-break.jpg` |
| BUG-13 | cosmetic | Home, keyboard Tab to a goal's status select. | Pink focus ring like every other control (GL-12). | Grey inset outline `rgb(85,81,94)`, offset -2.4px. Hard to see on the grey pill. | — |
| BUG-14 | cosmetic | Same as BUG-1 (failed save). | "Couldn't save the move: Failed to fetch. …" or a plain-language network message. | Text reads "Couldn't save the move: TypeError: Failed to fetch. Nothing you typed is lost.": the JS error class leaks into the copy. | — |

Not bugs, but worth knowing:
- Until the SQL is run, every save with no rating makes a failing request first (HTTP 400 in the console), then retries. That's 3 red "Failed to load resource: 400" console lines in this session, one per null-difficulty save. This is expected from the design, and it goes away after `supabase/difficulty-optional.sql`.
- The fallback's `console.info` says "until then it is saved as Challenging", but on an edit it actually keeps the previous rating.
- After the fallback, clearing a rating on an edit and saving shows "Saved." while the rating is still there. The dancer gets no hint that Clear didn't take. Expected until the schema change.

## Regression results

| area | result | what I did |
|---|---|---|
| Create a move | pass | "QA test name only" (My moves) and "QA test fireman" (Dictionary +) both saved. |
| Edit a move | pass | Renamed to a 60-character name, set Tough, added a note → "Saved.", back on the move page with all three changes. |
| Delete a move | pass | Edit → Delete move → confirm "Delete this move?" → "Move deleted.", back on My moves (both QA moves). |
| Link a move to the dictionary | pass | Edit → Link → select "Chair spin" → "In the dictionary as Chair spin" → save; the book icon on the move page opens `#/dictionary/5cc70866…`. |
| Change status and difficulty (move page) | pass | Tapped "In progress" and "Brutal" on the move page; both persisted after a reload. No toast. |
| Current goals: add / remove / drag reorder (Home goals) | pass | Add goal → + on the QA move; dragged its handle above Fonji (order Seahorse, Superman, QA, Fonji, persisted after reload); × → confirm Remove. The owner's order is back to Seahorse, Superman, Fonji. |
| Create a collection and add a move | pass | My moves → New collection → "QA test collection" → "Collection made." → Add moves → + → "1 move". |
| Add a journal entry (from the new Journal pill) | pass | Journal pill → typed "QA test journal entry" → Add entry → shown under "Today" → edit → Delete → confirm → gone. Keyboard: Enter opens, Escape closes, focus returns to the pill. |
| Search My moves | pass | "chair" → "1 of 6", Chair spin; "zzzz" → no-match state. |
| Search the dictionary | pass | "spin" → "2 tricks shown matching “spin”", Chair spin and Fireman spin. |
| Dictionary trick page | pass | Chair spin page renders (Unrated, logged-by avatars, media, Also known as, Entries/Exits/Combos, Difficulty). `qa/reg-trick-page.jpg` |
| Move page | pass | Renders title, difficulty, status, media, Entries/Exits/Combos/Notes "+ Add" empty states, and Collections. A 60-character title wraps with no overflow. |
| Community | pass | Activity / Members tabs, Everyone / Following; feed loads. `qa/reg-community.jpg` |
| Account / Settings | pass | Account renders; Log out visible and not covered. Settings → Dark / Light / System all apply and save to `mypolemagazine-theme`; restored to "system". |
| Theme light / dark / system | pass | See above. Dark checked on Login, My moves, Add move and Settings. |
| Back button after saving | pass | After AM-9, Back goes to My moves, not the form. |
| Double-tap save | pass | Double-click on Add move → one move created. |
| Empty states | pass | A move with no details shows "+ Add" under each heading; an empty collection shows "Nothing here". |
| Long move name (60 chars) | pass | Wraps in the h1, ellipsised on My moves cards and in the pick sheets, and wraps on Home goals and in Community. |
| Long username | cosmetic issue | See BUG-12 (pre-existing). |
| 320 px / desktop / dark | pass, except BUG-6 | No horizontal scroll at 320 on 8 routes; desktop My moves and the drawer are fine. |
| Keyboard on Add move | pass | Tab order: Name → Link → Status → Difficulty → Entries → Exits → Combos → Notes → 3 collection checkboxes → New → Photos → Cancel → Add move → header. Every stop shows a pink ring; tag fields show it on the wrapper (`:focus-within`). |
| Console | pass | 8124: no messages. 8123: only the expected null-difficulty 400s + info hints, and the error from my simulated fetch failure. No other errors. |

## Couldn't test, and why
- **LG-17 live**, and the LG-9 "keeps the typed email" behaviour: these need typing into the login email/password fields on 8124, which isn't allowed. Checked by reading the code.
- **AM-19**: blocked until the owner runs `supabase/difficulty-optional.sql`. The fallback was verified instead.
- **MM-14 with real "Slow 3G"**: there's no DevTools throttling in this harness, so I delayed `window.fetch` in the page instead.
- **A real phone**: the on-screen keyboard, iOS autofocus rules and real touch drag. Everything ran in an emulated 375×812 / 320×700 viewport with mouse events. AM-14 was checked by keyboard Tab, not with a mobile keyboard open.
- **Photo/video upload**: no test media was uploaded, to avoid storing files in the owner's bucket.

## Test data cleanup
Every item I created started with "QA test", and all have been removed:
- Move "QA test name only", later renamed "QA test long name abcdefghijklmnopqrstuvwxyz 0123456789 ABCD" (id 8cb33012…): **deleted**.
- Move "QA test fireman" (id 27912d1c…, linked to Fireman spin): **deleted**.
- Collection "QA test collection" (id 327c8f46…): **deleted**.
- Journal entry "QA test journal entry": **deleted**.
- Current goals membership of the QA move: **removed**. The goal order is back to Seahorse, Superman, Fonji.
- "QA test cancel" and "QA test offline" were never saved (discarded; the second save failed on purpose).

Checked afterwards: My moves lists only the owner's 6 moves (Fonji, Superman, Chair spin, Ballerina, Brass Sit, Seahorse); the collections are Current goals (3) and "new" (0); no "QA test" text in the journal or the Community feed. Theme preference is back to "system". Both tabs are reset to the desktop viewport. Nothing was signed in or out, and no code was edited.
