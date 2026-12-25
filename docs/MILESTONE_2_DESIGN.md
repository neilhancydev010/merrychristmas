# Milestone 2: experience design

**Status:** the look, papercut throughout and the fox were approved on 2026-12-25.
**Pictures:** `design/out/scene-1-phone.png`, `scene-1-desktop.png` (finished still), `storyboard.png` (scenes 2 to 8, composition sketches only), `companion.png`, `letter-type.png`.

Wording in quotation marks is approved text from `PROJECT_BRIEF.md`. Anything marked **Draft** is mine and needs approval.

## 1. The idea that holds it together

**A paper theatre in a box.** Each scene is a stack of cut-paper sheets with a small lit stage inside. The dark outer sheets form the sky and give the words a calm place. Stars hang on threads, as in a handmade mobile, so the visitor always sees that somebody made this.

Three rules follow:

1. **Words above, world below.** Dialogue sits in the top third in every scene, except the letter, where the paper itself holds the words.
2. **Light means "look here".** The object that matters is the brightest, warmest thing in the frame.
3. **What she lights stays lit.** Houses, tree and lamps she touches are still glowing when she sees the village from above in scene 8.

### What the still taught us

- Snow must be blue-grey at night. In the first version it was nearly white, and the lamps had no effect.
- One world drawing, 2000 by 1000 units with its focus within 230 units of the centre, serves every screen. Phones see the middle; wide screens see more forest.
- Paper edges must not run behind text.
- Soft shadows and grain are drawn live in the still. That is too heavy for animation, so finished sheets will be exported as images, one per depth plane.

## 2. Scene specifications

Sizes are in world units: a scene is 1000 tall. "Phone" is the central 460; "wide" is up to 1780.

### Scene 1. The invitation

| | |
|---|---|
| Purpose | Curiosity. Someone made this, for her |
| Composition | Envelope on a snowy stump, centre. Lantern left, fox right, path winding to the village. Wide: forest on both sides |
| Light | Moon upper left; lantern warms the envelope; village glow on the horizon |
| Beats | "Psst..." / "Someone left a little something for you." / "Actually, someone made an entire little world." / "And it's waiting for you, Cosmilu." |
| Interaction | Envelope lifts slightly and the seal brightens on hover or focus. Tap: seal cracks, flap opens, card rises with the last two beats, then "Let's explore ♡" |
| Fox | Watches the envelope, glances at the visitor. Tap: tilts its head |
| Star | Behind the third lamp along the path |
| Leads on | The camera follows the lamps, sheets passing on both sides, into the village |
| Accepted when | A stranger knows within five seconds that the envelope opens |

### Scene 2. Welcome to your little world

| | |
|---|---|
| Purpose | Delight, and learning that this world answers touch |
| Composition | Great tree in the centre, houses around, snowman and fox in front. Wide: post office left, more houses right. Phone: the village is wider than the screen and pans by swipe or arrows |
| Light | Begins dim. Each action adds warmth |
| Beats | "Hehe, you found it!" / "Welcome to your little winter wonderland." / "It's a little cold outside, so I've made sure there's plenty of warmth here." Then, after the tree: "Oh, wait. I almost forgot." / "There's something under the tree." |
| Interaction | House: windows light one by one. Snowman: tips his hat, which drops over his eyes. Fox or rabbit: short line. Tree: lights climb to the star, then spread to every house. Present drops into place |
| Star | On the chapel roof |
| Not a gate | Only the tree moves the story on. After 20 seconds without it, the tree twinkles as a hint |
| Leads on | Tap the present; the camera moves in under the branches |

### Scene 3. A Christmas surprise

| | |
|---|---|
| Purpose | The first personal gifts |
| Composition | Under the lowest branches, looking level with the snow. The open box in the centre, presents around |
| Light | From inside the box, upwards |
| Interaction | Ribbon pulls loose, lid tips off, three gifts rise. They open in any order |
| Little Star | Tap: it unfolds from flat paper into a full star and scatters light. "The little things about you deserve to be celebrated too." |
| Snow Globe | Tap: it shakes, snow whirls and settles to reveal the photo or memory |
| Tiny Letter | Tap: unfolds three times, larger each time, with the approved text |
| Leads on | After one gift "Keep walking" appears. A light at the end of the garden path becomes the museum door |
| Accepted when | The three openings feel unlike each other |

### Scene 4. The Cosmilu Museum

| | |
|---|---|
| Purpose | Recognition. This place is about her |
| Composition | A long green hall with five arches. One arch is centred and lit, its neighbours show at the edges |
| Navigation | Swipe, arrow buttons, arrow keys, or five named dots. No fixed order. "Leave the museum" is always visible |

| Exhibition | Composition | Opening |
|---|---|---|
| The Little Things | Glass dome with a small ordinary object, floating frames | Dome lifts; the frames turn round to show each habit |
| The Smile Collection | Wall of photographs hung on a string with pegs | Tap a photo; it swings forward |
| The Curious One | Brass telescope and paper planets | Look through it: stars join into what she is curious about |
| The Comfort Corner | Armchair, blanket, lamp | Lamp lights, blanket settles, the fox curls up |
| The Unrepeatable | One paper snowflake in an empty room | It unfolds once into a pattern used nowhere else |

