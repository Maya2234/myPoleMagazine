# Run 1 · User needs (user advocate)

Written 2026-11-30 for run 1. I read the brief (including "Owner direction for run 1"), the README user stories, the baseline in `Project_3.md`, and the mood board (`README.md`, `tokens.md`, images 01b, 02, 03, 03b, 06). Run 1 has no earlier QA report or evaluation.

**How I tested.** I used the real app at a 375 × 812 viewport: signed in at `localhost:8123`, and signed out at `localhost:8124` for the login page. Per the orchestrator's instructions for this run I **only looked and counted taps**. I saved, edited and deleted nothing, and typed nothing into any field (including the login fields). That means some things are unverified: what happens after **Add move** is pressed, how the entry/exit chips behave when you type, and whether a status change looks saved. For those I say what I would expect from the code or README and mark it **not observed**. Both viewports were reset to desktop afterwards.

---

## Personas

These are composites built from the README user stories. They aren't real people.

**1. Jo, hobbyist, logs after class** (stories 1, 2)
Takes two classes a week. Learns one or two new moves per class and forgets the names by Friday. Logs on her phone in the changing room, one-handed, still sweaty, often with a water bottle in the other hand. She wants the name down before she forgets it and will "fill in the rest later" (she rarely does). She'd pick this app over her notes app because it looks like *her* world: pink, glam, pole-club. A plain form makes it feel like homework.

**2. Ari, intermediate/advanced, builds combos** (stories 1, 2, 3)
Trains three or four times a week and builds flows. For each move she cares about **how she gets in, how she gets out, and what it chains into**, plus small cues ("thumb down", "push the hip out"). She returns to old moves to update them: "In progress" becomes "Achieved", and a new exit gets added. She browses the dictionary and other dancers' collections to steal entries. She needs to find a move fast and see where it's at.

**3. Sam, instructor** (stories 4, 5)
Teaches beginner and intermediate classes. Wants to see what students are working on and what they've achieved, and to congratulate them. Logs her own moves too, mostly with notes on how she cues them. She judges the app partly on whether she'd feel proud recommending it to a class, so the brand matters to her.

### What the brand and look mean to the dancer
Notes apps are free and already on the phone. The mood board ("Bold, playful, glam", Y2K club-flyer: star, silhouettes, heels, SUPERSTAR) is a big part of why a dancer would choose this app instead. It says *this is a place for pole*, and it makes logging feel like part of the hobby rather than admin. For the dancer, though, the look has two jobs that pull against each other:

- **Identity and pride** at the moments that are about *you*: the login page, the home greeting, an achieved move. These are where the wordmark, star and magenta should be loud.
- **Calm and legible** at the moments that are about *getting it down*: the Add move form, the list, a status change. A dancer logging after class with tired eyes and sweaty thumbs needs ink-on-paper contrast, big targets, and one obvious magenta button. The mood board's own sample card (`06`) gets this right: mostly paper and ink, magenta on the one main action, a lilac tint on the highlighted move.

What I saw today is functional but generic. The serif "*my*PoleMagazine" wordmark doesn't match the owner's wide geometric wordmark with the star, and nothing on screen says "pole" except the shoe avatar. The login page in particular doesn't give a returning dancer the moment of "oh, it's my app".

---

## Documentation checklist

"Where" names the screen I checked at 375 px. Priority rule: an item with no user story behind it is at most **could**.

