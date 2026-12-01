# Run 1 · Design plan (designer)

Written 2026-11-30 for run 1. Inputs: `brief.md` (including "Owner direction for run 1"), every image in `moodboard/` plus `README.md` and `tokens.md`, `runs/run-1/1-user-needs.md`, the Baseline section of `Project_3.md` and `original/` (including `phone-00-login.jpg`), `css/style.css` (token blocks, buttons, fields, form, list and collection rules), `tools/check-palette.mjs`, and the current `viewAuth`, `viewMoveForm`, `viewMoves`, `moveCard`, `tagInput` and `store.saveMove` code. This is run 1, so there's no earlier QA report or evaluation.

Every decision is tagged with where it comes from: **[MB]** mood board, **[UN]** user needs (with T-task or checklist number), **[N#]** Nielsen heuristic, **[Norman: …]** Norman principle, **[Conv]** an existing owner convention, **[Owner]** owner direction for run 1.

Scope for the developer: the app-wide token plan (CSS custom properties, wordmark, shapes, header bar), plus three detailed screens: **Login**, **Add move**, **My moves**. Everything else is under "Later".

---

## 1. Visual language

### What the board says, in concrete terms

| Aspect | What the board shows | Becomes |
|---|---|---|
| **Feeling** | Bold, playful, glam. Y2K club flyer (star, silhouettes, heels, "SUPERSTAR"), calmed down in-app: mostly paper and ink, one magenta action per screen (`06`). | Loud only on the login page and the wordmark; calm on Add move and My moves **[UN "what the brand means"]** |
| **Palette** | Paper `#FDFCFB` 60%, Ink `#0F0E1A` 25%, Magenta `#EC0E88` 10% (fill, ink label), Deep magenta `#C2096F` (text/links), Muted `#686480`, Border `#8E86A0`, Lime `#D0EC21` (on ink only, ≤3%), Lilac `#F4D0F2`, Ice `#D3F0FE` | Section 1.1 token table |
| **Type** | Wide geometric wordmark; italic semibold humanist tagline; plain system sans for UI, bold labels 14–16 px, bold card titles | `--display` (new), tagline style, `--sans` (kept). Section 1.2 |
| **Shape** | Cards ~12 px radius with a 1 px Border outline; fields ~6 px radius, ice fill, 1 px border; buttons are pills on Login v2 and ~8 px on the `06` card | `--radius` 12 px, `--radius-field` 6 px (new), pills for all buttons. Section 1.3 |
| **Shadows** | None visible on the cards or the form | No new shadows; `--shadow-float` stays only for things that really float (sheets, menus) |
| **Density** | `06`: 16 px card padding, 8–10 px between rows, two-line rows (name + one grey or pink line) | Move rows on My moves become separate outlined cards with an 8 px gap |
| **Imagery and icons** | Solid black silhouettes, a solid magenta 5-point star, thin pink line flourishes, a chrome pole. Flat fills, no gradients except the existing glossy person icon | Inline SVG only: star, pole, reclining silhouette, flourish. Section 3.1 gives exact shapes. Existing line icons stay |

### 1.1 Token plan: every existing custom property, light and dark

Rules this plan keeps from the CSS: `--accent` is for **fills**, `--accent-strong` is for **ink** (text and edges on pink) **[Conv, CSS header]**. All four token blocks (`:root`, the dark media query, `html[data-theme="light"]`, `html[data-theme="dark"]`) must hold identical values pairwise, and every colour token must exist in both light and dark. That's what `tools/check-palette.mjs` enforces.

**What the palette check enforces** (read from `tools/check-palette.mjs`, run by `npm run check`):
1. `:root` and `html[data-theme="light"]` hold the same hex values, and so do the dark media block and `html[data-theme="dark"]`.
2. Light and dark declare the same set of colour token names, so **every new colour token must be added to all four blocks**.
3. Braces are balanced, and there's **no `font-weight: 800` or `900`** anywhere. The wordmark must be 700 or lighter.
4. It checks contrast on a fixed list of pairs (4.5:1 for text, 3:1 for shapes) in both themes.
5. Pink on pink: any rule with `background: var(--accent-soft)` must not use `var(--accent)`.
6. Line endings must be LF.

It **doesn't forbid any particular hex**, so lime would pass mechanically. But nothing in it checks that lime only ever sits on ink. That's part of conflict C3.

Contrast ratios below are WCAG 2 relative-luminance ratios that I worked out from the hex values. The Figma card values (18.7, 4.5, 5.8, 5.5, 3.4, 14.3, 13.8, 16.1) all reproduce to within ±0.05.

| Token | Light now → **new** | Dark now → **new** | Source / reason |
|---|---|---|---|
| `--paper` | `#f7f6f8` → **`#fdfcfb`** | `#121212` → **`#121212`** (kept) | [MB] Paper. Dark kept neutral [Conv, C2] |
| `--surface` | `#ffffff` → **`#ffffff`** (kept) | `#1e1e1e` (kept) | Cards sit on paper; the board has no separate surface value |
| `--surface-2` | `#f0eff3` (kept) | `#2c2c2c` (kept) | Tracks, quiet chips. No board equivalent |
| `--ink` | `#2c2a33` → **`#2c2a33`** (kept) | `#ececec` (kept) | [Conv] softened off-black. Board `#0F0E1A` is conflict **C1** |
| `--muted` | `#6b6773` → **`#686480`** | `#a8a8a8` (kept) | [MB] Muted text |
| `--line` | `#e9e7ee` (kept) | `#3a3a3a` (kept) | Hairlines between and around non-interactive groups |
| `--accent` | `#ff2d85` → **`#ec0e88`** | `#ff5c99` → **`#f0409f`** | [MB] Magenta. Dark needs a lighter step: `#EC0E88` on `#121212` is only 4.45:1 against the dark label |
| `--accent-ink` | `#1c1b20` → **`#0f0e1a`** | `#121212` (kept) | [MB] "text on magenta is ink". `#1c1b20` on `#EC0E88` is only **4.06:1** (fails), and `#0F0E1A` gives **4.54:1** |
| `--accent-soft` | `#ffe6f0` → **`#f8ddf6`** | `#3d2230` (kept) | [MB] Lilac, lightened one step from the sampled `#F4D0F2`. Deep magenta on true lilac is **4.25:1** (fails); on `#F8DDF6` it's **4.68:1** |
| `--accent-strong` | `#a8004a` → **`#c2096f`** | `#ff9cc4` (kept) | [MB] Deep magenta, for links and pink text |
| `--accent-hover` | `#ff5c9f` → **`#f0409f`** | `#ff7aac` → **`#f466b3`** | Lighter than the fill, so contrast with the dark label goes up (5.41:1 light) |
| `--bar` | `#1c1b20` (kept) | `#1a1a1a` (kept) | [Conv] charcoal bar. Board ink header is part of **C1** |
| `--bar-ink` | `#f7f6f8` (kept) | `#ececec` (kept) | |
| `--focus` | `#ff2d85` → **`#ec0e88`** | `#ff5c99` → **`#f0409f`** | Same as `--accent` |
| `--danger` | `#c3284d` (kept) | `#ff7a8f` (kept) | |
| `--danger-ink` | `#fff4f8` (kept) | `#1a1214` (kept) | |
| `--goal-bg` / `--goal-fg` | `#f0eff3` / `#55515e` (kept) | `#2c2c2c` / `#d0d0d0` (kept) | |
| `--progress-bg` / `--progress-fg` | `#ffe6f0`/`#a8004a` → **`#f8ddf6` / `#c2096f`** | `#3d2230` / `#ff9cc4` (kept) | Follows accent-soft / accent-strong. 4.68:1. Achieved keeps using these too [Conv: "chosen statuses are not coloured differently"] |
| `--achieved-bg` / `--achieved-fg` | `#33101f`/`#ffc9de` → **`#1c1b20` / `#f8ddf6`** | `#ff5c99`/`#121212` → **`#f0409f` / `#121212`** | Not used by any rule today, but the check reads it. Plum isn't on the board; ink is. 13.6:1 light, 5.30:1 dark |
| `--lvl1-bg` / `--lvl1-fg` | kept | kept | |
| `--lvl2-bg` / `--lvl2-fg` | → **`#f8ddf6` / `#c2096f`** | kept | Same as progress |
| `--lvl3-bg` / `--lvl3-fg` | → **`#1c1b20` / `#f8ddf6`** | → **`#f0409f` / `#121212`** | "Advanced" badge becomes an ink pill like the `06` header |
| `--lvl1-fill` | `#c8c5d0` (kept) | `#5c5c5c` (kept) | |
| `--lvl2-fill` | → **`#ec0e88`** | → **`#f0409f`** | = accent |
| `--lvl3-fill` | → **`#1c1b20`** | `#ff9cc4` (kept) | |
| `--radius` | `16px` → **`12px`** | (declared once) | [MB] card radius |
| `--radius-sm` | `10px` → **`8px`** | | Chips, text buttons, nav tabs, menus |
| `--shadow-float` | kept | | Sheets and menus only |
| `--avatar-scale` | kept | | |
| `--serif` | kept, **still used for h1** | | [Conv] h1 page titles stay serif (owner choice). Board sans titles are **C5** |
| `--sans` | kept | | UI text |

**New tokens.** Colour tokens go in all four blocks.

| New token | Light | Dark | Used for | Checked pairs (all must pass) |
|---|---|---|---|---|
| `--border` | `#8e86a0` | `#7a7a7a` | Field outlines, secondary-button outlines, outlines of **tappable** cards (move rows, collection tiles) | Shape on paper 3.38 / 4.36; on surface 3.46 / 3.88 |
| `--field` | `#d3f0fe` (ice) | `#242424` (neutral, [Conv]) | Fill of every text input, select, textarea, tag field and search box | Ink on field 11.89 / 13.14; muted (placeholder) on field 4.75 / 6.53 |
| `--star` | `#ec0e88` | `#c2096f` | The star behind the login wordmark | Wordmark ink on star (large text, 3:1): 3.35 / 4.99 |
| `--bar-accent` | `#f0409f` | `#f0409f` | "Pole" in the header wordmark | On bar: 4.84 / 4.92 (passes even as small text) |
| `--radius-field` | `6px` | | Inputs, selects, textareas, tag fields | |
| `--radius-pill` | `999px` | | All `.btn`, chips, search box | |
| `--display` | `"Century Gothic", "Futura", "Avenir Next", "Avenir", "Segoe UI", system-ui, sans-serif` | | Wordmarks only | |

**The developer adds these pairs to `TEXT` / `SHAPE` in `tools/check-palette.mjs`** so the new tokens are guarded:
- TEXT (4.5): `--ink` on `--field`; `--muted` on `--field`; `--bar-accent` on `--bar`; `--accent-ink` on `--accent-hover`.
- SHAPE (3): `--border` on `--paper`; `--border` on `--surface`; `--ink` on `--star`; `--star` on `--paper`. Star vs page is 4.11 light; dark `#C2096F` on `#121212` is 3.18.

**Usage rules that keep contrast:**
- `--muted` text **never** goes on `--accent-soft`: it's 4.48:1, just under. Secondary text on a lilac row uses `--ink`.
- Placeholders: change `input::placeholder { opacity: .75 }` to **`opacity: 1`**. At 75% the muted placeholder drops below 4.5:1 on ice.
- No lime anywhere in this run (C3).

### 1.2 Type

**Fonts available.** The repo has no font files, no `@font-face` and no font CDN. Every font is a system font. On the owner's Windows machine `C:\Windows\Fonts` contains **Century Gothic** (`GOTHIC.TTF`, installed by Office: a wide geometric sans, the closest match to the Login v2 wordmark), **Segoe UI Semibold Italic** (`seguisbi.ttf`, close to the italic tagline), **Bahnschrift** (variable DIN with a width axis, closest to the condensed Frame 1 logo), Trebuchet, Candara, Corbel and Arial Black. iOS and macOS have Futura and Avenir Next. Android has none of these and falls back to Roboto.

**Decision:** no web font this run. The wordmark is an **inline SVG `<text>` with `textLength` + `lengthAdjust="spacingAndGlyphs"`**. Whatever font the device has, the word is drawn at exactly the wide proportion of the Figma wordmark, and it stays real, accessible text. The font question is conflict **C4**.

| Role | Spec |
|---|---|
| Login wordmark | SVG, `font-family: var(--display)`, `font-weight: 500`, fill `var(--ink)`, stretched to `textLength="400"` in a 400-wide viewBox (Section 3.1) |
| Header wordmark | HTML text, `font: 500 1.2rem/1 var(--display)`, letter-spacing `.01em`; "my" and "Magazine" in `--bar-ink`, **"Pole" in `--bar-accent`** [MB `06`] |
| Tagline | `font: italic 600 1rem/1.3 var(--sans)` (1.125rem from 700 px up), colour `--ink`, title case "Log Moves, Track Progress, Browse Inspo" [MB `03b`] |
| h1 page titles | unchanged: 700 `clamp(2rem, 6vw, 2.7rem)` `var(--serif)` [Conv, C5] |
| Section labels | unchanged small grey caps (`.subhead`, `.block-head h2`) [Conv] |
| Field labels | 700 .9rem `--sans`, `--ink`, **above** the field [MB `03b`] |
| Body / UI | `--sans` 1rem; row titles 650; secondary .85rem `--muted` |
| Weights | Nothing above 700 (palette check) |

### 1.3 Shape

- **Buttons: pills** (`--radius-pill`) everywhere. Login v2 is the owner's named target [Owner], and the app already uses pills [Conv]. The `06` card's ~8 px buttons are noted in C6.
  - Primary `.btn.primary`: fill `--accent`, label `--accent-ink`, no border, min-height 48 px on Login and in the form bar, 44 px elsewhere. Hover `--accent-hover`. Disabled: opacity .45 (as now). Focus: 2 px `--focus` ring, offset 2 px.
  - Secondary `.btn`: `--surface` fill, **1 px `--border`** outline (was `--line`; the `06` "Browse inspo" button has a dark outline, and 3:1 makes it read as a control [WCAG 1.4.11]), `--ink` label. Hover border `--ink`.
- **Fields** (`input[type=text|search|password|email|number|date]`, `select`, `textarea`, `.tag-input`): fill `--field`, 1 px `--border`, radius `--radius-field` (6 px), min-height 48 px, padding 12 px 14 px. Focus: border `--accent` plus the existing 3 px `color-mix(--accent 28%)` outline. Error: border `--danger`, and a message under the field in `--danger` .85rem 600. Disabled: opacity .55, `cursor: not-allowed`. The search box keeps its pill shape with the ice fill.
- **Cards:** radius `--radius` (12 px), `--surface` fill, no shadow. **Rule [Norman: affordances]:** a card you can tap (move row, collection tile) has a **1 px `--border`** outline; a card that only groups things (`.form-card`, detail cards) keeps the **1 px `--line`** hairline.
- **Chips inside fields** (`.tag-input .chip`): `--surface` fill with 1 px `--border`. Grey on ice would muddy.
- **Checked chips** (`.check-chip`): unchanged logic (accent-soft fill, accent-strong edge and text), so the pink-on-pink rule holds.

### 1.4 Header bar (app-wide)

At 375 px, top to bottom:
- `.topbar`: sticky, `--bar` fill, height 52 px + `env(safe-area-inset-top)`, padding 0 16 px.
- Left: the header wordmark `my<span class="brand-pole">Pole</span>Magazine`. Replace the `<em>my</em>` in `index.html`; the link stays `href="#/"`, and its accessible name stays "myPoleMagazine".
- Right (signed in): **Journal button.** It replaces the floating `.journal-fab`. It's a 44 px tall pill with transparent fill, a 1 px `rgb(255 255 255 / .28)` outline, the existing clipboard icon (18 px) plus the word **"Journal"** in `--bar-ink` 600 .85rem, and `aria-haspopup="dialog"`. It opens the same journal drawer. **Why:** the floating button covers the Dictionary's + buttons, Log out and the Add goal sheet footer [N4 sev 2; brief target], and it has no label [Norman: discoverability, signifiers; UN T5]. The floating button and its drag behaviour are removed. Flagged as **C7**.
- The bottom tab bar on the phone: unchanged structure. Active colour `--accent` (now `#EC0E88`; 4.06:1 on the bar, which passes as a non-text indicator and as large text with the icon. The word under it is .68rem, so the active **label** uses `--bar-accent` (4.84:1)).

From 701 px up: the bar is 56 px. Wordmark left; nav tabs as today, then the Journal pill as the last item before the account icon. Active-tab underline `--accent`.

Signed out (`#/auth`, `#/forgot`, `#/reset`, and `#/support` while signed out): the developer adds `body.signed-out`.
- From 701 px up, the bar becomes the Login v2 top row: `--paper` fill, 1 px `--line` bottom border, header wordmark in `--ink` with "Pole" in `--accent-strong`, and a "Need help?" link at the right (`--accent-strong`, 44 px target).
- At 700 px and below on `#/auth` only, the top bar is **not shown** (`display: none`). The big wordmark is the header, so the brand no longer appears twice **[UN T0]**. On `#/forgot`, `#/reset` and `#/support` the phone shows the paper bar with wordmark only.

### Feeling in three words
**Bold, playful, glam**, applied as "glam at the door, calm at work".

---

## 2. Conflicts for the owner

For each: what this run does now (the existing convention), and what I'd do if you pick the board.

| # | Conflict | This run (convention kept) | If you choose the board |
|---|---|---|---|
| **C1** | **Ink darkness.** Board ink `#0F0E1A` (18.7:1) vs your softened `#2c2a33` (13.8:1 on the new paper) and the charcoal bar `#1c1b20` | `--ink #2c2a33`, `--bar #1c1b20`. Only the label *on* magenta becomes `#0F0E1A`, because `#1c1b20` on the new magenta fails AA (4.06:1) | `--ink`, `--bar` and `--achieved-bg`/`--lvl3-bg`/`--lvl3-fill` → `#0f0e1a`. All pairs still pass; ink on star rises to 4.54 |
| **C2** | **Dark mode with no colour cast.** The board's ink is blue-violet, ice is blue, and the Figma has no dark palette | Dark greys stay neutral (`#121212/#1e1e1e/#2c2c2c`). `--field` dark is neutral `#242424`; `--border` dark is neutral `#7a7a7a`. Only the pink carries colour | Dark page `#0f0e1a`, surface `#1a1828`, field `#1b2a33` (ice-tinted), border `#7d7799`. I'd re-check every pair before shipping |
| **C3** | **Lime vs the palette check.** The check doesn't forbid lime, but your palette is "black, white, and hot pink", and nothing in the check keeps lime on ink only | **No lime** in this run | Add `--lime #d0ec21` (same in dark) and use it only on `--bar`: the "New" badge in the header, and an achieved mark on the move page. Add check pair `--bar` on `--lime` (12.8:1) and a rule that fails if `var(--lime)` appears in any rule whose background isn't `--bar` |
| **C4** | **Fonts.** The Figma font names couldn't be read. There's no build step, and no CDN without your OK | System stacks only. The wordmark is an SVG `<text>` stretched to the wide proportion. Century Gothic is used where installed (yours has it), then Futura / Avenir Next on Apple, then Segoe UI / Roboto | Tell me the families. Then either (a) self-host the woff2 files in `/fonts` and add them to `SHELL` in `sw.js`, or (b) hand the wordmark to the developer as outlined SVG paths exported from Figma (best: identical on every device, no font needed) |
| **C5** | **Title type.** The `06` card sets titles in bold sans; you chose serif h1 page titles | Serif h1 stays | h1 → `700 clamp(1.8rem,5.5vw,2.4rem) var(--sans)`, letter-spacing -.02em |
| **C6** | **Button shape.** Pills on Login v2 vs ~8 px radius on `06` | Pills everywhere (Login v2 is the named target, and it's what the app has) | `.btn` radius → 8 px app-wide; the Login button stays a pill |
| **C7** | **Journal button.** You chose a floating, draggable journal button; the brief says it must never cover a control | Moved into the header as a labelled "Journal" pill | Keep floating, but add the word "Journal" to it, and give every page and list 88 px bottom padding plus 64 px right padding on rows. That still overlaps rows mid-scroll, which is why I don't recommend it |
| **C8** | **Status on My moves rows.** The user advocate wants status on each row (T3); you decided list rows show no status | No status on rows. Rows gain an **"Updated …" date** (no status implied) | Add a status pill (`.badge-goal/-progress/-achieved`, existing tokens) after the date, plus a status filter row above the list |
| **C9** | **Collection tiles on the phone.** You restored large 4:3 tiles; the brief requires moves above the fold at 375 px | Tiles keep their look (outline, + tile first, pink count) but sit in **one horizontally scrolling row** on phones. The desktop grid is unchanged | — (needed for the brief target) |
| **C10** | **"Remember me"** is in Login v2 | **Left out.** The app keeps a dancer signed in on the device anyway, so the checkbox would do nothing [UN; brief] | A real control would need "don't keep me signed in" (session-only storage): a store change, not UI. Later |

---

## 3. Screen plans

### 3.1 Login (`#/auth`, signed out)

**Purpose:** a returning dancer gets into her pole app in one go, and recognises it as hers. **Primary action:** Log in.

#### Layout at 375 × 812 (form first) [Owner; UN T0]

No top bar on this route at phone width. `main` padding is 32 px top and 20 px sides; the content column is `max-width: 400px`, centred.

1. **Wordmark + star** (SVG, `role="img"`, `aria-label="myPoleMagazine"`, wrapped in `<h1 class="brand-lg">`): rendered **300 px wide** (scales down with the column at 320 px), centred.
2. **Tagline** `<p class="tagline">`: "Log Moves, Track Progress, Browse Inspo", italic 600 1rem, `--ink`, centred, margin 4 px 0 28 px.
3. **Email** field: label "Email" above, input `type=email`, placeholder **"you@example.com"**, `autocomplete="email"`, ice fill.
4. **Password** field: label "Password" above. Input `type=password`, placeholder **"Enter your password"**. Inside the field at the right there's a **"Show"** text button (the Figma has it): 44 × 44 px hit area, `--accent-strong` 600 .85rem, `aria-pressed`, toggles to **"Hide"** and switches the input type. The input gets `padding-right: 64px`.
5. **Row under Password**, right-aligned: **"Forgot your password?"** link → `#/forgot`, `--accent-strong`, .9rem, 44 px tall hit area. It replaces the Remember-me row (C10) and sits where Figma puts Forgot password.
6. **Log in** button: `.btn.primary.block`, pill, **48 px**, full width, label "Log in" in `--accent-ink`, 700 1rem. Margin-top 8 px.
7. **Inline error** slot `<p class="form-error" role="alert">`, under the button, hidden until needed.
8. **"New here? Create an account"**, centred, .95rem: "New here?" in `--muted`, "Create an account" a link-button in `--accent-strong` 600 with a 44 px hit area → switches to sign-up mode.
9. **"Need help?"** link, centred, on its own line, `--accent-strong`, 44 px hit area → `#/support`. On desktop it moves to the top bar.
10. **Reduced illustration** (phone only): the reclining silhouette alone, **200 px wide**, `--ink`, centred, 32 px below the links, on a 1 px `--line` floor line 240 px wide. `aria-hidden="true"`. No pole, no flourish, no condensed wordmark.

With the keyboard closed at 375 × 812, items 1–8 fit on screen without scrolling (estimate: 32 + 92 + 50 + 82 + 82 + 44 + 56 + 44 ≈ 482 px).

#### Desktop (≥ 960 px): Login v2 "one canvas" [MB `03`]
- Paper top bar (Section 1.4): small wordmark left, "Need help?" right, hairline under.
- Below it, a two-column grid filling `min-height: calc(100vh - 57px)`: **left illustration panel** `1fr`, **right form column** `400px` with 64 px side padding, vertically centred. Items 1–8 as above, left-aligned (the wordmark is 360 px wide). Item 9 is hidden (it's in the bar). Item 10 is hidden (the full illustration replaces it).
- Between 701 and 959 px: one centred column like the phone, with the paper top bar.

#### Illustrations (inline SVG; `aria-hidden="true"` except the wordmark)

**A. Wordmark with star.** `viewBox="0 0 400 92"`:
- Star, drawn first (behind): `<polygon fill="var(--star)" points="244,4 256.2,33.3 287.7,35.8 263.7,56.4 271,87.2 244,70.7 217,87.2 224.3,56.4 200.3,35.8 231.8,33.3"/>`. That's a 5-point star with outer radius 46 and inner radius 20.7, centred at (244, 50). This puts it behind "Ma" of "Mag", about 61% along the word, and it rises well above the letters, as in `03b`.
- Text: `<text x="0" y="66" textLength="400" lengthAdjust="spacingAndGlyphs" style="font: 500 46px var(--display); fill: var(--ink)">myPoleMagazine</text>`.
- Size: 300 px wide on the phone, 360 px on desktop, `height: auto`.

**B. Pole** (desktop only). A vertical bar in the left panel, 22% from its left edge, running from the panel top to the floor line. `<rect width="8" rx="4" fill="var(--ink)">`, plus a highlight `<rect x="2" width="2" fill="var(--paper)" opacity=".35">` running its length (the chrome glint).

**C. Floor line** (desktop only). 1 px `--ink` line across the panel at 86% of its height, from 8% to 92% of its width.

**D. Reclining dancer silhouette.** One `<path fill="var(--ink)">` in `viewBox="0 0 320 120"`, floor at y = 112. She lies on her back, head toward the pole, one knee bent, one leg raised with a platform heel. Shapes, which can be separate subpaths of one path:
- head: circle (40, 92) r 11
- hair: a tear shape trailing left from the head to (14, 110)
- torso: `M50 96 C80 84 120 86 150 92 L152 108 C120 110 80 110 52 108 Z`
- arm along the floor behind the head: `M56 100 L22 110 L24 113 L60 106 Z`
- bent leg: thigh `M140 92 L190 60 L198 64 L158 104 Z`, shin `M190 60 L244 100 L238 106 L186 68 Z`
- platform shoe on the bent leg: sole `M234 100 L260 100 L260 112 L234 112 Z`, heel spike `M236 104 L232 112 L236 112 Z`
- raised leg: `M146 90 L268 14 L276 22 L156 104 Z`
- platform shoe on the raised leg: platform `M266 8 L290 4 L292 14 L272 22 Z`, heel spike `M270 20 L262 34 L266 34 L276 22 Z`

Desktop: 340 px wide, sitting on the floor line, with the head 12 px right of the pole. Phone: 200 px, under the links (item 10).

**E. Condensed wordmark** (desktop only, the Frame 1 echo in `03`). `<text textLength="260" lengthAdjust="spacingAndGlyphs" style="font: 400 120px Bahnschrift, 'Arial Narrow', var(--sans); fill: var(--ink)">myPoleMagazine</text>` in a `0 0 260 140` viewBox. It stands just right of the pole with its baseline on the floor line, 260 px wide. A magenta block behind its first letters: `<rect x="18" y="40" width="58" height="44" fill="var(--accent)">`. Text over the block is decorative and `aria-hidden`.

**F. Flourish** (desktop only). Faint pink swirls in the top-left of the panel, 280 × 220 px. Three spiral curls drawn as `<path fill="none" stroke="var(--accent)" stroke-width="1.5" stroke-linecap="round" opacity=".22">`, each a cubic Bézier S-curve ending in a 2-turn spiral of radius 10–18 px, plus five small outline hearts (12 px, same stroke) scattered along the curls. Hidden below 960 px.

#### Components and states

| Component | States |
|---|---|
| Email / Password | **Empty:** ice fill, placeholder in `--muted` (opacity 1). **Filled:** ink text. **Focus:** `--accent` border + 3 px pink outline. **Error:** after a failed login, both fields get a `--danger` border and `aria-invalid="true"`. **Disabled:** while logging in |
| Show / Hide | Default "Show"; pressed "Hide"; focus ring; it stays usable while the password is filled |
| Log in | **Default** enabled (native `required` blocks an empty submit, and the browser says which field). **Loading:** disabled, label "Logging in…", `aria-busy="true"`. **Error:** re-enabled, inline error shown. **Success:** goes to Home |
| Inline error | Hidden; shown with the message below, `--danger` .9rem 600, `role="alert"`. It replaces today's error **toast** [N9; the error sits next to its cause] |
| Mode links | Sign-up mode swaps the heading copy (below). Switching keeps the typed email (as today) |

#### Copy

| Where | Log in mode | Create account mode |
|---|---|---|
| Tagline | Log Moves, Track Progress, Browse Inspo | same |
| Extra field | none | "Username" above Email: placeholder "e.g. maya.spins", help "3–24 characters: letters, numbers, dots, dashes or underscores" |
| Password placeholder | Enter your password | Choose a password (6+ characters) |
| Button | Log in / Logging in… | Create account / Creating account… |
| Under button | New here? **Create an account** | Already have an account? **Log in** |
| Forgot row | Forgot your password? | hidden |
| Wrong credentials | That email and password don't match. Check them, or reset your password. | n/a |
| Network / other error | Couldn't log in: {error message}. Try again in a moment. | Couldn't create the account: {error message} |
| Sign-up needs confirmation | (existing toast kept) Account created. Check your email for the confirmation link, then log in. | |

#### Removed or moved, and why
- **The duplicate wordmark** in the black top bar on the phone is removed [N8; UN T0].
- **The serif "*my*PoleMagazine"** is replaced by the wide wordmark with the star [Owner; MB `03`].
- **"Create account · Forgot · Need help" on one small line** becomes three separate links with 44 px targets, placed where Login v2 puts them [UN T0; one-handed use].
- **Error toast** → inline alert [N9].
- **Remember me** is not added (C10).
- **Show password** is added [UN T0; N5, preventing typos on a phone keyboard; MB `03` shows "Show"].
- **Privacy / Terms** footer links from the Figma aren't added: those pages don't exist (Later).

#### Acceptance criteria: Login
Checked at `http://localhost:8124` (signed out). **Never type into the email or password fields**; where a criterion needs input, check it in the preview harness or by code reading, and say which.

- **LG-1** At 375 × 812, the page shows the wordmark exactly once. No dark top bar is visible.
- **LG-2** The wordmark reads "myPoleMagazine" (accessible name, checked in the accessibility tree) and has a magenta five-point star behind the letters "Ma", rising above the top of the letters.
- **LG-3** The tagline reads exactly "Log Moves, Track Progress, Browse Inspo" and is italic.
- **LG-4** The Email and Password fields have their labels **above** them, a light-blue fill (computed `background-color` `rgb(211, 240, 254)` in light mode), a 1 px border, and placeholders "you@example.com" and "Enter your password".
- **LG-5** The password field has a "Show" button inside it at the right. Clicking it (with the field empty) changes it to "Hide" and the input's `type` to `text`; clicking again restores "Show" and `password`.
- **LG-6** "Forgot your password?" is under the password field, right-aligned, and opens `#/forgot`.
- **LG-7** "Log in" is a full-width pill, at least 48 px tall, with a magenta fill (`rgb(236, 14, 136)`) and a dark label.
- **LG-8** There's no "Remember me" checkbox anywhere on the page.
- **LG-9** "Create an account" switches the form to sign-up mode (a Username field appears, the button reads "Create account", and the link under it reads "Already have an account? Log in"). The link switches back.
- **LG-10** "Need help?" is visible and opens `#/support`: below the form at 375 px, top-right of the bar at desktop width.
- **LG-11** At 375 × 812 with no keyboard, everything from the wordmark down to "New here? Create an account" is visible without scrolling.
- **LG-12** Every link and button on the page has a tap target of at least 44 × 44 px (measured in DevTools).
- **LG-13** At ≥ 1280 × 800: a paper-coloured top row with a small wordmark at the left and "Need help?" at the right; the form column on the right; on the left, a vertical pole, a floor line, a reclining silhouette with a platform heel, a tall condensed wordmark with a magenta block, and faint pink swirls at the top-left.
- **LG-14** At 375 px, only the small reclining silhouette appears, below the links (no pole, no swirls, no condensed wordmark).
- **LG-15** At 320 px wide there's no horizontal scrollbar, and the wordmark and tagline are fully visible (the tagline may wrap to two lines).
- **LG-16** In dark mode: the page is `#121212`, the fields are `#242424` with light text, the star is deep magenta (`#c2096f`), the wordmark letters are light, and the Log in label stays dark on pink.
- **LG-17** (Preview harness or code reading) A rejected login shows "That email and password don't match. Check them, or reset your password." under the Log in button, with no toast. During the request the button reads "Logging in…" and is disabled.

---

### 3.2 Add move (`#/move/new`, and the same form for `#/move/:id/edit`)

**Purpose:** get a move down right after class: the name first, everything else optional. **Primary action:** Add move.

#### Layout at 375 × 812, top to bottom
1. `.page-bar` back link "‹ Cancel" (unchanged).
2. `.page-head`: h1 **"New move"** (serif [Conv]), and under it `<p class="lede">` **"Only the name is needed. Add the rest now or later."** [UN priority 1; Norman: constraints; N7].
3. **Card 1, "The move"** (`.form-card`, `--line` hairline):
   - **Name.** Label "Name" + `<span class="req">Required</span>` (.75rem 700 `--accent-strong`, letter-spacing .04em). Input placeholder "e.g. Fireman spin", `autofocus` on a new move (already `nameInput.focus()`; also `enterkeyhint="done"`). The dictionary line under it is unchanged ("Not in the dictionary · **Link**" / "In the dictionary as **X** · **Change**"), and **Link/Change** becomes 44 px tall.
   - **Status.** Legend "Status". Segmented control with **Not started** selected by default (status needs a value; keeping the 2 × 2 wrap under 520 px [Conv]).
   - **How hard is it for you?** Legend, then the value in `--muted`: **"Not rated"** until a bar is tapped, then the word (Easy … Brutal [Conv]). **No bar is checked on a new move** [brief target; N5; Norman: constraints; UN checklist 4]. Once one is chosen, a **"Clear"** text button (`.btn-text`, 44 px) appears at the right of the legend; it unchecks all bars and sets "Not rated".
4. **Subhead** (small grey caps) **"Details · optional"**. Then **Card 2** (`.form-card`):
   - **Entries**: tag field, placeholder "How you get in, e.g. Front hook"
   - **Exits**: placeholder "How you get out, e.g. Floor sit"
   - **Combos**: placeholder "Moves it flows into"
   - Each tag field has help text under it, `.field-help`: **"Press Enter or comma to add each one."** [UN T2; Norman: signifiers]. When the field has typed text, a round **"Add"** button (44 × 44, `--accent` fill, ink + icon, `aria-label="Add to entries"` etc.) appears at the right end inside the field. Tapping it commits the chip, the same as Enter.
   - **Notes**: textarea, placeholder **"Side, grip, cues, what to work on next"** [UN summary: prompt for side and grip without new fields].
5. **Subhead "Collections & media · optional"**. **Card 3**: Collections chips (unchanged behaviour, Current goals included) and Photos & videos (`.drop-btn`, "Add photos or videos").
6. **Edit mode only:** "Delete move" (unchanged).
7. **`.form-bar`**, sticky above the tab bar: **Cancel** (secondary pill) | **Add move** (primary pill, 48 px). On the phone, both are `flex: 1`, with Add move on the right (thumb side).

The order is the same as the move page's attributes (Entries, Exits, Combos, Notes, then Collections and media) [brief target "details look the same"; N4]. Seven cards become three, and the "optional" labels make the priority visible [N7, N8; UN priority 1].

On form pages, add `html { scroll-padding-bottom: 150px; }` (`body.on-form`) so a focused field is never hidden under the sticky bar [UN T2: the bar sat on Entries].

**Desktop (≥ 701 px):** the form column is `max-width: 640px`, left-aligned under the page head. The form bar is right-aligned with min-width 128 px buttons and stays sticky at the bottom of the viewport. Nothing else changes.

#### Components and states

| Component | Empty | Filled | Focus | Error | Loading | Disabled |
|---|---|---|---|---|---|---|
| Name | ice, placeholder, caret in it on open | ink text; dictionary line updates as now | pink border + ring | `--danger` border, message under: **"Give the move a name."**, focus moves here, `aria-invalid` | disabled while saving | while saving |
| Status | "Not started" selected | chosen pill (progress tokens for In progress and Achieved [Conv]) | 2 px `--focus` ring | n/a | — | while saving |
| Difficulty | no bar filled, "Not rated" | bars filled to the choice, word shown, "Clear" visible | ring on the bar | n/a | — | while saving |
| Tag fields | placeholder + help line | chips (white, `--border`) + "Add…" placeholder | pink border on the whole field; the Add button appears when text is typed | n/a (duplicates are ignored, as now) | — | while saving |
| Notes | placeholder | grows with text (as now) | pink border | n/a | — | while saving |
| Add move | enabled | enabled | ring | see Name | label **"Adding…"**, disabled, `aria-busy` | — |
| Save failure | — | — | — | banner above the form bar, `role="alert"`: **"Couldn't save the move: {message}. Nothing you typed is lost."**; the button re-enables | — | — |

- **Cancel with unsaved input** (anything typed, chosen or picked): `confirmDialog` titled **"Discard this move?"**, body "What you've typed won't be saved.", confirm **"Discard"** (danger), other button **"Keep editing"** [N3, N5; confirm dialogs may have two buttons per Conv]. With nothing entered, Cancel leaves straight away.
- **After saving a new move:** if the form was opened from My moves (or with no origin), **open the new move's page** (`returnFromForm('#/move/' + saved.id)`, so Back goes to My moves) [Norman: feedback; UN T1: "she sees it was saved"]. If it was opened from the Dictionary, a trick page or a collection, return there as today, with the existing "Move added." toast. Edits return to the move page, as now.
- The "Give the move a name first." **toast** is replaced by the inline error [N9].

#### Removed or moved
- The pre-selected "Challenging" is removed [brief; N5; Norman: constraints].
- Seven cards become three, with "optional" subheads [N7 sev 3, N8].
- The help line and Add button on tag fields are added [Norman: signifiers; UN T2].
- Notes placeholder: side and grip prompts are added instead of new fields [UN checklist 14–16].
- Validation toast → inline [N9]. A discard confirm is added [N3].

#### Acceptance criteria: Add move
Use names starting "QA test" for anything saved; delete only those.

- **AM-1** At 375 × 812, opening My moves → "+ New move" shows "New move", the line "Only the name is needed. Add the rest now or later.", and the Name field with the text caret in it (typing goes straight into it without a tap).
- **AM-2** The Name label carries a "Required" tag; no other field carries "Required".
- **AM-3** On a new move, none of the five difficulty bars is filled, and the label reads "Not rated".
- **AM-4** Tapping the third bar fills bars 1–3 and shows "Challenging" plus a "Clear" button; "Clear" empties the bars and shows "Not rated" again.
- **AM-5** Status shows "Not started" selected on a new move.
- **AM-6** The form has exactly three cards; the second and third are headed "Details · optional" and "Collections & media · optional"; the field order is Name, Status, How hard is it for you?, Entries, Exits, Combos, Notes, Collections, Photos & videos.
- **AM-7** Each of Entries, Exits and Combos shows "Press Enter or comma to add each one." Typing "QA test hook" into Entries shows an "Add" button inside the field; tapping it turns the text into a chip.
- **AM-8** The Notes placeholder reads "Side, grip, cues, what to work on next".
- **AM-9** With only "QA test name only" typed, tapping Add move saves and opens that move's page (the URL is `#/move/<id>`, the title "QA test name only"). Browser Back then shows My moves with that move as the first row.
- **AM-10** Tapping Add move with an empty Name shows "Give the move a name." under the field in red, the field gets a red border and the caret, nothing is saved, and no toast appears.
- **AM-11** After typing in Name, tapping Cancel asks "Discard this move?" with "Discard" and "Keep editing". "Keep editing" returns to the form with the text kept. With nothing typed, Cancel leaves without asking.
- **AM-12** While saving, the button reads "Adding…" and can't be tapped again.
- **AM-13** Adding from the Dictionary's + on a trick still pre-fills the name and "In the dictionary as …", and saving returns to the Dictionary (T4 unchanged).
- **AM-14** On any field, focusing it scrolls it fully above the sticky Cancel / Add move bar (check Entries and Notes at 375 × 812).
- **AM-15** Cancel and Add move are each at least 44 px tall; Add move is the right-hand button on the phone.
- **AM-16** Fields have the ice fill, a 1 px border and a 6 px radius; chips inside tag fields are white with a 1 px border.
- **AM-17** At 320 px, no horizontal scroll; the Status pills and the difficulty bars fit.
- **AM-18** In dark mode, field fills are neutral grey (`#242424`), text is light, and placeholders are readable.
- **AM-19** *(Needs schema: passes only after `supabase/difficulty-optional.sql` is run. Before that, QA records "blocked by schema", not "fail".)* A move saved with no difficulty shows no difficulty word on My moves, and "Not rated" with no bars filled on its move page.
- **AM-20** Editing an existing move shows "Edit move", its saved difficulty filled in, and the button "Save changes", which returns to the move page.

---

### 3.3 My moves (`#/moves`)

**Purpose:** find any of my moves fast and see where each is at; it's also where new moves start. **Primary action:** "+ New move". **Secondary:** search, open a move.

#### Layout at 375 × 812, top to bottom
1. `.page-head`: h1 "My moves" (serif) and, right, **"+ New move"** (primary pill, 44 px).
2. **Invitations**, if any: full-width invite cards (as today) above the strip. They're questions, so they stay big.
3. **Collections strip** [brief target; N8 sev 3; UN priority 3; C9]: subhead "COLLECTIONS". `.coll-grid` becomes `display: flex; overflow-x: auto; scroll-snap-type: x mandatory; gap: 8px;` with the strip extending to the screen edges (`margin: 0 -20px; padding: 0 20px 4px`). Tiles are **136 × 84 px**, 12 px radius, 1 px `--border`, name at top-left (2 lines max), count pill at bottom-right, "New collection" tile first with a dashed border and +. At 375 px, two tiles and part of a third show, and the cut-off tile signals that the row scrolls [Norman: signifiers]. Margin-bottom 20 px.
4. **Moves block:** block-head "MOVES 6".
5. **Search box:** ice pill, placeholder "Search moves, entries, notes…" (unchanged behaviour).
6. **Move list:** separate **move cards** [MB `06`] with an 8 px gap instead of one grouped list. Each card: min-height 64 px, padding 12 px 16 px, `--surface` fill, 1 px `--border`, 12 px radius.
   - Line 1: name (650, 1rem, one line with ellipsis) and the book icon if it's linked (as now).
   - Line 2 (`--muted` .85rem): **difficulty word** if rated · **"Updated {date}"** · collection tags (as now). Date format, from `updatedAt`: "Updated today", "Updated yesterday", "Updated Tue" (within 6 days), "Updated 12 Nov" (this year), "Updated 12 Nov 2025" [UN T3, checklist 12; N6: recognition, not recall of the exact name].
   - Chevron at the right.
   - Hover/focus: border `--ink`, focus ring 2 px `--focus`.
   - The list stays sorted newest-updated first (as now), so a just-saved or just-changed move is on top.
7. The floating journal button is gone from this screen (now in the header, C7). The list ends with 24 px of space above the tab bar.

Above-the-fold check at 375 × 812: top bar 52 + main padding 24 + page head ~78 + collections label and strip ~136 + block head and search ~112 puts the first move card at about y = 402 and the tab bar at y ≈ 750, so **at least 4 full move cards are visible**.

**Desktop (≥ 701 px):** the collections keep the tile grid (owner preference) but with `minmax(160px, 1fr)` and `aspect-ratio: auto; min-height: 96px`, so they take one row at 820 px wide. The list is a single column of move cards. Nothing else changes.

#### Components and states

| Component | States |
|---|---|
| Collections strip | **Empty** (no collections): only the "New collection" tile. **Filled:** tiles. **Focus:** tile focus ring; the strip scrolls a focused tile into view. **Loading:** see list. |
| Search | **Empty:** placeholder. **Filled:** clear × (32 px visible, 44 px hit area); the count reads "3 of 6". **No match:** "No moves match "{query}"." plus a **"Clear search"** text button under it. **Focus:** pink border + ring |
| Move list | **Loading:** three placeholder cards (64 px, `--surface-2` bars for name and sub line, `aria-busy="true"` on the list). The block count isn't shown until the moves arrive [N1 sev 2; Norman: feedback]. **Empty** (no moves): `.empty` card with heading "No moves yet", text "Log the first move you're working on. Only the name is needed.", primary button "+ New move". **Error:** "Couldn't load your moves: {message}." with a "Try again" button |
| Move card | default, hover (border `--ink`), focus ring, pressed (scale .99) |

#### Copy
"My moves", "+ New move", "COLLECTIONS", "New collection", "MOVES", "Search moves, entries, notes…", "Updated today / yesterday / {weekday} / {d Mon} / {d Mon yyyy}", "No moves yet", "Log the first move you're working on. Only the name is needed.", "No moves match "{q}".", "Clear search", "Couldn't load your moves: {message}.", "Try again".

#### Removed or moved
- Big collection tiles on the phone → one-row strip [brief target; N8 sev 3; UN priority 3].
- Grouped list → outlined move cards [MB `06`; Norman: affordances].
- Date added to rows; status still not shown (C8) [UN T3; Conv].
- The floating journal button no longer covers rows (C7) [N4].
- A loading state is added [N1].

#### Acceptance criteria: My moves
- **MM-1** At 375 × 812, with at least 4 moves, the first move card is fully visible without scrolling, and at least 3 full move cards are visible above the tab bar.
- **MM-2** At 375 px, collections show as one horizontal row of tiles, "New collection" first; part of a third tile is visible when there are 3 or more; swiping the row sideways shows the rest. The page itself has no horizontal scroll.
- **MM-3** At ≥ 1024 px wide, collections show as a grid of tiles (not a scrolling strip).
- **MM-4** Each move is its own card with a visible 1 px border and rounded corners, separated from the next by a gap.
- **MM-5** Each card's second line shows "Updated …" in the format above. A move changed today reads "Updated today".
- **MM-6** No card shows a status (Not started / In progress / Achieved / Needs review) (C8).
- **MM-7** After AM-9, "QA test name only" is the first card, and it shows no difficulty word (after schema) or "Challenging" (before schema).
- **MM-8** Typing "zzzz" in search shows "No moves match "zzzz"." and a "Clear search" button that empties the search and brings the list back.
- **MM-9** No floating round button appears over the list at any scroll position; a "Journal" button is in the top bar and opens the journal drawer.
- **MM-10** "+ New move" opens the Add move form.
- **MM-11** Move cards and collection tiles are at least 44 px tall; the search clear button's hit area is at least 44 × 44 px.
- **MM-12** At 320 px, no horizontal page scroll; long move names end in an ellipsis on one line.
- **MM-13** In dark mode, cards are `#1e1e1e` with a grey border (`#7a7a7a`), and the "Updated" text is readable grey.
- **MM-14** With network throttling ("Slow 3G"), placeholder rows show while the list loads, and the "MOVES" count doesn't show a number over an empty area.

---

## 4. App-wide restyle: acceptance criteria (GL-)

- **GL-1** `npm run check` passes, including the new contrast pairs added to `tools/check-palette.mjs` (Section 1.1).
- **GL-2** In light mode, computed values on `:root`: `--paper` `#fdfcfb`, `--accent` `#ec0e88`, `--accent-strong` `#c2096f`, `--accent-ink` `#0f0e1a`, `--muted` `#686480`, `--border` `#8e86a0`, `--field` `#d3f0fe`, `--accent-soft` `#f8ddf6`, `--ink` `#2c2a33` (C1 kept).
- **GL-3** In dark mode (Settings → Dark), `--paper` `#121212`, `--surface` `#1e1e1e`, `--field` `#242424` and `--border` `#7a7a7a` all have equal R, G and B (no colour cast).
- **GL-4** The header wordmark on every signed-in screen reads "myPoleMagazine" in a sans (not serif, not italic), with "Pole" in pink and the rest light, on the dark bar.
- **GL-5** Every `.btn` is a pill. Primary buttons are magenta with a dark label; secondary buttons are white with a visible grey-violet 1 px outline (`#8e86a0`).
- **GL-6** Every text input, select and textarea in the app (check Add move, the journal drawer, Account settings, the Dictionary search) has the ice fill in light mode, a 1 px `#8e86a0` border and a 6 px radius.
- **GL-7** Cards have a 12 px radius. Tappable cards (move cards, collection tiles) have the `#8e86a0` outline; grouping cards (`.form-card`, move-page detail card) keep the light hairline.
- **GL-8** No lime (`#d0ec21`) appears anywhere (C3).
- **GL-9** h1 page titles are still in the serif (C5).
- **GL-10** There's no floating journal button on any screen. A "Journal" pill (icon + word) sits in the top bar on phone and desktop and opens the journal drawer (C7).
- **GL-11** At 320 px, Home, My moves, Add move, the Dictionary, a move page and Account have no horizontal scroll and no clipped text.
- **GL-12** Keyboard Tab through Home shows a visible pink focus ring on every link and button.
- **GL-13** The Dictionary's + buttons, Account's Log out and the Add goal sheet footer are fully visible and tappable at 375 × 812 (the old floating button no longer covers them).
- **GL-14** Placeholder text in fields is fully opaque `--muted` (computed `opacity: 1`).
- **GL-15** `CACHE` in `sw.js` is bumped and `npm run stamp` was run (shell files changed).

**Count:** Login 17, Add move 20, My moves 14, app-wide 15. **66 criteria in total.**

---

## 5. Schema needs

**Needs schema: `moves.difficulty` nullable.** The base `moves` table isn't in `supabase/`, and `store.saveMove` forces `difficulty` to 1–5 (default 3), so "not rated" can't be stored today.
- New file `supabase/difficulty-optional.sql`, which the owner runs (agents never run SQL): `alter table public.moves alter column difficulty drop not null; alter table public.moves alter column difficulty drop default;`. Any existing `check (difficulty between 1 and 5)` still accepts null.
- Code (this run): `saveMove` sends `null` when no difficulty is chosen (and on an edit where it was cleared); `levelOf` returns `null` instead of 3 for a missing value. Every display (`moveCard`, `diffBars`, `diffPicker`, Home goal badges) shows nothing, or "Not rated" on the move page, for null.
- **Until the SQL is run:** if the insert fails with a not-null error, retry once with `difficulty: 3`, so a name-only move still saves (no regression from today), and log a console hint naming the file. AM-19 is marked "blocked by schema" until then.

No other schema is needed: "Updated" uses the existing `updated_at`.

---

## 6. Later

- **Move page:** "Achieved on {date}" from `achieved_at` [UN checklist 11]; relabel or remove the × that hides the status bar [N3, Norman: signifiers]; show statuses as one left-to-right row where they fit; ink "Dictionary" header strip on trick pages to separate them from "my move" [Norman: conceptual model].
- **Home:** a "Log a move" button, so a move can be started without the Add goal detour [UN T1].
- **Journal linked to moves** (needs schema: `journal_entries.move_id uuid null references moves(id)`) [UN checklist 13, T5].
- **Dictionary row icons + / ✓** get words ("Add", "In my moves") [Norman: signifiers; UN T4].
- **Lime accents, ink header in board ink, sans titles, dark palette from the board**, depending on the owner's answers to C1–C3 and C5.
- **Self-hosted fonts or an outlined SVG wordmark** (C4).
- **Privacy / Terms** pages and footer links (in Login v2, but no pages exist).
- **A real "Keep me signed in" option** (session-only auth storage) (C10).
- **Status on My moves rows and a status filter**, if the owner accepts C8.
- `theme-color` meta matching the new paper and bar colours.
