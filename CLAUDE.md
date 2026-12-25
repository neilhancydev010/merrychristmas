# Somewhere, Just for You

An interactive Christmas and New Year experience for Cosmilu. Vanilla HTML, CSS and JavaScript, with GSAP, on GitHub Pages. No framework, no backend.

## Read before working

| When | Read |
|---|---|
| Always, first | `PROGRESS.md`: current milestone and open issues |
| Any scene or words | `PROJECT_BRIEF.md`: approved concept, eight scenes, personal details |
| Anything visual | `DESIGN_SYSTEM.md` |
| Building a scene | `docs/MILESTONE_2_DESIGN.md`: its specification; `design/kit.mjs`: the drawing kit |
| Any animation | `MOTION_SYSTEM.md` |
| Adding a file or font | `ASSET_MANIFEST.md` |
| Structure or dependencies | `TECHNICAL_DECISIONS.md` |

## Skills

Project: `cosmica-art-direction`, `miniature-world-building`, `gsap-scene-choreography`, `personal-storytelling`, `visual-quality-assurance`.
Plugins: `frontend-design`, `superpowers`, `gsap-skills`, `playwright`, `axe-accessibility`. MCP: `chrome-devtools`.

- Project files win over plugin advice.
- The concept is approved. Use Superpowers for planning, debugging, review and verification; skip its brainstorming skill unless the user opens a new creative question. Use test-first development for logic (state, navigation, content loading), not for visuals.
- Playwright does functional tests and screenshots. Chrome DevTools does performance, network, Lighthouse and memory. Do not repeat one in the other.

## Scene workflow

1. Load the design and storytelling skills.
2. Review the approved scene specification.
3. Define the composition.
4. Define the assets.
5. Identify the interactions.
6. Plan the animation sequence.
7. Implement.
8. Run the application.
9. Inspect the rendered result.
10. Capture screenshots.
11. Critique against the specification.
12. Improve the weakest visuals. **Make visuals look better.**
13. Test all interactions.
14. Validate the responsive layouts.
15. Record completion in `PROGRESS.md`.

Every effect must serve composition, interaction or narrative. One scene at a time.

## Rules

- Never invent a memory or a fact about Cosmilu. Use a `[[PLACEHOLDER]]`.
- Never claim a test, frame rate or visual result that was not run or seen.
- Never edit, move or overwrite anything in `reference/`.
- Never commit secrets or `.claude/settings.local.json`. The published site is public.
- Install only from official sources, and ask before adding a dependency.
- Give a short plan before a major phase and an update at each milestone. Do not ask what these files already answer.
- Explain any significant deviation from the approved design, and record it.
- Keep Opus 5.6 at medium effort unless the user changes it.

## Commands

```bash
npm install                 # development tools only
npm run serve               # http://localhost:8080
npm run qa -- --url http://localhost:8080/ --name scene-1
npm test                    # logic, then the real site in Chromium
npm run check               # what is still empty; fails while drafts remain
node tools/bake.mjs scene-1 # export artwork after changing design/
```
