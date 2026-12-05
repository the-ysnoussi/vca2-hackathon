# Style guide: direction A, "Le Jeu des Métiers" (hand-coloured woodcut)

Chosen by Youssef on Sat 5 Dec. One world, carved by one hand. **No asset is made outside this guide.**

## 1. The look in one sentence
An old deck of tarot cards from a 15th-century print shop: thick carved black lines, flat hand-applied colours
(ochre, brick red, faded blue, green) on aged parchment. Every role is a card in the deck, every employee is a
character who levels up. The interface around the cards stays light, calm and clear, like a sober table where
the cards are the only rich objects.

## 2. References (every generation uses them)
| Use | File |
|---|---|
| Master reference (style + frame) | `design/cards/heraut/output-1.png` |
| Validation of consistency | `design/cards/artificier/output-1.png`, `design/cards/stratege/output-1.png` |
| Deck mock | `design/cards/deck.html` |

**Prompt core (always, with `--ref design/cards/heraut/output-1.png`):**
> Antique tarot card exactly in the style of the reference image: a 15th-century hand-coloured woodcut print,
> thick black carved lines, flat colours of ochre yellow, brick red, faded blue and green on aged cream parchment
> with stains and worn edges, same bold black border, same empty top band and same empty bottom title plate,
> same rolling-hills ground. No text, no letters, no numbers anywhere.

Then one sentence: "The card shows <the class>: <figure>, holding <the role's object>, <one or two scene details>."
Text (numeral, name) is **never** in the image: we set it in HTML so it's crisp and in French.
Small objects and icons: same prompt core, "a single object on plain parchment", then cut out.
Generate at quality low for tests; final cards at medium only after the owner says OK.

## 3. The deck (roles as classes)
| Role | Card | Object (what makes it readable) |
|---|---|---|
| Marketing | **Le Héraut** / La Héraut | Trumpet with a banner (announces, makes known) |
| Développement | **L'Artificier** | Glowing mechanical book (the laptop), gears, brass bird |
| Conseil | **La Stratège** | Map and golden compass, roads and a tower |
| Commercial | **Le Marchand** (to make) | Scales and a purse, a handshake |
| Opérations | **Le Bâtisseur** (to make) | Plumb line, square, stones |
| RH | **La Gardienne** (to make) | Keys and a lantern |

## 4. Progress = the card gets coloured
Printers hand-coloured woodcuts after printing. We do the same:
- **Level = Roman numeral in the top band** (I → V).
- A new employee's card is **ink only on parchment** (CSS: grayscale + sepia). Each skill mastered **paints a part of the card**
  (colour revealed with an animated brush-stroke mask). A full-colour card = the role mastered for now.
- When the job changes ("Nouveau ce mois-ci"), a **new empty slot** appears: the card never stays finished, because the job never does.
- HR sees the team as a spread of cards, coloured or not, readable in one glance.

## 5. Palette (sampled from the cards)
| Role | Hex | Where |
|---|---|---|
| Parchment light | `#F7F3EA` | page background |
| Parchment | `#EADBB8` | surfaces, card backs, selected states |
| Parchment deep | `#D8BF8C` | borders, dividers, inactive |
| Ink | `#2A1D12` | text, lines, icons |
| Ink soft | `#6B5136` | secondary text |
| Ochre | `#D49A2A` | primary accent: main button, progress, level |
| Brick red | `#B4472A` | alerts, wrong answers, "à revoir" |
| Faded blue | `#4E7487` | links, info, secondary accent |
| Leaf green | `#6E7B35` | success, "maîtrisé" |

No other colours. No gradients except a very subtle parchment grain. No neon, no glass, no purple.

## 6. Typography
- **Display:** IM Fell English SC (card names, titles, numerals): carved, period-true.
- **Voice / accents:** IM Fell English italic (short quotes, role subtitles).
- **Text and UI:** EB Garamond 400/500 for body, labels and buttons, minimum 16px. Data in the HR view uses
  EB Garamond lining figures (`font-variant-numeric: lining-nums tabular-nums`).
Clarity beats decoration: long reading text is never in the display font.

## 7. Interface rules
- Background parchment light, generous space, content centred, one primary action per screen.
- **Main button:** an ink-bordered plate filled with ochre, small-caps label, like a stamped seal. On press it sinks 1px
  and darkens. **Secondary:** ink underline text.
- **Cards** are the hero objects: real shadow, slight tilt on hover, flip animation to reveal a skill/result (the back
  = parchment with an ornamental woodcut pattern, to generate).
- Frames and dividers are thin double ink lines with small corner notches, like the card frame. No default rounded grey boxes.
- Icons: small woodcut objects (generated), never stock icon sets, never emoji.
- Motion: cards deal in (slide + rotate from a stack), flip to reveal, colour paints in with a brush mask. Ease
  `cubic-bezier(.2,.8,.2,1)`, 250–600 ms. Nothing jumps.

## 8. Voice (French)
Tutoiement. Short, warm, a little epic but never kitsch. The game words stay light ("ta carte", "ton niveau",
"nouvelle compétence débloquée"); the work words stay concrete ("brief", "campagne", "client").
Examples: « Choisis ta carte. » · « Ton métier a changé ce mois-ci. Ta carte aussi. » · « L'IA exécute. Toi, tu décides. »
Never: "révolutionnaire", "boostez", "synergie", guaranteed results.