- **Guide:** the fox. "Between you and me, the creator spent a suspiciously long time making this place."
- **Star:** above the first arch. **Secret:** a knee-high door between two arches leads to the creator's room (second release).

### Scene 5. The memory garden

| | |
|---|---|
| Purpose | Quiet closeness |
| Composition | Dark lake with reflections; snow globes floating over it; bare tree with ornaments to the right; bench, lantern, small flowers in front |
| Light | Low and even. The slowest scene; few things move |
| Beats | "Some moments don't need to be extraordinary." / "Sometimes, they're special because of who was there." The other two approved lines appear inside globes that hold a real memory |
| Interaction | Globe drifts to the front and grows: photograph, title, message, optional date. Closing returns it to its place |
| Empty state | Only globes with content exist. With none supplied, the scene shows a single closing line instead of empty globes |
| Fox | Asleep. Tap: one ear moves |
| Star | A reflection in the lake with no star above it |
| Leads on | A cabin window lights across the water |

### Scene 6. A letter before the year ends

| | |
|---|---|
| Purpose | The emotional centre |
| Composition | The letter fills most of the frame. Window above, warm cup beside it. Wide: fireplace and sleeping fox to the left. Phone: a short pan from the fire to the desk, so the fire is seen first and felt after |
| Light | Firelight from the left, breathing slowly |
| Interaction | The letter unfolds. Paragraphs appear line by line; each starts about when the last has been read. Tap shows the whole paragraph. "Show the whole letter" is always there |
| Type | La Belle Aurore, 24 px on phones, line height 1.35. A small "Plain writing" control switches to Alegreya Sans |
| Star | At the corner of the window |
| Leads on | "Look outside", shown when the last line is reached |
| Accepted when | It reads comfortably on a phone without pinching, and nothing moves near the words |

### Scene 7. The transition

The main spectacle: about 26 seconds, one movement, always upwards. A tap hurries it; "Skip" ends it. No interaction is required.

| Time | Label | What happens |
|---|---|---|
| 0 | `windowOpens` | The panes swing out; cold blue meets firelight |
| 2 | `throughWindow` | The room's sheets pass the camera; snow all around |
| 5 | `snowGlows` | Flakes turn amber one by one. "Look at that..." |
| 8 | `rise` | The village falls away below; its lights brighten in waves |
| 11 | `becomeStars` | The same flakes slow, sharpen and stay as stars. Forest green gives way to midnight blue |
| 13 | `constellation` | If all five stars were found, they join here and the bonus message appears. Otherwise the beat passes |
| 16 | `clock` | Clouds part around a paper clock at two minutes to twelve. "Another year is almost here." |
| 20 | `turning` | The tree receives gold ribbons and its new star; the hands meet |
| 23 | `firstLight` | One firework far away, then three. "And just like that, a new chapter begins." |

Continuity comes from one canvas that owns every flake, star and spark for the whole scene. Nothing is swapped.

### Scene 8. A New Year for Cosmilu

| | |
|---|---|
| Purpose | Celebration, then a quiet goodbye |
| Composition | From a hill above the whole world: lake, village, forest, midnight sky. The fox sits with its back to us, watching |
| Beats | Heading, then the wish in four short beats, then a pause. Fireworks thin out before "One last thing..." |
| Interaction | Tap the sky to launch a firework. Tap the fox: it looks round, delighted. "Explore again" |
| Details | Every house she lit is lit |
| Replay | The world folds flat like a pop-up book, then opens at scene 1. Discoveries reset |

## 3. Features across the scenes

| Feature | Design |
|---|---|
| **Fox** | See `companion.png`: waiting, curious, delighted, asleep, watching, peeking. Amber coat, cream cheeks, sage scarf. Never blocks the way. Speaks at most twice in a scene |
| **Constellation** | Five small stars at lamp height, slightly brighter than others. Found: it flies to a thread at the top of the screen, where five faint outlines wait. Reveal in scene 7 |
| **Post office** (second release) | The house with the envelope sign. Letter with a paw-print stamp and the approved notice |
| **Memory tree** (second release) | Ornaments on the garden tree. In the first release they glow but are plain scenery with no pointer |
| **Creator's room** (second release) | Flat unpainted cardboard: tape, pencil marks, half-cut stars, the sketch of the fox |
| **Journal** (second release) | A ribbon at the edge opens a small stitched book; discoveries appear as stamps |

**Draft fox lines:** "I was told to act natural." (2) / "I helped. Mostly by sitting here." (4) / "Is it over? It can't be over. Tap that button." (8)

## 4. Interaction map

