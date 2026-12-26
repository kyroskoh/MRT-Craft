# MRT Craft

[![Version](https://img.shields.io/github/package-json/v/kyroskoh/MRT-Craft)](CHANGELOG.md)
[![CI](https://github.com/kyroskoh/MRT-Craft/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/kyroskoh/MRT-Craft/actions/workflows/ci.yml)
[![Deploy Pages](https://github.com/kyroskoh/MRT-Craft/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/kyroskoh/MRT-Craft/actions/workflows/deploy.yml)
[![Daily puzzles](https://github.com/kyroskoh/MRT-Craft/actions/workflows/daily-puzzle.yml/badge.svg?branch=main)](https://github.com/kyroskoh/MRT-Craft/actions/workflows/daily-puzzle.yml)
[![Play MRT Craft](https://img.shields.io/badge/Play-MRT_Craft-98c379)](https://kyroskoh.github.io/MRT-Craft/)
[![Code license: MIT](https://img.shields.io/badge/Code_license-MIT-blue)](LICENSE)

**Status:** Playable · **Release:** v2.20.0 · **Author:** [Kyros Koh](https://github.com/kyroskoh) · **Repository:** [kyroskoh/MRT-Craft](https://github.com/kyroskoh/MRT-Craft) · **Changelog:** [CHANGELOG.md](CHANGELOG.md)

Find the missing connections. A search-based Singapore MRT/LRT map guessing game by Kyros Koh.

**Play:** https://kyroskoh.github.io/MRT-Craft/

| Area | Status |
| --- | --- |
| Unordered station search and progressive map reveal | ✅ |
| Shortest stations, least transfers and fastest model journey | ✅ |
| Official vector and WGS84 geographic views | ✅ |
| Leaflet pinch/pan and label decluttering | ✅ |
| Daily calendar, saved progress and midnight SGT rollover | ✅ |
| Advance daily generation with matching solutions | ✅ |
| Official-opening station maintenance scripts | ✅ |
| Line Run with four difficulty levels and random target stations | ✅ |
| Speech input, shareable custom challenges and optional LRT exclusion | ✅ |
| Separate experimental future-network puzzles | ✅ |
| CI and GitHub Pages deployment | ✅ |

## Screenshots

| Puzzle with guess feedback | Line run on a phone |
| --- | --- |
| ![Custom puzzle from Jurong East to Bishan with Connected, Nearby detour and Off course guesses](docs/screenshots/puzzle-desktop.png) | ![Line run route from Kallang to Tampines with only Start and End named and ? stations to guess](docs/screenshots/line-run-map-phone.png) |
| **Line run at Expert** | **Journey planner** |
| ![Expert Line run across four lines with 10 stations to guess and the route strip](docs/screenshots/line-run-expert-desktop.png) | ![Journey planner comparing routes on the official vector map](docs/screenshots/journey-planner-desktop.png) |
| **Results** | **Speech dictation** |
| ![Results after a perfect win from one-north to Shenton Way](docs/screenshots/results-desktop.png) | ![Dictation feedback: Heard tower pie oh, Toa Payoh](docs/screenshots/dictation-phone.png) |

More captures, and how to regenerate them, are in [docs/screenshots](docs/screenshots/README.md).

## Features

Daily, Unlimited, Custom and Line Run use the active Singapore network. Journey Planner uses it by default and offers an optional future-network scenario. Line Run uses MRT lines only; Experimental provides separate future-network puzzles. Search by station name or code; result badges show line names such as NSL, TEL and CCL. Puzzle guesses can be made in any order, while hints and results progressively reveal the network. Progress stays in this browser/device.

## How to play standard puzzles

The start and destination are visible; the rest of the map is hidden. Search any station by name or code and select it to submit a guess. Guesses may be anywhere on the network and in any order. Nothing automatically fills skipped stops.

| Feedback | Meaning |
| --- | --- |
| ✅ Connected | On a best route and now connected to the start through already revealed stations |
| 🟩 On route | Correct station farther along a best route; missing stations have not connected it yet |
| 🟧 Nearby detour | Off the target route, but within four extra stops of a shortest route via this station |
| 🟥 Off course | A larger detour from the shortest route |

Each unique station guess uses one attempt, including wrong guesses. Nearby detour and Off course guesses are still added to the map and history, and the counter tallies them separately as wrong attempts (for example `5 / 24 guesses · 2 wrong`); the results and copied result show the same tally. Unknown input, duplicates and endpoints do not consume attempts. The allowance is the reference route's intermediate-station count plus four. Endpoints are pre-revealed and do not have to be guessed.

Win automatically when the guessed stations contain a complete best route. Correct stations can be named in any order. “Perfect” requires all guesses to connect the frontier, with no hints; an out-of-order solution can still have zero extra guesses. Hints never guess stations on your behalf.

**Speech dictation.** Tap once for a 15-second listening window; tap again to stop. A final transcript finishes early. See [cross-device speech handling](docs/SPEECH_INPUT.md) for recovery behavior and browser limits. Where the browser supports speech recognition, station fields (guess search, Custom puzzle, Journey planner and Experimental) show a microphone button. Say a station name, for example "Bishan": a clear match is guessed or selected immediately, including Singapore-accented or mis-transcribed names such as "tower pie oh" (Toa Payoh) or "passer rees" (Pasir Ris); anything else fills the field so you can pick from the suggestions. Voice input accepts station names only in every mode; spoken line/station codes are ignored rather than guessed or passed into code search. Each tap reports what happened: listening, what was heard, or why nothing was (for example a blocked microphone). Recognition is handled by the browser, which may send audio to its speech service. If the mic doesn't respond, open **Mic test** (below Network & data notes, or from Help): it checks the browser, microphone permission, a live microphone level and real speech recognition, and says what to fix. Some browsers, often Chromium-based ones without Google's speech service, offer speech recognition that never starts; the app detects this after 4 seconds and suggests Google Chrome, Safari or the keyboard's microphone key.

<img src="docs/screenshots/dictation-phone.png" alt="Speech dictation on a phone: Heard tower pie oh, Toa Payoh" width="320">

## Line Run

[Play Line Run](https://kyroskoh.github.io/MRT-Craft/) by choosing **Line run** in the navigation. Unlike standard puzzles, the whole route between two stations is drawn from the start: every station node and the line(s) joining them, on one to four MRT lines. Only Start and End are named, with all their codes, including transfer codes on other lines (for example NS1 / EW24 Jurong East → NS7 Kranji). The difficulty decides how many stops are "?" stations for you to name; the rest are plain unnamed nodes: Easy 1–3 on one line, Medium 4–6 on one line, Hard 7–10 on one or two lines, Expert 10–15 across three or four lines. The blanks are picked at random along a route a few stations longer, and Generate random puzzle draws new lines, stations and blanks at the selected difficulty. Guessing one of the unnamed stops costs nothing and does not reveal it; a station off the route is a wrong attempt. The heading tells you how many to guess (e.g. "Guess 5 stations") with a progress line ("1 of 5 found · 4 to go"). A route strip under the map lists every stop in order ("?" to find, "·" other stops), so the route stays readable on a phone. Codes stay hidden (and code search and spoken codes are off) until the round ends.

<img src="docs/screenshots/line-run-map-phone.png" alt="Line run map: only Start and End named, ? stations to guess, plain unnamed stops" width="320"> <img src="docs/screenshots/line-run-goal-phone.png" alt="Line run goal: Guess 4 stations, 1 of 4 found, and the route strip" width="320">

| Difficulty | Stations to guess | MRT lines |
| --- | --- | --- |
| Easy | 1–3 | 1 |
| Medium | 4–6 | 1 |
| Hard | 7–10 | 1–2 |
| Expert | 10–15 | 3–4 |

Choose the difficulty under **Next puzzle**, then generate a random puzzle. Changing the preference leaves the current attempt intact. Your allowance is the target count plus four; ordinary unnamed route stops are free and stay hidden. See the [Line Run guide](docs/LINE_RUN.md) for rules, generation and sharing limitations.

The generator first estimates each line's length: a straight line can fit its station count minus two between endpoints, and a loop (Circle) at most half its length minus one, because beyond that the other way round is shorter. A requested count is only tried on lines long enough for it, weighted by how many endpoint pairs fit. Multi-line runs walk along a line to an interchange and continue on another, then are checked to be the shortest journey on those lines with one change per extra line. Share links use `?from=…&to=…&lines=EW,DT&difficulty=expert&guess=…` (the blank stations).

See the [station pronunciation reference](docs/PRONUNCIATIONS.md) for all active station names, transcript examples, evidence status and source limitations. These aliases improve local transcript matching; browser speech recognition is not trained by the app.

## Map and hints

Station names use the bundled [jglim/IdentityFont](https://github.com/jglim/IdentityFont) reconstruction of LTA-Identity, with Source Sans 3 as fallback. It is a reconstruction with different spacing, not an official LTA font release. The official LTA vector schematic supplies station anchors, rail curves and the coastal base, with progressive puzzle labels. Official-view station names and code badges use source-PDF rectangles, baselines, font sizes and line breaks, scaling together with the map. Generic overlap suppression does not hide or relocate official names. Leaflet provides scroll zoom on desktop, pinch zoom on mobile and drag pan. Official maps start/reset at the full LTA network overview, with a responsive minimum zoom that fits the whole network on phones and desktops. Detail zoom remains capped at roughly 2.83× native scale. Experimental Fit map also shows its whole network. Hidden puzzle stations remain hidden until revealed. The schematic uses CRS.Simple; Geographic view uses verified WGS84 representative station points. In standard puzzles, initially only endpoints appear. Individual guesses reveal their station, and edges appear only between revealed neighbours. Fragments can exist at either end until gaps are guessed.

Three hints unlock in sequence:

1. Mark the next missing stop with initials only.
2. Reveal the entire network without its names.
3. Allow tapping unnamed stations for initials.

The map supports drag pan, wheel/pinch zoom, zoom buttons, reset view, guess-history focus and keyboard-accessible revealed stations. Hidden station names are omitted from the SVG, its titles and accessible labels during play. The client-side dataset is public, so this is not anti-cheat security.

## Modes and objectives

| Mode | What you play |
| --- | --- |
| Daily puzzle | One dated endpoint pair across three objectives; calendar archive and separate saved attempts |
| Unlimited | Random station pairs; choose whether the next puzzle excludes LRT |
| Custom puzzle | Editable endpoints, Random stations, optional LRT exclusion and share links |
| Line Run | A visible MRT route with randomly selected `?` stations; four difficulty levels |
| Journey planner | Complete routes, three objectives, an optional waypoint and an option to include future lines and stations |
| Experimental | Separate unofficial future-network custom/random puzzles with an optional cached pack |

Daily puzzles use Singapore dates and a fixed graph version. Each date has one shared start/destination across all three objectives, with separate solutions and per-objective saved attempts. Unlimited samples random nontrivial pairs. Custom puzzles have editable endpoints and shareable links. Journey Planner separately shows complete routes with an optional waypoint. Enable **Include future lines and stations** to search and compare the unofficial future / 2050+ network, including JRL and CRL scenario stations. The pack downloads on demand and is verified before use. Routes, connections and travel times are hypothetical, with planned, study and speculative details clearly identified. Disable the option to return to the active network; future-only endpoints reset to active defaults and a future-only waypoint is cleared.

Fewest stops and fastest model time accept any route tied on their primary objective. Least transfers breaks ties by model time to avoid treating unbounded same-line detours as valid puzzle solutions. Timing remains a transparent model rather than live service information.

## Quick start

```bash
git clone https://github.com/kyroskoh/MRT-Craft.git
cd MRT-Craft
python3 -m http.server 8000 --directory dist
```

Open http://localhost:8000. Static paths also work under the GitHub Pages project subpath.

## Verification

No dependencies or build step. Serve `dist` over HTTP, e.g. `python3 -m http.server 8080 --directory dist`. Run `npm test` with Node 22+. GitHub Actions runs tests and can deploy `dist` through Pages.

The automated suite covers routing, unordered guesses, alternative optimal routes, attempts, hints, saved-state replay, daily generation/rollover, Line Run generation and targets, challenge links, transit filters, dictation matching and map rendering. See the test output for the current count. Browser layout, microphone permissions and real-touch gestures require separate manual checks.

## Accuracy and limits

Snapshot SG-2026-12-26, 187 canonical physical stations, including TE30 Bedok South, TE31/DT37 Sungei Bedok and DT36 Xilin, which opened on 26 December 2026. See DATA_SOURCES.md for sources and explicit line/time assumptions. No live disruptions, service hours, first/last-train checks, accessibility routing or operator-level service-pattern fidelity. Original off-route colour thresholds are documented; MRTle's private thresholds have not been copied or inferred as fact.

Local progress and scores only; no server-verified leaderboard. Archived puzzles use this release's fixed graph. The earlier sequential crafting implementation is superseded: no adjacency-only input, same-line automatic expansion, drag-based route construction, undoing guesses or suggested next-station buttons remain in puzzle modes.

Inspired by [MRTle](https://mrtle.lol/), inspected through its public gameplay. Original application code; official map artwork is attributed separately in THIRD_PARTY_NOTICES.md. Independent of LTA, SMRT and SBS Transit. Future international branding may use TransitCraft.


## Daily generation and station updates

The calendar reads `dist/data/daily-puzzles.json`. Existing dates remain unchanged. For a missing date, `node scripts/generate-daily-puzzles.mjs --date 2028-01-01 --solutions daily-solutions.json` selects nontrivial connected station pairs from the entire active station pool, validates the solver and saves the new date to JSON. Omit `--date` for today in Singapore. The daily GitHub workflow runs at 23:30 SGT and prepares today plus the next 32 days, preserves published dates, saves missing dates and deploys Pages. GitHub schedules can be delayed. The workflow's solution artifact includes station names, service changes and estimated costs for all three objectives. The current archive already has dates through 2027; fresh dates use the full pool.

See [station maintenance](docs/STATION_MAINTENANCE.md) for official source checks, confirmed-opening activation and vector/WGS84 refresh scripts. The static browser does not write to repository files; shared daily records are written by the script/workflow. Sites deployments must be republished to receive newly generated repository dates.

Daily availability is gated in the browser by 00:00:00 Asia/Singapore, independent of workflow execution. Puzzles are prepared/deployed ahead of time; the open app switches at the boundary and rechecks after device resume. Archive attempts remain accessible. Browser execution may be suspended while a device sleeps, and date selection depends on its clock.

Daily records use schema v2: each date stores one `from`/`to` pair, and every objective plays that same pair. The validator rejects per-objective pairs, so objectives cannot drift apart. New dates select one pair and validate its three solutions. Running the generator on an older v1 manifest (three pairs per date) upgrades it automatically, keeping each date's shortest-stations pair. Endpoint-aware saves preserve matching attempts and keep legacy different-pair attempts separate; ordinary generation preserves existing dates.

## App releases

The release version in `package.json` is displayed in the app footer and repository version badge. After changing it, run `npm run release:sync` to update the app label and all cached asset URLs together. Record changes in `CHANGELOG.md`. Third-party map/data licensing is described in `THIRD_PARTY_NOTICES.md`.

## Repository layout

| Path | Purpose |
| --- | --- |
| `dist/` | Static app, routing/game modules, map assets and daily manifest |
| `data/` | Reviewable active network and official station-opening catalog |
| `scripts/` | Daily generation, source imports, station updates, release synchronization and screenshot capture |
| `tests/` | Routing, guessing, generation, midnight and data checks |
| `.github/workflows/` | CI, Pages deployment and advance daily publication |
| `docs/` | Maintenance guide, reference mechanics, original project brief and [screenshots](docs/screenshots/README.md) |

## Documentation

- [CHANGELOG.md](CHANGELOG.md): notable changes and releases
- [CONTRIBUTING.md](CONTRIBUTING.md): development and verification
- [SECURITY.md](SECURITY.md): reporting, privacy and deployment model
- [LICENSE.md](LICENSE.md): original code/documentation license
- [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md): map, data and library rights
- [ARCHITECTURE.md](ARCHITECTURE.md): app structure
- [ALGORITHMS.md](ALGORITHMS.md): routing, guessing and scoring
- [DATA_SOURCES.md](DATA_SOURCES.md): official sources and timing assumptions
- [Station maintenance](docs/STATION_MAINTENANCE.md): opening verification and data refreshes
- [Line Run](docs/LINE_RUN.md): difficulties, target stations, generation and sharing
- [Experimental network](docs/EXPERIMENTAL_NETWORK.md): optional future scenarios and pack maintenance
- [Screenshots](docs/screenshots/README.md): app captures and how to regenerate them

## Artwork and credits

**Gameplay inspiration:** [MRTle — mrtle.lol](https://mrtle.lol/). Credit to MRTle’s creators for the station-search guessing concept and progressively revealed MRT map that inspired MRT Craft.

Official vector base © 2026 Land Transport Authority, adapted for progressive reveal. Geographic station points derive from official URA/LTA datasets; tiles are © OpenStreetMap contributors. Leaflet retains its BSD notice. This independent game is not affiliated with or endorsed by LTA, SMRT, SBS Transit or MRTle. The software license does not grant rights to third-party artwork or trademarks.

## Support

- 🐛 Issues: [GitHub Issues](https://github.com/kyroskoh/MRT-Craft/issues)
- 🔒 Security: see [SECURITY.md](SECURITY.md)


## Puzzle controls

Hints and Reveal route sit below station search. Revealing an answer requires explicit confirmation, with Keep playing focused first. Custom puzzle opens the endpoint picker and provides visible Edit stations, Copy puzzle link and a selectable URL beside its endpoints. Standard Custom URLs contain the station pair, objective and optional LRT filter. Line Run URLs also describe the selected lines, difficulty and target stations. Submitted guesses and hints stay private to the browser.

In the Custom puzzle dialog, **Random stations** fills Start and Destination with a new pair and keeps the dialog open, so you can draw again or press Start puzzle.

Custom, Unlimited and experimental puzzles offer **Exclude LRT** for MRT-only endpoints, guesses, hints, routes and random pairs. MRT/LRT interchanges remain available through their MRT services. Share links preserve the option; saved experimental attempts are separate for each setting. Daily puzzles retain the full active network. Journey Planner defaults to the active network and can optionally include the unofficial future scenario. Custom setup uses **Random stations**, which fills the fields without starting a game. In Custom and Unlimited, the **Next puzzle** panel lets you opt LRT in/out for the next generated puzzle without altering the current attempt; each mode remembers its own choice.


Complete-route reveals use the planner’s shared colored station-code/name cards and transfer notes for wins, give-ups and exhausted attempts, including restored progress. Completed maps highlight the actual solution and grey other track segments.

Newton, Tampines and Bukit Panjang use separated badge connectors for their out-of-paid-area transfers. Journey cards show the 15-minute tap-out/tap-in rule only when actually changing the affected lines. Source: [SimplyGo transfer rules](https://www.simplygo.com.sg/transfer-fare-rules/).

## Future map designs

Unannounced, unconfirmed and future station names, codes, alignments, connections and map layouts are **subject to change**. They are not invented or activated by date alone. Reviewed public LTA map revisions and verified public opening evidence are required before adding stations to the active network. Unsupported new layouts may require updating the vector importer and redesigning the displayed map to match LTA. Network/map/location updates are validated together and rolled back on failure. Run `npm run validate:map`; see the maintenance guide for review fields and atomic update commands.

## Experimental future-network custom puzzles

Open **Experimental** in the navigation for a separate [future / 2050+ sandbox](https://kyroskoh.github.io/MRT-Craft/experimental/). On a first visit, choose **Download & load pack** to fetch the optional model. A valid shared puzzle link loads its required pack automatically; later visits reuse the verified cached pack. It includes 240 stations and 292 scenario connections, with Cross Island/Jurong Region project overlays plus study and speculative corridors. Announced projects are distinguished from guessed details; **2050+ is a scenario horizon, not an opening forecast**.

Set your own endpoints and objective, search/guess in any order, use hints, reveal the solution and share an experimental puzzle link. Download the adapted reference map as SVG, or save the network JSON separately. Offline pack removal retains saved attempts. The official LTA map, active station pool and daily data remain separate from the future scenario; existing puzzle attempts are preserved.

Future-model data: [alvations/future-mrt-stations](https://github.com/alvations/future-mrt-stations), MIT licensed and pinned to source commit `c63cbec99fbc35c402fb7ea9802ec817b0d0ce51`. Locations, proposed station codes and connections are illustrative and may differ from official announcements. Read [EXPERIMENTAL_NETWORK.md](docs/EXPERIMENTAL_NETWORK.md) for attribution, adaptations and rebuilding. This is not real journey-planning advice.


---

Made with ❤️ by [Kyros Koh](https://github.com/kyroskoh)
