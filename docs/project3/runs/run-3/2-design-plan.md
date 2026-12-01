# Run 3 · Design plan (designer)

Written 2026-11-30. Sources: the brief (especially "Owner direction for run 3"), the owner's Home frame (`figma-models/owner/02-home.png`, both close-ups, and sizes and colours read from `02-home.svg`), `runs/run-3/1-user-needs.md`, the run 2 QA report (run 2 has no evaluation), `moodboard/tokens.md` and the custom properties in `css/style.css`.

Scope, as the owner set it: **(A) one app-wide component standard**, **(B) Home**, **(C) the Warm-up and Conditioning notepads**. Other screens are not redesigned. They change only by picking up the shared components listed in A ("Switch list" under each component).

Trace tags used below: **F** = the owner's frame, **UA-x** = user-advocate finding (C1–C12, T1–T7, N1–N13), **NH-n** = Nielsen heuristic n, **NO** = Norman principle, **B** = the brief.

**Suggested build order for the developer:** tokens (1.1–1.4), then window, buttons, × and nav (3.1–3.5), then the header window and bottom bar (3.10, 3.11) with the floating journal removed, then Home (4), then status, meter and chips (3.6–3.9) on the other screens, then the notepads (5).

---

## 1. Visual language (from the frame; the frame overrides the mood board)

**Feeling, in three words:** retro-desktop, sticker-bright, tidy.

### 1.1 Palette: nine colours, nothing else (B item 3)

| Token (new or changed) | Light | Dark | Role |
|---|---|---|---|
| `--paper` | `#FDFCFB` | `#121212` | Page |
| `--surface` | `#FDFCFB` (was `#ffffff`, off-palette) | `#1e1e1e` | Window bodies, cards |
| `--ink` | `#0F0E1A` | `#ececec` | Text |
| `--muted` | `#686480` | `#a8a8a8` | Secondary text, column labels, remove-× glyph |
| `--border` | `#8E86A0` | `#7a7a7a` | Card outlines, fields, Not-started pill edge |
| `--line` | `#F4D0F2` (was `#e9e7ee`) | `#3a3a3a` | Quiet dividers only (decorative) |
| `--surface-2` | `#F4D0F2` (was `#f0eff3`) | `#2c2c2c` | Segmented-track fill (Community view switch) |
| `--accent` | `#EC0E88` | `#EC0E88` (was `#f0409f`) | Magenta as a shape: meter dashes, focus ring, button edge, heart |
| `--accent-strong` | `#C2096F` | `#F4D0F2` (was `#ff9cc4`) | Pink as text: links, eyebrow text, error text |
| `--accent-soft` | `#F4D0F2` (was `#f8ddf6`) | `#F4D0F2` | Lilac fill on small parts: active nav tab, In-progress pill, selected chip |
| **`--deep`** (new) | `#C2096F` | `#C2096F` | Primary button fill, Achieved pill, goal row's left bar |
| **`--on-deep`** (new) | `#FDFCFB` | `#FDFCFB` | Text on `--deep` |
| **`--on-tint`** (new) | `#0F0E1A` | `#0F0E1A` | Text on any lilac, ice, lime or magenta fill, **in both themes** |
| **`--ice`** (new; `--field` stays for fields) | `#D3F0FE` | `#D3F0FE` | Meter box, Needs-review pill, Warm-up tool, avatar frame |
| `--field` | `#D3F0FE` | `#242424` | Text-field fill (unchanged) |
| **`--lime`** (new) | `#D0EC21` | `#D0EC21` | Hint chip, Journal tool |
| **`--win-tint`** (new) | `#F4D0F2` | `#2c2c2c` | Big tinted areas: window title strips, the Home sidebar |
| **`--win-border`** (new) | `#0F0E1A` | `#a8a8a8` | 1 px window outline |
| **`--win-shadow`** (new) | `#0F0E1A` | `#3a3a3a` | Hard offset shadow (decorative) |
| `--bar` | `#0F0E1A` | `#1a1a1a` | Bottom tool bar, toasts |
| `--bar-ink` | `#FDFCFB` (was `#f7f6f8`) | `#ececec` | Tool labels on the bar |
| **`--bar-tip`** (new) | `#F4D0F2` | `#F4D0F2` | The tip text on the bar (F: lilac on ink) |
| `--focus` | `#EC0E88` | `#EC0E88` | Focus ring |
| `--danger` | `#C2096F` (was `#c3284d`, off-palette) | `#F4D0F2` | Error text and error field edge (always with a "!" icon and words; see K10) |
| `--danger-ink` | `#FDFCFB` | `#121212` | Label on an error fill |

**Remove** from all four token blocks: `--accent-hover` (hover is now a shadow move, not a lighter pink), `--goal-*`, `--progress-*`, `--achieved-*` (replaced by the status tokens in 3.6), `--lvl1/2/3-bg/fg/fill` (community level gets one style, 3.8; vote bars use `--accent`). `--bar-accent` becomes `#EC0E88` in light; delete it if nothing reads it after the header change.

Dark mode keeps neutral greys for the large surfaces (brief convention). Small tinted parts (pills, chips, meter box, tool circles, hint chip) keep their palette fills with `--on-tint` text in both themes. That means the off-palette dark pinks `#f0409f`, `#ff9cc4` and `#3d2230` all go (K9).

### 1.2 Contrast, every text/background pair this plan specifies

