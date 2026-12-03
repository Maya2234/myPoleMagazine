# Run 4 · Design plan (designer)

Written 2026-12-02. Sources:
- the brief, especially "Owner direction for run 4 (2026-12-02): optimise for Norman's 7 principles" and the owner changes since run 3
- `runs/run-4/1-user-needs.md` (UA)
- `runs/run-3/5-evaluation.md` ("Findings for run 4") and `runs/run-3/4-qa-report.md`
- `runs/run-3/2-design-plan.md` (the component standard this plan builds on)
- `moodboard/tokens.md`, the owner's Home frame, and the tokens and classes in `css/style.css` and `js/app.js`

**Goal of the run:** raise Norman (run 3: 23 / 35) without lowering Nielsen (36 / 50). The work goes to the four weakest principles: conceptual model (2), affordances (3), signifiers (3) and feedback (3), plus discoverability on desktop and one constraint.

**Trace tags:** **NO-CM / AF / SI / FB / DI / CO / MA** = Norman conceptual model / affordances / signifiers / feedback / discoverability / constraints / mapping. **NH-n** = Nielsen heuristic n. **UA-Tn** = user-advocate task. **UA-Pn** = user-advocate top priority n. **EV-n** = run 3 evaluation finding n. **B** = brief. **OW** = owner decision already built.

**Scope (B "Scope" for run 4).** No new colours, fonts or graphics. Changes stay on the screens the owner named. They are grouped as:
- **A.** Shared pieces used by several screens: the two meters, the save stamp, × placement, the "mine / dictionary" identity, and the desktop tool column.
- **B.** Add move
- **C.** Move page
- **D.** Trick page
- **E.** One "Current goals": Home, My moves and the Add goal sheet

B to E are each small. Most of the build is in A, which they reuse.

**Suggested build order:** A1 and A2 (meters), A3 (save stamp), C (move page), B (Add move), E, D (trick page), A6 (tool column).

---

## 1. Visual language

