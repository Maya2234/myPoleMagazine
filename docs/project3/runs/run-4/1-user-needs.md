# Run 4 · User needs (user advocate)

Written 2026-12-02 for run 4. I read the brief (especially "Owner direction for run 4: optimise for Norman's 7 principles"), the README user stories, `Project_3.md` (completeness section), run 3's `1-user-needs.md`, `4-qa-report.md` and `5-evaluation.md` (there is no run 2 evaluation).

**Which app I used.** The owner is signed out of the real app on 8123, so I walked the **mock app at `http://localhost:8765`** (real code, fake in-memory data, already signed in) at **375 × 812**, plus a look at **1280 × 800** for the desktop tool bar. I loaded it once at the start, then moved only by links and hash changes so the mock's data didn't reset. I created two moves, `QA test name only` and `QA test full`. They existed only in the mock's memory and go away on its next reload. I also changed Fireman spin's status and difficulty, Jade split's status, and added Fireman spin as a goal, all on the mock only. Names and counts below are the mock's fake data. The viewport was reset to desktop afterwards.

**A mock limitation that affects this report** (also in run 3's QA report): on the mock, a move created through the form has no owner. It opens as "by this dancer" with "+ Save to my moves" and never shows in My moves or on Home. The same gap hides a dictionary trick added as a goal. So the last step of T1 and T2, and **which difficulty gets saved when a dictionary trick is added as a goal** (brief item 6), are **counted, not observed**.

**Focus of this run.** Norman's 7 principles. I looked for the moments a dancer gets confused: telling my move from a dictionary trick, telling Home from a collection, knowing which meters I can tap, finding how to change a move's dictionary link, knowing a status or difficulty change saved, and reaching the tools on desktop. Hover tooltips have deliberately been removed, so I judged every icon only by what it shows on screen.

---

## Personas

These are composites built from the README user stories, not real people.

**1. Jo, hobbyist, logs after class** (stories 1, 2). Jo takes two classes a week and logs on her phone in the changing room, one-handed. She thinks in two buckets: "moves I know or am learning" (mine) and "the official name for it" (the dictionary). She doesn't care how the app stores the link. She cares that she can tell at a glance which screen holds *her* notes and which is the *encyclopedia*. She changes a status once or twice a week and wants to be sure it stuck before she puts the phone away.

**2. Ari, intermediate/advanced, builds combos** (stories 1, 2). Ari trains 3-4 times a week, logs entries, exits and combos, and rates how hard each move is for her. Studios name things differently, so she sometimes files a move under the wrong dictionary trick and needs to fix the link. She often plans on a laptop at home, where she also opens Warm-up and Conditioning.

**3. Sam, instructor** (stories 4, 5, plus the dictionary and AKA stories). Sam uses the dictionary as the shared vocabulary for her classes and her own moves as private notes. She must never confuse "what the community says" (level, AKAs, the trick's name) with "what I said" (my difficulty, my notes), because she quotes the dictionary to students. She must also never rename or delete a dictionary trick by accident when she meant to edit her own move.

---

## Documentation checklist

I kept this lean on purpose: runs 1 and 3 covered completeness, and this run is about clarity. "Today" is what I saw on the mock at 375 px. The rule: an item with no user story behind it is at most **could**.

| # | What a dancer records about a move | Today | Where (screen) | Priority | Why (story) |
|---|---|---|---|---|---|
| D1 | Name | yes | Add move: Name, marked Required, with the caret already in the field | **must** | Story 2: a detail page per move |
| D2 | Status (Not started / In progress / Achieved / Needs review) | yes | Home row pill; move page pill; Add/Edit move | **must** | Story 1: group by achieved / in progress / goals |
| D3 | How hard it is **for me** (Easy … Brutal, or Not rated) | yes | Tappable on the move page and Add/Edit move; read-only on Home, My moves and the collection page | **must** | Story 1: categorise by personal difficulty |
| D4 | Entries, exits, combos | yes | Move page section card (+ or pencil per row); Add move | **must** | Story 2 |
| D5 | Notes (side, grip, cues) | yes | Move page Notes (pencil); Add move Notes | **must** | Story 2: "other important features" |
| D6 | Which dictionary trick it is, and changing that | partly | Move page: the book icon opens the trick, and changing the link needs a right-click or long-press on the book. Edit move has a visible "Change" | **must** | README: dancers "link moves to the corresponding pole dictionary entry" |
| D7 | That a change I made was kept | partly | Home: the row's subline flips to "Updated today". Move page: no sign at all | **must** | Story 1 relies on trusting the status (run 1's top trust problem) |
| D8 | Collections it's in | yes | Collection chips on My moves rows and on Add move | **should** | Story 1: group by personal category |
| D9 | Photos / videos | yes | Move page photo box; Add move Media | **should** | README "Photos and videos on a move" |
| D10 | Date first achieved | no | Stored (`achieved_at`) but not shown | **could** | No story names it (baseline list) |
| D11 | Side (L / R / both), static or spin, grip | partly | Free text in Notes (the placeholder suggests "Side, grip, cues") | **could** | Notes covers it; no story asks for separate fields |
| D12 | Teacher or class, safety notes, prerequisites | no | Notes only | **could** | No story |

---

## Tasks

| ID | Task | Persona | Success condition | Norman principle tested |
|---|---|---|---|---|
| T1 | **Log a brand-new move with only its name, right after class** | Jo | From Home, the move exists with that name, she can see it saved, and nothing she didn't choose was saved | Constraints, feedback |
| T2 | **Log a move with entries, exits, a note and a difficulty** | Ari | All four are on one move, and she could tell each entry or exit was taken before saving | Affordances (form meter), feedback |
| T3 | **Find a move I logged last month and update its status** (and its difficulty) | Ari | From Home, she finds it without the exact name, changes it, and can tell the change stuck | Feedback, affordances |
| T4 | **Change a goal's status from Home and know it saved** | Jo | One goal moves on, and the card visibly confirms it | Feedback, affordances (Home meter) |
| T5 | **Fix which dictionary trick a move is filed under** | Ari | From the move page, she finds the control without being told and changes the link | Discoverability, signifiers |
| T6 | **From a dictionary trick, get to my own notes on it and edit them, without touching the dictionary** | Sam | She ends up editing *her* move, and never opens Rename or Delete on the trick | Conceptual model, signifiers |
| T7 | **Open Warm-up on a laptop** | Ari | From Home at 1280 × 800, Warm-up opens in one tap without hunting | Discoverability (desktop) |

---

## Walkthrough results

Mock app, 375 × 812 (T7 at 1280 × 800). Taps are deliberate taps (typing, Enter and scrolls are listed separately). Screens are distinct views including the starting one.

| Task | Taps | Screens | Friction (as the dancer) |
|---|---|---|---|
| **T1** Name only | **3**: Moves → + New move → Add move (plus typing) | 4 (Home → My moves → New move → the move page) | **Better than run 3: the caret is already in Name.** I typed without tapping the field. "Only the name is needed", the Required asterisk and "Not rated" are all clear. Landing on the move page is my only sign it saved, which is enough. I still can't start a plain new move from Home (only through + Add goal, which also makes it a goal). On the mock the saved move opened as someone else's ("by this dancer"), so I **couldn't observe** how my own new move looks |
| **T2** Entries, exits, note, difficulty | **7**: Moves → + New move → 4th dash → Entries field → Exits field → Notes field → Add move (plus typing, 2 Enters, 2 scrolls) | 4 | Entries and exits became chips with their own × as soon as I pressed Enter, so I could see they were taken. Tapping a dash changed the word to "Tough" at once, which is good feedback. **But the form meter looks exactly like the read-only meter on Home**: I only tried tapping it because I was on a form. "Press Enter or comma to add each one" still appears three times. Under Collections, **"Current goals" is one of the chips**, so here Home's list looks like any other collection (see T6 notes). The saved move showed Tough, Front hook and Floor sit (mock, not mine) |
| **T3** Find last month's move, update status and difficulty | **5**: Moves → search box → Fireman spin → status pill → Needs review (plus typing "spin"). Difficulty: **+1** tap on a dash | 3 (Home → My moves → move page) | Search found it from "spin" ("MOVES 2 of 7"), and rows show "Updated 2 Nov", so "last month" is findable. The My moves rows don't show status, so I can't scan for what's still in progress. **On the move page both changes are silent.** The pill and the word redraw, but nothing says "saved". There is no "Updated" line on the move page, so the one cue Home has is missing here. I left and came back to check (via Edit → Cancel) before I believed it. **Three identical small × sit in a column on the left** (beside the meter, beside the status pill, and on the photo box). They mean "clear my difficulty", "hide the status on this move" and "hide the photo box". At thumb distance from the status pill, I was afraid the × next to it would delete the status. (The small × is the owner's standard, so this isn't a regression; it's simply what a dancer sees, with no tooltip to explain it) |
| **T4** Goal status from Home | **2**: status pill → In progress | 1 | Fast and in place. **The only sign it saved is the grey subline changing from "Updated Mon" to "Updated today"**: small muted text I noticed only because I was watching for it. **I also tapped a dash on Ayesha's Home meter and nothing happened.** It looks exactly like the move page meter that *does* respond, and nothing tells me it's display-only here |
| **T5** Fix the dictionary link | Visible route: **4**: pencil (Edit move) → "Change" → pick trick → Save changes (I opened Edit and saw "In the dictionary as Fireman spin / Change", but didn't complete the change). Hidden route: long-press or right-click on the book → "Dictionary link" sheet (select, "× Remove link", Save) | 2-3 | On the move page, **nothing in words says which trick this move is filed under or that it can be changed**. There's only a pink book icon after the name. Tapping it *leaves my move* and opens the trick page. The sheet that actually changes the link only opens with a right-click or long-press, which no dancer would try. A tap on the pencil at the top right does get there, but only if you guess that "edit the whole move" contains it |
| **T6** From a trick, reach my notes without touching the dictionary | **2**: ↗ → pencil on my move. What I'd tap first: the **pencil next to the trick name**, which is **"Rename Fireman spin" for the dictionary** | 3 (trick → my move → Edit) | **The trick page and my move page look almost the same**: the same window, the same Jersey title, the same lilac photo box and the same section card with Entries/Exits chips. On Ayesha, the trick page even lists *my* exits (Chopper, Shoulder mount). The only differences are the "/ Dictionary" strip, a level chip instead of my meter, and "You contributed it". Icons: **↗** reads as "open an outside link", but it means "See in my moves". The **pencil** renames the trick for everyone. The **round heel badges** at the top right have no word. At the bottom sits **"Delete trick"**, which a dancer could read as "delete my move". The trick page's vote section reads **"Your level for Fireman spin"** while my move asks "How hard is it for you?": both say "your", but one is my vote on the community scale. I didn't tap Rename or Delete |
| **T7** Warm-up on a laptop (1280 × 800) | **1 + a scroll** on Home; **1** elsewhere | 1 | On My moves and the move page, the tools are a column at the top right, visible at once. **On Home they're in a bottom bar under the goals**, below the fold with 4-5 goals, so I had to know to scroll. The tools live in two different places depending on the page |

### Other confusion I saw (not tied to one task)

| Where | What I saw | Why it confuses me | Norman |
|---|---|---|---|
| My moves → "Current goals" tile | It opens a page also titled "Current goals" (with the Moves tab lit, "+ Add moves", no status pills and no reordering). Home's "Current goals" has "+ Add goal", status pills and drag | Same name, two different screens that behave differently. Is it the same list? If I add on one, does it show on the other? (It does, but nothing says so.) Add move also offers "Current goals" as a collection chip | Conceptual model |
| Add-goal sheet | My moves come first now, as asked. But Fireman spin, Chopper and Butterfly appear **twice with an identical +**, once under My moves and once under Dictionary, with rows showing only the name. After each add, **the list jumped back to the top**, so I didn't see the pink check appear on the row I'd tapped | Two identical rows, and I can't tell whether the dictionary one makes a second copy (it didn't: it added my existing move). The jump hides the result of my tap | Conceptual model, feedback |
| Adding a dictionary trick as a goal | I added Gemini (not in my moves). On the mock it doesn't appear on Home (owner gap), so **I couldn't see what difficulty it got**. Run 3 notes it saves Challenging (3) | If true, the next time I open it, it says "Challenging" when I never rated it | Constraints (not observed) |
| Dictionary list | A pink check circle means "in my moves", and a + means "add". There are no words | It's guessable, but the same check means "already a goal" in the add-goal sheet | Signifiers (minor) |

---

## Top priorities

These are ranked by how much a dancer would feel the confusion, in Norman terms. Each is linked to a task or checklist item.

1. **Make the dictionary trick page unmistakably "the dictionary", and keep my edits off it** (T6, D6; conceptual model, signifiers). Today it's a near-twin of my move page, and its pencil renames the trick for everyone. A dancer needs to know at a glance "this is the shared encyclopedia, not my notes": a different look or label on the page itself (not just the strip), no personal-style photo box, and community facts first. Replace the icon row with words: "Open my move" instead of ↗, "Rename trick" kept apart from anything that looks like "edit", and a word for the heel badges. Call the vote "Community level: your vote", never "Your level", so it can't be mistaken for my own How hard.
2. **One "Current goals", and it's Home** (T2, other confusion; conceptual model). The same name currently covers Home, a collection tile on My moves, a separate collection page, and a chip on Add move. Either the tile and chip clearly say they *are* Home's list (and take me to Home), or they go. A dancer should never meet two different "Current goals" screens.
3. **Tell me a status or difficulty change saved, right where I made it** (T3, T4, D7; feedback). On the move page nothing changes except the value itself. On Home the only cue is small grey "Updated today" text. A quiet "Saved" tick beside the pill or meter for a second or two would do it, without a toast.
4. **Make the tappable meter look tappable, and the read-only one not** (T2, T3, T4, D3; affordances). The same ice-box dashes are a control on the move page and Add move, and a picture on Home and My moves. Give the editable one a visible cue (for example, a frame or "Tap to rate" while it's Not rated) and bigger hit areas. While you're there, give the three identical small × on the move page different visible meanings: "clear my rating" must not look like "hide this section".
5. **Show the dictionary link in words, with a visible way to change it** (T5, D6; discoverability, signifiers). On the move page, put something like "In the dictionary as Fireman spin · Change" (the wording Edit move already uses) where the lone book icon is now. The long-press can stay as a shortcut, but it can't be the only way in from the move page.

Next after these: **put the desktop tools in the same place on every page** (T7). On Home they're a bottom bar below the fold, and on other pages they're a column at the top right. Also **check the add-goal sheet's difficulty constraint on the real app** (brief item 6), which I couldn't observe on the mock.
