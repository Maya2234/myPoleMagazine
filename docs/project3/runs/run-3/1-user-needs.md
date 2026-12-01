# Run 3 · User needs (user advocate)

Written 2026-11-30 for run 3. I read the brief (especially "Owner direction for run 3"), the README user stories, the run 1 user needs, the run 2 QA report (run 2 has no `5-evaluation.md`), and the owner's Home frame (`figma-models/owner/02-home.png` plus both close-ups).

**Which app I used.** The real app at `localhost:8123` is signed out, so I walked the **mock app at `http://localhost:8765`** (real code, fake in-memory data, already signed in) at a **375 × 812** viewport, plus one look at 1440 × 900 for Home. I typed nothing into any login form and saved nothing: I opened forms, sheets and dialogs and closed them again. So every "save" step below is **counted but not observed** (run 2 QA verified saving on the real app). Names and counts below are the mock's fake data. Both viewports were reset to desktop afterwards.

Scope for this run, as asked: (1) Home as the owner drew it, (2) the two new notepads, (3) inconsistent components across screens.

---

## Personas

Composites built from the README user stories. They aren't real people.

**1. Jo, hobbyist, logs after class** (stories 1, 2)
Two classes a week. Opens the app on her phone in the changing room, one-handed. On Home she wants to see "what am I working on" and nudge one goal to In progress. Her warm-up is whatever the teacher leads, so she'd use a Warm-up notepad only to remember **the one stretch that helped** or a tight spot ("left hamstring tight, go easy"). Conditioning for her is "3 sets of pole sits at home", which she forgets by Thursday.

**2. Ari, intermediate/advanced, trains 3-4 times a week** (stories 1, 2)
Runs her own warm-up alone at open practice (wrists, shoulders, splits prep) and follows a conditioning plan with **sets, reps and holds** ("Inverts 3 × 5", "Hollow hold 3 × 20 s", "Leg lifts 2 × 8 each side"). She updates the numbers every few weeks as she gets stronger. She orders her Current goals by what she's attacking next, so **reordering** matters to her. She trains both sides and knows her weak side.

**3. Sam, instructor** (stories 4, 5)
Leads warm-ups for her classes. She'd keep **two or three named warm-ups** ("Beginner 10 min", "Flexy class") and read from one during class with the phone propped on the floor. She cares that these notes stay private: a line about a student's injury must never show up in Community.

---

## 1. Home as the owner drew it

### What Home is for (from the dancer's side)
Home answers one question: **"what am I working on, and where is each one at?"** (story 1). Everything a dancer does there is one of four things:

