# Design system

Art-direction rules are in the `cosmica-art-direction` skill. This file holds the values.

**Status:** the direction and colour families are approved. The exact hex values, typefaces and scales are proposals, to be confirmed on the first rendered scene.

## Colour

```css
:root {
  --forest-950: #0D1F17;    /* night, deepest shadow */
  --forest-800: #1B3A2C;    /* main world mass */
  --forest-600: #2F5B45;    /* lit forest */
  --midnight-900: #141D3D;  /* night sky, New Year */
  --sage-500: #86A38A;      /* middle distance */
  --sage-300: #BFD0BC;      /* pale foliage, secondary text on dark */
  --snow: #F6FAF9;          /* paper, snow, primary text on dark */
  --ice-300: #CBE3EE;       /* shaded snow, haze */
  --ice-500: #7DB0C8;       /* moonlight, ice */
  --champagne-300: #E6CF9F; /* foil, stars, trims */
  --champagne-600: #8A6A2F; /* gold text on snow */
  --amber-400: #F4AE4E;     /* lamps, active objects */
  --amber-200: #FFDDA3;     /* lamplight falloff */
}
```

Christmas scenes are led by forest and amber. From scene 7 the sky moves to midnight and champagne takes the lead, while the world below keeps its forest and amber.

### Text pairs (calculated WCAG contrast)

| Text | Background | Ratio | Use |
|---|---|---|---|
| snow | forest-950 | 16.3 | any |
| snow | forest-800 | 11.8 | any |
| snow | forest-600 | 7.4 | any |
| sage-300 | forest-800 | 7.7 | any |
| champagne-300 | forest-800 | 8.2 | any |
| amber-400 | forest-800 | 6.5 | any |
| snow | midnight-900 | 15.7 | any |
| champagne-300 | midnight-900 | 10.8 | any |
| amber-400 | forest-600 | 4.1 | large text only |
| forest-800 | snow | 11.8 | any |
| forest-800 | ice-300 | 9.3 | any |
| champagne-600 | snow | 4.8 | any |

Do not set text in sage-500, ice-500, champagne-300 or amber on snow; all are below 3:1. Text over artwork needs a paper panel or a calm area, checked in the render.

## Typography

| Role | Face | Reason |
|---|---|---|
| Titles, chapter names, signature | Almendra (400, 700) | A calligraphic face drawn for children's literature |
| Dialogue, controls | Alegreya Sans (400, 500, 700) | Humanist and calligraphic in skeleton, but clear at small sizes |
| The letter in scene 6 | La Belle Aurore (proposed) | Elegant handwriting that stays legible at 24 px on a phone |

- The first two are under the SIL Open Font License. Self-host subset WOFF2 files with `font-display: swap`.
- Check that every character in the final dialogue exists in the subset.

```css
--text-title: clamp(2.5rem, 1.6rem + 4vw, 5rem);        /* line-height 1.05 */
--text-chapter: clamp(1.75rem, 1.4rem + 1.6vw, 2.75rem); /* 1.15 */
--text-dialogue: clamp(1.1875rem, 1.1rem + 0.4vw, 1.5rem); /* 1.5 */
--text-ui: 1.0625rem;                                    /* 1.3 */
```

- Dialogue measure: at most 34 characters on phones, 52 on wide screens.
- Sentence case. No all-caps labels, and no single coloured word inside a headline.

## Space and shape

- Spacing steps: 4, 8, 12, 16, 24, 32, 48, 72 px.
- Cut-paper panels have slightly irregular edges made with SVG or a mask. Avoid the uniform rounded card.
- Touch targets are at least 44 x 44 px. Respect `env(safe-area-inset-*)`.

## Light and depth

- Default key light: cool moonlight from the upper left. Practical lamps: warm, local.
- Shadow colour: forest-950 at reduced opacity, never black.

| Gap between layers | Offset | Blur | Opacity |
|---|---|---|---|
| Touching | 1 px, 2 px | 3 px | 0.35 |
| Near | 3 px, 6 px | 12 px | 0.30 |
| Far | 8 px, 16 px | 36 px | 0.22 |

Bake shadows into moving artwork. Use CSS shadows only on elements that do not animate them.

- Lit paper edge: a 1 to 1.5 px lighter line on the side facing the key light.
- Lamp glow: a radial gradient from amber-200 to transparent, plus an amber tint on nearby edges and snow.

## Night values and materials

Found while making the scene 1 still, and proposed with it.

- Night snow is #A9CDD6 at the horizon, #7FAFBD in the middle and #457484 near the viewer. Snow white is kept for lit edges and caps.
- Sky sheets, nearest first: #143036, #1F444A, #2D5960.
- Wood: #5A4324, dark #3A2B18. Paper and envelopes: #FBF3E3.
- Text sits on the nearest sky sheet, never across a paper edge.

## Illustration

- Flat cut shapes with confident curves; four or five tones per object.
- Detail falls with distance: `stage` most, `far` none.
- Miniature 3D props are matte and rounded, seen from slightly above, and lit by the scene's key light.
- No outlines in black, no stock clip art, and no emoji as artwork.

## Interface

- Controls are objects of the paper world: tags, tickets, folded corners. They must still look pressable.
- Focus: a 3 px amber-400 ring with a 2 px forest-950 gap on dark. On snow, use a forest-800 ring.
- States differ by more than colour: lift, fold or light.

## Characters

The companion is approved as a rabbit, fox or deer. A fox is proposed: see `design/out/companion.png`. Coat #E08F37 and #C2702A, points #33251A, cheeks #FBF3E3, scarf sage-500. About 175 units tall. Six poses: waiting, curious, delighted, asleep, watching, peeking. Add a sheet here before drawing one: proportions, colours, outfit, face rules, poses.