Nothing new is introduced. Run 4 **reuses** the run 3 system (the owner's frame overrides the mood board) and adds **one meaning to each of the two tints** so the conceptual model can be seen.

**Feeling, in three words** (unchanged): retro-desktop, sticker-bright, tidy.

### 1.1 Palette (existing tokens; two new aliases)

| Token | Light | Dark | Run 4 meaning |
|---|---|---|---|
| `--accent-soft` / `--win-tint` | `#F4D0F2` lilac | lilac / `#2c2c2c` | **Mine.** My move, my goals, my vote. It already marks Home's sidebar, the active tab and the goal rows |
| `--ice` | `#D3F0FE` | `#D3F0FE` | **The dictionary.** It's shared and belongs to everyone. Used for the trick page strip (light), the "Dictionary entry" eyebrow and the book disc. It's already the meter box colour, and that stays |
| `--deep` | `#C2096F` | `#C2096F` | The goal bar (left edge) on Home rows and on the "Your move" card |
| `--accent-strong` | `#C2096F` | `#F4D0F2` | Links, the "Tap to rate" prompt, the ✓ in the save stamp |
| `--danger` | `#C2096F` | `#F4D0F2` | Inline "Not saved" text, always with "!" |
| `--win-border` | `#0F0E1A` | `#a8a8a8` | The outline of the **editable** meter |
| **`--dict-tint`** (new alias) | `#D3F0FE` (= `--ice`) | `#2c2c2c` (= dark `--win-tint`) | Window strip on Dictionary pages. In dark mode, large tinted areas stay neutral grey (B convention), so there the eyebrow chip carries the identity |
| **`--shadow-key`** (new) | `2px 2px 0 0 var(--win-shadow)` | same | The editable meter only (see conflict K4) |

No hex value is added. The palette check (`tools/check-palette.mjs`) only gains the pairs listed in 1.2.

### 1.2 Contrast: every text or shape pair this plan adds

Computed with the WCAG 2.x formula. Dark surface = `#1e1e1e`.

| Pair | Light | Dark | Where |
|---|---|---|---|
| `--on-tint` on `--ice` (eyebrow "DICTIONARY ENTRY") | 16.1 | 16.1 (the chip stays ice) | Trick page eyebrow |
| `--on-tint` on `--accent-soft` (eyebrow "MY MOVE", "✓ Current goal" chip) | 13.8 | 13.8 | Move page eyebrow |
| `--ink` on `--dict-tint` (strip text) | 16.1 | 11.8 (`#ececec` on `#2c2c2c`) | Dictionary strip |
| `--ink` on `--win-tint` ("Your move" card text) | 13.8 | 11.8 | Trick page card |
| `--accent-strong` on `--surface` ("Tap to rate", "Change", "Link") | 5.8 | 12.0 | Move page, Add move |
| `--ink` on `--surface` (save stamp "Saved", 12 px weight 600) | 18.7 | 14.1 | Move page, Home |
| `--muted` on `--surface` ("Saving…", "Logged by 3 dancers", the "Changes here…" line) | 5.5 | 7.0 | Several |
| `--danger` on `--surface` ("! Not saved. Try again.") | 5.8 | 12.0 | Move page, Home |
| Shape: `--accent-strong` ✓ on `--surface` | 5.8 | 12.0 | Save stamp (`--deep` would be 2.8 on dark `#1e1e1e`, so it isn't used for the ✓) |
| Shape: `--win-border` editable-meter outline on `--surface` | 18.7 | 7.0 | Editable meter |
| Shape: `--deep` goal bar on `--win-tint` | 4.3 on lilac | 2.4 on `#2c2c2c` | Decorative only. The card's words carry the meaning, so it's not required to pass |
| **Carry-over fix (EV-6):** Home greeting "HI, …" and the "04" count, `--deep` on lilac 4.25 | **weight 700 at 20 px** = large text, so 3:1 is enough and it passes | dark already passes | Accessibility blocker from run 3; a one-line change |

### 1.3 Type
Unchanged: Jersey 25 (`--font-head`) for h1 and h2, and IBM Plex Sans (`--sans`) for everything else. New text roles use existing sizes:

| Role | Spec |
|---|---|
| Eyebrow chip ("MY MOVE", "DICTIONARY ENTRY") | `.level-chip` shape: Plex 600 11 px caps, letter-spacing 0.06em, `--radius-inner`, height 24 px, padding 0 8 px, 14 px icon before |
| Row label ("STATUS", "HOW HARD FOR YOU") | Column-label style: Plex 600 11 px caps, `--muted`, on `--surface` (never on a tint; muted on lilac fails) |
| Save stamp | Plex 600 12 px `--ink` plus a 12 px ✓ in `--accent-strong`. "Saving…" is Plex 400 12 px `--muted` |
| Worded actions ("Change", "See in my moves", "Suggest", "Rename for everyone") | Existing `.btn-text` (14 px 600 `--accent-strong`, 44 px hit) or `.btn.secondary.btn-sm` |

### 1.4 Shape, depth and spacing
Unchanged tokens (`--radius-*`, `--sp-*`, `--shadow-win`). One rule is added, for affordance (NO-AF):

> **Raised means you can press it.** A control you can tap has an ink outline. The editable meter also has the 2 px "key" shadow (`--shadow-key`). A display has no outline and no shadow.

### 1.5 Imagery and icons
Only existing assets and inline icons: `bookIcon` (dictionary), `checkIcon` (✓), `crossIcon` (the owner's `.meter-x` ×), `plusIcon`, `pencilIcon` (now always with a word), `sparkle.svg`. **`arrowOutIcon` (↗) is no longer used on the trick page.** It reads as "opens an outside website" (UA-T6). No new graphics are needed.

---

## 2. Conflicts for the owner

Each row says what this plan builds in the meantime. Settled owner decisions aren't reopened: no hover tooltips, the `.meter-x` shape, no toasts for status, difficulty or goal adds, my moves first in the sheet, rows showing only the name, the pink check circle, Title Case names, and the shell sidebar.

| # | Owner rule or frame | Why it pulls against Norman | Built in the meantime |
|---|---|---|---|
| K1 | Every page window has the **lilac** strip (frame, run 3 standard) | The trick page and the move page look like twins (EV-1, UA-P1; NO-CM) | **Dictionary pages (the list and the trick page) get an ice strip** (`--dict-tint`) in light mode. In dark mode the strip stays neutral grey (B convention), and the ice eyebrow chip carries the identity. Every other page stays lilac. To undo: one token |
| K2 | The owner removed the words "Clear" and "Hide" next to the × (2026-12-01). The × is the standard `.meter-x` | Three identical × in one column mean three different things (UA-T3; NO-SI, NO-MA) | **The meaning comes from placement only, with no new words** (A4): *clear a value* = the × sits right after the value's word, like a chip's ×; *hide a section* = the × sits at the section's top-right corner, like a window's close. The shape stays `.meter-x`. **If placement isn't enough in the owner's eyes**, the fallback is a word after the × ("× Hide"), which the owner would need to approve |
| K3 | Frame: on Home the tools are a **bottom bar** with the tip; on other pages they're a right-hand column (owner, 2026-12-01) | Two places, and on Home the bar is below the fold at 1280 × 800 (UA-T7, EV-9; NO-DI) | **At ≥ 960 px the right-hand column is on every page, Home and My profile included.** The tip "Remember to practice both sides." moves to the foot of the column. Phones are unchanged (fixed bottom bar). From 701 to 959 px the phone's fixed bottom bar is used, so the tools are never below the fold |
| K4 | Run 3 depth rule: "only windows cast the hard shadow" | The editable meter needs to look pressable (EV-2; NO-AF) | The editable meter gets a 1 px ink outline **and** a 2 px hard key shadow. If the owner prefers, the outline alone (no shadow) is the fallback |
| K5 | "Current goals" is stored as a collection, and was shown as a tile and a chip like any other | One name, two screens (EV-1, UA-P2; NO-CM) | **It's shown only as Home's list.** No tile on My moves; its collection URL opens Home. In pickers it's a separate "Add to Current goals" check row, not a collection chip. On a move it's the chip "✓ Current goal", which links to Home. Storage doesn't change |
| K6 | "No toast after a status change, a difficulty change or adding to goals." Failures still show the error toast today | A success shown inline and a failure shown as a toast are two different feedback channels for one action | Success **and** failure for these two controls are shown inline in the save stamp (A3). Other actions keep the error toast. Low risk, so flagged only |
| K7 | Move page: a long-press or right-click on the book changes the link (an owner feature) | It's hidden (EV-4, UA-T5; NO-DI) | The book after the title goes. A worded line "In the dictionary as … · Change" replaces it (C). Long-press needs something to press, so **the shortcut goes with the book**. Change is one tap now, so nothing is lost |
| K8 | Run 3 kept `difficulty: 3` when a dictionary trick is added as a goal (owner ruling: "don't change the sheet") | It saves a rating the dancer never chose (EV "what the scores don't see"; NO-CO, NH-5). The owner's run 4 direction item 6 now asks for the fix | The sheet and "Save to my moves" save **no rating** (`null`). **Owner action:** `supabase/difficulty-optional.sql` (from run 1) must be run, or the store's fallback still writes 3. This isn't a new schema |

---

## 3. Shared pieces (A)

### A1. Read-only meter: a picture, not a control (NO-AF; EV-2, UA-T4)
- **Where:** Home goal rows, My moves rows, collection pages, member profiles, another dancer's move page, the trick page's "Your move" card.
- **Look:** exactly today's `.meter` (flat ice box, paper and magenta dashes, word beside or under it). **No outline, no shadow, no hover change, `cursor: default`.** `role="img"` with the existing label. Not focusable.
- An unrated display reads **"Not rated"** (`--muted`), as now.
- Nothing about it changes, except that it now differs visibly from A2.

### A2. Editable meter: looks pressable, with big targets (NO-AF, NO-SI; EV-2, UA-T2/T3)
- **Where:** your own move page (`diffPicker`) and Add / Edit move (`.meter-pick` with radios). **One look for both**: Add move moves onto the same component, so it no longer uses the old `.diff-pick` bars (finishes QA B3).
- **Label (visible):** "How hard is it for you?" on Add move (existing legend). On the move page it's the row label "HOW HARD FOR YOU" (C).
- **Box:** the ice box with a **1 px `--win-border` outline**, `--radius-inner` and `--shadow-key`.
- **Hit targets:** each of the five dashes is a target **44 × 44 px** (today 22 × 44). The visible dash is 30 × 8 px, radius 3. Box width = 5 × 44 + 2 × 4 padding = **228 px**, height 44 px.
  - At 320 px the page window body is about 259 px wide, so it fits.
- **The word** goes after the box. If the row is too narrow (under about 360 px of free width, which includes every phone), the word **and its clear-×** wrap together onto the line under the box, left-aligned. On desktop they sit to the right. The word and its × are one unit (`.meter-value`), so they never split.
- **States:**

| State | Look | Word |
|---|---|---|
| Empty (not rated) | All five dashes paper, outline and key shadow | **"Tap to rate"** in `--accent-strong` (replaces "Not rated" on editable meters only, so the invitation is visible: UA-P4). No clear-× |
| Filled | Dashes 1…n magenta | The level word (`--ink`) followed by the clear-× (A4) |
| Hover (pointer only) | Dashes up to the pointer get a 1 px `--deep` inner edge (existing) | unchanged |
| Pressed | That dash target `translate(1px, 1px)` and the box loses its key shadow while pressed (the retro key press) | — |
| Focus | 2 px `--focus` ring round the box (existing `:focus-within`). Arrow keys move the value (radios), or Tab between dash buttons on the move page | — |
| Saving (move page) | Look changes at once. The row's save stamp shows "Saving…" (A3) | new word |
| Error (move page) | It returns to the saved value. The stamp shows "! Not saved. Try again." | old word |
| Disabled | Not used (a dancer can always rate their own move) | — |

- **Accessible names (unchanged):** the group is "How hard is it for you?" and each dash is "Easy, 1 of 5" … "Brutal, 5 of 5". The clear-× is "Clear how hard it is (Tough)".
- **Dark mode:** outline `#a8a8a8` and key shadow `#3a3a3a` on `#1e1e1e`. The box stays ice, so the dashes keep their contrast.

### A3. Save stamp: quiet inline feedback, no toast (NO-FB, NH-1; EV-7, UA-P3, UA-T3/T4)
- **Component** `.save-stamp`, one per control that saves on its own: the status pill and the editable meter on the move page, and each goal row's status on Home. It's a `<span role="status" aria-live="polite">` with fixed height (16 px) and reserved width, so nothing jumps.
- **Sequence:**

| Moment | Text |
|---|---|
| Idle | empty (on Home: the row's normal subline "Updated Mon") |
| Request sent | "Saving…" (`--muted`) |
| Server confirmed | ✓ **"Saved"** (✓ in `--accent-strong`, "Saved" in `--ink` 600). It stays for **2.5 s**, then fades out over 300 ms. On Home the subline then reads "Updated today" |
| Failed | "**!** Not saved. Try again." in `--danger`. The control returns to the saved value. The message stays until the next change or a navigation, and it's announced |

- **Reduced motion:** no fade; the text just goes.
- **Survives the redraw:** today `wireStatusSelects()` and the meter call `route({ keepScroll: true })` after saving, which redraws the page. The developer keeps a small module-level record `{ moveId, field, state, until }` and renders the stamp from it on the redraw, so "Saved" isn't wiped by the redraw that confirms it.
- **No toast** for success or failure of these two controls (K6).

### A4. The × by placement: two meanings, two places, one shape (NO-SI, NO-MA; UA-T3, UA-P4; K2)
The shape is always the owner's `.meter-x` (24 px visible, a 44 px hit area via `::after`, `--muted` glyph). **Only where it sits changes:**

| Meaning | Placement rule | Instances |
|---|---|---|
| **Clear this value** | **Inline, right after the value's word, inside one unit** (`.meter-value`: word + ×), the way a tag chip carries its own ×. Hidden when there's no value | Editable meter (move page, Add / Edit move) |
| **Hide this section on this page** | **At the top-right corner of the section it hides**, the way a window or sheet is closed from its corner. Never beside a control's value | Photo box (already top-right, keep it). **Status:** the × moves from beside the pill to the **right end of the STATUS row label line** (C), at least 120 px from the pill on a 375 px screen and never on the pill's line |
| Remove an item from a list | Row end (Home goal ×, tag-chip ×). Unchanged | Home, tag inputs |

- Accessible names say the action: "Clear how hard it is (Tough)", "Hide the status on this page", "Hide the photo box on this page".
- Hide stays reversible exactly as now: the hidden section comes back as a "+" row in the move's detail list ("Status", "Photos & videos"), and Edit move's "Show again" check rows.
- On touch screens every × is always visible. With a pointer, the clear-× keeps its current reveal on hover or focus, because the owner built it that way.

### A5. Identity: "mine" and "the dictionary" at a glance (NO-CM; EV-1, UA-P1, UA-T6)
- **Eyebrow chip** above the h1 (the `.level-chip` shape from run 3 §3.8; see 1.3):
  - Your own move page, Add move, Edit move: **"MY MOVE"**, on `--accent-soft`, with a 14 px `@` glyph (the same @ that marks My profile, so it reads as "me").
  - Another dancer's move: **"{USERNAME}'S MOVE"** on `--surface` with a 1 px `--win-border` edge. This replaces the "by …" line; the username is the link.
  - Trick page: **"DICTIONARY ENTRY"** on `--ice` with `bookIcon`.
  - The chip itself is plain text and not focusable.
- **Strip:** Dictionary list and trick page use `--dict-tint` for the page window strip (body class `on-dict`, set by the router for `#/dictionary*`). Other pages keep lilac (K1).
- **Mine inside the dictionary:** on the trick page, the dancer's own link to the trick is one lilac card with the `--deep` left bar (the Home goal-row language): the "Your move" card (D). It's the only lilac block on the trick page.

### A6. Desktop tool column in one place on every page (NO-DI; EV-9, UA-T7; K3)
- **≥ 960 px:** every signed-in page, including **Home** and **My profile / Account / Settings**, uses today's `side-tools` layout: the vertical ink column at the right, `position: sticky; top: 24px`, starting level with the top of the page window.
  - Home: the grid gains the third column (104 px at ≥ 1440, 96 px at 960–1439). The goals window narrows by that much. The meter, the pill and the name keep their sizes, and the name wraps if needed.
  - My profile: the column is added after the page (no sidebar there). Keep the same right-edge x-position as other pages, so the column doesn't move when you switch tabs.
  - **Tip:** "Remember to practice both sides." sits at the foot of the column, Plex 400 12 px `--bar-tip`, centred, wrapping to about 4 lines in the 104 px column (13.8:1 on ink).
  - Height check at 1280 × 800: the column top is at about 187 px. Its contents are padding 20, then 3 tools × (56 disc + 6 + 16 label), then 2 gaps × 18, then tip about 70 and padding 16: about 376 px. It ends at about 563 px, so it's fully visible with no scroll. At 1024 × 768 it ends at about 550 px.
- **701–959 px:** use the phone rules (the fixed bottom bar, the body as scroll container, `--bar-space`). Today this range puts the bar in the page flow, below the fold.
- **≤ 700 px:** unchanged.
- Hidden on Add / Edit move and while a dialog is open (unchanged). It never covers a control: it's a grid column, not an overlay.

---

## 4. Screen plan B: Add move

**Purpose:** log a move right after class, with only the name required. **Primary action:** "Add move" (the sticky form bar, within thumb reach).

Run 4 only touches the parts tied to the Norman findings. Everything else stays as built (name focused on open, Required asterisk, "Not rated" start, discard confirm, form bar).

### 4.1 Layout at 375 px, top to bottom (changes in bold)
1. Page bar: back ("Cancel" label for screen readers).
2. Eyebrow chip **"MY MOVE"** (A5), then h1 "New move" / "Edit move". The lede "Only the name is needed. Add the rest now or later."
3. **Card "The move":**
   - Name (Required, caret already in it).
   - Dictionary line, unchanged: book · "In the dictionary as **Fireman Spin**" · "Change", or "Not in the dictionary" · "Link". It's the same `.dict-line` component the move page now uses (C).
   - Status pill (label "Status", default "Not started").
   - **New check row (`.check-row`): "Add to Current goals on Home".** Unchecked by default. **Checked** when the form was opened from the Add goal sheet (`cat` = the goals collection id). On Edit move it's checked if the move is a goal. It replaces the "Current goals" chip in Collections (K5; NO-CM). 44 px tall.
   - "How hard is it for you?" with the **editable meter (A2)**: "Tap to rate" until a dash is tapped. The clear-× sits after the word.
4. "Details · optional" card: Entries, Exits, Combos, Notes.
   - **The hint "Press Enter or comma to add each one." appears once**, under the "Details · optional" heading, instead of under each of the three fields (EV-3; NH-8). Each tag input's `aria-describedby` points to that one line.
5. "Collections & media · optional" card: collection chips **without "Current goals"** (K5), "+ New", photos and videos.
6. Edit only: "Delete move" (unchanged).
7. Sticky form bar: Cancel · **Add move** / Save changes.

**Desktop (≥ 960):** same single column inside the page window (max width 720 px). The meter's word sits to the right of the box. No tool column on forms (unchanged).

### 4.2 Components and states

| Component | Empty | Filled | Focus | Error | Loading | Disabled |
|---|---|---|---|---|---|---|
| Name | Placeholder "e.g. Fireman spin" | Text | Ink edge plus ring | "Give the move a name." under the field, and focus moves there (existing) | — | — |
| Goal check row | Unchecked box, label | ✓ in the box | Ring round the box | — | — | — |
| Editable meter | "Tap to rate", no × | Word plus clear-× | Ring round the box | — | — | — |
| Tag inputs | Placeholder per field | Chips with × | Ring | — | — | — |
| Add move | — | — | Ring | Save error line above the bar (existing) | "Adding…", disabled until the save ends (no double save) | — |

### 4.3 Copy
- "Add to Current goals on Home"
- "How hard is it for you?" · "Tap to rate"
- "Press Enter or comma to add each one." (once)
- Everything else unchanged.

### 4.4 Removed or moved, and why
- The "Current goals" collection chip → the separate check row. A goal isn't a collection: it's Home's list (NO-CM; K5, UA-P2).
- The three repeated hints → one (NH-8; EV-3).
- The old `.diff-pick` bars → the shared editable meter (NH-4; NO-AF; QA B3).

### 4.5 Acceptance criteria: Add move
- **AM-1:** At 375 × 812, typing only a name and tapping Add move saves one move and opens its page. There the meter reads "Tap to rate" (no rating), the status is Not started, and the move is **not** on Home.
- **AM-2:** On Add move, the "How hard" meter has an ink outline, and each of its five dashes is a tap target of at least 44 × 44 px. Tapping the 4th shows "Tough" with a × right after it, and that × returns it to "Tap to rate". At 320 px nothing clips or scrolls sideways (light and dark).
- **AM-3:** The Collections chips don't include "Current goals". Ticking "Add to Current goals on Home" and saving puts the move on Home. Opening New move from the Add goal sheet shows the box already ticked.

---

## 5. Screen plan C: the move page (your own move)

**Purpose:** see and update **my** notes on one move. **Primary actions:** change status, rate how hard it is, and edit a detail, all in place.

### 5.1 Layout at 375 px, top to bottom
1. **Page bar:** Back (44 × 44) on the left. On the right, **"Edit move"**: a secondary small button with the pencil and the word. It replaces the lone pencil (NO-SI; UA-T5).
2. **Eyebrow line:** chip "MY MOVE" (A5) and, if the move is a goal, the chip **"✓ Current goal"**. That chip is the selected-chip style (lilac, `--deep` edge, ✓), is a link to Home (`#/`), and has a 44 px hit area (K5).
3. **h1** the move name (Jersey). **No book icon after it** (K7).
4. **Dictionary line (`.dict-line`, shared with Add move), 44 px tall:**
   - Linked: `bookIcon` on a 24 px ice disc · "In the dictionary as **Fireman Spin**". The trick name is a link to the trick page, underlined so it reads as a link. Then the text button **"Change"** (44 px hit), which opens the existing "Dictionary link" sheet (`moveFieldDialog(move, 'dict')`) in one tap.
   - Not linked: book disc · "Not in the dictionary" (`--muted`) · **"Link"** (opens the same sheet).
   - The line wraps under the book at 320 px. "Change" stays on the same line as the end of the name when it fits; otherwise it goes on the next line, left-aligned.
5. **Status row** (top border `--line` 1 px, padding 12 px 0):
   - Line 1: label **"STATUS"** · the save stamp (A3) · and at the far right the **hide-× (A4)**.
   - Line 2: the status pill (44 px tall, existing component).
6. **How-hard row** (same structure):
   - Line 1: label **"HOW HARD FOR YOU"** · the save stamp. No × on this line.
   - Line 2: the **editable meter (A2)**. On a phone the word and its clear-× wrap under the box.
7. **Photo box** (existing). Its hide-× stays at the top-right corner (A4). The empty box stays wordless (camera plus +), as the owner chose.
8. Detail list: Entries, Exits, Combos, Notes, plus any hidden sections shown as "+" rows (unchanged).
9. Collections chips, **without "Current goals"** (its chip moved to item 2). The + still opens the Collections sheet. In that sheet "Current goals" is the separate check row "Add to Current goals on Home" at the top, as on Add move.

**Desktop (≥ 960):** same order in the page window. Rows 5 and 6 sit side by side as two columns, each with its label line over its control, so status and how-hard read as a pair. The hide-× stays at the right end of the Status label line. The tool column is at the right (A6).

**Someone else's move:**
- eyebrow "{USERNAME}'S MOVE"
- the same dictionary line, without Change
- the **read-only** meter (A1) labelled "HOW HARD FOR THEM"
- no status row
- the primary "+ Save to my moves" button in the page bar (unchanged)

### 5.2 Components and states

| Component | Empty | Filled | Focus | Error | Loading | Disabled |
|---|---|---|---|---|---|---|
| Dictionary line | "Not in the dictionary" · Link | "In the dictionary as X" · Change | Rings on the trick link and on Change | Sheet save fails: the existing error toast (not a status/difficulty save) | — | — |
| Status pill | — | One of the 4 looks | Ring | Stamp "! Not saved. Try again.", pill reverts | Stamp "Saving…", `aria-busy` | — |
| Editable meter | "Tap to rate" | Word plus clear-× | Ring round the box | Stamp error, reverts | Stamp "Saving…" | — |
| Hide-× (status) | — | Shown | Ring | — | — | — |
| "✓ Current goal" chip | Not shown when not a goal | Shown, links to Home | Ring | — | — | — |
| Edit move | — | — | Ring | — | — | — |

### 5.3 Copy
- "Edit move" · "MY MOVE" · "✓ Current goal"
- "In the dictionary as {trick}" · "Change" / "Not in the dictionary" · "Link"
- "STATUS" · "HOW HARD FOR YOU" (another dancer's move: "HOW HARD FOR THEM") · "Tap to rate"
- Stamp: "Saving…" · "Saved" · "! Not saved. Try again."
- Accessible names: "Hide the status on this page", "Clear how hard it is ({word})", "Change the dictionary trick for {move}"

### 5.4 Removed or moved, and why
- The book icon after the title, its long-press and its right-click → the worded dictionary line with Change (NO-DI, NO-SI; EV-4, UA-T5, UA-P5; K7).
- The lone pencil → "Edit move" with a word (NO-SI; no tooltips, OW).
- The status hide-× moves from beside the pill to the corner of its row (NO-MA; UA-T3; K2).
- The "Current goals" collection chip → the "✓ Current goal" link chip (NO-CM; K5).

### 5.5 Acceptance criteria: move page
- **MP-1:** On your own linked move, the page shows "In the dictionary as {trick}" under the name, with a visible "Change". One tap on Change opens the Dictionary link sheet. Picking another trick and saving updates the line. An unlinked move shows "Not in the dictionary" with "Link". There's no book icon after the name.
- **MP-2:** Changing the status, and separately tapping a dash, shows "Saving…" then "✓ Saved" on that row's label line within 2 s. "Saved" disappears after about 3 s, there's no toast, and the change is still there after a reload. With the network off, the control returns to its old value and the row says "! Not saved. Try again."
- **MP-3:** Your own move's meter has an ink outline and reads "Tap to rate" when unrated. On Home, My moves and another dancer's move page the meter has no outline, says "Not rated" when unrated, and tapping a dash does nothing.
- **MP-4:** At 375 px the × that clears the rating sits directly after the rating word. The × that hides the status sits at the right end of the "STATUS" label line, not on the pill's line. The photo box × sits in the box's top-right corner. After hiding the status, it comes back from the "+ Status" row.
- **MP-5:** The page shows "MY MOVE" above the name, and "✓ Current goal" when the move is on Home (a tap opens Home). At 320 px and in dark mode nothing clips and nothing scrolls sideways.

---

## 6. Screen plan D: the trick page (the dictionary)

**Purpose:** read **the shared dictionary entry** for a trick (its names, community level and what dancers log with it) and get to **my own move** for it. **Primary action:** "See in my moves" (or "+ Add to my moves").

The page is reordered so that **community facts come first**, the personal bridge is one clearly-marked card, and the actions that change the dictionary for everyone sit apart at the bottom under a heading (NO-CM; EV-1, UA-P1, UA-T6).

### 6.1 Layout at 375 px, top to bottom
1. **Page bar:** Back to Dictionary.
2. **Window strip** in `--dict-tint` (ice in light mode; K1). The strip text reads "myPoleMagazine / Dictionary" as now.
3. **Eyebrow** "DICTIONARY ENTRY" (ice, book) (A5). If pending: the existing "Pending review" tag beside it.
4. **h1** the trick name. **No icons after it**: the ↗, + and pencil all go (NO-SI).
5. **Community line** (`--muted` 14 px, wraps): community level chip (`.level-chip`, e.g. "INTERMEDIATE", or "Unrated") · **"Logged by 3 dancers"** in words. The avatars (up to 5) follow on the next line. Each avatar is 32 px, **not overlapping**, with a 44 px hit area, and links to that dancer. "+N" opens the existing list on tap. "You contributed it" stays as a muted line when true.
6. **Also known as** (existing chips and "+").
7. **"Your move" card** (A5: `--win-tint` fill, `--deep` 4 px left bar, `--radius-card`, padding 12 16 px, 1 px `--win-border`):
   - Linked: title "**Your move**" (Plex 600 14 px), then "You log it as **{my move's name}**" with my read-only mini meter (A1) and status word in `--ink` 13 px. Then a secondary button **"See in my moves"** (44 px tall, full width on a phone). It opens my move page.
   - Not linked: "**Not in your moves yet**", then a primary button **"+ Add to my moves"**. It opens New move with the trick pre-filled (existing `?entry=`).
   - This is the only place on the page that is "mine". Everything else is the dictionary's.
8. **"What dancers log"** (h2, Plex 600 16 px), with one line under it in `--muted` 13 px: "Entries, exits and combos from every dancer who logs {trick}." This explains why my own exits show up here (UA-T6). Then Entries / Exits / Combos rows with count chips (existing). For a member, an empty row or a row's edit control is the text button **"Suggest"** (44 px), which replaces the + and pencil. Admins see "—" when empty (unchanged).
9. **Photos & videos from dancers** (h2, same style). With media: the existing stage and thumbnails. **Empty:** no large lilac stage. A compact row instead: camera icon · "No photos or videos yet" (`--muted`) · a secondary small button "+ Add". The big empty stage made this page look like my move page (EV-1).
10. **Community level** (the existing fold, open). Retitle the summary from "Level" to **"Community level"**. On the row you voted for, the visible tag **"Your vote"** is shown, and the sr-only legend changes from "Your level for …" to **"Your vote for the community level of {trick}"**. Intro line under the summary (`--muted` 13 px): "Tap the level most dancers would need for it." There's no "Your level" wording anywhere, so it can't be mixed up with "How hard for you" (B: the two scales never share wording).
11. **Dictionary changes** (new closing section, separated by a 1 px `--line` rule and 24 px of space):
    - h2 **"Change the dictionary entry"** (admin) / **"Suggest a change"** (member).
    - One line in `--muted` 13 px: **"Changes here are seen by every dancer."**
    - Member: text button **"Suggest a new name"** (it opens the existing request dialog for `name`).
    - Admin: text button **"Rename for everyone"**, and on its own line below, 16 px apart, the danger text button **"Delete trick from the dictionary"** with the existing confirm ("Delete “X” from the dictionary?" / "Members who log it keep their move…" / Keep it · Delete trick).
    - This replaces the pencil beside the title and the lone "Delete trick" at the foot (NO-SI, NO-CM; UA-P1).

**Desktop (≥ 960):** same order inside the page window. Items 5–7 sit in two columns: community line and Also known as on the left, the "Your move" card on the right (min 280 px), so the card is visible without scrolling at 1280 × 800. The tool column is at the right (A6).

### 6.2 Components and states

| Component | Empty | Filled | Focus | Error | Loading | Disabled |
|---|---|---|---|---|---|---|
| Your move card | "Not in your moves yet" + Add | "You log it as X" + See in my moves | Ring on the button | — | Render the page once both the trick and my moves have loaded (as now), so there's no flash of the wrong state | — |
| Community line | "Unrated" · no "Logged by" line when 0 | Level chip · "Logged by N dancers" · avatars | Ring per avatar | — | — | — |
| What dancers log rows | "Suggest" (member) / "—" (admin) | Count chips · "Suggest" | Ring | Parts fail: the existing muted note | — | — |
| Photos row | Compact empty row + Add | Stage + thumbs | Ring | Media not set up: the existing setup note | Upload states (existing) | — |
| Community level | "Unrated · 1 of 3 votes" | Bars and %, "Your vote" tag | Ring on the radios | Vote fails: the existing toast (not a personal status/difficulty save) | — | "Levels open once this trick is approved." (existing) |
| Dictionary changes | — | Buttons per role | Ring | — | — | — |

### 6.3 Copy
- "DICTIONARY ENTRY" · "Logged by {n} dancer(s)" · "You contributed it"
- "Your move" · "You log it as {name}" · "See in my moves" · "Not in your moves yet" · "+ Add to my moves"
- "What dancers log" · "Entries, exits and combos from every dancer who logs {trick}." · "Suggest"
- "Photos & videos from dancers" · "No photos or videos yet" · "+ Add"
- "Community level" · "Your vote" · "Tap the level most dancers would need for it."
- "Change the dictionary entry" / "Suggest a change" · "Changes here are seen by every dancer." · "Suggest a new name" · "Rename for everyone" · "Delete trick from the dictionary"

### 6.4 Removed or moved, and why
- ↗ "See in my moves" and + "Add to my moves" icons after the title → the worded "Your move" card (NO-SI; UA-T6; owner direction item 1).
- The pencil beside the title (rename for everyone) → the "Change the dictionary entry" section at the bottom, worded and explained (NO-CM, NO-SI; NH-5 error prevention).
- "Delete trick" → "Delete trick from the dictionary", inside that section (NO-SI).
- The big empty photo stage → a compact empty row, below the community facts (NO-CM; EV-1).
- Unworded heel avatars → "Logged by N dancers" plus spaced, 44 px avatars (NO-SI; EV accessibility, 25 × 25 targets).
- "Level" / "Your level" → "Community level" / "Your vote" (NO-CM; B wording rule).

### 6.5 Acceptance criteria: trick page
- **TP-1:** At 375 × 812, the trick page and your own move page for the same trick are told apart from the top screen alone: the trick page shows the ice strip (light mode) and "DICTIONARY ENTRY", and the move page shows "MY MOVE". On the trick page, the level and "Logged by N dancers" come before any photo area, and an empty photo area is a one-line row, not a large box.
- **TP-2:** For a trick you log, the "Your move" card reads "You log it as {name}", and "See in my moves" opens that move. For a trick you don't log, it reads "Not in your moves yet", and "+ Add to my moves" opens New move with the trick's name. No ↗ icon appears on the page.
- **TP-3:** There's no pencil or other control beside the title. Renaming ("Rename for everyone" as admin, "Suggest a new name" as member) and "Delete trick from the dictionary" (admin) appear only in the bottom section headed "Change the dictionary entry" / "Suggest a change", under "Changes here are seen by every dancer." Delete still asks first.
- **TP-4:** The vote section is titled "Community level", and your chosen row shows "Your vote". The words "Your level" appear nowhere on the page (including the screen-reader legend).
- **TP-5:** At 320 px and in dark mode nothing clips or scrolls sideways, and each avatar link is at least 44 × 44 px.

---

## 7. Screen plan E: one "Current goals" (Home, My moves, the Add goal sheet)

**Purpose:** there's one "Current goals", and it is Home's list (NO-CM; EV-1, UA-P2). Adding to it is clear, and the sheet gives feedback in place (NO-FB). **Primary action:** add a goal from the sheet, change a goal's status on Home.

### 7.1 Home (changes only)
- **Goal-row status save:** the row's subline ("Updated Mon", under the name) becomes the row's save stamp (A3): "Saving…" → ✓ "Saved" (`--ink` 600, 2.5 s) → "Updated today". On failure: "! Not saved. Try again." and the pill reverts. No toast. On desktop the same subline is used, because the name column is the row's reading start.
- **Meter stays read-only (A1):** no outline. The goal's name link is the way to rate it (the move page).
- **Tool column at desktop (A6):** the bottom bar under the goals window becomes the right-hand column with the tip at its foot.
- **Greeting weight 700** (contrast fix, 1.2).
- Nothing else changes (frame match, phone layout, reorder, hint chip).

### 7.2 My moves (changes only)
- **Remove the "Current goals" tile** from the Collections grid. The grid then holds "+ New collection", your collections and shared ones.
- **Move rows:** the "Current goals" tag among the row's collection tags is replaced by the **"✓ Current goal"** selected chip (lilac, `--deep` edge), shown first. It's text, not a link, inside a row that is already a link. So a goal reads as a goal, not as a collection.
- Route: `#/collection/{goals id}` **redirects to `#/`** (Home). Old links and bookmarks never show a second "Current goals" screen.

### 7.3 Add goal sheet (changes only; owner order and look kept)
1. **Each move appears once.** The Dictionary group **lists only tricks you don't already have in your moves**. A trick you log appears only under My moves.
   - So that search still finds it under either name, the My moves filter also matches the move's linked dictionary name and its aliases.
   - Group heads with counts stay. The Dictionary group's empty text, when every match is already yours: "All matching tricks are in your moves above."
2. **No jump after an add.** Tapping a row adds it and updates **only that row** in place: its + becomes the pink check circle (`.pick-added`) and the row becomes `aria-disabled`. The list **isn't redrawn or re-sorted** while the sheet is open (today `afterGoalChange()` redraws the whole panel), so scroll position and focus stay where they were. "Already added" rows still sort last the next time the sheet opens.
   - A visually hidden `aria-live="polite"` line announces "Added {name} to Current goals."
   - Home behind the sheet updates on close (the existing close handler already routes).
3. **No rating invented:** adding a dictionary trick creates the move with **`difficulty: null`** (not 3), status "Not started", linked to the trick, in Current goals. The same goes for "+ Save to my moves" on another dancer's move (`store.copyToMine`). This depends on `difficulty-optional.sql` (K8).
4. Rows still show only the name (OW). The sheet title stays "Add to current goals".

**Phone layout:** unchanged (bottom sheet, search, My moves group, Dictionary group, "+ New move" at the foot). **Desktop:** unchanged (centred dialog).

### 7.4 States: sheet rows

| Empty | Filled | Focus | Error | Loading | Disabled |
|---|---|---|---|---|---|
| Group empty text (existing, plus the new Dictionary line) | Name + "+" | Ring round the whole card | Add fails: the row keeps its "+" and a line under the name, "! Couldn't add. Try again." (`--danger`), no toast | Row shows "Adding…" in place of the "+", and taps are ignored until it's done | Added: pink check circle, `aria-disabled="true"` |

### 7.5 Copy
- "✓ Current goal" · "Add to Current goals on Home"
- Sheet: "All matching tricks are in your moves above." · live text "Added {name} to Current goals." · "Adding…" · "! Couldn't add. Try again."
- Home stamp: "Saving…" · "Saved" · "Updated today" · "! Not saved. Try again."

### 7.6 Removed or moved, and why
- The "Current goals" tile and collection page → Home only (NO-CM; K5).
- The "Current goals" collection chip in pickers and rows → "✓ Current goal" or the check row (NO-CM).
- Duplicate dictionary rows for logged moves → shown once (NO-CM; UA "Add-goal sheet").
- The redraw after every add → an in-place row update (NO-FB; UA).
- `difficulty: 3` on add → no rating (NO-CO, NH-5; owner direction item 6).

### 7.7 Acceptance criteria: Current goals
- **CG-1:** My moves shows no "Current goals" tile. Opening the goals collection's old address (`#/collection/{id}`) shows Home. No collection picker (Add move, Edit move, the move page's Collections sheet) lists "Current goals" as a chip. A goal shows "✓ Current goal" on its My moves row.
- **CG-2:** In the Add goal sheet, a trick you already log appears once, under My moves, and searching by its dictionary name still finds it there. The Dictionary group lists only tricks not in your moves.
- **CG-3:** Scrolled halfway down the sheet, tapping a row adds it without the list moving. That row shows the pink check in place, there's no toast, and after closing, the move is on Home.
- **CG-4 (needs real DB with `difficulty-optional.sql` run):** Adding a dictionary trick you don't log as a goal, then opening it, shows "Tap to rate", and Home shows "Not rated" for it. The same holds after "+ Save to my moves" on another dancer's move.
- **CG-5:** On Home at 375 × 812, changing a goal's status shows "Saving…" then "✓ Saved" in that row under its name, then "Updated today", with no toast. The status survives a reload.

---

## 8. App-wide acceptance criteria

- **GL-1 (tools in one place):** At 1280 × 800, 1440 × 900 and 1024 × 768, on Home, My moves, a move page, Dictionary, a trick page, Community and Account, the Warm-up, Conditioning and Journal buttons are in a column at the same right-hand position and fully visible **without scrolling**. They stay visible while scrolling and cover no control. At 800 × 1000 they are in the fixed bottom bar and fully visible without scrolling.
- **GL-2 (no meaning from tooltips):** No element has a `title` attribute. Every control this run adds or changes (Change, Link, See in my moves, Suggest, Rename for everyone, Edit move, the "✓ Current goal" chip) shows its meaning in visible words. No ↗ icon remains on the trick page or the move page.
- **GL-3 (no toasts for these saves):** Changing a status or a difficulty, and adding to Current goals, never shows a toast, on any screen, in success or failure. The feedback is inline (save stamp or the sheet row).
- **GL-4 (palette, contrast, modes):** In light and dark mode, the move page, trick page, Add move, Home and the Add goal sheet use only palette colours (dark: plus the neutral greys). Every text pair in plan §1.2 meets AA, including the Home greeting (weight 700). At 320 px nothing clips and nothing scrolls sideways.

---

## 9. Schema needs

**No new schema this run.**

- **Owner action (existing file, not new):** run `supabase/difficulty-optional.sql`. Without it, `store.saveMove` falls back to `difficulty = 3` for a new unrated move, so CG-4 (and AM-1's "Tap to rate" after a reload) can't pass on the real database. The developer should mention this again in the change log.
- `supabase/notepads.sql` is still pending from run 3 (unrelated to this plan).
- Current goals stays a collection with `is_default` in storage. Everything in K5 is presentation and routing only.

---

## 10. Later (not this run)

- **Dictionary list marks:** the pink check means "in my moves" on the Dictionary list and "already a goal" in the sheet. Add words ("In my moves") on the Dictionary list (UA "other confusion", NO-SI minor).
- **Status on My moves rows**, for scanning what's in progress (UA-T3). It needs the owner first (2026-11-10: no status on previews).
- **A plain "New move" from Home** without making it a goal (UA-T1).
- **Account username breaks mid-word** at 320 / 375 (EV-5, NH-8).
- **One chip system** (EV-8): there are still four or five chip styles. This plan adds the eyebrow chip using the existing `.level-chip` shape, so it adds no new style.
- **Explain "Needs review"** and first-run guidance on goals vs collections and the dictionary link (NH-2, NH-10).
- **Back restores list scroll** on My moves (EV §"Back").
- **Conditioning icon disc** invisible on its lilac strip; star-strip fragment under the pinned nav; unnamed feed avatar links (EV-10).
- If the owner approves K2's fallback: a word after the hide-× ("Hide") and the clear-× ("Clear").