| Need | Today (mock, 375 px) | In the owner's frame | Verdict |
|---|---|---|---|
| See my current goals, in my order | Yes. 4 cards, name first | Yes. Row cards with name, "Goal 01" under it | Keep. "Goal 01 / 02" is a counter, not information: the dancer already sees the order. A line that helps would be the move's last update ("Updated yesterday", which My moves already shows) |
| See and change each goal's **status** in place | Yes. A dropdown pill per card, 4 options (Not started, In progress, Achieved, Needs review); In progress is lilac, Not started grey, so I can scan which ones I've started | Yes, a lilac pill with ▼. **All three pills look identical** (all "Not started", all lilac) | Keep the pill, but **each status must look different within the palette**, otherwise Home loses the at-a-glance scan it has today. Keep all 4 options |
| See how hard each one is for me | Yes, as a **word chip** ("Tough", "Brutal") at the right | A **dash meter** in an ice box, no word, under a column called **LEVEL** | Two risks. (a) "Level" is the **community** scale's word (Beginner … Advanced) on the dictionary; the frame uses it for my **personal difficulty** (Easy … Brutal). The brief says the two scales never share wording, and I already mix them up (see section 3). Call the column "How hard" or "Difficulty", not "Level". (b) Dashes alone: 3 of 5 dashes doesn't say "Challenging". Keep the word reachable (visible on phone, or at least as the accessible name/tooltip) |
| **Reorder** goals | Yes, drag handle on each card ("drag or use the arrow keys" for keyboard) | Drag handle + lime "Drag to reorder" hint with × | Keep. The hint chip is useful **once**; once dismissed it should stay gone. I couldn't test dragging in the pane (not tested) |
| **Remove** a goal | Yes, × on each card (labelled "Remove … from current goals") | Ink × at the far right | Keep, but on a phone this × sits a thumb away from the status pill. Removing a goal must never delete the move, and it should be obvious that it only takes it off the list (not tested: I didn't remove anything) |
| **Add** a goal | "+ Add goal" under the list opens a sheet | "+ Add goal" at the top right of the panel | Good move: at the top it's visible without scrolling past the list. In the sheet, the **dictionary's 12 tricks come first and my own moves after them**, so adding a move I already logged means scrolling or searching (see T5) |
| Open a goal's details | Tap the name → my move page | Not shown | Keep: the name must stay a link |
| Greeting / me | "HI, MAYA.POLES" + avatar beside the title | Lilac sidebar: greeting, avatar, sticker, stat card, "You are my other me ♥" | Nice identity moment on desktop (run 1: identity matters). On a phone this sidebar would push goals below the fold: **goals must stay above the fold at 375 px**. Collapse it to the greeting line (and maybe the count) on phone |
| Stat card "ON YOUR LIST · 03 goals" | Not shown today | Yes | Harmless but it repeats the length of the list right next to it. If space is tight on phone, drop it. It would earn its place if it told me something new about progress (e.g. how many are Achieved), which ties to story 1. That's a **could**, not a must |
| Tip "Remember to practice both sides." | No | Yes, in the bottom bar | Good, real pole advice. Fine as static text |
| Journal + the two notepads | Journal is a floating black round button | Bottom bar: stretch (ice), dumbbell (lilac), journal (lime), **icons only** | See section 2. Icon-only is a problem: I can't tell that a stick figure means "warm-up" |

### What the frame drops or could break for a dancer
1. **Status colours** (above): today's at-a-glance scan of which goals are started.
2. **The difficulty word** (above), and the wording clash with the community "level".
3. **Window chrome that looks like buttons.** The header strip has minimise / maximise / close boxes. The brief says they're decoration, but to me a × box at the top-right of the screen means "close". On a phone I'd tap it and nothing would happen, or I'd be afraid to. On a phone, hide them or make them unmistakably ornamental; never a real-looking × next to real × buttons.
4. **Two bars at the bottom of a phone.** Today the phone has a 5-tab bar at the bottom. The frame adds a dark tool bar with three round buttons. Stacked, they'd take roughly 130-150 px of an 812 px screen and could push goals or form buttons (Add move's sticky Cancel / Add move) around. The designer needs to decide one bottom area for the phone. That's a layout question for them; my need is: **goals above the fold, the three tools one tap away, nothing covered.**
5. **Account/profile on phone.** The frame has "My profile" at the top right (desktop). Today the phone reaches Account through an unlabelled avatar in the tab bar. Keep it reachable on phone.
6. **"Needs review"** isn't visible in the frame. Keep it (dancers use it when a move they had has gone rusty).

---

## 2. Warm-up and Conditioning notepads

