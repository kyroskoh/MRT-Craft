# Current implementation override — station guessing and map reveal

The latest user requirements supersede sequential crafting instructions below. The game follows MRTle's search-based concept: guess any station in any order, reveal only guessed stations and connected fragments, track on-route/off-route feedback, count wrong guesses, and win when every missing stop in an optimal route is revealed. Do not require adjacent input, auto-expand segments, show next-station suggestions, or expose the full named map during puzzles. Include an original coastline/sea/grid schematic, progressive reveal and staged initials/network hints. Keep practical complete-route calculation in the separate planner.

---

# MRT Craft — original AI development brief

> Connect. Discover. Optimize.

> Historical design brief: the implementation override above and current README take precedence over the original crafting, scoring and mode proposals below. Daily puzzles now use one shared endpoint pair across all three objectives. Journey Planner can optionally use the isolated unofficial future network.

## 1. Product vision and branding

Build a production-ready responsive web game called **MRT Craft**, inspired by [MRTle](https://mrtle.lol/) and Craft Anything / Infinite Craft combination and discovery mechanics. Combine Singapore MRT/LRT daily puzzles, route crafting, railway discovery and accurate journey optimization.

Use MRT Craft as the current product name and `mrt-craft` as the suggested repository name. Reserve **TransitCraft** for a future international expansion. Keep the routing engine, dataset schema, localization and branding configurable so the future rename and addition of other countries do not require a rewrite. Do not rename the current product prematurely.

Inspect the reference website's observable gameplay before implementing. Create an original visual identity; do not copy proprietary code, branding or assets. Deliver a working application, not a mockup.

## 2. Primary objectives

Support three independently optimized objectives:

| Objective | Primary cost | Secondary tie-breakers |
|---|---|---|
| Shortest Stations | Fewest station-to-station movements | Transfers, time |
| Least Transfers | Fewest required train changes | Time, stops |
| Fastest Journey | Lowest estimated total journey time | Transfers, stops |

Exclude the origin and include the destination in the stop count. Count intermediate stops even when not explicitly placed on the board. Transfers within a physical station do not add a stop. Initial boarding is not a transfer; remaining onboard a through-service is not a transfer. Handle branches, shuttles and directional LRT loops correctly.

Total journey time = initial waiting + running time + dwell time + interchange walking + subsequent waiting. Avoid double-counting dwell time. Support peak/off-peak, weekends, public holidays, direction-specific timings, service frequencies and first/last train restrictions when reliable data exists. Distinguish estimated, scheduled and live information. Never fabricate timing data.

Accept all valid routes that achieve the primary optimal cost, even if secondary tie-breakers differ.

## 3. Craft Anything-inspired gameplay

Build an interactive workspace where players drag, drop, combine and discover stations, lines and route segments. Recipes must be deterministic and grounded in the railway graph:

- Adjacent station + adjacent station = railway segment.
- Station + compatible railway line = station service tile.
- Compatible segment + segment = extended route.
- Railway line + valid interchange + railway line = transfer connection.
- Compatible partial journeys = complete journey.

Provide Manual Crafting (explicit adjacent stops and transfers) and Segment Crafting (expand all verified intermediate stops along a compatible service). For example, Woodlands South and Springleaf may be combined along TEL only by including the actual intermediate stations. Never invent direct links or automatically solve arbitrary origin-destination pairs in competitive mode.

Support reusable station tiles, drag-and-drop, touch/tap alternatives, route connectors, undo/redo, delete, duplicate, pan/zoom, snap-to-grid, auto-arrange, reset, multiple experimental routes and automatic persistence. Unlock valid discoveries in a collection. Invalid combinations should explain the issue without revealing the optimal answer.

## 4. Game modes

- **Daily Challenge:** Three deterministic daily puzzles, one per objective; reset at midnight Asia/Singapore. All players share the same challenge and network version. Provide archives.
- **Unlimited:** Random solvable station pairs, selectable difficulty, objectives, MRT/LRT filters, minimum length, transfer limits and required/prohibited interchanges.
- **Sandbox:** Unrestricted route experimentation, saving and comparison.
- **Journey Planner:** Practical origin/destination/waypoint routing; compare shortest, least transfers, fastest, balanced, least walking and step-free routes where verified accessibility data exists.
- **Expert:** Avoid lines/stations, mandatory interchanges, simulated disruptions, maximum journey time/transfers, limited moves, hidden station names or map. Clearly label simulations.

## 5. Singapore railway dataset

Include all operational stations and services of NSL, EWL, NEL, CCL, DTL, TEL, BPLRT, SKLRT and PGLRT. Support future JRL, CRL and extensions without activating stations before verified opening dates.

Correctly model physical interchanges with multiple codes, airport branch services, Circle Line branches and service patterns, directional LRT loops, platforms, service restrictions, closures and optional out-of-station walking transfers. Do not infer connectivity from proximity or code numbering.

Investigate authoritative and appropriately licensed sources:

- https://datamall.lta.gov.sg/
- https://data.gov.sg/
- https://www.lta.gov.sg/
- https://www.smrt.com.sg/
- https://www.sbstransit.com.sg/
- OpenStreetMap, subject to licensing and attribution requirements.

Verify actual dataset/API availability. Do not assume complete public train schedules or real-time timings exist. Use documented configurable estimates with provenance and confidence when official data is unavailable. Never expose private API keys in frontend code.

Version the dataset with physical station IDs, names/aliases, codes, line/service IDs, coordinates, directed adjacency, segment running/dwell times, transfer walking times, frequencies, opening/closure dates, operational status, accessibility, sources, verification dates and confidence. Include automated validation and a maintenance workflow. Keep country-specific data separate from the reusable engine for future TransitCraft expansion.

## 6. Routing engine

Represent the network as a directed weighted multilayer graph. Distinguish physical station, line, service pattern, direction and boarding state. Model movement, platform transfer, service change, initial boarding and optional walking edges with stop, transfer, running, dwell, waiting and walking costs.

Implement BFS where applicable, Dijkstra, 0-1 BFS or lexicographic Dijkstra for transfers, time-dependent Dijkstra for supported timetable data, optional admissible A*, alternative loopless paths (e.g. Yen's algorithm where appropriate), and Pareto-optimal multi-objective routing. Use lexicographic costs for primary objectives rather than arbitrary penalty weights. Balanced routing may use documented configurable weights or Pareto selection.

Ensure time-dependent algorithms meet their assumptions or use a suitable alternative. Handle disconnected networks, unreachable destinations, same-station journeys and invalid inputs. Prevent infinite loops and scoring exploits. Cache by dataset version, station pair, objective, travel profile and constraints.

## 7. Route validation and scoring

Independently validate origin, destination, directed movements, intermediate stops, permitted transfers, operating services and challenge constraints. Recompute all scores; never trust client-supplied statistics. Server-side verification is required for competitive online leaderboards; offline scores are local/unverified.

Display stops, transfers, estimated time, interchange walking, lines used, crafting moves, completion time, efficiency and comparison with optimal routes. For positive station/time costs, efficiency = optimal cost / player cost × 100. Handle zero-cost and zero-transfer cases explicitly. Use Perfect, Gold, Silver, Bronze, Incomplete and Invalid ratings with documented thresholds. Do not reveal solutions before submission unless a hint is requested. After submission, explain differences and show side-by-side comparisons.

## 8. Interface and map

Use original railway-inspired design, clean typography, line colours, rounded tiles, subtle animations, light/dark modes and accessible responsive layouts.

Desktop: navigation (Daily, Unlimited, Sandbox, Planner, Collection, Statistics, Settings); left challenge/stats panel; central crafting canvas; right searchable inventory, filters, favourites and recent discoveries; bottom undo/redo/clear/zoom/arrange/hint/validate/submit toolbar.

Mobile: compact header, full-width canvas, collapsible inventory, bottom-sheet picker, tap interactions, pinch zoom, sticky statistics and non-drag alternatives. Test small Android/iOS screens.

Build an original interactive SVG/canvas schematic map with pan/zoom, station selection, line and route highlighting, transfer indicators, journey animation and route comparisons. Optionally provide geographical view. Do not copy unlicensed official maps. Use labels/patterns in addition to colours for accessibility.

### Station search and selection — MRTle-compatible interaction

**Required:** Users must be able to search for and select stations using the existing observable search-and-select logic of https://mrtle.lol/. Preserve this familiar interaction alongside the crafting canvas; dragging tiles must never be the only way to build a journey.

Before implementation, inspect MRTle's station input and record its observed behaviour: when suggestions appear, how queries match and rank stations, how results are labelled, how a station is selected, how selections enter the route, and how the player edits or removes them. Reproduce the verified interaction in original code. Document the reference date and any differences in `docs/MRTLE_INTERACTIONS.md`. Do not claim exact parity for behaviour that has not been inspected. If access is blocked, document the limitation and implement the following clearly identified fallback pending verification.

- Provide a visible station search input with an autocomplete list. Support partial, case-insensitive station names, station codes and configured aliases; trim and normalize whitespace. Match every code of an interchange to one canonical physical station, with its codes and line badges shown together.
- Let users tap/click a suggestion or use Up/Down, Enter and Escape. Free text alone must not commit a station; selection resolves to a valid dataset station ID. Give clear empty-result and unavailable-station feedback.
- In gameplay, selecting a station adds it to the proposed route as an ordered station chip/tile and synchronizes the route list, map and crafting canvas. Allow removal, undo and correction through explicit controls. Apply adjacency or segment-expansion rules for the selected crafting mode; never silently solve the remaining journey.
- In Journey Planner and custom challenge setup, use the same station picker for origin, destination and waypoints. Daily challenge endpoints remain fixed while users search/select their route stations.
- Keep matching and result ordering deterministic. Treat unverified additions such as typo tolerance or additional aliases as enhancements, and document them separately from observed MRTle behaviour.
- Make the picker usable on mobile and with a keyboard/screen reader, using labelled combobox/listbox semantics, announced result counts, visible focus and adequate tap targets. Keep essential stations searchable without discovery unlocks.

Acceptance: a player can complete and submit a valid journey entirely through search and selection without dragging. Test partial names, mixed case, station codes, interchange deduplication, empty results, keyboard/touch selection, removing a selection, mode-specific route validation, and synchronized map/canvas state. Compare observed MRTle interactions with the implementation and record any gaps.

## 9. Discovery, progression and difficulty

Collect stations, lines, interchanges, direct/multi-line journeys, optimal routes and rare combinations. Store discovery date, names, lines, statistics, category and personal best; support search/filter/sort. Essential stations must not require grinding in competitive modes.

Implement streaks, XP, levels, personal records, badges, line completion, discovery percentage, challenge history and perfect-route counters. Example achievements: Transfer Master, Speed Demon, Railway Explorer, Interchange Expert, Network Architect, Against the Clock, Zero Transfers. Avoid pay-to-win.

Generate Beginner, Easy, Medium, Hard, Expert and Legendary challenges using actual graph complexity: optimal stops/transfers, alternative paths, interchange choices, divergence between objectives, restrictions and LRT services. Verify solvability and avoid trivial/repetitive daily pairs.

## 10. Sharing and multiplayer

Provide spoiler-free daily result sharing with challenge ID, mode, difficulty, stops, transfers, estimated time, efficiency and rating. Support copy/share links, custom challenges, friend challenges, route import/export and personal records. Optional anonymous online leaderboards must verify submissions. Core gameplay requires no registration.

## 11. Technical architecture

Recommended stack: React, TypeScript, Vite, Tailwind CSS, Zustand, React Flow or equivalent canvas library, dnd-kit, SVG, IndexedDB, LocalStorage, Web Workers, Vitest and Playwright.

Build an offline-capable PWA. Separate UI, game engine, graph, routing, validation, generation, crafting, scoring, data, persistence and optional backend. Core game runs in-browser and deploys to GitHub Pages. Optional backend supports verified leaderboards, synchronization and live information. No mandatory paid API.

Suggested structure:

```text
mrt-craft/
├── .github/workflows/  # ci.yml, deploy.yml, data-validation.yml
├── public/             # icons, data, PWA assets
├── src/
│   ├── components/
│   ├── pages/
│   ├── features/       # crafting, challenges, planner, collection, achievements
│   ├── engine/         # graph, routing, validation, scoring, generation
│   ├── workers/
│   ├── stores/
│   ├── hooks/
│   ├── types/
│   └── utils/
├── data/
├── scripts/
├── tests/
├── docs/
├── README.md
├── PRD.md
├── ARCHITECTURE.md
├── DATA_SOURCES.md
├── ALGORITHMS.md
├── CONTRIBUTING.md
├── CHANGELOG.md
├── SECURITY.md
└── LICENSE
```

## 12. Testing and acceptance criteria

Test direct, single-transfer, multi-transfer, same-origin/destination, equally optimal, disconnected and invalid journeys; differing shortest/fastest/least-transfer results; walking penalties; peak/off-peak; airport branches; directional LRT; closures; zero-transfer scoring; deterministic daily challenges; dataset versions; mobile interactions and offline functionality.

Regression station pairs: Woodlands South–Esplanade, Jurong East–Changi Airport, Jurong East–Bendemeer, Woodlands–Beauty World, Punggol–HarbourFront, Bukit Panjang–Expo, Sengkang LRT–central Singapore, Changi Airport–Tuas Link, Marina Bay–Botanic Gardens and Pasir Ris–Joo Koon. Derive expected results from verified data, not unverified assumptions. Independently test algorithms against small synthetic graphs.

## 13. CI/CD and documentation

GitHub Actions must install dependencies, lint, type-check, run unit/routing/data-validation/end-to-end tests, build production assets and deploy successful builds to GitHub Pages. Configure base paths and client navigation correctly. Include PWA manifest, icons, SEO/social metadata and documentation for development, deployment and data maintenance.

## 14. Branding and attribution

- Product: **MRT Craft**.
- Future international product: **TransitCraft** (not the current brand).
- Tagline: Connect. Discover. Optimize.
- Logo: original railway tracks, interchange nodes and crafting elements.
- Footer: Made with ❤️ by Kyros Koh.
- Attribute data providers and inspiration sources. State that this independent project is not affiliated with LTA, SMRT or SBS Transit.

## 15. Implementation instructions

Before coding, inspect MRTle, verify the current network and available data, create PRD.md and ARCHITECTURE.md, design the graph schema and algorithms, and establish correctness tests.

Implement in phases:

1. Dataset and routing engine.
2. Crafting workspace and route validation.
3. Daily, unlimited and sandbox modes.
4. Journey planner and interactive map.
5. Discoveries, achievements and progression.
6. PWA, accessibility and responsive design.
7. Testing, documentation and deployment.

Do not stop at a landing page or mockup. Do not use placeholder route calculations, random travel times or fabricated railway connections. Document unsupported requirements and provide clearly labelled fallbacks. Prioritize routing correctness, enjoyable gameplay, mobile usability and maintainability. Deliver a complete, working, tested application.
