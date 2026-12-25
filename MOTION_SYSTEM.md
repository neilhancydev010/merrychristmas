# Motion system

Working method is in the `gsap-scene-choreography` skill. This file holds the values and the contract. They are defaults to be tuned on the first scene.

## Character of the motion

Paper and small wooden mechanisms: things unfold, slide in grooves, sway and settle. Weight first, bounce rarely.

## Tokens

```js
export const DUR = { tap: 0.18, quick: 0.35, base: 0.7, slow: 1.2, scene: 1.8 };
export const EASE = {
  enter: "power3.out",      // arriving
  exit: "power2.in",        // leaving
  move: "power2.inOut",     // travelling on stage
  settle: "back.out(1.4)",  // paper landing; small props only
  sway: "sine.inOut",       // idle loops
};
export const STAGGER = { tight: 0.05, base: 0.09, loose: 0.16 };
```

- Response to a tap starts within 100 ms.
- An entrance reaches a usable state within 2.5 s. A visitor can always skip ahead.
- An exit lasts 0.6 to 0.9 s.

## Scene contract

```js
export const load = () => preload(picture);
export function createScene(root, { content, discoveries, audio, go, again }) {
  return {
    stage, heading, // for the camera, the pointer and focus
    enter() {},   // returns a timeline; resolves in the "idle" state
    exit() {},    // returns a timeline
    destroy() {}, // reverts GSAP context, aborts listeners, stops loops
  };
}
```

- Labels: `enter`, `settle`, story beats, `idle`, `exit`.
- `<html data-scene-state>` is `entering`, `ready` or `exiting`. Tests wait for `ready`.

## Transitions

A single director owns scene changes:

1. Set `exiting` and block further requests.
2. Preload the next scene.
3. Build the next scene, hidden. Play `exit()`, then the environmental transition.
4. Call `destroy()` on the old scene after it is covered.
5. Play `enter()` on the next scene, move focus to its heading, set `ready`.

At most two scenes are mounted at once. The transition is something in the world, such as a page turning, snow passing or a door opening, and it is chosen from the approved scene text. A failed preload shows a retry, never a blank screen.

## Parallax

| Plane | Factor |
|---|---|
| sky | 0.05 |
| far | 0.15 |
| mid | 0.35 |
| stage | 0.6 |
| front | 1.0 |

Maximum travel at factor 1.0: 24 px on phones, 48 px on wide screens.

## Reduced motion

| Normal | Reduced |
|---|---|
| Travel, zoom, unfolding | Opacity over 0.2 s |
| Parallax, sway, snowfall | Still |
| Letter-by-letter dialogue | Whole line at once |
| Environmental transition | Crossfade |

## Budgets

| Measure | Target |
|---|---|
| Frame time, entrance and transition | 16.7 ms on an ordinary phone |
| Long tasks during animation | none over 50 ms |
| Elements animating at once | about 30 |
| Snow particles | 40 on phones, 90 on wide screens; one canvas |
| Infinite loops per scene | 5 |
| Animated layout properties | 0 |
| GSAP children after leaving a scene | back to baseline |

These are targets, not results. Record measurements in `PROGRESS.md` with the device or emulation used.