### How these differ from the journal (the most important thing to get right)
The journal is a **dated diary**: "what happened today" (the mock's own entries read like "Held Ayesha for 3 seconds… Shoulders sore."). The notepads are **standing plans I reuse**: "what I do every time, and my current numbers". I read them far more often than I edit them. If the notepads are just three more diaries, a dancer won't know which one to write in. The names, empty states and placeholders must make this difference obvious: **Journal = today's session. Warm-up = my routine. Conditioning = my strength plan and numbers.**

### What a dancer would write

| | Warm-up | Conditioning |
|---|---|---|
| Typical content | An ordered routine: "Wrist circles 10 each way", "Shoulder rolls", "Cat-cow × 8", "Lunge stretch 30 s each side", "Splits prep: 3 × 30 s, left side first". A note on what's tight today | Exercises with numbers: "Pole sits 3 × 20 s", "Inverts (spotted) 3 × 5", "Hollow hold 3 × 20 s", "Leg lifts 2 × 8 each side", "Band pull-aparts, red band". Progress: "was 3 × 3 in Oct". Pain/injury flags: "Left shoulder clicky, skip shoulder mounts" |
| Fields hidden in that text | exercise, hold time, reps, **side (L / R / each side)**, order | exercise, **sets × reps or hold seconds**, side, equipment/weight/band, progression |
| How often | **Read**: before every session (2-4× a week). **Edit**: when the routine changes, about monthly | **Read**: during each conditioning session (1-3× a week). **Edit**: right after, when a number goes up |
| Where / device | Phone, propped on the floor or a bag in the studio, read at arm's length while stretching. Sweaty or chalky hands | Phone at home or at the gym, glanced at between sets |
| Who sees it | Only me (instructor notes may mention students) | Only me (injury notes are health information) |

### What makes it quick right before or after class
- **One tap from anywhere** to open it, and it opens **showing what I already wrote**, not an empty "new entry" box. Reading is the main job.
- **Big, readable text** I can read from the floor. Line breaks I typed are kept, so one line = one exercise.
- **Editing is just typing**: tap into the note, change "3 × 3" to "3 × 5", and it saves. I must be able to tell it saved (a "Saved" line or "Updated today" is enough; no extra button to forget). The journal's "Add entry" button model is wrong here, because I'm changing a plan, not adding a diary entry.
- A **placeholder that shows the shape** ("Wrist circles · 10 each way / Lunge · 30 s each side…") so nobody has to invent a format.
- **When I last changed it** ("Updated 3 weeks ago"), so I know my conditioning numbers are current.
- Labelled buttons: "Warm-up" and "Conditioning" in words somewhere I can see them (the stretch icon alone doesn't say warm-up; a dumbbell could mean "workout log" or "weights").
- A clear **private** marker, like the journal, and a clear setup message until the owner runs the SQL (the brief requires this).

### Complete-documentation checklist for the two notepads
Priority rule from run 1: anything with no user story behind it is at most **could**. No README story names warm-up or conditioning; these come from the **owner's direction for run 3**, so I treat the owner's own list (routines, sets/reps, stretches, notes, private) as the requirement.

| # | What the dancer records / needs | Warm-up | Conditioning | Priority | Why |
|---|---|---|---|---|---|
| N1 | Free text, line breaks kept (routine, exercises, numbers, sides) | ✓ | ✓ | **must** | Owner direction: "routines, sets/reps, stretches, notes". Free text covers all of them without a form |
| N2 | Private to me, said on screen | ✓ | ✓ | **must** | Owner direction ("private, like the journal"); injury and student notes |
| N3 | Opens showing my saved content, one tap from any signed-in page | ✓ | ✓ | **must** | Reading before/during class is the main use |
| N4 | I can tell it saved | ✓ | ✓ | **must** | Run 1 finding: "I couldn't tell whether it saved" is the top trust problem |
| N5 | Setup hint until `notepads.sql` is run | ✓ | ✓ | **must** | Brief, item 5 |
| N6 | Placeholder showing the format (exercise · sets × reps / hold · side) | ✓ | ✓ | **should** | Makes sets/reps/sides quick without structured fields |
| N7 | "Last updated" date | ✓ | ✓ | **should** | Conditioning numbers go stale; Ari updates monthly |
| N8 | More than one named note per pad ("Beginner 10 min", "Flexy class") | ✓ | could | **should** for warm-up | Sam's use; one pad = one routine is limiting for instructors and for "class day" vs "home day". If it needs more schema, the designer marks it |
| N9 | Structured rows (exercise, sets, reps, hold, side as separate fields) | | | **could** | Real data, but free text with a good placeholder does the job; structured fields are features for their own sake at this stage |
| N10 | Tick-off while doing it (checklist) | | | **could** | Nice in session, no story |
| N11 | Built-in timer for holds | | | **could** (not now) | The phone already has one |
| N12 | Link a conditioning drill to the move it prepares (e.g. pole sits → Ayesha) | | | **could** | Run 1 checklist item 18 (prerequisites), no story |
| N13 | History of my numbers over time | | | **could** | The journal already holds dated progress; N7 covers "is it current" |

---

## 3. Inconsistent components that confuse a dancer today

All observed in the mock at 375 px. "Confuses me because…" is the dancer's view; the designer decides the fix.

| # | Component | What I saw, screen by screen | Why it confuses me |
|---|---|---|---|
| C1 | **Status picker** | Home: dropdown pill with chevron (lilac = In progress, grey = Not started). Move page and Add/Edit move: a **2 × 2 segmented grid** (Not started / In progress on top, Achieved / Needs review below). The Community view switch (Activity / Members) uses the **same grey segmented track** | Same data, two controls. And the segmented look means "status" on the move page but "which tab" on Community. The 2 × 2 grid also breaks the left-to-right progression (Achieved sits under Not started) |
| C2 | **Personal difficulty** | Home: grey word chip ("Tough"). My moves list: plain text in the subtitle ("Tough · Updated yesterday"). Add goal sheet: muted word under the name. Move page: **thin dashes + word**. Add/Edit move: **thick bars + word + Clear**. Frame: dashes in an ice box | Five looks for one value. I recognise "my difficulty" only by reading the word, so the meter never becomes a signal I can scan |
| C3 | **Community level vs my difficulty** | Dictionary list: level chips in **three styles** (magenta outline "Intermediate+", lilac fill "Intermediate", grey "Beginner") with no explanation of why they differ. Trick page: a section titled **"Difficulty"** that holds the *community* level. Frame: column "LEVEL" holds *my* difficulty | The words swap places: "Difficulty" means community on the trick page and mine on Add move ("How hard is it for you?"). I can't tell whose opinion I'm looking at |
| C4 | **"Add" buttons** | Add goal sheet: magenta-outlined circle +. Dictionary rows: grey filled circle +. Move page collections: small grey +. Trick page AKA: "+ Add" outlined pill. My moves: dashed "+ New collection" tile. Dictionary: "+ Contribute" outlined pill. Main actions: magenta pills "+ New move", "+ Add goal", "+ Add move" | Seven ways to say "add". I have to re-learn which round thing is tappable on each screen |
| C5 | **"Already added" state** | Add goal sheet: "✓ Added" in words. Dictionary: a lilac circle with ✓ and **no word** | On the dictionary I can't tell if ✓ means "in my moves", "achieved", or "tap to confirm" (run 1 found the same) |
| C6 | **× buttons** | Home card ×: removes the goal. Move page × next to the status grid: **hides the status bar**. Move page × on the photo box: **hides the photo box**. Sheet, dialog and journal ×: close. Chip × in the Entries dialog: deletes that entry | One glyph, four meanings, two of them destructive-looking. On the move page I'd expect the × by the status to remove the status, and I'm afraid to tap it |
| C7 | **Chips** | Move page entries/exits/combos: grey filled. Trick page: grey filled, with a count bubble and one lilac (the one I share). Entries dialog: white outlined with ×. Move page collections: white outlined. My moves list: small outlined | Can't tell which chips are tappable, which are tags, and which are editable |
| C8 | **Photo box** | Move page: grey solid box "Add photos or videos", with an ×. Trick page: lilac box with a **dashed magenta border**, no × | Same job, two looks; the trick one looks more "tap me" than mine does |
| C9 | **Edit affordance** | Move page: a pencil per section opens a dialog, and a separate pencil at the top opens the full form. Trick page: a pencil next to the name, beside an unlabeled ↗ and two unlabeled round heel icons. Journal: pencil per entry | The pencils are consistent in shape, but the trick page's icon row (↗, pencil, two heel circles) still says nothing about what each does (run 1 finding, still open) |
| C10 | **Dates** | Journal date field "11/30/2026"; journal entries "Fri, Nov 27"; Community "Nov 30, 2026"; My moves "Updated yesterday / Sat" | Minor, but three formats on adjacent screens |
| C11 | **Floating journal button covers controls** | At 375 px, first screen of the Dictionary: it sits over the **+ on the "Gemini" row**. On Account, scrolled so "Log out" is near the bottom: it covers the **right end of Log out** | Run 2 QA checked "scrolled to the bottom" only; mid-scroll it still covers things. The new bottom bar replaces this button, which should fix it, provided the bar never sits on top of content either |
| C12 | **Tab bar labels** | Moves / Dictionary / Home / Community have words; Account is an **unlabelled avatar**. Once, after I opened `#/account` by address, the **Community** tab stayed highlighted on the Account page (seen once, not re-tested; may be specific to typing the address) | I can't tell which tab I'm in if the highlight lies |

Things that **are** consistent and should stay: sheets and dialogs close with × in the head; magenta pill = the one main action; ice-tint inputs with labels above; Add move's "Only the name is needed" line and the "Press Enter or comma to add each one" hints (run 1 asks, now done).

---

## Tasks

| ID | Task | Persona | Success condition |
|---|---|---|---|
| T1 | **Log a brand-new move with only its name, right after class** | Jo | From Home: the move exists with that name, she sees it saved, and nothing she didn't choose is saved |
| T2 | **Log a move with entries, exits, a note and a difficulty** | Ari | All four are saved on one move; she can tell each entry/exit was taken before saving |
| T3 | **Find a move I logged last month and update its status** | Ari | From Home: finds it without the exact name, changes the status, can tell it stuck |
| T4 | **Change a goal's status from Home** | Jo | One goal goes Not started → In progress on Home, and the card visibly shows the new status |
| T5 | **Add one of my existing moves to Current goals** | Ari | From Home: the move appears as a goal card, in the list she expects |
| T6 | **Before class: read my warm-up routine** | Ari / Sam | From any page, the routine is on screen, readable at arm's length, in ≤ 1 tap |
| T7 | **After conditioning: update a number** ("Inverts 3 × 3" → "3 × 5") | Ari | The new number is saved in the conditioning note, she can tell it saved, ≤ 3 taps + typing |

---

## Walkthrough results

Mock app at 375 × 812. Taps count deliberate taps (not typing or Enter). Screens count distinct views including the one you land on. Nothing was saved, so the last step of each task is **counted, not observed**.

| Task | Taps | Screens | Friction (as the dancer) |
|---|---|---|---|
| **T1** Name only | 4: Moves → + New move → Name → Add move | 3 (Home → My moves → New move, then the saved move) | Much better than run 1: "Only the name is needed", "Required" on Name, difficulty "Not rated" with empty bars. Still no way to log a new move straight from Home except through + Add goal → + Add move (which also makes it a goal). The Name field didn't look focused when the form opened (no cursor seen), so that's a tap. With the new bottom bar on phone, check that Cancel / Add move still sit above everything |
| **T2** Entries, exits, note, difficulty | ~7: Moves → + New move → Name → difficulty bar → Entries → Exits → Notes → Add move, plus Enters and 1-2 swipes | 3 | Hints now say "Press Enter or comma to add each one", and Notes suggests "Side, grip, cues…". The difficulty bars on the form look nothing like the dashes on the move page or the chip on Home (C2), so I don't connect them. Not saved (not observed) |
| **T3** Find last month's move, update status | 3: Moves → tap move → tap status (search box if needed, + typing) | 3 (Home → My moves → move page) | Fixed since run 1: moves are above the fold, each row shows "Updated yesterday / Sat / Thu", and search covers entries and notes. Still: the list doesn't show **status**, so I can't scan for "still in progress". On the move page the status is a 2 × 2 grid while Home uses a dropdown (C1), and a × beside it hides the whole status bar (C6). Change not exercised |
| **T4** Goal status from Home | 2: status pill → option | 1 | Fast and in place. The pill colours (grey vs lilac) tell me which are started; **the frame's all-lilac pills would lose that**. On a phone the native picker covers the screen, which is fine. Not changed (not observed) |
| **T5** Add my existing move as a goal | 2 + scroll or search: + Add goal → (scroll past 12 dictionary tricks, or type) → + on my move | 1 sheet over Home | The sheet lists the **dictionary first** and "My moves (7)" below it, so my own moves are a long scroll down. Already-added moves say "✓ Added" here, but in the dictionary the same state is a bare ✓ circle (C5). The search placeholder is cut off ("Search the dictionary and your r…"). Not added (not observed) |
| **T6** Read my warm-up before class | Today: 1 (journal) + scrolling back through entries to find the day I wrote it | 1 drawer | **No place for it today.** The journal opens on an empty "What did you work on?" box with today's date; older entries are below, newest first, so a routine written once sinks out of sight. A dancer would end up retyping it or keeping it in another app. Target: 1 tap, routine visible immediately |
| **T7** Update a conditioning number | Today: 1 (journal) → text → Add entry = 3, but it creates a **new** dated entry; the old numbers stay in an older entry | 1 drawer | Same gap as T6: there's no single "current numbers" place. The journal's model (add a dated entry) is wrong for a plan I keep editing |

Reordering on Home (drag) was **not tested**: I couldn't drag reliably in the pane.

---

## Top priorities

Ranked by how much each helps a dancer.

1. **Warm-up and Conditioning open to what I saved, one tap from anywhere, with words on the buttons** (T6, T7; N1-N5). They're plans I read every session, not diaries: open on the content, big readable text, edit in place, show that it saved and when it was last updated, say "private". Label the bar buttons "Warm-up", "Conditioning", "Journal" (visible on phone, not just icons), and use placeholders that show the shape (exercise · sets × reps / hold · side).
2. **One status picker and one difficulty display, everywhere** (T3, T4; C1, C2). The same status component on Home, the move page and the form, with **each status a distinct look** in the palette (the frame's identical lilac pills would lose today's scan). The same difficulty meter everywhere, with the word available (visible or as its accessible name).
3. **Stop the words "level" and "difficulty" crossing over** (C3; frame's "LEVEL" column). Mine = "How hard" / Easy … Brutal; the community's = "Level" / Beginner … Advanced, on every screen including the Home column header and the trick page section. Give the community level one chip style, not three.
4. **One meaning per ×, one look per "add"** (C4, C5, C6, C7, and the frame's decorative window ×). × = close or remove-this-thing, never "hide this section"; the move page's status-bar × and photo-box × should go or become words. One add-button style, one "already added" style with a word. On phone, hide the header strip's fake minimise / maximise / close boxes so they're never mistaken for real buttons.
5. **Home on a phone keeps goals above the fold and nothing covered** (T4, T5; section 1 items 3-5; C11). Collapse the sidebar to the greeting (stat card optional), merge the tool bar and tab bar into one bottom area that never sits over content or Add move's buttons, keep Account reachable, and in the Add goal sheet show **my moves before the dictionary**.