| # | What a dancer records | Has it today? | Where | Priority | Why (story / task) |
|---|---|---|---|---|---|
| 1 | Move name | yes | Add move · Name field; move page title | **must** | Story 2; T1. The one thing every log needs |
| 2 | Link to dictionary trick (standard name) | yes | Add move · "Not in the dictionary · Link" (reads "Change" when linked); move page book icon | **must** | Story 3 (standardised naming); T4 |
| 3 | Status (Not started / In progress / Achieved / Needs review) | yes | Add move · Status; move page; Home dropdown | **must** | Story 1 ("achieved, in progress, future goals"); T3 |
| 4 | Personal difficulty (Easy … Brutal) | partly | Add move · "How hard is it for you?" **pre-selected to Challenging**; move page dashes | **must** | Story 1 ("categorize by personal difficulty"). A rating I never chose gets saved |
| 5 | Entries | yes | Add move · Entries; move page "+ Add" | **must** | Story 2; T2 |
| 6 | Exits | yes | Add move · Exits; move page "+ Add" | **must** | Story 2; T2 |
| 7 | Combos (what it flows into) | yes | Add move · Combos; move page "+ Add" | **must** | Story 2 ("good combo moves"); persona Ari |
| 8 | Free notes (cues, grip, what to work on) | yes | Add move · Notes ("Grip, cues, what to work on next"); move page | **must** | Story 2 ("add notes to a particular move", README intro); T2 |
| 9 | Grouping: current goals and collections | yes | Add move · Collections chips; move page Collections; Home | **must** | Story 1 ("group certain pole moves together") |
| 10 | Photos / videos of me doing it | yes | Add move · Photos & videos; move page photo box | **should** | README "Photos and videos on a move"; not in the five core stories, but a dancer's main proof of progress |
| 11 | Date first achieved | no (stored as `achieved_at`, never shown) | none | **should** | Story 1 (progress) and story 4 ("see when they unlock a new move"). No schema needed |
| 12 | When I last logged/updated it | no (stored as `updated_at`, never shown) | none on My moves or the move page | **should** | T3: "the move I logged last month" can't be found by date |
| 13 | Practice history / session notes for this move | partly | Journal (floating button) is a separate diary, **not linked to moves** | **should** | Owner's tagline "Track Progress"; story 1. Today, progress over time on one move has nowhere to live except overwriting Notes |
| 14 | Side (left / right / both) | no | Notes only | could | No story names it, but dancers almost always train sides separately. A notes prompt would cover it |
| 15 | Spin or static pole | no | Notes only | could | No story names it |
| 16 | Grip used | partly | Notes placeholder mentions grip | could | Covered by free notes |
| 17 | Hold time / reps | no | Notes only | could | Mood board card `06` shows "Held 4 seconds", but no story |
| 18 | Prerequisites / conditioning drills | no | Combos or Notes at a stretch | could | No story |
| 19 | Safety notes (spotter, crash mat) | no | Notes only | could | No story |
| 20 | Teacher / class / studio where learned | no | Studio exists on profile only | could | Story 5 is about instructors *seeing* students, not students recording teachers |
| 21 | Other names it goes by (AKA) | yes | Trick page · Also known as | could (for the move form) | Story 3. It lives on the trick, which is the right place |

**Summary.** The things the stories actually ask for (1–9) all have a place. The real gaps are dates (11, 12) and progress over time (13), and all three can be shown from data the app already stores (13 partly). Items 14–20 should **not** become new form fields in this run. At most, the Notes placeholder could prompt for them ("Side, grip, cues…"), which keeps Add move short.

---

## Tasks

| ID | Task | Persona | Success condition |
|---|---|---|---|
| T0 | **Sign in after class.** A returning dancer opens the app and logs in | Jo | Reaches Home signed in. Can tell at a glance this is her pole app and where to type. Help links are findable |
| T1 | **Log a brand-new move with only its name, right after class** | Jo | Starting from Home: the move exists with that name, and she sees it was saved. No other field has to be touched, and nothing she didn't choose is saved |
| T2 | **Log a move with entries, exits, a note and a difficulty** | Ari | One entry, one exit, a note and a chosen difficulty are saved on one move. She can tell each entry/exit was "taken" before pressing save |
| T3 | **Find a move I logged last month and update its status** | Ari | From Home: finds the move without remembering its exact name, changes In progress → Achieved, and can tell the change stuck |
| T4 | **Add a dictionary trick to my moves as Achieved** | Ari | From the Dictionary: the trick is in My moves, linked to the trick, with status Achieved |
| T5 | **Write today's session note with a clip** | Jo | A journal entry for today with text and a file is saved (and, ideally, findable from the move it was about) |
| T6 | **See what a student is working on** | Sam | From Community, reaches a student's moves and can see their goals/status |

---

## Walkthrough results

