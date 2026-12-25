# Technical decisions

**Fixed** comes from the user. **Proposed** is a default that can change before the first scene.

## Fixed

- Vanilla HTML, CSS and JavaScript; GSAP; GitHub Pages; no backend.
- Opus 5.6 at medium effort.

## Proposed architecture

| # | Decision | Reason |
|---|---|---|
| 1 | Native ES modules, no build step | Pages serves the repository as it is |
| 2 | Relative URLs everywhere, plus `.nojekyll` | Project sites live under `/<repo>/` |
| 3 | GSAP 3.15.1 kept in `vendor/`, core first, plugins only when used | No CDN dependency; the version is fixed |
| 4 | Depth from layered SVG, images and CSS transforms, not WebGL | Suits papercut art, is light on phones, and stays within the approved stack |
| 5 | Papercut throughout, no separate 3D props | Approved in Milestone 2: one material, one light |
| 6 | Snow on one 2D canvas | Cheaper than many elements |
| 7 | All words, photo paths and audio paths in `js/content.js`, keyed by scene and beat | Editable without touching scene code |
| 8 | One director for scene changes; scenes follow the contract in `MOTION_SYSTEM.md` | Interruption and cleanup solved once |
| 9 | Discoveries in `sessionStorage`, failure-tolerant, cleared by replay | The brief asks for state to last during the visit |
| 10 | `?scene=N` opens a scene directly | Fast, repeatable tests |
| 11 | `noindex` meta tag | A personal gift should not appear in search. It is not access control |
| 12 | Artwork is drawn in `design/`, then exported by `tools/bake.mjs` as one WebP for each depth plane, in a phone and a wide version | Shadows and grain are too heavy to draw live |
| 13 | Light glows are drawn by CSS, not stored in pictures | They can flicker, and it more than halved the download together with lighter compression |
| 14 | The next scene is built before the present one leaves | A failure never leaves an empty screen |
| 15 | Release order: the full story first, then post office, journal, creator's room and memory tree | The story arrives while it is timely |

The planned layout and the reasons for its differences from the brief's suggestion are in `docs/MILESTONE_1_AUDIT.md`, section 4.

### Reference repository

Audited at commit `8a33696` of `patrick-paul/happybirthday` (MIT). No code or assets are copied. It is not stored here, because it contains a private person's photograph that would then be published.

## Development tooling

| Tool | Version | Source | Notes |
|---|---|---|---|
| frontend-design | 1.1.1 | `anthropics/claude-plugins-official` | |
| superpowers | 7.0.2 | `obra/superpowers`, through Anthropic's marketplace | Its session-start hook only prints its own skill text; reviewed |
| gsap-skills | 1.0.0 | `greensock/gsap-skills` | Ships eight skills together. The React, frameworks and ScrollTrigger ones are unused |
| playwright | plugin | Microsoft, through Anthropic's marketplace | Runs `@playwright/mcp@latest`, so the version floats |
| chrome-devtools | 1.17.0 | Google, `chrome-devtools-mcp` | Configured in `.mcp.json`, see D1 |
| axe-accessibility | 0.5.0 | `dequelabs/axe-accessibility` | MCP server needs a credential, see D2 |
| axe-core | 4.14.1 | Deque, npm | Development only |
| playwright (library) | 1.63.0 | Microsoft, npm | Development only |

### D1. Chrome DevTools through `.mcp.json`, not the plugin

The plugin fixes its launch arguments. Without a display it failed with "Missing X server", and it leaves usage statistics and CrUX lookups on. `.mcp.json` runs the same official package, pinned, with `--headless --isolated --no-usage-statistics --no-performance-crux`. The plugin was removed so the server is not duplicated, which also removes its bundled skills. Delete `--headless` locally to watch the browser.

### D2. axe-core beside the Axe plugin

Deque's MCP server needs an Axe DevTools subscription with an API key or OAuth login, and stops without one. `tools/qa.mjs` therefore runs `axe-core`, Deque's free engine, for scans. AI remediation and guided tests remain unavailable until a credential is added. The key belongs in the plugin's own **Axe API key** option, never in this repository.

### D3. Protected files

`.claude/settings.json` denies edits to `reference/` and reading `.env` files through Claude's file tools. This does not stop shell commands, so the rule in `CLAUDE.md` still applies.

### D4. Shared parts of scenes 1 to 8

`js/scene-kit.js` gives every scene its stage, words, touch layer and cleanup. `js/ui/`: companion, stars, pan (looking around), reveal (one thing held up close, a native dialog), props. Scenes 7 and 8 share one picture set, `assets/images/world`, so one becomes the other without a cut. Artwork for scenes 4 to 8 is in `design/pieces.mjs`.
