# Milestone 1: reference audit and plan

**Date:** 2026-12-25
**Audited:** `github.com/patrick-paul/happybirthday`, commit `8a33696`, 28 commits, MIT licence
**Method:** every text file read in full, images viewed, audio metadata read, and the site run in Chromium at 390x844 and 1440x900.

**Limits:** the ZIP never reached the workspace, so this used the public repository, which should be the same content. Real microphone blowing was not tested, because the test browser has no microphone. The audio was not listened to. No real phone was used. The CDN was blocked, so the same GSAP version, 3.11.5, came from npm.

**Result:** it is a charming 79-second linear film with one interaction. Its pacing ideas are worth keeping. Its code structure is not a base for eight explorable scenes, so we build new and copy no code or assets.

## 1. Reference breakdown

| File | Size | Role |
|---|---|---|
| `index.html` | 5 KB | All sections, stacked in one container; text is hard-coded |
| `script/index.js` | 572 lines | Everything: preload, card, timeline, microphone, effects, music |
| `style/style.css` | 745 lines | Everything; one breakpoint at 768 px |
| `img/`, `music/` | 1.4 MB | See section 3 |

**Flow:** preloader, card flip, Start, music with balloons, confetti and fireworks, then text beats, message box typed letter by letter, "23", photo with hat, cake with candles, closing words, replay.

### How the named features work

| Feature | Method | Lesson for us |
|---|---|---|
| Timeline | One flat 78.65 s GSAP timeline using old `staggerTo` calls. One label | One timeline per scene, with labels |
| Preloader | Counts one image and one audio file, then shows the card | Good idea; needs a timeout |
| Card | CSS 3D flip on click, then a button | A two-step opening builds anticipation, and gives the click that permits sound |
| Microphone | Averages the frequency data; above 35 of 255 counts as a blow. Pauses the film while asking permission. Falls back to click | Always design the plain click first. We need no microphone |
| Music | One `<audio>`; an emoji toggle | Starting after a click is right |
| Confetti, balloons | New DOM element every 150 ms and 1200 ms, animated with `top` and `bottom` | Use one canvas with a fixed pool |
| Fireworks | 40 elements per burst, each with its own 16 ms `setInterval` writing `left` and `top` | Same canvas, one loop |
| Replay | `tl.restart()` and a partial manual reset | Rebuild scenes from clean state |

## 2. Technical assessment

### Worth reusing as technique

1. Anticipation: loader, sealed card, then reveal.
2. A false start: the ordinary message is typed out, then set aside for something better.
3. Holding the film while the visitor decides something.
4. Two entrance and exit styles applied consistently through shared objects.
5. Stopping the microphone stream and closing its audio context properly.
6. A plain static site with relative page paths, which suits GitHub Pages.
7. From the history: an older version kept its text in `customize.json`. We bring that idea back.

### Defects

**Confirmed by running it**

| # | Defect | Evidence | How we avoid it |
|---|---|---|---|
| 1 | **The click fallback restarts the film.** The invisible final section covers the cake, so clicking the cake hits `#replay` | Hit test at the cake's centre returned `#replay` | Hidden scenes are unmounted or `inert` |
| 2 | **Loading can hang forever** if the audio stalls | Stuck at 50% after 12 s with the audio held | Timeout; audio never blocks entry |
| 3 | Replay adds a second set of candles | 3 became 6 | `destroy()` and rebuild |
| 4 | Card is cut off on phones: 340 px wide plus padding | Runs past the right edge at 390 px | Phone-first layout |
| 5 | The birthday heading loses its spaces | Renders "HappyBirthdaySia!" with "!" on its own line | Split by word, keep spaces |
| 6 | Custom cursors are missing | 404 for `/style/img/birthday-cake.png` and the candle | Test under a subpath |
| 7 | Reduced motion is ignored | Effects still spawn | Handled in every scene |
| 8 | Only one element can take keyboard focus | Card, replay and music toggle cannot be reached | Real buttons |
| 9 | Music loops although the readme says it stops | `loop="false"` still means loop | Set in code |

**Found by reading**