Taps count deliberate taps (typing and Enter keys aren't counted). Screens count distinct views, including the one you land on. I didn't save anything, so the final step of each task is counted but **not observed**.

| Task | Taps | Screens | Friction (as the dancer) |
|---|---|---|---|
| **T0** Sign in (`:8124`) | 3 (email, password, Log in); 1–2 with a password manager (the fields do ask the browser to autofill) | 2 (Login → Home) | The wordmark appears **twice**: a small one in the black top bar and a big one under it. On a phone that's wasted space and looks like a mistake. The fields are white boxes on a near-white page with **no placeholder**, so with tired eyes they're hard to see. No way to **show the password** I'm typing on a phone keyboard. The tagline is plain grey, not the italic tagline from the design. There's no star, no ice-blue fields, and nothing that looks like the Figma, so it feels like a different app from the one in the mood board. **Good:** the labels are above the fields, the Log in button is full-width and easy to hit, and "Create account · Forgot your password? · Need help?" are all there, although they're small and run together on one line. I didn't type or sign in, so error messages weren't tested. |
| **T1** Name only | 4: Moves tab → **+ New move** → tap Name → **Add move**. Alternative: Home **+ Add goal** → **+ New move** → Name → Add move (also 4, and it ticks Current goals) | 3–4 (Home → My moves → New move → back to My moves) | No way to start a new move from Home without detouring through "Add goal", and in the bottom bar "Moves" is just one of five icons. **"How hard is it for you?" already says Challenging**, so if I only type the name I save a rating I never gave. Nothing tells me only the name is needed: Status, difficulty, Entries and so on look just as required. The Name field didn't appear focused when the form opened (no cursor visible), so it's an extra tap. **Good:** Add move and Cancel stick to the bottom, so I don't have to scroll to save. *Not observed:* after saving, the code sends me back to **My moves**, where the collection tiles fill the first screen and push the list down. So I wouldn't actually see my new move without scrolling, only a brief "Move added." message. Cancel doesn't warn me if I've typed something. |
| **T2** Entries, exits, note, difficulty | ~8: Moves → New move → Name → difficulty dash → Entries → Exits → Notes → Add move, plus 2 Enter presses and 1–2 swipes | 3–4 | The form is about two phone screens long. Entries, Exits and Combos look like plain text boxes. Nothing says that **Enter (or a comma) turns what I typed into a chip**, or that I can add several. When the page first loads, the sticky Cancel/Add move bar sits on top of the Entries field. The difficulty dashes don't say "tap me" until you notice that the word changes. Status uses a 2 × 2 grid, so "Achieved" sits under "Not started" rather than at the end of a progression. *Not observed:* typing into the chip fields (I typed nothing). Whether a half-typed entry is kept on save: the README says yes. |
| **T3** Find last month's move, update status | 4: Moves → (2 swipes past collections) → search box → type → tap move → tap **Achieved**. If the move is already a Current goal: 1–2 taps on Home's dropdown | 3 (Home → My moves → move page) | **"Last month" is useless as a clue:** no date appears anywhere, not on the list, not on the move page. On My moves the **collection tiles ("New collection", "Current goals", "new") take the whole first screen**. The moves start about 1.3 screens down. The list shows difficulty and collection but **not status**, so I can't scan for "the ones still in progress". On the move page the status is easy to find, but a small **×** next to it hides the whole status bar, which is easy to hit by mistake with a thumb. *Not observed:* after tapping a status, the owner's rule is no toast, so I'd expect no sign it saved. The move page also has no "Achieved on …" line to confirm it. |
| **T4** Dictionary trick → My moves as Achieved | 5: Dictionary tab → search → **+** on the trick row → Achieved → Add move | 3 (Dictionary → New move pre-filled → back to Dictionary) | **Good:** the form opens with the name filled in and "In the dictionary as Figurehead". The **+** and **✓** on each row are bare icons, so I had to guess that ✓ means "already in my moves" and + means "add". The **floating journal button sat on top of a + button** ("Hello Boys" row). Difficulty is again pre-set to Challenging. Opening that form by pasting its address left the Home screen showing under a "New move" title until I came in from the Dictionary instead. That's an edge case, but it confused me. |
| **T5** Session note with a clip | 4: journal button → text box → camera → Add entry | 1 (drawer over the current page) | The journal is a **black round clipboard icon with no label**. I only knew what it was from the README. The drawer itself is clear: today's date, "What did you work on?", camera, Add entry. But entries **aren't connected to any move**, so a session note about Seahorse never appears on Seahorse's page. Typing and saving weren't tested. |
| **T6** Instructor sees a student's goals | not walked | n/a | I didn't walk this task (no student account to test against, and it isn't in the scope of the 3 detailed plans). Per the README it's Community → Members → a dancer → their moves. Logged here so the next run can test it. |

**Trick page vs. my move (seen in passing).** The dictionary's Seahorse page looks almost exactly like my own Seahorse page: same photo box, same "ENTRIES / EXITS / COMBOS" list. The trick page shows "—" in each, while mine shows "+ Add". I could only tell which was which from the bottom-bar highlight. The ↗, pencil and pink circle icons beside the trick's name say nothing about what they do.

---

## Top priorities

Ranked by how much each would help a dancer. The designer's three detailed plans should be **Login**, **Add move** and **My moves** (my recommendation for the third: see priority 3).

1. **Add move: name-first and honest** (T1, T2; checklist 1, 4, 5–8). Name at the top, already focused, and clearly the only thing needed ("Only the name is needed. Add the rest now or later."). **No difficulty chosen until I tap one.** Entries/exits/combos say how to add a chip. The optional sections are visually quieter (or folded) so the form doesn't feel like two screens of homework. After saving, show me the move I just logged, either on its own page or highlighted at the top of the list, so I *know* it saved. This is the deepest redesign, as the brief says.

2. **Login v2, to bring back the "this is my pole app" moment** (T0; brand). Form first on a phone: one wordmark (not two) with the magenta star, the italic tagline, ice-tint fields with labels above *and* placeholders, a full-width magenta pill "Log in" with an ink label, and the illustration reduced or dropped at 375 px. Keep Create account, Forgot password and Need help, but make them separate, readable tap targets. Consider a show-password eye. **Remember me:** the app already keeps a dancer signed in on this device, so a checkbox that changes nothing would mislead. Leave it out unless it really controls something.

3. **My moves as the third detailed plan: moves above the fold, with status and date** (T3, T1's landing page; checklist 3, 12; baseline H8 sev 3). This is where every new move lands after saving and where every "find and update" starts, yet today the collection tiles fill the first screen. Make the collections compact (a row or strip), put search and the move list above the fold at 375 px, and show each move's **status** and **last updated / achieved date** on its row. This screen maps directly onto the mood board's "Your move log" sample card (`06`): ink header, lilac highlight on the move in focus, bordered rows, a magenta "Log a move" primary button. So it's also the best place to prove the in-app look. (Runner-up: the move page, which the "details look the same everywhere" target already covers through the Add move plan.)

4. **Status changes I can trust, and dates that tell my progress** (T3, T4; checklist 3, 11, 12, 13). Show "Achieved on 30 Nov" on the move page and in lists from `achieved_at`, and "Updated …" from `updated_at`. No schema change is needed, and an achievement then becomes visible, celebratable progress (story 4). That date line also doubles as the "it saved" signal without breaking the owner's no-toast rule. Remove or relabel the **×** that hides the status bar. Lay the statuses out as one left-to-right progression where space allows.

5. **App-wide mood board restyle that stays legible, with labelled controls** (brand; T4, T5; baseline Norman 1/3/7). Apply the tokens (paper, ink, magenta for fills with an ink label, deep magenta for links and text, lilac/ice tints, lime only on ink) with **one magenta primary action per screen**, and keep the loud glam treatment for login, home greeting and achievements. Use the restyle to fix what dancers trip on: give the journal button a label or a fixed spot that never covers a control (it covers a dictionary **+** and peeks under the Add goal sheet), give icon-only **+ / ✓ / ↗ / book / pencil** controls words or clearer meanings, and make the dictionary trick page look visibly different from "my move" (for example, an ink "Dictionary" header strip versus the paper/lilac of my own move).
