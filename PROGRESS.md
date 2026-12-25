# Progress

**Current state:** all eight scenes are built and tested. Left: personal content, publishing.

## Milestones

- [x] 0. Environment, skills and documentation
- [x] 1. Repository audit: `docs/MILESTONE_1_AUDIT.md`
- [x] 2. Experience design: `docs/MILESTONE_2_DESIGN.md` (look, papercut throughout and fox approved 2026-12-25)
- [x] 3. Foundation
- [x] 4. Christmas world: scenes 1 to 3, companion
- [x] 5. Personal discoveries: scenes 4 and 5, optional features
- [x] 6. Emotional storytelling: scene 6
- [x] 7. New Year: scenes 7 and 8, replay
- [ ] 8. Polish, validation, deployment

## Outstanding

| Issue | Needed from |
|---|---|
| Delivery date, and the two "in advance" lines | User |
| Letter writing: La Belle Aurore is used unless another is chosen | User |
| Fox's three draft lines, and the two small drafts "Just a moment..." and "Something got lost in the snow." | User |
| Photo privacy | User |
| Personal content: see the table in `PROJECT_BRIEF.md` | User |
| No GitHub repository is connected, so this work is not backed up | User |
| Axe MCP has no credential; `axe-core` covers scans | User, optional |
| Words for finding all five stars (`hidden.constellation`) | User |
| No real phone has been tested | User |

## Scene record

| Scene | Built | Viewports viewed | Interactions | Accessibility | Performance | Approved |
|---|---|---|---|---|---|---|

## Log

### 2026-12-25: environment setup

Run and passed:

- A fresh Claude Code session (2.1.358) listed all five project skills and the Frontend Design, Superpowers, GSAP and Axe skills.
- In that session Playwright (25 tools) and Chrome DevTools (38 tools) connected.
- Playwright MCP: navigate, resize to 390x844, click, read the console, screenshot.
- Chrome DevTools MCP: mobile emulation, 4x CPU slowdown, performance trace, Lighthouse, console, network.
- `tools/qa.mjs`: failed a page with planted contrast, alt text and touch-target faults; passed a clean page.

Failed or not run:

- Axe MCP server stops at start: no credential.
- No site exists yet, so there are no visual, animation or performance results.
- GitHub Pages deployment has not been tried.

### 2026-12-25: Milestone 1

- Read the whole reference repository and ran it at 390x844 and 1440x900. Nine defects confirmed by running it.
- Not tested: real microphone input, listening to the audio, a real phone.
- Recorded the approved eight-scene text in `PROJECT_BRIEF.md`. Midnight blue added to the palette.
- No site code written.

### 2026-12-25: Milestone 2

- Release order accepted: the full story first; post office, journal, creator's room and memory tree after.
- Scene 1 still finished after three review passes. Viewed at 390x844, 768x1024, 1440x900 and 1920x1080. `tools/qa.mjs` reported no problems at those sizes or with reduced motion.
- Scenes 2 to 8 exist as composition sketches only. Fox sheet and letter type comparison made.
- Not done: animation, performance measurement, sound. The still draws its shadows live and is not production code.

### 2026-12-25: Milestone 3

Built: page, loader with retry, director, camera journey, live snow, sound manager, discoveries, content file, artwork export. Scene 1 runs with its approved art and a simple envelope. Scenes 2 to 8 are one labelled stand-in, `scenes/draft.js`.

| Check | Result |
|---|---|
| Logic, `node --test` | 24 of 24 |
| Browser, `tests/browser.mjs`, served from a subfolder | 17 of 17: full story and replay, rapid clicks, hurry, back and forward, keyboard only, reduced motion, missing sound, sound that works, lost pictures, blocked fonts and storage, odd addresses, ten changes without leftovers, rotation |
| `tools/qa.mjs`, scene 1 and the stand-in | no problems at four sizes and with reduced motion |
| Lighthouse, phone | accessibility 100, best practices 100. SEO is low on purpose: the gift is hidden from search |
| Frames, emulated phone, processor slowed 4 times | median 16.7 ms idle and 16.6 ms on the journey; worst 35 ms |
| First picture, same emulation on Fast 4G | 2.1 s |
| Artwork of scene 1 | 391 KB on phones, 653 KB on wide screens |

Found and fixed by the tests: the "Let's explore" button could not take keyboard focus; a scene that failed while being built left the old one already gone.

Not tested: a real phone, Safari or Firefox, real music, the published address.

### 2026-12-25: Milestones 4 to 7, in one pass

The user asked for all remaining milestones quickly, good looking and working, without the extra depth. So there were no review stops between scenes, and these changes from the design:

- Left out: journal, memory tree. Kept, in a simple form: post office, creator's room.
- Exhibits open one by one with their own entrance, not five separate machines.
- Scene 7 is about 20 seconds, with a clock, clouds, stars and fireworks. She turns the pages of scene 8 herself, so no line can be missed.
- Replay travels back to scene 1; the world does not fold like a book.
- New draft words by Claude: the globe line without a photo, button labels ("Go on", "Follow the light", "Leave the museum", "Put it back", "Shake it").

| Check | Result |
|---|---|
| Logic and browser tests | 24 of 24, 34 of 34 |
| `tools/qa.mjs`, five runs a scene | no problems, except a contrast warning on the letter while its first line fades in; none once it has |
| Viewed | every scene at 390x844, 1440x900, 768x1024, 360x640 and 844x390 |
| Lighthouse, phone, scene 4 | accessibility 100, best practices 100 |
| Frames, scenes 2, 4, 5, 6 and 8, processor slowed 4 times | median 16.7 ms |
| Four rounds through all scenes | same number of animations and elements each round |

Not tested: a real phone, Safari or Firefox, music, the published address.

Found by watching the preview video and fixed: scenes 4 to 6 built themselves twice on arrival; after arriving on foot, the arrows moved the signs but not the pictures (now covered by a test).
