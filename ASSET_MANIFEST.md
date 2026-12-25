# Asset manifest

List every image, illustration, audio file and font before it is used. An asset without a known source and licence does not ship.

**Status values:** proposed, in progress, approved, replaced.

## Fonts

| Name | Use | Source | Licence | File | Status |
|---|---|---|---|---|---|
| Almendra | Titles | Google Fonts, Ana Sanfelippo | SIL OFL | `assets/fonts/Almendra-*.woff2` | approved |
| Alegreya Sans | Dialogue, controls | Google Fonts, Juan Pablo del Peral / HT Fonts | SIL OFL | `assets/fonts/AlegreyaSans-*.woff2` | approved |
| La Belle Aurore | The letter | Google Fonts, Kimberly Geswein | SIL OFL | `assets/fonts/LaBelleAurore.woff2` | proposed |

The proofs in `design/fonts/` also hold La Belle Aurore (proposed for the letter), Mansalva, Reenie Beanie, Nanum Pen Script and Kalam Light for comparison. All are from the Open Font License folder of Google Fonts. Unused ones are removed after the choice.

## Illustrations and props

| ID | Description | Plane | Size (units) | Used in | Source and method | Licence | File | Status |
|---|---|---|---|---|---|---|---|---|
| `scene-1` | Finished still | all | 2000 x 1000 | 1 | Drawn in code for this project | Original | `design/scene-1.mjs`, exported to `assets/images/scene-1/` | approved |
| `fox` | Companion, six poses | stage | 175 tall | all | Drawn in code for this project | Original | `design/kit.mjs` | approved |
| `kit` | Firs, birch, houses, chapel, lamps, tree, presents, globe, snowman, fireworks | various | see code | all | Drawn in code for this project | Original | `design/kit.mjs` | approved |

## Audio

| ID | Description | Loop | Used in | Source | Licence | File | Status |
|---|---|---|---|---|---|---|---|

Sound starts only after the visitor acts, has a visible mute control, and is never required to follow the story.

## Third-party code shipped to visitors

| Name | Version | Licence | File | Status |
|---|---|---|---|---|
| GSAP | 3.15.1 | GreenSock standard "no charge" licence | `vendor/gsap/gsap.min.js` | in use, core only |

## Reference material

| File | Received | Notes |
|---|---|---|
| Reference repository, `patrick-paul/happybirthday` at `8a33696` | Read from GitHub; the ZIP did not arrive | Nothing reused. The photo is of a private person and the music has no stated licence |

## File rules

- Names are lower case with hyphens, by content: `tree-pine-tall.svg`.
- SVG for flat cut paper. AVIF or WebP with alpha for miniature 3D renders, at no more than twice the displayed size.
- Record the tool and prompt for any generated image, and check the tool's terms.
- Weight target: 1.5 MB for the first scene on a phone, and 800 KB for each later scene.

## Scenes 2 to 8

Drawn for this project in `design/`, exported by `node tools/bake.mjs <name>`: `scene-2` to `scene-6`, `world` (scenes 7 and 8), `props` (globe, exhibits, clock, cloud) and `fox`. No outside pictures.