| Pair | Light | Dark | Use |
|---|---|---|---|
| ink on paper / surface | 18.7 | 15.8 / 14.1 | Body |
| muted on paper / surface | 5.5 | 7.9 / 7.0 | Sub-lines, labels |
| accent-strong on paper | 5.8 | 13.5 (lilac on #121212) | Links, error text |
| on-deep on deep | 5.8 | 5.8 | Primary button, Achieved pill |
| on-tint on lilac / ice / lime / magenta | 13.8 / 16.1 / 14.3 / 4.5 | same | Pills, chips, hint, tools, login button |
| muted on ice (placeholder in fields) | 4.7 | n/a (dark field `#242424`: 6.5) | Placeholders |
| bar-tip on bar | 13.8 | 12.6 | Tip |
| bar-ink on bar | 18.7 | 14.7 | Tool labels |
| ink on win-tint | 13.8 | 11.8 | Strip titles, sidebar text |
| **deep magenta on lilac** | **4.26 ✗** | n/a | **Allowed only as large text (≥ 20 px SemiBold), which needs 3:1.** Used once: the Home greeting |
| **muted on lilac** | **4.07 ✗** | | **Never.** Column labels and sub-lines sit on paper |
| **muted on lime** | **4.2 ✗** | | **Never.** The hint chip uses ink (K6) |
| Shapes (3:1): magenta on paper / ice / lilac / ink | 4.1 / 3.4 / 3.0 / 4.5 | magenta on #121212 4.4, on #1e1e1e 3.95 | Focus ring, meter dashes, button edge, heart |
| border on paper | 3.4 | 3.9 (on #1e1e1e) | Card and field outlines |
| border on lilac / ice | 2.5 / 2.9 ✗ | | **Never.** An edge on a tint is ink or deep magenta (same rule as the existing "pink on pink" check) |

**Palette check (`tools/check-palette.mjs`) pairs to change:** "label on a primary button" becomes `--on-deep` on `--deep`. "accent-strong on accent-soft" fails now that `--accent-soft` is lilac (4.26), so replace it with `--on-tint` on `--accent-soft`. Drop the `--goal/progress/achieved/lvl*` pairs and the hovered-button pair. Add `--on-deep` on `--deep`, `--on-tint` on `--ice`, `--on-tint` on `--lime`, `--ink` on `--win-tint`, `--bar-tip` on `--bar`, and the shapes `--accent` on `--ice`, `--accent` on `--accent-soft`. Pairs are only ever added or replaced to match what is drawn. None is loosened.

### 1.3 Type (B: Jersey 25 for headings, IBM Plex Sans for everything else)

| Token | Value |
|---|---|
| `--font-head` (new) | `"MPM Heading", var(--sans)`. One `@font-face` named "MPM Heading", weight 400, with **two `src` entries in order**: `url("../assets/fonts/Jersey25-Regular.ttf")`, then `url("../assets/fonts/IBMPlexSans-SemiBold.woff2")`. If the Jersey file is missing, the browser loads the second source, so headings fall back to Plex SemiBold with no faux bold. `font-display: swap` |
| `--sans` | unchanged (IBM Plex Sans stack) |

| Role | Font | Size desktop / phone | Spacing |
|---|---|---|---|
| Page title in a main window (h1: "Current goals", "My moves", …) | head | 34 / 24 px | 0.12em / 0.06em (F: wide) |
| Window, sheet and drawer titles (h2: "Warm-up", "Add goal", …) | head | 22 / 20 px | 0.06em |
| Strip text ("myPoleMagazine / Home") | Plex 500 | 15 / 13 px | 0 |
| Nav tab label | Plex 500 | 16 / 13 px (12 px below 360) | 0 |
| Goal name (Home row) | Plex 600 | 22 / 18 px | 0 |
| Body, fields, notepad text | Plex 400 | 16 / 16 px (**notepad: 18 px**) | line-height 1.5 (notepad 1.6) |
| Buttons, pill labels | Plex 600 | 14 px | 0 |
| Column labels, eyebrows ("MOVE", "ON YOUR LIST") | Plex 600 caps | 11 px | 0.06em, `--muted` |
| Sub-lines ("Updated yesterday") | Plex 400 | 12 px | `--muted` |
| Stat number ("03") | Plex 600 | 44 / 20 px | `--deep` on paper |

Goal names, buttons and labels stay Plex, as in the frame. Jersey is only for titles (h1 and h2).

### 1.4 Shape, depth and spacing

| Token (new) | Value | From |
|---|---|---|
| `--radius-win` | 8px | F windows (rx 8) |
| `--radius-card` | 6px | F goal rows (rx 5.5) |
| `--radius-ctl` | 5px | F nav tab and My profile box (rx 4.5). The brief's "~8 px" for the tab is overridden by the file |
| `--radius-inner` | 4px | F meter box, stat card, avatar frame (rx 3.5–4) |
| `--radius-pill` | 999px | existing; status pills, buttons, chips |
| `--win-off` | 5px desktop, 4px at ≤ 700 px | F: header 4, panels 5. One value per width, so every window matches |
| `--shadow-win` | `var(--win-off) var(--win-off) 0 0 var(--win-shadow)` | F: hard, no blur |
| `--shadow-lift` | `3px 3px 0 0 var(--win-shadow)` | Hover on buttons and pills (palette-only replacement for the lighter-pink hover) |
| `--sp-1…6` | 4 / 8 / 12 / 16 / 24 / 32 px | Spacing scale |

Depth rule: **only windows cast the hard shadow**. Cards, pills and chips inside a window are flat (borders only), so there is one clear level of "object on the desk" (NO: mapping/conceptual model). `--shadow-float` stays only for the native toast. Any window reserves its shadow inside the page gutter (`width: calc(100% - var(--win-off))`), so nothing clips at 320 px.

### 1.5 Imagery and icons
- Exact graphics only (B): `wordmark-star.svg` (header, light) and `wordmark-star-on-dark.svg` (header, dark), `star-strip.svg` (main window strip), `sparkle.svg` (before every page title in a main window), `back-to-the-pole.svg` (Home sidebar), and `figma-models/icons/stretch.svg`, `dumbbell.svg`, `notepad.svg` (copied unchanged to `assets/figma/icons/` and added to `SHELL`).
- UI glyphs (×, +, ▼ caret, 6-dot grip, pencil, ✓) stay the app's existing inline icons: 20 px, 2 px round strokes, `currentColor`.
- Patterns are CSS, not graphics: the avatar frame's dots are a `radial-gradient` of `--paper` dots (3 px, on a 24 px grid) on `--ice`.

---

## 2. Conflicts for the owner

Each one lists the frame's or brief's version, the problem, and what this plan builds in the meantime (the recommendation). Settled owner decisions are **not** reopened: dictionary results first in the Add goal / Add to collection sheet, the magenta heart, the sticker's own colours, decorative window boxes, Jersey 25 plus Plex.

| # | Frame / brief says | Problem | Built in the meantime (recommendation) |
|---|---|---|---|
| K1 | All status pills identical (lilac with ▼) | Home loses the at-a-glance "which have I started" scan (UA C1, T4; NH-1 visibility of system status). The owner said on 2026-11-10 that chosen statuses shouldn't be coloured differently | **Each status gets its own fill and a progress marker** (3.6): Not started = paper with a dashed edge and an empty ring; In progress = lilac with a half dot; Achieved = deep magenta with a full dot; Needs review = ice with a ringed dot. The marker means the difference doesn't rely on colour alone |
| K2 | Column label "LEVEL" over the personal difficulty meter | "Level" is the community scale's word. The brief says the two scales never share wording (UA C3) | Column reads **"HOW HARD"** (matches Add move's "How hard is it for you?"). The trick page's community section is retitled **"Level"**. "Difficulty" is no longer used as a section title anywhere |
| K3 | "Goal 01 / 02 / 03" under each name | A counter repeats the visible order and carries no information (UA §1; NH-8 minimalist design) | Same muted 12 px line shows **"Updated yesterday"** (the move's last update, same formatter as My moves). Restoring "Goal 01" is a one-line change if the owner prefers it |
| K4 | The frame is desktop only. Today's phone has a tab bar, and the frame adds a tool bar | Two stacked bars take about 140 px of 812 and the goals drop down the screen (UA §1 item 4) | **One bottom bar on a phone: the tool bar** (Warm-up, Conditioning, Journal, all labelled). The **nav moves into the header window** as its bottom row, which stays stuck to the top while the rest of the header scrolls away (3.10). Why: the frame puts nav in the header, the tools are what a dancer uses mid-session with the phone propped up (T6, T7), and the total chrome (about 48 px top + 72 px bottom) is no more than today's 116 px. Cost: the nav is no longer under the thumb. **Alternative if the owner prefers:** keep the five tabs at the bottom and put the three tools as a labelled row in the header |
| K5 | Small deep-magenta text on lilac ("HI, MAYAONLINE", "You are my other me") | 4.26:1, below AA for small text | The greeting keeps deep magenta but is set at **20 px SemiBold** (large text needs 3:1). "You are my other me" is **ink** 13 px SemiBold with the magenta heart |
| K6 | Hint chip text is muted `#6B6480` on lime | 4.2:1, below AA | Hint text is **ink** (14.3:1) |
| K7 | Tool buttons are icon-only. Circles are 66, 66 and 48 px (journal smaller) | A stick figure doesn't say "warm-up" (UA §2; NO discoverability; NH-6 recognition rather than recall). The size mismatch looks accidental | All three circles are **56 px with a visible label under each** on desktop, and 40 px with a label on a phone |
| K8 | Frame primary button = deep magenta with paper text. The Login v2 frame = magenta with ink text | Two primary looks | Every **signed-in** screen uses the deep-magenta button. **Login keeps its Login v2 button** (owner's own frame) until the owner says to switch it |
| K9 | "Only the palette" vs the convention "dark mode uses neutral greys" | Neutral greys aren't palette colours | Dark mode keeps neutral greys for page, surfaces, text and borders. Every accent becomes a palette colour (the dark-only pinks `#f0409f`, `#ff9cc4` and `#3d2230` go). Alternative: use Ink `#0F0E1A` as the dark page (it has a slight violet cast, which the owner rejected before) |
| K10 | The palette has no red | Error states had `#c3284d` | Errors use deep magenta text and a 2 px deep-magenta field edge, **always with a "!" icon and a sentence**, so an error never relies on colour alone. Destructive confirm buttons ("Delete", "Remove") are the standard primary button. The question in the dialog carries the meaning |
| K11 | Header = paper window with the **star** wordmark | After run 2 the header was an ink bar, and on 2026-11-30 the owner removed the star from the bar wordmark | Built as the frame shows: paper window, `wordmark-star.svg`. Please confirm the star is wanted back in the header |
| K12 | Window min / max / close boxes | A × box top-right reads as "close" (UA §1 item 3) | Desktop: shown as in the frame, `aria-hidden`, not focusable, `pointer-events: none`, default cursor. **Hidden at ≤ 700 px** |
| K13 | Move page: a × hides the status bar and a × hides the photo box (owner features from 2026-11-10) | One glyph with four meanings (UA C6) | Both features stay, but the control becomes the **word "Hide"** (text button). The status picker no longer has a hide control next to it. Bringing them back stays as it is |
| K14 | Third goal row's meter box is lilac, the others ice | Looks accidental | Always ice |
| K15 | Lime "only on ink" (`tokens.md`) | The frame puts the lime hint chip on paper | Frame wins (B: the frame overrides the mood board). No action needed, noted only |
| K16 | User advocate asks for my moves before the dictionary in the Add goal sheet | Owner decision today: dictionary first | **Kept as the owner decided.** Not reopened |

---

## 3. Screen plan A: the component standard (app-wide)

Purpose: every screen does the same job with the same component, so the app reads as one system (B item 2; NH-4 consistency and standards; UA C1–C12). Primary action: none; this is the kit.

Common to every interactive component:
- **Focus:** `outline: 2px solid var(--focus); outline-offset: 2px` on `:focus-visible`. Magenta clears 3:1 on paper, ice, lilac and ink.
- **Tap target:** at least 44 × 44 px on a phone, even when the visible shape is smaller (padding or an `::after` hit area).
- **Hover** (pointer devices only, `@media (hover: hover)`): the shape lifts. It gains `--shadow-lift` and moves `translate(-1px, -1px)`. **Pressed:** `translate(2px, 2px)`, no shadow (a retro "key press", palette-only).
- **Disabled:** dashed `--border` edge, `--muted` text, no fill, `cursor: not-allowed`, no hover. Never just faded opacity, which fails contrast.
- **Loading:** the label changes to a present-tense verb ("Saving…"), `aria-busy="true"`, the control keeps its size so nothing jumps.

### 3.1 Window / panel (`.win`, `.win-strip`, `.win-body`)
- **Look (F):** `--surface` body, `1px solid var(--win-border)`, `--radius-win`, `--shadow-win`. **Title strip:** `--win-tint`, height 38 px desktop / 28 px phone, no divider line, top corners follow the radius. Strip text is Plex 500 15/13 px `--ink`, left-padded 16 px.
- **Variants:**
  - *Header window* (3.10).
  - *Main window*: the strip carries `star-strip.svg` at its top-left, overhanging the left edge by about 11 px desktop / 8 px phone (F x 349 vs edge 360), about 165 px wide desktop / 120 px phone, `alt=""`. Body padding 24 px desktop / 16 px phone. The page title (h1, Jersey) sits in the body with `sparkle.svg` (28 px desktop / 22 px phone, `alt=""`) before it.
  - *Tinted window*: `--win-tint` body, no strip (Home sidebar).
  - *Sheet, dialog and drawer windows*: the strip holds the title (h2, Jersey 20–22 px) on the left and the **close ×** on the right (3.5). On a phone, bottom sheets have radius only on the top corners, a border on the top and sides, and no shadow (it would fall off-screen). Centred dialogs and desktop drawers keep the shadow.
  - *Inner box* (stat card, avatar frame, notepad empty card): 1 px `--win-border`, `--radius-inner`, **no shadow**.
- **States:** windows aren't interactive. Only their contents are.
- **Switch list:** header on every signed-in page. One main window per page: Home goals, My moves, Collection, Move page, Add/Edit move form, Dictionary, Trick page, Community, Account and member profiles, Settings, Support inbox. Sheets and dialogs: Add goal / Add to collection sheet, confirm dialog, move-field overlays, Collections picker, Share collection, avatar picker, entry-request, alias and studio edit dialogs. Drawers: journal, Warm-up, Conditioning. **Not** Login (it keeps its own frame). The existing `.sheet-head` / `.sheet-x` become the strip and its close ×. In the Add goal sheet, shorten the search placeholder to **"Search moves"** (it clips at 375 today, UA T5).

### 3.2 Primary button (`.btn.primary`)
- **Look (F "+ Add goal"):** `--deep` fill, `1px solid var(--accent)` edge (F has the magenta stroke; it also keeps the edge at 3:1 on dark surfaces), `--on-deep` label, Plex 600 14 px, `--radius-pill`. Height 40 px desktop / 44 px phone, padding 0 18 px. Optional leading + icon at 14 px.
- **States:** hover lift; pressed key-press; focus ring; disabled (see common); loading "Saving…" / "Adding…" with the fill kept.
- **Rule:** at most **one primary per view** (NH-8).
- **Switch list:** "Add goal" (Home), "New move" (My moves), "Add move" and "Save" (Add/Edit move action bar), "Save" in the move-field overlays, "Add entry" (journal), "Send" (support), the confirm button in confirm dialogs ("Remove", "Delete"), "Share" (Share collection). Login keeps its own (K8).

### 3.3 Secondary and text buttons (`.btn.secondary`, `.btn-text`)
- **Secondary:** `--surface` fill, `1px solid var(--win-border)`, `--ink` label, pill, same sizes as primary. Hover: `--accent-soft` fill plus lift. Pressed, focus and disabled as common. Small size `.btn-sm`: 32 px visible, 44 px hit area.
- **The one "add" language (UA C4):** page-level add = primary ("+ New move"). Section-level add = secondary small with a word ("+ Add", "+ Contribute"). Row-level add = icon button "+" (3.4), which after adding becomes the **"✓ Added" selected chip** (3.8), with the same word everywhere (UA C5). The "+ New collection" tile on My moves stays a tile (owner preference from 2026-11-10), restyled to card radius.
- **Text button (tertiary):** no box, Plex 600 14 px `--accent-strong`, underline on hover, 44 px hit area. For quiet actions: "Clear" (difficulty), "Hide" (K13), "Forgot your password?".
- **Switch list:** Cancel in confirm dialogs and full-page forms, "+ Contribute" (Dictionary), "+ Add" on the trick page's Also known as row and on empty move-page attributes, Follow / Following, Download my data, Log out, Retry (notepads). Remove the grey filled + circles and the small grey + (UA C4).

### 3.4 Icon button (`.icon-btn`)
- **Look:** a bare 20 px glyph in a 44 × 44 box, `--ink` (the remove-× uses `--muted`, as in F). *Outlined* variant (row add "+"): 36 px circle, 1 px `--win-border`, `--surface` fill, inside the 44 px box.
- **States:** hover = 36 px `--accent-soft` circle behind the glyph. Pressed = that circle plus a 1 px `--accent-strong` edge. Focus ring round. Disabled = glyph in `--border`, no hover.
- **Rule:** every icon button has an `aria-label` that names the object ("Remove Seahorse from current goals") and the same text in `title` (NO signifiers; brief target "every icon-only control has a clear meaning").
- **Switch list:** goal grip, every × (3.5), search clear, edit pencils, the dictionary link icon, trick page ↗ and + icons, row add "+" in the Add goal sheet and the Dictionary list, avatar camera, password eye.

### 3.5 The × (one meaning per ×)
An × does **exactly one** of two things, and its accessible name says which:
1. **Close**: in the strip of a sheet, dialog, drawer or notepad. `--ink` glyph 20 px, icon button. Name: "Close" plus the window title ("Close Warm-up"). Closing never loses typed text: the notepads save on close (5), and forms keep their existing discard confirmation.
2. **Remove**: on a row, chip or hint, it takes **that one item** off **that list**. `--muted` glyph 16–18 px, 44 px hit area. Name: "Remove {item} from {list}" or "Dismiss tip". It never deletes stored data without the existing confirm dialog.

**Not allowed:** an × that hides a section (the move page's status-bar × and photo-box × become the text button "Hide", K13). Window boxes on a phone are hidden; on desktop they're inert (K12).
**Switch list:** Home goal ×, tag-input chip ×, hint chip ×, every sheet, dialog and drawer close, the move page (the two hide ×s are removed).

### 3.6 Status picker (`.status-pick`): one control everywhere (UA C1, K1)
- **Control:** a native `<select>` styled as a pill (keeps the OS picker on phones, which is accessible and thumb-friendly). Desktop 166 × 36 px (F). Phone height **44 px**, min width 136 px. Padding 0 36 px 0 14 px. Plex 600 14 px. A 10 px **marker** on the left, the label, and **one** ▼ caret glyph 10 px at 14 px from the right. The caret must be a single positioned glyph, not a repeating background; that also fixes the dark-mode tiled chevron bug from the run 2 QA report.
- **The four looks** (new tokens `--st-*`):

| Status | Fill | Edge | Text | Marker |
|---|---|---|---|---|
| Not started | `--surface` | 1 px dashed `--border` | `--ink` | empty ring (1.5 px `currentColor`) |
| In progress | `--accent-soft` (lilac) | none | `--on-tint` | half-filled dot |
| Achieved | `--deep` | none | `--on-deep` | full dot |
| Needs review | `--ice` | none | `--on-tint` | dot inside a ring |

- **States:** hover lift. Focus ring. Pressed/open = native list. **Saving:** `aria-busy`, cursor `progress`, the look switches immediately to the chosen status. On failure it redraws to the saved value and shows the error toast "Couldn't change the status. Try again." (existing `attempt` path). No toast on success (B convention). **Read-only** (someone else's move, if status is shown): the same pill without the caret, not focusable.
- **Accessible name:** "Status of {move}". The options are the four words; the marker is `aria-hidden`.
- **Switch list:** Home goal rows. **Move page**: replaces the 2 × 2 segmented control and its hide × (K13). **Add move and Edit move**: replaces the segmented status, with a visible label "Status" above it and "Not started" as the default. After this, the segmented control (`.seg` / `.segmented`) is used **only for view switches** (Community: Activity / Members, the sheet's source switch), so it no longer means "status" anywhere (UA C1).

### 3.7 Personal-difficulty meter (`.meter`, `.meter-pick`): one display, always with its word (UA C2)
- **Look (F):** an `--ice` box, `--radius-inner`, holding 5 dashes (radius 3). A filled dash is `--accent`; an empty dash is `--paper` (`#FDFCFB` in both themes). The **word** always sits next to it: Easy · Comfortable · Challenging · Tough · Brutal, or **"Not rated"** (`--muted`) with all five dashes empty.

| Size | Dash | Gap | Box | Word |
|---|---|---|---|---|
| Large (Home desktop, move page, Add/Edit move) | 22 × 6 | 4 | 146 × 36 (F) | 13 px `--ink`, right of the box |
| Row (Home phone) | 14 × 6 | 3 | 88 × 28 | 12 px, **under** the box (`.meter--stack`) |
| Mini (lists, sheet rows) | 10 × 5 | 2 | 64 × 20 | 12 px, right of the box |

- **Display** (`.meter`): `role="img"`, `aria-label="How hard {move} is for you: Challenging, 3 of 5"`; dashes `aria-hidden`.
- **Picker** (`.meter-pick`): same box. Each dash is a radio inside a 44 px tall hit strip, `role="radiogroup"` named "How hard is it for you?", each radio named "Easy, 1 of 5" and so on. Arrow keys move. Hover previews: dashes up to the pointer get a 1 px `--deep` edge. Focus: ring around the box. When a value is set, a **"Clear"** text button sits after the word. **A new move starts at "Not rated"** (brief target). Saving: no toast (B convention).
- **Fix:** never turn an unrated move into 3. Today `diffMeter()` defaults `null` to 3 ("Challenging"); `null` must render "Not rated".
- **Switch list:** Home rows (display; replaces the grey word chip `.diff-badge`). My moves rows, collection pages and member profiles' move lists (mini; replaces the "Tough ·" subtitle text). Add goal / Add to collection sheet own-move rows (mini; replaces the muted word). Move page (picker for your own move, display for others; replaces `diffBars` and `diffPicker`). Add/Edit move (picker; replaces the thick `.diff-pick` bars and their separate Clear). The trick page **doesn't** use it: that's the community level (3.8).

### 3.8 Chips and tags (`.chip`, `.level-chip`, `.chip-count`)
- **Tag chip** `.chip`: height 28 px (24 px in list rows), padding 0 10 px, pill, `1px solid var(--border)`, `--surface` fill, `--ink` 13 px.
  - *Tappable* (links, filters): hover `--accent-soft` fill, focus ring, 44 px hit area via `::after`.
  - *Editable* (inside a tag input): height 32 px with a remove-× inside (3.5).
  - *Selected / added* `.chip.is-on`: `--accent-soft` fill, `1px solid var(--deep)` edge, "✓" before the word. Used for "✓ Added" and for the trick-page chip that is yours.
- **Count bubble** `.chip-count`: `--bar` fill, `--bar-ink` 11 px SemiBold, 18 px circle.
- **Community level chip** `.level-chip`, **one style for all five levels** (UA C3): `--surface` fill, `1px solid var(--win-border)`, `--radius-inner` (square-ish, so it never looks like a tag or the meter), Plex 600 11 px caps `--ink` ("INTERMEDIATE+").
- **Switch list:** move-page entries, exits and combos (grey fill → tag). Trick page chips (grey + count + lilac → tag + count + selected). Entries dialog chips (→ editable). Move-page collection chips (→ tappable tag). My moves collection tags (→ tag 24 px). Dictionary list level chips (three styles → `.level-chip`). Trick-page level badge (→ `.level-chip`), and its fold title becomes **"Level"** (K2). Add goal sheet "✓ Added" and the Dictionary's bare ✓ circle (→ "✓ Added" selected chip, UA C5).

### 3.9 Hint chip (`.hint`)
- **Look (F):** `--lime` fill, `--on-tint` 13 px text (K6), height 28 px, pill, padding 0 4 px 0 12 px. A remove-× **inside** the chip at its right end, `--on-tint` glyph 12 px, 44 px hit area. Inside rather than F's corner position, so it clearly belongs to the chip (NO mapping).
- **States:** × hover = `--on-tint` 1 px ring; focus ring; dismissing fades it (150 ms) and focus moves to the next control.
- **Behaviour:** one-time. Dismissal is stored in `localStorage` (`mpm.hint.<key>`), so it never comes back after a reload.
- **Switch list:** Home "Drag to reorder", only when there are 2 or more goals. No other hints this run.

### 3.10 Header window and nav (`.app-head`, `.nav`)
- **Desktop (≥ 960 px, F):** a header window spanning the content width (F 1392 px at 1440, 24 px margins).
  - Strip (38 px) reads **"myPoleMagazine / {Page}"**. {Page} is the tab group name: Home, Moves, Dictionary, Community, My profile. The text is `aria-hidden` (the page h1 and `<title>` carry it for screen readers).
  - At the strip's right: the three **decorative boxes**, 25 × 23 px, 1 px `--deep` edge, radius 2.5 px, glyphs − □ × in `--deep`. `aria-hidden`, not focusable, `pointer-events: none` (K12).
  - Body (about 97 px): `wordmark-star.svg` at the left (306 px wide, `alt="myPoleMagazine"`, links to Home), the tabs centred, **My profile** at the right.
- **Tabs:** Plex 500 16 px `--ink`, height 47 px, padding 0 16 px, `--radius-ctl`.
  - *Active:* `--accent-soft` fill, `1px solid var(--deep)`, `sparkle.svg` 16 px before the label (K-graphics G2), `aria-current="page"`.
  - *Others:* plain text with the **first letter underlined**, done with `::first-letter { text-decoration: underline; text-underline-offset: 3px; text-decoration-thickness: 1.5px }` on an inline-block label, so the word stays one text node for screen readers. Decoration only; no keyboard shortcut is promised.
  - Hover: `--accent-soft` fill, no edge. Pressed: fill plus `--deep` edge. Focus ring.
  - *My profile:* box with `1px solid var(--border)`, `--radius-ctl`, 136 × 47 px, a magenta "@" (G3) and "My profile". Active (on Account, Settings, Support, your own profile) = same as an active tab.
- **Which tab is active** is computed from the route group, never left over from the previous page (UA C12 bug):
  - Home: `#/`
  - Moves: `#/moves`, `#/move/*`, collections
  - Dictionary: `#/dictionary*`
  - Community: `#/community`, other members' profiles
  - My profile: `#/account`, `#/settings`, `#/support`, your own profile
- **Phone (< 960 px), K4:**
  - The header window has 12 px margins and a 4 px shadow. Strip 28 px (13 px text, **no window boxes**). Wordmark row 52 px (`wordmark-star.svg` 36 px tall). **Nav row** 52 px: five equal cells, **Home · Moves · Dictionary · Community · Profile**, text only, 13 px (12 px under 360 px), each at least 44 px tall. The "@" before "Profile" shows from 360 px up. The active cell has the lilac fill and deep edge, no sparkle below 600 px. First-letter underline as on desktop.
  - **Sticky behaviour:** the whole header window is `position: sticky` with a negative `top` equal to the strip plus wordmark row (about −80 px). When the page scrolls, those parts slide away and the **nav row stays pinned** at the top. Only one row of nav chrome stays on screen.
  - The old bottom tab bar is **removed**.
- **701–959 px:** phone structure, with the bar's tip shown (3.11).

### 3.11 Bottom tool bar (`.toolbar`)
- **Look (F):** `--bar` fill, `1px solid var(--win-border)`, `--radius-win`.
  - Tip at the left: **"Remember to practice both sides."** in Plex 400 15 px `--bar-tip`. Shown from 600 px up; hidden on narrower phones for room.
  - Three **tool buttons** on the right, in F's order: **Warm-up** (`--ice`, `stretch.svg`), **Conditioning** (`--accent-soft`, `dumbbell.svg`), **Journal** (`--lime`, `notepad.svg`). Each is a circle with a 24 px `--on-tint` icon, with its **label under it** in Plex 600 12 px `--bar-ink` (K7). The visible label is the accessible name; `aria-haspopup="dialog"`.
- **Sizes:**
  - Desktop: circles 56 px, bar 88 px tall.
  - Phone: circles 40 px, labels 11 px, bar 64 px tall. Each tool's tap cell is a third of the bar, at least 44 × 64 px.
- **States:** hover = 2 px `--bar-ink` ring at offset 2 px. Focus = 2 px `--focus` ring at offset 3 px (magenta on ink 4.5:1). Pressed = circle `scale(.94)`. No disabled state: a tool always opens, and its drawer explains when the feature isn't set up (5).
- **Placement:**
  - Desktop: `position: sticky; bottom: 16px` inside the **content column**. On Home that is under the main window (F x 360–1392), not under the sidebar.
  - Phone: `position: fixed` with 8 px left, right and bottom insets plus `env(safe-area-inset-bottom)`.
- **When it shows:** on **every signed-in page** (B item 6, preferred) **except** full-page forms (Add move, Edit move), which keep their own sticky action bar. That way there is only ever one bottom bar. Hidden while any `<dialog>` is open, and hidden when signed out.
- **Never covers anything:** `main` gets `padding-bottom` = bar height + bottom inset + 16 px + safe area, so the last control on every page scrolls clear of the bar. Nothing can be dragged over content.
- **Remove:** the floating journal button, its drag, snap and stored position (`JOURNAL_FAB_KEY`) and `body.has-journal` padding. The brief supersedes it; this also closes UA C11 (it covered Dictionary's + on "Gemini" and Account's Log out).

---

## 4. Screen plan B: Home

**Purpose:** answer "what am I working on, and where is each one at?" (UA §1, story 1). **Primary action:** change a goal's status in place (T4). Secondary actions: Add goal (T5), reorder, open a move, remove a goal.

### 4.1 Desktop, 1440 × 900 (match the frame)
Content max width 1392 px, centred, with 24 px outer margins.
1. **Header window** (3.10): x 24–1416, y 24–159. "myPoleMagazine / Home", Home tab active.
2. **Row below the header**, starting 27 px under it: sidebar 280 px wide at x 48 (indented 24 px from the header edge), a 32 px gap, then the main window filling the rest (F x 360–1392).
3. **Sidebar** = tinted window (`--win-tint`, 1 px ink edge, radius 8, 5 px shadow, padding 20 px). Top to bottom:
   - **"Hi, {username}"**, uppercased by CSS. Plex 600 **20 px** `--deep` (dark mode: `--accent-strong`) (K5). Long names wrap.
   - **Avatar frame**: inner box 239 × 239 px, `--ice` with the CSS dot pattern, 1 px ink edge, radius 4. The dancer's avatar sits centred at 158 px, square, no ring. Not a link (Profile is in the nav).
   - **`back-to-the-pole.svg`**, 210 px wide, centred, `alt=""` (decorative). In dark mode it sits on a lilac `--radius-card` patch with 8 px padding, so its black star stays visible (G4).
   - **Stat card**: inner box on `--surface`, padding 16 px. "ON YOUR LIST" eyebrow (11 px caps `--muted`). Big number in `--deep` Plex 600 44 px, zero-padded to two digits ("03"), with **"goals to work towards"** (16 px `--ink`) beside it; "goal" when it's 1. With 0 goals the number is hidden and the card reads "Nothing on your list yet". The count is live and updates after add or remove.
   - **"You are my other me"** in `--ink` Plex 600 13 px, with a **magenta heart** (G1) after it, `aria-hidden`.
4. **Main window** (F x 360–1392, y 186–752): strip 40 px with `star-strip.svg`. Body padding 24 px.
   - **Head row:** `sparkle.svg` 36 px, then **"Current goals"** (h1, Jersey 34 px, 0.12em spacing). Right-aligned: primary **"+ Add goal"** (110 × 40 px), aligned to the rows' right edge (F places it 36 px further in; aligned to the rows here).
   - **Column labels** (11 px caps `--muted`, `aria-hidden`): MOVE over the names, STATUS over the pills, **HOW HARD** over the meters (K2).
   - **Goal list** (`<ol>`), rows 13 px apart. Each **goal row** is a card: `--surface`, 1 px `--border`, `--radius-card`, min height 91 px, with a **4 px `--deep` bar** inset on its left edge (F: 8 px from top and bottom, radius 2). The bar marks "this is a goal". The grid columns are:
     - grip icon button (6-dot, 44 px)
     - name block, flexible: the name (Plex 600 22 px, **a link** to the move page; underline on hover) and under it "Updated yesterday" (12 px `--muted`, K3)
     - status picker (166 px)
     - 40 px gap
     - meter, large size, with the word (146 px box plus the word, about 100 px)
     - remove-× (44 px)
   - **Hint chip** "Drag to reorder", 26 px under the last row (only with 2 or more goals and not dismissed).
5. **Bottom tool bar** under the main window (F y 776), sticky at the bottom of the viewport inside the main column, with the tip showing.

**960–1439 px:** same structure. The sidebar narrows to 240 px (avatar frame 100% of the sidebar), the main window flexes, and the nav gaps shrink. Below 960 px the phone layout applies.

### 4.2 Phone, 375 × 812 (designer's layout; K4)
Top to bottom:
1. **Header window** (3.10, phone): strip "myPoleMagazine / Home", wordmark row, nav row with Home active. When scrolled, only the nav row stays pinned.
2. **Greeting window**: the sidebar collapsed into one tinted window, 12 px gap above, padding 12 px. A 64 px ice dot-frame holding a 48 px avatar on the left. On the right: **"Hi, {username}"** (20 px SemiBold `--deep`, large text) and under it **"03 goals to work towards"** (the "03" in Plex 600 20 px `--deep`, the rest 14 px `--ink`). The sticker, the separate stat card and the heart line move **below the goals** (item 6), so the goals stay above the fold (UA §1; NH-8).
3. **Main window**: strip 32 px with `star-strip.svg` at 120 px. Body padding 16 px.
   - Head row: sparkle 22 px, "Current goals" (Jersey 24 px, 0.06em) and "+ Add goal" (44 px tall) at the right. The row uses `flex-wrap`, so if they don't fit (320 px, or the Plex fallback) the button wraps under the title, left-aligned.
   - **No column labels on a phone.** Each control names itself: the pill shows the status word and the meter shows its word.
   - **Goal row** card, padding 12 px 12 px 12 px 16 px (the 4 px deep bar on the left edge), about 118 px tall:
     - Line 1: grip (44 × 44) · name (Plex 600 18 px link, wraps) with "Updated yesterday" under it · remove-× (44 × 44).
     - Line 2, aligned with the grip's left edge: **status pill** (44 px tall, at least 136 px wide) and, 12 px to its right, the **row-size meter with its word under it** (`.meter--stack`, about 88 px wide). That totals about 236 px, so it fits the 232–287 px of card width available between 320 and 375 px with no clipping.
   - Hint chip under the list.
4. Space calculation at 375 × 812: header 140 (with margin and shadow) + 12 + greeting 88 + 12 + window head (strip 32 + padding 16 + head row 44 + 16) + 3 rows (3 × 118 + 2 × 8) ≈ 735 px. The bar starts at 740 px, so **three goals are fully visible** before scrolling on a 375 × 812 screen, and at least two on shorter phones.
5. **Bottom tool bar**, fixed: Warm-up · Conditioning · Journal, labelled, no tip under 600 px.
6. **Below the goals** (scrolls): `back-to-the-pole.svg` at 180 px centred, then "You are my other me" with the heart. The stat card isn't repeated, because the greeting already carries the count.
7. `main` bottom padding keeps item 6 and the last row clear of the bar.

**320 px:** same as 375 px. The window gutter is 12 px, the shadow 4 px, the nav labels 12 px with no "@", and the Add goal button wraps under the title. No horizontal scroll.

### 4.3 Components and states on Home
| Component | Empty | Filled | Focus | Error | Loading | Disabled |
|---|---|---|---|---|---|---|
| Goal list | "No goals yet" panel text (below) | Rows as above | Row controls in order: grip, name link, status, × | Current goals not set up: the existing message naming `supabase/current-goals.sql`, inside the main window | "Loading your goals…" (`--muted`) in the window body; the header and bar draw at once | n/a |
| Status pill | n/a | One of four looks (3.6) | Ring | Reverts, toast "Couldn't change the status. Try again." | Look changes at once, `aria-busy` | n/a |
| Meter | "Not rated", empty dashes | Dashes plus word | Not focusable on Home (display) | n/a | n/a | n/a |
| Grip | Hidden when only 1 goal | 6-dot | Ring; arrow keys move the row; the new position is announced (existing) | Order save fails: the row returns, error toast | n/a | n/a |
| Remove × | n/a | `--muted` × | Ring | Toast on failure | n/a | n/a |
| + Add goal | Shown, also referenced by the empty text | Shown | Ring | n/a | n/a | n/a |
| Hint chip | Hidden with fewer than 2 goals or once dismissed | Shown | × ring | n/a | n/a | n/a |
| Stat card / greeting count | "Nothing on your list yet" | "03 goals to work towards" | n/a | n/a | Shows once the goals load | n/a |

### 4.4 Copy
- Strip: "myPoleMagazine / Home". Greeting: "Hi, {username}". Stat: "On your list" · "03" · "goals to work towards" / "goal to work towards" / "Nothing on your list yet". Heart line: "You are my other me".
- Title: "Current goals". Button: "Add goal". Column labels: "Move", "Status", "How hard".
- Row sub-line: "Updated today" / "Updated yesterday" / "Updated Tue" / "Updated 3 Nov" (My moves' formatter).
- Empty: **"No goals yet"** / "Pick the moves you're working on next. Tap Add goal to choose from the dictionary or your own moves."
- Accessible names: status "Status of Seahorse"; meter "How hard Seahorse is for you: Challenging, 3 of 5"; grip "Reorder Seahorse: drag, or use the arrow keys" (title "Drag to reorder"); × "Remove Seahorse from current goals" (title "Remove from current goals"); hint × "Dismiss tip".
- Remove confirm (existing): **"Remove “Seahorse” from your goals?"** / "It stays in My moves." / Cancel · **Remove**.
- Tip: "Remember to practice both sides." Tools: "Warm-up", "Conditioning", "Journal".

### 4.5 Removed or moved, and why
- The `.page-head` with the round pink-ringed avatar and eyebrow → the sidebar (desktop) or greeting window (phone). F; NH-8.
- "+ Add goal" moves from under the list to the window head, so it's visible without scrolling past the goals. F; UA §1; NH-6.
- Grey difficulty word chip → meter with word. UA C2; NH-4.
- Bottom tab bar (phone) → nav row in the header. Floating journal → tool bar. K4; UA C11; B item 6.
- The **"Added to your current goals." toast is removed** (run 2 QA pre-existing note; B convention "no toast after adding to goals"). The new row and the updated count are the feedback (NH-1).
- The Add goal sheet itself is unchanged apart from the shared components (window strip, row add "+", "✓ Added" chip, mini meter, the shorter placeholder). Its order stays **dictionary results, separator, the dancer's own moves, then Add move** (owner decision, K16).

### 4.6 Acceptance criteria: Home
- **HM-1:** At 1440 × 900, Home matches the owner's frame:
  - a header window ("myPoleMagazine / Home", star wordmark, Home tab active with sparkle, Moves / Dictionary / Community with underlined first letters, My profile at the right)
  - the lilac sidebar (greeting, ice dotted avatar frame, sticker, stat card with the live goal count, the heart line)
  - the main window with the star strip, the sparkle plus "Current goals" in the heading font, "+ Add goal" top-right, MOVE / STATUS / HOW HARD labels, row cards with a deep-magenta left bar
  - the lime hint chip, and the ink bottom bar with the tip and three labelled tools

  Every window has a 1 px ink border, 8 px radius and a hard, unblurred ink shadow.
- **HM-2:** At 375 × 812 the header, the greeting and **at least the first two goal rows are fully visible without scrolling, above the bottom bar**. There is exactly one bottom bar. The five nav items are all visible with exactly one marked active. Scrolling keeps the nav row pinned at the top. At 320 px there is no horizontal scroll and no clipped pill, meter word or button.
- **HM-3:** On Home:
  - Changing a goal's status changes the pill's look at once and survives a reload.
  - Tapping a name opens that move.
  - × asks first, and after "Remove" the goal leaves Home while the move stays in My moves.
  - + Add goal opens the sheet with dictionary results, the separator, your own moves, and Add move last.
  - Adding a move shows the new row and the updated count **with no toast**.
- **HM-4:** Goals reorder by dragging the grip and with the arrow keys, and the order survives a reload. With 2 or more goals the "Drag to reorder" chip shows. Its × hides it, and it stays hidden after a reload.
- **HM-5:** In dark mode the windows, all four status looks, the meter, the sticker and the bar are readable. With 0 goals the main window shows "No goals yet" with Add goal, and the stat reads "Nothing on your list yet".

---

## 5. Screen plan C: Warm-up and Conditioning notepads

**Purpose:** two separate private notes a dancer **reads** before or while training and **edits in place** when the routine or the numbers change (B item 5; UA §2). They are standing plans, not diaries (UA: Journal = today's session, Warm-up = my routine, Conditioning = my strength plan and numbers). **Primary action:** read the saved text. Secondary: change it.

Both notepads are the **same component** with different words. Only the copy and the stored `kind` differ (NH-4).

### 5.1 Opening and layout
- **Opened by** the Warm-up / Conditioning tool buttons in the bottom bar, from any signed-in page (except full-page forms). That's one tap (T6, N3).
- **Phone (375):** a full-height bottom sheet window (top gap 12 px, top corners radius 8, no shadow). Top to bottom:
  1. **Strip** (`--win-tint`, 44 px here so the × fits): tool icon (20 px, on its tint circle 28 px) · **"Warm-up"** (h2, Jersey 20 px) · close × at the right.
  2. **Info line** (padding 16 px): "Your routine, ready before every class." (14 px `--ink`). Under it, side by side: **"Private: only you can see this."** (13 px `--muted`), and at the right the **save-state line** (13 px, `aria-live="polite"`, 5.2). The save state sits **at the top** so the phone keyboard never hides it.
  3. **The note** (`<textarea>`, field style: `--field` fill, 1 px `--border`, `--radius-card`). It fills the remaining height (at least 50vh) and grows with content. Plex 400 **18 px**, line-height 1.6, so it can be read from arm's length with the phone on the floor (UA §2). Line breaks are kept. The label is visually hidden: "Warm-up notes". The field look is the editable signifier (NO).
  4. **Character count**, shown only from 4,500 characters: "4,620 of 5,000 characters" (`--muted`, under the note).
- **Desktop (≥ 960):** a right-hand drawer window, 480 px wide, 24 px from the top, bottom and right edges, full window style with the shadow. Same contents.
- **No autofocus.** It opens on the saved text with the keyboard closed, because reading is the main job (N3, T6). Tapping the text places the cursor, so editing is just typing (T7).
- **The journal drawer** gets the same window and strip ("Journal"), with its info line changed to "Today's session, by date. Private: only you can see this." That makes the difference between the three tools explicit (UA §2; NO conceptual model). The journal's composer and entries are otherwise unchanged.
- Only one drawer is open at a time. Esc or × closes it. Focus returns to the tool button that opened it.

### 5.2 Saving (autosave, visible state; N4, N7)
- **When:** 1.5 s after the last keystroke, when the note loses focus, and **on close**. Only one request is in flight; the latest text wins. It's an upsert on (dancer, kind).
- **Draft safety:** each change is also written to `localStorage` (`mpm.notepad.draft.<kind>`) until the server confirms, then cleared. Nothing typed is lost to a dropped connection.
- **The save-state line:**

| State | Text |
|---|---|
| Loading | "Loading…" (the note shows a dashed-edge placeholder box, disabled) |
| Nothing saved yet | "Nothing saved yet" |
| Typing / waiting | "Editing…" |
| Saving | "Saving…" |
| Saved | "Saved · updated just now" (the updated time is relative, with the full date in `title`) |
| Reopened | "Updated 3 weeks ago" (My moves' relative formatter) |
| Failed | "! Couldn't save. Your changes are kept on this device." plus a **Retry** secondary small button (44 px hit area) |
| Unsaved draft found on open | The draft text is in the note, with "! Not saved yet" plus **Save now** |

  A failure is in `--danger` with the "!" (K10). No toasts.

### 5.3 States
| | Warm-up / Conditioning |
|---|---|
| **Setup not run** (the table is missing: the error matches `does not exist`, `schema cache` or `permission denied`) | No note. An inner box with **"Notepads aren't switched on yet"** / "Run `supabase/notepads.sql` once in the Supabase SQL editor, then reload. Your journal works without it." (N5; same wording pattern as the app's other setup hints). The tool button still opens it (no disabled tools) |
| **Empty** (no row yet) | The note is empty with the placeholder (5.4). State "Nothing saved yet" |
| **Filled** | Saved text, line breaks kept, state "Updated {relative}" |
| **Focus** | Field focus: `--ink` edge plus the magenta ring |
| **Error** | 5.2 "Couldn't save" plus Retry |
| **Loading** | 5.2 "Loading…" |
| **Disabled** | Only while loading and in the setup state |
| **Limit** | `maxlength=5000`; the counter shows from 4,500 |

### 5.4 Copy
- **Warm-up:** title "Warm-up"; line "Your routine, ready before every class."; placeholder (one exercise per line):
  ```
  One exercise per line, for example:
  Wrist circles · 10 each way
  Shoulder rolls · 10
  Cat-cow · 8
  Lunge stretch · 30 s each side
  Splits prep · 3 × 30 s, left side first
  ```
- **Conditioning:** title "Conditioning"; line "Your strength plan and current numbers."; placeholder:
  ```
  One exercise per line, for example:
  Pole sits · 3 × 20 s
  Inverts (spotted) · 3 × 5
  Hollow hold · 3 × 20 s
  Leg lifts · 2 × 8 each side
  Band pull-aparts · red band
  ```
  The placeholders show the shape (exercise · sets × reps / hold · side), so structured fields aren't needed (N6; N9 is a "could").
- Shared: "Private: only you can see this." · close × "Close Warm-up" / "Close Conditioning" · Retry · Save now · setup text as in 5.3.

### 5.5 Removed or moved, and why
- Nothing is removed. Warm-up and conditioning notes had **no place** before (UA T6 and T7 had to misuse the journal). The journal button moves from floating to the bar (B item 6).

### 5.6 Acceptance criteria: notepads
- **NP-1:** Before `supabase/notepads.sql` is run, tapping Warm-up or Conditioning opens its drawer with the setup message naming `supabase/notepads.sql`. There is no text box and no error toast, and the Journal still works.
- **NP-2:** After the SQL is run, one tap on Warm-up from Home, My moves, Dictionary, Community and Account opens a drawer titled "Warm-up" that shows the saved text with its line breaks and **without the keyboard opening**. The same holds for Conditioning, and the two keep separate text.
- **NP-3:** Typing a change shows "Saving…" then "Saved · updated just now", with no Save button needed. Closing with × straight after typing, then reopening and reloading the page, shows the new text and "Updated {time}".
- **NP-4:** With the network offline, an edit shows "Couldn't save…" with Retry and the text stays in the box. Closing and reopening still shows the unsaved text with "Not saved yet". After reconnecting, Retry or Save now saves it.
- **NP-5:** The drawer says "Private: only you can see this", and `supabase/notepads.sql` enables row-level security with owner-only select, insert, update and delete. At 375 px the note text is 18 px. At 320 px and in dark mode nothing clips and the text is readable.

---

## 6. App-wide acceptance criteria

- **GL-1 (status):** On Home, the move page and Add/Edit move, status is the same pill dropdown with the four options. Each status shows a different fill and marker. No 2 × 2 status grid remains. A status changed on the move page shows the same look on Home.
- **GL-2 (difficulty and wording):** On Home, My moves, the Add goal sheet, the move page and Add/Edit move, personal difficulty is the dashes-in-an-ice-box meter with its word. An unrated move shows empty dashes and "Not rated", never "Challenging". A new move starts unrated. No screen calls personal difficulty "Level". The trick page's community section is titled "Level" and uses Beginner … Advanced in the single level-chip style.
- **GL-3 (×):** Every visible × either closes the window it sits in or removes the item it sits on, and its accessible name says which. The move page has no × that hides a section (they read "Hide"). The header's window boxes are hidden at ≤ 700 px and can't be focused or clicked on desktop.
- **GL-4 (one bottom bar, nothing covered):**
  - At 375 × 812 every signed-in page except Add/Edit move has exactly one bottom bar, with Warm-up, Conditioning and Journal labelled in words.
  - Scrolled to the middle and the bottom of Home, My moves, Dictionary, Community and Account, the bar covers no control.
  - Add/Edit move shows only its own action bar.
  - The floating journal button is gone.
  - The nav highlights the right tab on every page, including Profile on Account and Settings.
- **GL-5 (palette and modes):** In light mode, every text, fill and border colour on Home, My moves, the move page, Add move, Dictionary, Community and the notepads is one of the nine palette values (exact graphic files excepted). The listed screens show no off-palette pink in dark mode either. At 320 px in dark mode no window, pill, meter word or button clips.

---

## 7. Schema needs

**Needs schema: `public.notepads`** (developer writes `supabase/notepads.sql`; the owner runs it; never run by an agent).

| Column | Type | Notes |
|---|---|---|
| `id` | uuid, primary key, default `gen_random_uuid()` | |
| `user_id` | uuid, not null, default `auth.uid()`, references `public.profiles(id)` on delete cascade | Owner |
| `kind` | text, not null, `check (kind in ('warmup', 'conditioning'))` | Which notepad |
| `body` | text, not null, default `''`, `check (char_length(body) <= 5000)` | Free text, line breaks kept |
| `created_at` | timestamptz, not null, default `now()` | |
| `updated_at` | timestamptz, not null, default `now()` | Set on every update (trigger, or the app sends `now()` in the upsert) and shown as "Updated …" |

- `unique (user_id, kind)`: **one row per dancer per notepad kind**. The app upserts on that pair. Why one row: the owner's direction and N1–N7 are all served by one free-text note per kind, and it keeps the save model simple (edit in place, no "which note" picker). Several named warm-ups (N8, Sam's use) would need a `title` column and dropping the unique constraint. That's listed under Later; until then an instructor can keep several routines in one note under their own headings.
- RLS on, with **owner-only** select, insert, update and delete policies (`user_id = auth.uid()`), mirroring `supabase/journal.sql`. `grant select, insert, update, delete … to authenticated`. Safe to re-run (`create table if not exists`, `drop policy if exists`).
- `js/store.js`: `getNotepad(kind)` and `saveNotepad(kind, body)` (upsert, returns `updated_at`), with a `NOTEPADS_HINT` setup message raised when the table is missing (same detection as the journal and media hints).
- Run 1's `supabase/difficulty-optional.sql` is still pending for the owner. "Not rated" (GL-2) depends on it for saving; the display fix doesn't.

---

## 8. Graphics needed from the owner

The plan uses only the listed files. These would complete the frame; each has an interim that uses no stand-in drawing.

| # | Graphic | Where | Interim this run |
|---|---|---|---|
| G1 | **Magenta heart** (`heart.svg`) | Sidebar "You are my other me" | The text glyph ♥ (U+2665 with the text-presentation selector U+FE0E) coloured `--accent`, `aria-hidden` |
| G2 | **Outline sparkle** for the active nav tab (F shows a magenta outline sparkle, unlike `sparkle.svg`'s ice fill) | Active tab | `sparkle.svg` at 16 px |
| G3 | **"@" icon** for My profile (F shows a styled magenta @) | My profile box, phone "Profile" tab | The "@" text glyph, Plex 600 22 px, `--accent-strong` |
| G4 | **On-dark sticker** (`back-to-the-pole-on-dark.svg`) | Sidebar in dark mode (its black star disappears on dark grey) | The sticker on a lilac patch in dark mode |
| — | Note: the frame's stretch figure (arms down) differs from `figma-models/icons/stretch.svg` (arms up). The brief names the file, so the plan uses the file | | |

---

## 9. Later (not this run)

- **Several named notes per notepad** (N8): needs a schema change (`title`, drop `unique (user_id, kind)`) and a note picker.
- Structured exercise rows, tick-off while training, hold timer, linking a conditioning drill to the move it prepares (N9–N12), history of numbers (N13).
- A "text size" control in the notepads, for reading from the floor.
- Trick-page icon row (↗, pencil, heel icons) with visible labels (UA C9, still open from run 1).
- One date format across Journal, Community and My moves (UA C10).
- One photo-box look on the move page and the trick page (UA C8).
- Status on My moves rows, for scanning "still in progress" (UA T3). The owner decided on 2026-11-10 that previews show no status, so this needs the owner first.
- Logging a brand-new move straight from Home without making it a goal (UA T1).
- Login button to the app's deep-magenta primary, if the owner chooses it (K8).
- A dark theme built on Ink `#0F0E1A`, if the owner chooses it (K9).
