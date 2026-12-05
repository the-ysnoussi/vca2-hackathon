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
| **Master reference** (style, composition) | `design/cards/char-marketing/output-1.png` (character on white, no frame) |
| Same deck, other families | `design/cards/v2-dev/output-1.png`, `design/cards/v2-conseil/output-1.png` |
| Deck mock (UI + cards, frame drawn in code) | `design/cards/deck-v3.html` |

**The card frame is drawn in code, never generated** (owner, Sat 5 Dec: generated plates and boxes look like AI slop).
Images are the character scene only, on pure white, composited onto the card with `mix-blend-mode: multiply`.
Numeral and name are typography with fine hairlines, no boxes.

**Prompt core (always, with `--ref design/cards/v2-marketing/output-1.png`):**
> Exactly the same style, card frame and composition as the reference image: stylized low-poly faceted vector character
> built from flat geometric facets with soft pastel shading, simple friendly face with dot eyes, standing on a small faceted
> hill with two tiny faceted trees, inside an off-white antique tarot card with a thin double ink border, small corner notches,
> an empty band at the top and an empty title plate at the bottom, lots of white space. No text, no letters, no numbers anywhere, no logos.

Use `--ref design/cards/char-marketing/output-1.png` and replace the frame sentences of the prompt core with
"isolated on a pure plain white background: no card, no frame, no border, no lines, no boxes, no plates".
Then: "The character is a modern <role>: <who, outfit>, <doing the job with the obvious object>, a few floating faceted
icons: <3 role objects>. Palette: <family colour> with slate grey."
**Text (numeral, name) is never in the image:** we set it in HTML (crisp, French). Quality low for tests; medium for finals
after the owner's OK. Small objects/icons: same core, "a single faceted object on plain white", then cut out.

## 3. The deck (one card per role, in the employee's gender: the code's letter F or H decides)
| Family (colour) | Role | Femme | Homme |
|---|---|---|---|
| Créatifs (yellow) | Marketing | La Marketeuse · `char-marketing` | Le Marketeur · `char-marketing-h` |
| Tech (violet) | Développement | La Développeuse · `char-dev-f` | Le Développeur · `char-dev` |
| Conseil (green) | Conseil | La Consultante · `char-conseil` | Le Consultant · `char-conseil-h` |
| Terrain (blue) | Commercial | La Commerciale · `char-commercial-f` | Le Commercial · `char-commercial2` |
| Terrain (blue) | Opérations | La Cheffe de projet · `char-ops` | Le Chef de projet · `char-ops-h` |

Level names follow the gender: Débutante/Débutant, Initiée/Initié, Confirmée/Confirmé, Experte/Expert, Référence.
A counterpart is made with the existing card as `--ref` and "same scene, only the person changes".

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
| Sky | `#FDFBF4` | page background (= landscape sky) |
| Mist | `#F4F2EE` | quiet surfaces only |
| Card paper | `#FBF8F1` | card face, quiet surfaces |
| Ink | `#2D3442` | headings, text |
| Ink soft | `#5B6474` | secondary text |
| Line | `#E4E0D8` | dividers, borders |
| Créatifs yellow | `#D79A1E` (tint `#FBF5E4`) | Marketing/Design family + **primary buttons on their screens** |
| Tech violet | `#8A63A6` (tint `#F1ECF6`) | Dev/Data family |
| Conseil green | `#4F9A6E` (tint `#EAF4EE`) | Consulting family |
| Terrain blue | `#4A8DB3` (tint `#E8F2F8`) | Sales/Ops family |
| Alert | `#C9553D` | errors, "à revoir" |

**Family colours live only inside the role card** (frame, numerals, background of the art). The interface itself is ink
`#2D3442` + brass `#9A6B17` (tint `#F3EAD6`), the same for everyone (owner, Sat 5 Dec: no 16personalities-like UI). No gradients, no glass, no neon.