- Effects never stop: their three intervals have no owner and no cleanup.
- The character splitter works on raw HTML, so an entity such as `&amp;` would break, and screen readers may read single letters.
- There is no skip, back or pause.
- The cake leaves after 8 seconds whether or not the candles were blown out.
- GSAP and fonts load from other sites.

**Performance, fairly stated:** about 92 effect elements and 43 running intervals were present. It still held 60 FPS on the cloud computer without slowdown. That does not show how it behaves on a phone.

## 3. Asset inventory

| Asset | Details | Reuse? |
|---|---|---|
| `img/sia.jpg` | 960 x 1001 photo of the author's recipient | **No.** A private person. Do not copy it into this project |
| `music/hbd.mpeg` | MP3, 84 s, 128 kbps, 1.3 MB, no source or licence stated | **No** |
| `img/hat.svg` | Party hat | No, wrong subject |
| `img/birthday-cake.png`, `birthday-candle.png` | 32 px cursors | No |
| `img/favicon.png` | 200 px, unused by the page | No |
| Fonts | Dancing Script, Pacifico, Great Vibes, Playfair Display (unused), Poppins, from Google Fonts | No, different identity |

The MIT licence allows reuse of code with its notice. We plan to copy none. A thank-you credit in the readme is still a kind gesture.

## 4. Proposed architecture

The suggested structure is kept, with these adjustments:

```text
index.html   README.md   .nojekyll
css/      variables  main  components  responsive
js/       main  scene-manager  animation-manager  audio-manager
          interaction-manager  discovery-manager  content
js/fx/    particles            one canvas: snow, glow, stars, fireworks
js/ui/    dialogue  journal  controls  companion
scenes/   invitation  village  christmas-gifts  museum
          memory-garden  letter  transition  new-year
          (one .js and one .css each)
assets/   images  illustrations  audio  fonts  textures
vendor/   gsap
tests/    logic and full-run checks
```

| Change | Reason |
|---|---|
| Scene CSS beside each scene instead of one `scenes.css` | Eight scenes in one file becomes the monolith you asked to avoid |
| `animations.css` dropped | GSAP owns motion; two systems on one element conflict |
| `js/fx/particles.js` | Snow must turn into stars in scene 7, so one system must own both |
| `js/ui/` | Dialogue, journal and companion appear in many scenes |
| GSAP kept in `vendor/` | No dependency on another site |

### Responsibilities

- **Scene manager:** the only code that changes scenes. Preloads, blocks double clicks, runs exit, transition and entrance, then destroys the old scene.
- **Animation manager:** named durations and eases, shared recipes, reduced motion, cleanup.
- **Interaction manager:** one helper that turns an object into an accessible control with hover, focus, press and done states.
- **Discovery manager:** stars, gifts, places, memories. Kept for the visit in `sessionStorage`; cleared by "Explore again".
- **Audio manager:** five profiles, crossfades, mute; a missing file means silence, not an error.
- **Content:** every word, photo path and audio path in `js/content.js`.
- **Shared world state:** a house she lit stays lit, and is seen lit from above in scenes 7 and 8.

Three.js is not proposed. Layered artwork gives the papercut depth at far less cost to phones.

## 5. Scene implementation plan

| Scene | Main technical idea | Hardest part | Reused later |
|---|---|---|---|
| 1 Invitation | Layered forest; envelope as separate flap, body and letter | The first ten seconds must win her over | Trees, snow, path lamps |
| 2 Village | One wide layered map; objects are controls | Many objects without clutter on a phone | Houses, tree and lamps, in 7 and 8 |
| 3 Gifts | Close view of the same tree; three separate openings | Three gifts that feel truly different | Snow globe, in 5 |
| 4 Museum | A hall with five alcoves; one open at a time; arrow, swipe and keyboard navigation | Five distinct compositions; the largest scene | Frames |
| 5 Garden | Lake reflection as a flipped, dimmed copy; globes from scene 3 | Quiet that is not empty | Lake, in 8 |
| 6 Letter | Fire glow by opacity; letter revealed by line, with "show all" | Pacing and legibility | Window, opens 7 |
| 7 Transition | One labelled timeline: window, rise, sky, stars, clock, celebration | Continuity on an ordinary phone | Everything above |
| 8 New Year | The whole world from above, with her lights on; canvas fireworks | A finale that is calm enough to read | |

