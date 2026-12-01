"""Builds pole-chrome.svg: the word POLE as a Y2K chrome sticker, Figma-friendly (no filters)."""
import sys

OUT = sys.argv[1]

# Letters on a 100-unit cap height, chamfered techno shapes, counters cut with evenodd.
P = "M0 0H130L150 20V52L130 72H26V100H0Z M26 22H120L126 28V44L120 50H26Z"
O = "M20 0H140L160 20V80L140 100H20L0 80V20Z M32 24H128L136 32V68L128 76H32L24 68V32Z"
L = "M0 0H26V76H140V100H20L0 80Z"
E = "M20 0H140V24H26V38H118V62H26V76H140V100H20L0 80V20Z"
letters = [(P, 0), (O, 168), (L, 346), (E, 504)]

def word(attrs, dx=0, dy=0, name=None):
    gid = f' id="{name}"' if name else ""
    paths = "".join(
        f'<path fill-rule="evenodd" d="{d}" transform="translate({x + dx} {dy})"{attrs}/>' for d, x in letters
    )
    return f"<g{gid}>{paths}</g>"

# Word placement: wide italic, centred in the oval.
WORD_T = "translate(80 152) skewX(-12) scale(1.35)"

def star(cx, cy, r, name):
    k = r * 0.11
    return (
        f'<g id="{name}">'
        f'<circle cx="{cx}" cy="{cy}" r="{r * 0.75}" fill="url(#sparkGlow)"/>'
        f'<path d="M{cx} {cy - r}Q{cx + k} {cy - k} {cx + r} {cy}Q{cx + k} {cy + k} {cx} {cy + r}'
        f'Q{cx - k} {cy + k} {cx - r} {cy}Q{cx - k} {cy - k} {cx} {cy - r}Z" fill="#fff"/>'
        f"</g>"
    )

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="440" viewBox="0 0 1000 440" fill="none">
<title>POLE chrome sticker</title>
<defs>
  <!-- The chrome body: pale top, a hard "horizon" at the middle, lighter again at the bottom. -->
  <linearGradient id="chrome" x1="0" y1="0" x2="0" y2="100" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#F6E6FD"/>
    <stop offset=".22" stop-color="#DDB3F0"/>
    <stop offset=".49" stop-color="#B57AD9"/>
    <stop offset=".5" stop-color="#8E4FBA"/>
    <stop offset=".72" stop-color="#B27AD6"/>
    <stop offset="1" stop-color="#EBC6F7"/>
  </linearGradient>
  <linearGradient id="gloss" x1="0" y1="0" x2="0" y2="48" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#fff" stop-opacity=".75"/>
    <stop offset="1" stop-color="#fff" stop-opacity=".05"/>
  </linearGradient>
  <radialGradient id="plate" cx="500" cy="220" r="470" gradientTransform="translate(0 220) scale(1 .4) translate(0 -220)" gradientUnits="userSpaceOnUse">
    <stop offset=".7" stop-color="#fff"/>
    <stop offset=".9" stop-color="#FCEAF5"/>
    <stop offset="1" stop-color="#F4C3E1"/>
  </radialGradient>
  <linearGradient id="ring" x1="30" y1="0" x2="970" y2="0" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#F06BB4"/>
    <stop offset=".14" stop-color="#FFE3F2"/>
    <stop offset=".3" stop-color="#E9579F"/>
    <stop offset=".46" stop-color="#FFFFFF"/>
    <stop offset=".62" stop-color="#F58CC6"/>
    <stop offset=".8" stop-color="#FFF0F8"/>
    <stop offset="1" stop-color="#E24E99"/>
  </linearGradient>
  <radialGradient id="sparkGlow">
    <stop offset="0" stop-color="#fff"/>
    <stop offset=".35" stop-color="#fff" stop-opacity=".55"/>
    <stop offset="1" stop-color="#FFD6EE" stop-opacity="0"/>
  </radialGradient>
  <clipPath id="inside"><g transform="{WORD_T}">{"".join(f'<path fill-rule="evenodd" d="{d}" transform="translate({x} 0)"/>' for d, x in letters)}</g></clipPath>
</defs>

<g id="Sticker edge">
  <ellipse cx="502" cy="226" rx="492" ry="208" fill="#7A3A6A" fill-opacity=".12"/>
  <ellipse cx="500" cy="220" rx="492" ry="208" fill="#fff" stroke="#EBD6EC" stroke-width="2"/>
</g>
<g id="Ring" transform="rotate(-2 500 220)">
  <ellipse id="Glow" cx="500" cy="220" rx="470" ry="190" stroke="#F7A8D2" stroke-opacity=".35" stroke-width="30"/>
  <ellipse id="Plate" cx="500" cy="220" rx="470" ry="190" fill="url(#plate)"/>
  <ellipse id="Ring band" cx="500" cy="220" rx="470" ry="190" stroke="url(#ring)" stroke-width="16"/>
  <ellipse id="Outer line" cx="500" cy="220" rx="480" ry="200" stroke="#C94E8E" stroke-width="2"/>
  <ellipse id="Inner line" cx="500" cy="220" rx="459" ry="179" stroke="#D86AA8" stroke-opacity=".7" stroke-width="1.5"/>
</g>

<g id="POLE" transform="{WORD_T}">
  {word(' stroke="#5E2470" stroke-width="26" stroke-linejoin="miter"', dy=3.5, name="Shadow edge")}
  {word(' stroke="#FFFFFF" stroke-width="17" stroke-linejoin="miter"', name="White rim")}
  {word(' stroke="#9C5CC4" stroke-width="5" stroke-linejoin="miter"', name="Purple outline")}
  {word(' fill="url(#chrome)"', name="Chrome body")}
</g>
<g id="Bevel and gloss" clip-path="url(#inside)">
  <g transform="{WORD_T}">
    {word(' stroke="#FFFFFF" stroke-opacity=".9" stroke-width="4"', dy=2.2, name="Top light")}
    {word(' stroke="#4E1A66" stroke-opacity=".45" stroke-width="5"', dy=-3, name="Bottom shade")}
    {word(' stroke="#F6E6FD" stroke-opacity=".8" stroke-width="2"', name="Inner line")}
    <rect id="Gloss" x="-40" y="0" width="760" height="47" fill="url(#gloss)"/>
  </g>
</g>

{star(232, 44, 44, "Sparkle 1")}
{star(930, 150, 30, "Sparkle 2")}
{star(742, 398, 36, "Sparkle 3")}
{star(110, 312, 20, "Sparkle 4")}
{star(560, 140, 16, "Sparkle 5")}
</svg>
'''
open(OUT, "w", encoding="utf-8").write(svg)
print("ok", len(svg))
