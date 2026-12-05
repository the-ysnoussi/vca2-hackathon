# Style guide: "Le Jeu des Métiers" (faceted characters × antique tarot cards)

Chosen by Youssef on Sat 5 Dec (direction "A · Épuré", then made role-specific). One world, one hand.
**No asset is made outside this guide.** Inspiration: the clarity of 16personalities.com (white UI, faceted characters,
one colour per family) mixed with antique tarot cards. We take the *kind* of style, never their art.

## 1. The look in one sentence
A clean white platform where every role is a collectible tarot card: a friendly low-poly faceted character doing
their real job (phone and ring light, laptop, slide deck), standing on a small faceted hill inside a thin antique card frame.
Modern people, an antique card, a game feel.

## 2. References (every generation uses them)
| Use | File |
|---|---|
| **Master reference** (style, frame, composition) | `design/cards/v2-marketing/output-1.png` |
| Same deck, other families | `design/cards/v2-dev/output-1.png`, `design/cards/v2-conseil/output-1.png` |
| Deck mock (UI + cards) | `design/cards/deck-v2.html` |

**Prompt core (always, with `--ref design/cards/v2-marketing/output-1.png`):**
> Exactly the same style, card frame and composition as the reference image: stylized low-poly faceted vector character
> built from flat geometric facets with soft pastel shading, simple friendly face with dot eyes, standing on a small faceted
> hill with two tiny faceted trees, inside an off-white antique tarot card with a thin double ink border, small corner notches,
> an empty band at the top and an empty title plate at the bottom, lots of white space. No text, no letters, no numbers anywhere, no logos.

Then: "The character is a modern <role>: <who, outfit>, <doing the job with the obvious object>, a few floating faceted
icons: <3 role objects>. Palette: <family colour> with slate grey."
**Text (numeral, name) is never in the image:** we set it in HTML (crisp, French). Quality low for tests; medium for finals
after the owner's OK. Small objects/icons: same core, "a single faceted object on plain white", then cut out.

## 3. The deck
| Family (colour) | Role | Card name | Objects |
|---|---|---|---|
| Créatifs (yellow) | Marketing | **La Marketeuse / Le Marketeur** | Phone filming, ring light, megaphone, like bubble, rising chart |
| Tech (violet) | Développement | **Le Développeur / La Développeuse** | Laptop, `{ }`, gear, bug, headphones |
| Conseil (green) | Conseil | **La Consultante / Le Consultant** | Tablet, presentation board, target, lightbulb, briefcase |
| Terrain (blue) | Commercial | **Le Commercial** (to make) | Handshake, phone call, deal folder, rising arrow |
| Terrain (blue) | Opérations | **La Cheffe de projet** (to make) | Checklist board, calendar, gears, boxes |
| Créatifs (yellow) | Design | **Le Designer** (to make) | Stylus, colour swatches, frames |

## 4. Progress (the game)
- **Level = Roman numeral** in the top band (I → V).
- **The card changes as you grow:** level I is this clean card. Each skill mastered lights a part of the frame in the family colour;
  at the top level the card turns into its **"rare" version** (ornate engraved gold frame, sun behind the character:
  see `design/direction/poly-ornate`). The rare card is the reward moment of the demo.
- When the job changes ("Nouveau ce mois-ci"), a **new skill slot** appears on the card: it's never finished, because the job isn't.
- HR sees the team as a spread of cards, readable in one glance.

## 5. Palette
| Role | Hex | Where |
|---|---|---|
| White | `#FFFFFF` | page background |
| Mist | `#F4F2EE` | bands and sections (angled edges) |
| Card paper | `#FBF8F1` | card face, quiet surfaces |
| Ink | `#2D3442` | headings, text |
| Ink soft | `#5B6474` | secondary text |
| Line | `#E4E0D8` | dividers, borders |
| Créatifs yellow | `#D79A1E` (tint `#FBF5E4`) | Marketing/Design family + **primary buttons on their screens** |
| Tech violet | `#8A63A6` (tint `#F1ECF6`) | Dev/Data family |
| Conseil green | `#4F9A6E` (tint `#EAF4EE`) | Consulting family |
| Terrain blue | `#4A8DB3` (tint `#E8F2F8`) | Sales/Ops family |
| Alert | `#C9553D` | errors, "à revoir" |

The whole screen takes the colour of the employee's family (buttons, progress, accents). No gradients, no glass, no neon.

## 6. Typography
- **Headings and UI:** Red Hat Display 700/800 (rounded, friendly, very readable on a projector).
- **Text:** Inter 400/500, min 16px.
- **Card titles and numerals only:** IM Fell English SC (the antique touch, never for reading text).

## 7. Interface rules
- White page, sections on mist bands with **angled edges**, centred content, generous space, one primary action per screen.
- **Primary button:** pill, filled with the family colour, white bold label, arrow →. **Secondary:** text link with underline.
- **Cards are the hero objects:** real shadow, tilt + lift on hover, deal-in animation from a stack, flip to reveal.
- Icons: small faceted objects from the same generator, never stock icon sets, never emoji.
- Motion: ease `cubic-bezier(.2,.8,.2,1)`, 250–600 ms. Nothing jumps.

## 8. Voice (French)
Tutoiement. Short, warm, a little playful, never kitsch. Game words light ("ta carte", "ton niveau", "compétence débloquée"),
work words concrete ("brief", "campagne", "client").
Examples: « Choisis ta carte. » · « Ton métier évolue. Ta carte aussi. » · « L'IA exécute. Toi, tu décides. »
Never: "révolutionnaire", "boostez", "synergie", guaranteed results.