- **Scene 7 is prepared from scene 1.** Village, tree and sky are built with a Christmas state and a New Year state. Building them later would mean redrawing them.
- **Pacing:** each dialogue beat advances by tap, and the whole line can be shown at once.
- **Placement of features:** see the table in `PROJECT_BRIEF.md`.

## 6. Missing assets

| Needed | State | Who |
|---|---|---|
| Photos and memories, habits, signature, bonus message | Missing | You |
| All illustration: about 45 pieces, many reused | To create | Method needs your decision |
| Companion character sheet | To design in Milestone 2 | Me |
| Five ambient or music tracks, about eight effects | Missing | Source needs your decision |
| Handwritten letter font | To choose, open licence | Me |
| Almendra, Alegreya Sans | Open licence, not yet added | Me |
| Icon and link preview image | To create | Me |

## 7. Technical risks

| Risk | Likelihood | Impact | Response |
|---|---|---|---|
| **The calendar.** Christmas is today; New Year is six days away; eight scenes are ambitious | High | High | Agree a release order, see section 8 |
| **Artwork quality.** The whole gift depends on it | High | High | Prove one finished corner of the world in Milestone 2 before drawing the rest |
| **Privacy.** Anyone with the link can see the site, and a public repository exposes its photos and letter, including in history | Medium | High | Decide before any photo is committed |
| Scene 7 stutters on phones | Medium | High | Early prototype; fewer particles on phones; trace with 4x slowdown |
| Styles drift across scenes | Medium | High | Shared props; side-by-side review |
| Phone memory from large layers | Medium | Medium | Two scenes mounted at most; size budgets |
| Missing personal content leaves the museum and garden generic | Medium | High | Ask for it now; hide empty items |
| Sound restrictions on phones | Medium | Low | Sound begins at the envelope tap |
| Optional features crowd out the main story | Medium | Medium | Build the full story path first in each milestone |
| Broken paths under `/<repo>/` | Low | High | Test under a subpath from Milestone 3 |

## 8. Execution plan

| Milestone | Deliverable | Done when |
|---|---|---|
| **1 Audit** | This document | You have reviewed it |
| **2 Design** | Scene specifications, interaction map, asset list, motion plan, content design, companion sheet, and one finished still of scene 1 at phone and desktop sizes | **You approve the look** |
| **3 Foundation** | Shell, loader, managers, content, sound control, two empty test scenes | Rapid clicking, back, skip, replay, missing audio, reduced motion and subpath all pass; nothing left behind after ten scene changes |
| **4 Christmas world** | Scenes 1 to 3, companion | Each scene passes the four-size review and interaction tests |
| **5 Discoveries** | Scenes 4 and 5, memory tree, stars, post office, journal, creator's room | Every discovery works, and every one can be skipped |
| **6 Letter** | Scene 6 | Comfortable to read on a phone; editing the letter needs no code |
| **7 New Year** | Scenes 7 and 8, replay | One continuous movement; second run identical to the first |
| **8 Polish** | Full testing, fixes, deployment guide | Works from its real address on a real phone; no `[[` left |

### Release order for New Year (proposed)

This changes the order, not the scope. No scene is dropped.

1. **By New Year's Eve:** all eight scenes on their main path, with the companion and the constellation.
2. **Added after, as surprises:** post office, journal, creator's room and memory tree. New places appearing later could suit a living little world.

**Benefit:** she receives the whole story while it is still timely. **Cost:** four optional discoveries arrive later. **Alternative:** keep the strict milestone order and accept a later date.

## 9. Decisions needed

1. **Date.** When will she receive it? "Merry Christmas in advance" (scene 3) is out of date from today. "Happy New Year in advance" (scene 8) is right only before 1 January. Both can be edited, but the wording is yours.
2. **Artwork.** Recommended: papercut worlds drawn as layered SVG, plus a few miniature 3D objects made with an image generator. Generated images may spend credits on your connected accounts, so none will be made without your approval.
3. **Privacy.** Recommended: no identifiable photos or private details in a public repository. If you want photos, the site can lock them behind a word only she would know, with the files encrypted. It costs a small unlock step.
4. **Sound.** Recommended: openly licensed recordings, each listed with its licence.
