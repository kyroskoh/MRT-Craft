# MRT Craft

Find the missing connections. A search-based Singapore MRT/LRT map guessing game by Kyros Koh.

**Play:** https://kyroskoh.github.io/MRT-Craft/

## How to play

The start and destination are visible; the rest of the map is hidden. Search any station by name or code and select it to submit a guess. Guesses may be anywhere on the network and in any order. Nothing automatically fills skipped stops.

| Feedback | Meaning |
| --- | --- |
| ✅ Connected | On a best route and now connected to the start through already revealed stations |
| 🟩 On route | Correct station farther along a best route; missing stations have not connected it yet |
| 🟧 Nearby detour | Off the target route, but within four extra stops of a shortest route via this station |
| 🟥 Off course | A larger detour from the shortest route |

Each unique station guess uses one attempt, including wrong guesses. Unknown input, duplicates and endpoints do not consume attempts. The allowance is the reference route's intermediate-station count plus four. Endpoints are pre-revealed and do not have to be guessed.

Win automatically when the guessed stations contain a complete best route. Correct stations can be named in any order. “Perfect” requires all guesses to connect the frontier, with no hints; an out-of-order solution can still have zero extra guesses. Hints never guess stations on your behalf.

## Map and hints

The official LTA vector schematic supplies station anchors, rail curves and the coastal base, with progressive puzzle labels. Leaflet provides pinch zoom and drag pan. The schematic uses CRS.Simple; Geographic view uses verified WGS84 representative station points. Initially only endpoints appear. Individual guesses reveal their station, and edges appear only between revealed neighbours. Fragments can exist at either end until gaps are guessed.

Three hints unlock in sequence:

1. Mark the next missing stop with initials only.
2. Reveal the entire network without its names.
3. Allow tapping unnamed stations for initials.

The map supports drag pan, wheel/pinch zoom, zoom buttons, reset view, guess-history focus and keyboard-accessible revealed stations. Hidden station names are omitted from the SVG, its titles and accessible labels during play. The client-side dataset is public, so this is not anti-cheat security.

## Modes and objectives

Daily puzzles use Singapore dates and a fixed graph version, with saved per-date/per-objective attempts. Unlimited samples random nontrivial pairs. Custom puzzles have editable endpoints and shareable links. Journey Planner separately shows complete routes with an optional waypoint.

Fewest stops and fastest model time accept any route tied on their primary objective. Least transfers breaks ties by model time to avoid treating unbounded same-line detours as valid puzzle solutions. Timing remains a transparent model rather than live service information.

## Develop

No dependencies or build step. Serve `dist` over HTTP, e.g. `python3 -m http.server 8080 --directory dist`. Run `npm test` with Node 22+. GitHub Actions runs tests and can deploy `dist` through Pages.

The 36 automated tests cover routing, non-adjacent guesses, reverse-order completion, alternative optimal routes, no automatic filling, duplicate/endpoint handling, attempt exhaustion, winning on the last guess, hint sequencing, saved-state replay and hidden-name map rendering. Desktop and 390px iframe layout/search were checked in a browser.

## Accuracy and limits

Snapshot SG-2026-12-03, 184 canonical physical stations. See DATA_SOURCES.md for sources and explicit line/time assumptions. No live disruptions, service hours, first/last-train checks, accessibility routing or operator-level service-pattern fidelity. Original off-route colour thresholds are documented; MRTle's private thresholds have not been copied or inferred as fact.

Local progress and scores only; no server-verified leaderboard. Archived puzzles use this release's fixed graph. The earlier sequential crafting implementation is superseded: no adjacency-only input, same-line automatic expansion, drag-based route construction, undoing guesses or suggested next-station buttons remain in puzzle modes.

Inspired by MRTle, inspected through its public gameplay. Original application code; official map artwork is attributed separately in THIRD_PARTY_NOTICES.md. Independent of LTA, SMRT and SBS Transit. Future international branding may use TransitCraft.

Made with ❤️ by Kyros Koh.

## Daily generation and station updates

The calendar reads `dist/data/daily-puzzles.json`. Existing dates remain unchanged. For a missing date, `node scripts/generate-daily-puzzles.mjs --date 2028-01-01 --solutions daily-solutions.json` selects nontrivial connected station pairs from the entire active station pool, validates the solver and saves the new date to JSON. Omit `--date` for today in Singapore. The daily GitHub workflow runs at 23:30 SGT and prepares today plus the next 32 days, preserves published dates, saves missing dates and deploys Pages. GitHub schedules can be delayed. Its solution artifact includes station names, service changes and estimated costs for all three objectives. The current archive already has dates through 2027; fresh dates use the full pool.

See [station maintenance](docs/STATION_MAINTENANCE.md) for official source checks, confirmed-opening activation and vector/WGS84 refresh scripts. The static browser does not write to repository files; shared daily records are written by the script/workflow. Sites deployments must be republished to receive newly generated repository dates.

Daily availability is gated in the browser by 00:00:00 Asia/Singapore, independent of workflow execution. Puzzles are prepared/deployed ahead of time; the open app switches at the boundary and rechecks after device resume. Archive attempts remain accessible. Browser execution may be suspended while a device sleeps, and date selection depends on its clock.