| Action | Mouse | Touch | Keyboard |
|---|---|---|---|
| Next line | Click the dialogue | Tap | Enter or Space |
| Use an object | Click | Tap | Tab, then Enter |
| Look around, scenes 2 and 4 | Arrows at the edges | Swipe | Left and Right |
| Close a memory or gift | Close button or outside | Same | Escape |
| Sound | Paper tag, top right | Same | Tab, then Enter |
| Hurry or skip | Click or "Skip" | Same | Enter or Escape |

**States of every object:** resting, a slow glint every few seconds if it matters now; hover and focus, lifts 4 units and its lit edge brightens, with a visible focus ring; pressed, sinks; used, stays changed. Objects that do nothing get no pointer and no glint.

**Story path:** envelope, tree, present, any one gift, any museum exit, lake cabin, letter, sky, finish. Nine actions. Everything else is optional.

## 5. Motion plan

| Movement | Method |
|---|---|
| Camera | All planes scale and shift together from one value, by depth. Nothing is truly three-dimensional |
| Entrance, all scenes | Sheets slide up from the box, back to front, 1.8 s in total; stage lights last; then words |
| Exit | The camera moves towards the light that belongs to the next scene |
| Words | Whole lines fade and rise 8 px. Never letter by letter |
| Snow | One canvas, 40 flakes on phones, 90 on wide screens |
| Idle life | At most five loops: lantern flame, smoke, one hanging star, the fox's blink, snow |
| Reduced motion | Crossfades. Scene 7 becomes five still pictures with the same words |

## 6. Assets

Drawn by the kit in `design/kit.mjs`, checked by eye, then exported: sheets as WebP, small moving parts as SVG.

| Group | Pieces | Used in |
|---|---|---|
| Forest: firs, birches, hills, sky sheets | 9 | 1, 2, 5, 7, 8 |
| Village: six houses, chapel, post office, lamps, great tree | 10 | 1, 2, 7, 8 |
| Characters: fox (six poses), rabbit, snowman | 8 | all |
| Gifts: envelope, presents, star, globe, letter | 6 | 1, 3, 5 |
| Museum: hall, five exhibits, frames | 8 | 4 |
| Garden: lake, tree, bench, flowers | 4 | 5, 8 |
| Cabin: room, window, fireplace, desk, cup, paper | 6 | 6, 7 |
| New Year: clock, clouds, ribbons | 3 | 7, 8 |
| Interface: sound tag, buttons, panels, star thread, icon, link preview | 6 | all |

**Miniature 3D.** The still uses shaded paper only, and I think it is stronger for it: one material, one light. Generated 3D objects beside it risk looking pasted in. **Proposed:** keep everything papercut, with depth from light and shadow. It departs from the "miniature 3D" half of the brief, so it needs your yes. It also costs no credits.

**Weight.** The whole scene 1 picture is about 70 KB at double phone resolution and 190 KB at double desktop resolution as a single WebP. Separate planes will weigh more; the target stays 1.5 MB for the first scene on a phone and is to be measured in Milestone 3.

**Sound.** Five openly licensed tracks and about eight effects, sourced in Milestone 3 and listed in `ASSET_MANIFEST.md`. The site is complete without them.

## 7. Content design

Everything she reads, sees or hears is in `js/content.js`. Editing it needs no knowledge of the rest.

```js
export default {
  recipient: { name: "Cosmilu", nickname: "Cosmica" },   // {name} and {nickname} work in any line
  signature: "",                                          // letter ending; hidden while empty

  invitation: {
    title: "Psst...",
    lines: ["Someone left a little something for you."],
    card: ["Actually, someone made an entire little world.", "And it's waiting for you, {name}."],
    button: "Let's explore ♡",
  },
  gifts: { star: "...", globe: { photo: "", alt: "", text: "" }, letter: ["...", "..."] },
  museum: [
    { id: "little-things", title: "The Little Things", text: "...", items: [{ text: "", photo: "", alt: "" }] },
  ],
  memories: [{ photo: "", alt: "", title: "", message: "", date: "" }],   // one globe for each
  letter: ["Hey, my {name}.", "Before another year begins, ..."],         // one entry for each paragraph
  newYear: { heading: "...", wishes: ["..."], farewell: ["..."], button: "Explore again" },
  fox: { village: ["..."], museum: ["..."] },
  hidden: { constellation: "", postOffice: ["..."], creatorsRoom: ["..."] },
  audio: { forest: "", village: "", garden: "", cabin: "", newYear: "" },
};
```

- An empty item is left out of the scene. It never shows a gap or a placeholder to her.
- A check in `tools/` lists what is still empty, and fails if `[[` remains.
- Photos: any shape. They are framed by the design and need an `alt` line.

## 8. Decisions for this review

1. **The look** of the scene 1 still.
2. **Papercut throughout**, without separate 3D objects.
3. **The fox** as companion, and its three draft lines.
4. **Letter writing:** La Belle Aurore is proposed; `letter-type.png` shows four others.
5. **The two "in advance" lines.** Suggested: scene 3, "Merry Christmas, my little Cosmica."; scene 8 heading, unchanged if she receives it before 1 January, otherwise "HAPPY NEW YEAR, COSMILU!"
6. **Photos:** none, public, or locked behind a word only she would know.