## 6. Typography
- **UI and text:** Instrument Sans 400–700, min 16px for reading text. (Red Hat Display was dropped: it is 16personalities' font.)
- **Card titles and numerals only:** IM Fell English SC (the antique touch, never for reading text).

## 7. Interface rules (the app lives in the cards' world, owner Sat 5 Dec: "the app needs the same theme as the cards")
Reference mockup: `design/mockups/flow.html` (screens `design/mockups/v2-a`, `v2-b`).
- **Page = the sky of the world:** background `#FDFBF4` (sampled from the landscape), never pure white or grey bands.
- **The table = the landscape** `design/world/landscape/table.jpg` (faceted hills, a winding path) anchored to the bottom
  of the screen; cards stand above it with a soft ground shadow. The **path in the landscape is the learning path** later.
- **Every UI line is a card hairline:** header underlined by a double rule (1px ink 55% + 1px ink 18%, 3px apart); section
  titles in IM Fell English SC followed by a hairline; lists with diamond bullets in the family colour; no grey boxes,
  no dashed rounded chips, no default cards.
- **Type:** page titles in **IM Fell English SC** (56px desktop / 40px phone), the tagline in IM Fell English italic,
  UI labels in Instrument Sans caps with letter-spacing, reading text in Instrument Sans.
- **Brand mark:** the letter in IM Fell inside a hairline diamond. Avatar: initial in a hairline circle.
- **Steps:** a "trail" of diamonds (filled = current) joined by hairlines: Ta carte · Ton bilan · Ton chemin.
- **Primary button:** an ink plate, 4px corners, **with an inner brass hairline** (like the card border), semibold label,
  arrow →. Never a pill, never in a family colour. **Secondary:** underlined text link.
- **Corners and shadows:** controls 4px, panels 6px with a 1px line border and a 1–2px shadow. No large soft shadows,
  no 12px+ rounded boxes.
- **Agreement questions:** a 1–5 segmented rating (ink frame, filled in brass tint up to the choice, the choice in ink),
  « Pas du tout » / « Tout à fait » under the ends. Never the 7-circle agree/disagree scale.
- **Cards:** dealt in as a slightly fanned hand; hover = straighten + lift; pick = fly to centre, grow, flip.
- **Web app, desktop first** (1440×900 is the reference). Phone is a responsive fallback only: the hand becomes a swipeable row.
- **Familiar patterns (Mobbin, Sat 5 Dec):** skill check = Duolingo/Calm quiz (close top-left, progress bar, one question,
  numbered answers with 1-2-3 keys, bottom bar Passer / Valider); results = Uxcel/Codecademy "before → after" bar per skill;
  path = Duolingo/Brilliant winding trail with one highlighted « Commencer ».
- **Icons = painted objects, everywhere (owner, Sat 5 Dec: "tous les icônes doivent être comme ça").** Every icon that
  names a thing (a section, a tab, a skill, a kind of content, an empty state) is a small faceted object from the same
  generator. Only tiny functional glyphs stay as line drawings: close ×, chevron, arrow →. Never stock icon sets, never
  emoji, never decorative diamonds or numbered badges standing in for an image.
- **Skill objects and tier landmarks (Ma carte):** one faceted object per skill (brass gold + slate, cream highlights) and
  one faceted landscape vignette per tier (sage, sand, slate: first stone → small wood → ridge → summit with a flag).
  Prompts in `design/skills/*/prompt.json`. Shipped as webp with the white un-composited to alpha (no `mix-blend-mode`,
  which breaks inside animated layers). Never put them in boxes or cards: the object stands on the page.
  State is told by the object itself: colour = acquise, grey = à faire (colour on hover), faint silhouette = verrouillée.
- Motion: ease `cubic-bezier(.2,.8,.2,1)`, 250–700 ms. Nothing jumps.

## 8. Voice (French)
Tutoiement. Short, warm, a little playful, never kitsch. Game words light ("ta carte", "ton niveau", "compétence débloquée"),
work words concrete ("brief", "campagne", "client").
Examples: « Choisis ta carte. » · « Ton métier évolue. Ta carte aussi. » · « L'IA exécute. Toi, tu décides. »
Never: "révolutionnaire", "boostez", "synergie", guaranteed results.

## Brand: Pretia (chosen by Youssef: direction C, then « Peint 4 », Sun 6 Dec)
- **Mark:** a painted low-poly mountain with a snow cap (Higgsfield, same hand as the landscape; prompt in `design/brand/hf/peak-final/prompt.json`).
  Files: `design/brand/pretia-mark.png` (1024, transparent), `app/public/brand/pretia-mark.png`, `app/src/app/icon.png`.
  No path, no gold on the mark (owner, Sun 6 Dec). Never redraw it, never add effects.
- **Name:** always lowercase « pretia », Instrument Sans 600, letter-spacing -0.035em. Mark to the left, gap = 1/3 of the mark.
- **Tagline:** « Ton métier change. Ta formation aussi. » in IM Fell English italic.
- **In the app:** `components/shared/Brand.tsx` (mark + name + the client firm in small caps). The client firm keeps its own seal
  on the access code screen: Pretia is the platform, Halden & Rocher the client.
- **Exports** (`node tools/brand-export.mjs` from `design/brand/export.html`): logo, white logo, mark 512, apple-icon,
  pitch cover 1920×1080, share preview 1200×630 → `design/brand/export/`.
