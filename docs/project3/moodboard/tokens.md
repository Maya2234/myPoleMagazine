# Design tokens from the Figma palette spec

Source: the palette cards in the owner's Figma (`05-palette-spec*.jpg`). Hex codes and contrast ratios are **as written on the cards**. The two tint values weren't written as hex; they were sampled from the screenshots (±2 per channel).

| Role | Share of screen | Hex | Contrast written on card | Status in Figma | Notes |
|---|---|---|---|---|---|
| Paper | 60% | `#FDFCFB` | Aa 18.7:1 (ink on paper) | kept | Page background |
| Ink | 25% | `#0F0E1A` | Aa 18.7:1 | kept | Text, header bar, dark cards. Very dark blue-violet, not neutral |
| Magenta | 10% | `#EC0E88` | Aa **ink** 4.5:1 | kept | Fill colour; text **on** it is ink, not white |
| Deep magenta | — | `#C2096F` | Aa 5.8:1 | new | Primary button with white text ("Log a move"), magenta used as text/links |
| Muted text | — | `#686480` | Aa 5.5:1 | new | Secondary text ("Last session · Tuesday") |
| Border | — | `#8E86A0` | 3.4:1 | new | Field and card outlines (3:1 is enough for non-text UI) |
| Lime | ≤ 3% | `#D0EC21` | 14.3:1 | **on ink only** | Tiny accents: badges like "3 new". Never on paper |
| Tint: lilac | 2% (with ice) | `#F4D0F2` (sampled) | 13.8:1 | kept | Highlighted rows/cards (the "Ayesha" card) |
| Tint: ice | 2% (with lilac) | `#D3F0FE` (sampled) | 16.1:1 | kept | Input field fill on the login design |

Other values seen in the designs (sampled, approximate):
- Page background of Login v2: `#FDFCFA` (= Paper)
- Login button: `#EC0E89` (= Magenta, with ink label "Log in")
- Star behind the wordmark: `#EB0D89` (= Magenta)

## Type
Font names couldn't be read in view-only mode, so these are descriptions, not names. **Ask the owner for the exact families** before shipping new fonts.
- **Wordmark:** wide, extended geometric sans, all lowercase "my" + capitalised "Pole"/"Magazine". In-app, the sample card sets "Pole" in magenta.
- **Tagline:** italic humanist sans, semibold ("Log Moves, Track Progress, Browse Inspo").
- **UI text:** plain system-style sans (labels bold, ~14–16 px equivalents; card titles bold, larger).
- **Frame 1 logo:** tall, condensed display sans (different from the v2 wordmark).

## Shape
- Cards: ~12 px radius, 1 px border in Border or no border on tint fills.
- Buttons: pill (fully rounded) on Login v2; ~8 px radius on the move-log sample. **The designer should pick one and flag it.**
- Fields: ~6 px radius, ice fill, 1 px border.

## Differences from the current app (for the designer)
The current `css/style.css` uses `--paper #f7f6f8`, `--ink #2c2a33`, `--accent #ff2d85`, `--accent-strong #a8004a`, `--muted #6b6773` and `--bar #1c1b20`. None of the Figma hex values are in the CSS yet.

Possible conflicts with conventions in `docs/project3/brief.md`:
1. **Ink colour.** The CSS comments say the owner *chose* a softened off-black for text on purpose. The Figma ink `#0F0E1A` is much darker (18.7:1).
2. **Dark mode.** The brief says dark mode uses neutral greys with no colour cast. Figma ink has a blue-violet cast, and the Figma has no dark-mode palette.
3. **Lime** is a new colour that the current palette check may not allow.
