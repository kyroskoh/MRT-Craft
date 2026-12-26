# Changelog

All notable changes are documented here, following Keep a Changelog and Semantic Versioning. The app/package version is v2.20.0; no GitHub tagged release has been published. Deployment tracks `main`.

## [Unreleased]

### Added
- Source-verified TEL5/DTL3e preparation workflow scheduled for 26 December 2026 at 00:00 SGT, with an isolated build and validated artifact. Activation timing remains pending; production data stays unchanged.
- Record official noon passenger-service time and the reviewed source map hash; preparation fails closed on missing official geodata.

## [2.20.0] — 2026-12-26

### Added
- Past daily puzzles are easier to reach: a **Past puzzles** button opens the calendar, and a day bar under the challenge shows the puzzle number and date with previous/next-day arrows. **Back to today's puzzle** appears whenever an earlier day is open. Future days stay locked until 00:00 SGT.
- Daily difficulty levels driven by pseudo-random greyscale noise. A smooth 1-D value-noise curve over the calendar (a 5-day wave plus a 2-day ripple) gives each future day a value from light (0) to dark (1), which sets its level: **Easy** 4–8 stops with at most 1 change, **Medium** 9–13 stops with 1–2 changes, **Hard** 14–19 stops with 2+ changes, **Expert** 20–28 stops with 2+ changes. Difficulty drifts over the days rather than jumping, and the same level lasts at most 8 days. The day bar names the level, and the calendar shows each day's grey difficulty strip, including a forecast for locked future days.
- Start and destination stations come from two noise fields over the island's map (3-D value noise across east–west, north–south and time). Stations in the darker regions are more likely to be picked, and the regions drift day by day, so the calendar has regional streaks instead of scattered picks.

### Changed
- Future daily puzzles (27 December 2026 onwards) are regenerated so they no longer repeat. The old calendar cycled through only 12 start/destination pairs. Each new day now uses a pair never used on any other day (in either direction), keeps a station away from start or destination duty for at least 21 days, and only names stations open on that date (CCL6 from 12 July 2026; TEL5/DTL3e from 26 December 2026). Today's and earlier puzzles are unchanged, so saved progress and ✓ marks are kept.
- The daily generator uses a better-mixed seeded random source (Mulberry32), so neighbouring dates no longer cluster on similar stations. `generate-daily-puzzles.mjs --rebuild-from DATE` regenerates unpublished dates from DATE onwards.

### Fixed
- Daily progress saved before a network update (such as the 26 December station opening) is found again, instead of looking unplayed.
- Dates use one format everywhere ("Sat, 26 Dec 2026"), whatever the device's language or region. This covers the day bar, the challenge date, the calendar's Jump to a date field (previously the browser's own format, e.g. 12/26/2026) and shared results, which now read "Daily #725 · Sat, 26 Dec 2026".

## [2.19.0] — 2026-12-26

### Added
- TE30 Bedok South, TE31/DT37 Sungei Bedok and DT36 Xilin, which opened for passenger service at 12:00 SGT on 26 December 2026 (TEL Stage 5 and the Downtown Line 3 Extension). Daily, Unlimited, Line run, Custom puzzles and the Journey planner now use the 187-station network (snapshot SG-2026-12-26); Sungei Bedok is the new TEL–DTL interchange and eastern terminus of both lines. Published daily puzzles are unchanged.
- Official map SM-26-02-EN (LTA, 26 November 2026, TEL-DTL3e edition) replaces SM-26-01-EN for station positions, track geometry, labels and code badges. WGS84 locations for the new stations come from official URA station footprints on data.gov.sg (LTA's exits dataset does not list them yet).

### Changed
- Opening evidence can combine several official pages: `confirmations` lists each LTA page, its verbatim excerpt and the stations it names, and together they must cover every station. LTA's "completes … opening" wording is accepted alongside opened, commenced, began and started. The TEL5/DTL3e entry is confirmed by LTA's Downtown Line 2 and 3 Extensions and Thomson-East Coast Line pages.
- The map and label importers read scaled-down LTA editions at the authored 5614.75 pt size, so SM-26-02-EN (published 13.85 times smaller) imports with unchanged thresholds; its anchors match SM-26-01-EN within 0.19 map units.

## [2.18.1] — 2026-12-13

### Added
- Mic test (below Network & data notes, and linked from Help): checks the browser, secure page, microphone permission, a live microphone level, and real speech recognition with each event shown, then says what to do. The speech check runs from its own tap because some browsers only start speech recognition from a tap.

### Fixed
- The microphone could appear to listen for 15 seconds while nothing was happening. Some browsers (often Chromium-based ones without Google's speech service) expose speech recognition but never start it: no start, error or end event fires. Dictation now treats no sign of life within 4 seconds as not started, checks the microphone to report a blocked or missing microphone, and otherwise names the browser and suggests Google Chrome, Safari (with Siri & Dictation on) or the keyboard's microphone key.
- The mic button is shown in every browser; where speech recognition is missing (Firefox, some in-app browsers) a tap explains why instead of the button being hidden. Network and Siri & Dictation errors now say what to check.

## [2.18.0] — 2026-12-07

### Added

- Journey Planner option to include future lines and stations from the verified optional scenario pack, with station search, dictation, waypoints, three route comparisons and a highlighted future map.

### Fixed

- Official geodata requests, bounded retries and signed-link renewal after HTTP failures; the station-release rehearsal includes required documentation and tests the selected network snapshot.
- Markdown grammar, unclear station-preparation wording and stale descriptions of planner and future-network behavior.

## [2.17.3] — 2026-12-05

### Changed
- Start/reset official schematics at the full LTA network overview. Compute minimum zoom from the available viewport and refit on resize when the user has not manually zoomed/panned. Retain the close-up limit and hidden-answer mechanics.
- Experimental Fit map shows the entire scenario network and allows zooming out beyond native scale.

## [2.17.2] — 2026-12-05

### Fixed
- Restore the daily countdown in the mobile challenge header, with a compact two-column layout and explicit 00:00 SGT reset label. It appears in Daily mode through the sidebar-collapse breakpoint and updates every second without screen-reader announcements on each tick.

## [2.17.1] — 2026-12-05

### Changed
- Map instructions show Scroll to zoom at desktop widths and Pinch to zoom at mobile widths (900px and below), updating automatically on resize. Applies to normal/crowded official hints and experimental maps.

## [2.17.0] — 2026-12-05

### Changed
- Render the official schematic using extracted LTA badge rectangles, label/code baselines, font sizes and line breaks. Text and badges scale in the same coordinate system as the tracks, preserving contiguous interchange markers.
- Bypass generic distance, track-clearance and overlap suppression for authored official labels; known station names stay visible in their source positions. Progressive guessing still omits hidden station names.
- Extend the reproducible PDF extractor and validate every active station label and badge, with visual review of Paya Lebar’s layout.

## [2.16.3] — 2026-12-05

### Fixed
- Remove invented dotted name leaders from the official schematic, retaining the extracted LTA label positions. Geographic guides start outside the badge and are limited to eight screen pixels with shorter dots.

## [2.16.2] — 2026-12-05

### Changed
- Official schematic station names use positions, sides and line breaks extracted from the LTA source PDF for all 184 active stations. Crowded labels defer rather than relocating; geographic and future-model layouts retain their separate placement rules.
- Add a reproducible station-label extractor that rejects incomplete PDF coverage.

## [2.16.1] — 2026-12-05

### Changed
- Constrain official and experimental schematic zoom to Leaflet CRS.Simple levels 0–1.5, in quarter-level steps, preserving panning and limiting the view to roughly 1–2.83 times native schematic scale. Fit/reset also obey these bounds; Geographic retains its separate range.

## [2.16.0] — 2026-12-05

### Changed
- Round track bends with bounded quadratic curves in official and experimental schematics while retaining station endpoints; collision checks sample the curves.
- Replace truncated track ends with service anchors instead of drawing spur-like tethers. Place code badges on their official anchors with interchange links.
- Keep label offsets stable across pan/zoom; crowded labels defer rather than switching sides.
- Bundle jglim/IdentityFont reconstructed LTA-Identity WOFF2 for station typography, with attribution and Source Sans 3 fallback.

## [2.15.12] — 2026-12-05

### Fixed
- Preserve official service-specific interchange geometry instead of pulling all tracks to a shared station centre. This removes the CCL spur/kink at Marina Bay and applies to every official schematic edge.
- Verify all track ends against their own service anchors, including Marina Bay NS27/TE20/CC33, with the official LTA SM-26-01-EN reference.

## [2.15.11] — 2026-12-04

### Fixed
- One tap opens a bounded 15-second listening window; recoverable early disconnects/aborts retry inside that deadline instead of being reported as user cancellation. Final transcripts finish early; a second tap stops immediately.
- Clear timers, reject stale events and stop prior mic fields; preserve partial speech and typed input. Add controlled-clock lifecycle tests and cross-device research/limitations.

## [2.15.10] — 2026-12-04

### Changed
- Discovered-station labels in statistics show colored line-name badges before each station, including all interchange services independently of the current puzzle filter. Cards wrap on phones and retain readable text alongside color.

## [2.15.9] — 2026-12-04

### Fixed
- Join every official schematic track to its displayed station anchors, preserving imported polylines and fixing gaps such as Tanah Merah–Expo.
- Thin station names for nearby nodes at the current screen scale in official and experimental maps; retain endpoint/selection priority and restore names as zoom increases.
- Reduce label displacement range and add subtle guide lines for offset official labels.
- Audit all active network edges for endpoint contact and test scale-dependent label density.

## [2.15.8] — 2026-12-04

### Fixed
- Empty/no-speech microphone sessions try the next English locale with explicit feedback; manual stop and permission errors do not restart.
- Retain the last nonempty partial transcript, preserve typed text on empty sessions, report microphone capture versus detected speech, and bound stalled recognition startup/shutdown. Spoken codes restore previous input without submitting.
- Add mocked recognition lifecycle regression coverage; physical Android microphone capture still requires device testing.

## [2.15.7] — 2026-12-04

### Changed
- Hide station names and numbered badges below schematic zoom -1 (geographic zoom 13), retaining compact station nodes. Zooming in restores label placement in official, planner, revealed and experimental maps.

## [2.15.6] — 2026-12-04

### Fixed
- Interchange names such as Outram Park try diagonal and wider screen-scaled label placements before deferring, retaining track and badge clearance at changing zoom levels.

## [2.15.5] — 2026-12-04

### Fixed
- Station name placement avoids visible tracks with screen-scaled clearance in official/geographic and experimental maps, including completed routes. Labels can move above/below tracks or defer when crowded.
- Service-worker activation no longer forces open pages to navigate, avoiding update-triggered reload indicators and interruptions. New assets apply on the next normal page load.

## [2.15.4] — 2026-12-04

### Added
- Full active-station microphone reference with source/evidence labels, explicit unreviewed coverage and a regeneration script.
- Local transcript-alias dictionary, source-informed Tampines examples and regression checks for every alias, pool restrictions and East/West confusion.

## [2.15.3] — 2026-12-04

### Changed
- Microphone input accepts station names only across official and experimental modes. Spoken station codes are rejected without guessing or forwarding them to text search; help and README no longer suggest spoken codes.

### Documentation
- Make Line Run prominent in the README feature list and mode table, add a difficulty/rules guide, and document the current four-line share-link limitation.
- Synchronize architecture, algorithms, contribution, privacy and product notes; correct Custom randomization, experimental cache behavior and stale test documentation.

## [2.15.2] — 2026-12-04

### Added
- Screenshots of the main screens in `docs/screenshots/` (desktop and phone), shown in the README and the experimental-network guide, with `scripts/capture-screenshots.cjs` to regenerate them from `dist/`.

### Changed
- In the Custom puzzle dialog, Random stations (formerly Random puzzle) fills Start and Destination with a new solvable pair and keeps the dialog open. Tap again for another pair, or Start puzzle when you like one. It respects Exclude LRT and the selected goal, never repeats the pair already shown, and leaves the current puzzle unchanged until you start.

## [2.15.1] — 2026-12-04

### Fixed
- Tapping the microphone could end silently on Android Chrome with no word filled in and no message. Dictation no longer sends station-name phrase hints (unsupported without on-device recognition), shows your words in the box while you speak, uses the last words heard when the browser ends without a final result, stops after 8 seconds if the session never ends, and falls back from Singapore English to British then US English when a device lacks it.
- Spoken station codes ("N S one") match only codes, never a station name by sound, so in Line run (where codes are off) a code such as "en es one" is no longer mistaken for Eunos.
- Search and dictation hints build their example from the network data (one adjustable example station, currently Bishan: NS17, spoken "N S seventeen") instead of a typed-in code; the README example no longer pairs Bishan with NS1.
- Every tap now gets feedback: "Listening… say a station name" (also in the box), "Heard “…”: Station" when it guesses, a prompt to pick from the suggestions when unclear, "Didn’t hear a station name" when nothing was heard, and a specific message for blocked microphones, missing microphones or no connection.

## [2.15.0] — 2026-12-04

### Changed
- Line run now shows the whole route from the start: every station node and the line(s) between the endpoints are drawn, but only Start and End are named. The difficulty picks how many stops are "?" stations to guess (Easy 1–3, Medium 4–6, Hard 7–10, Expert 10–15), chosen at random along a route that is a few stations longer; the other stops are plain unnamed nodes. Guessing one of those unnamed stops costs nothing and does not reveal it; the round is won when every "?" station is named.
- A route strip under the map lists the stops in order (Start and End with their codes, "?" for stations to guess, "·" for other stops, and names as you find them), so the route stays readable on a phone even when map labels are crowded. Map labels in Line run may also sit left, above or below a station.
- The goal is spelled out for the selected difficulty: the guessing heading reads "Guess 5 stations", the map title "Name the 5 ? stations on this route", a progress line shows "1 of 5 found · 4 to go", and a new puzzle announces how many stations to guess. These show on phones, where the side panel summary is hidden.
- Start and End show all their station codes, including transfer codes on lines outside the puzzle (e.g. Jurong East NS1 / EW24).
- Share links include the blank stations (`guess=…`) so a shared puzzle opens with the same blanks.

### Fixed
- Line run maps could render empty in the live map because a blank-node attribute was not valid XML.

## [2.14.0] — 2026-12-04

### Added
- Line run mode: two stations joined along one to four MRT lines (NSL, EWL, NEL, CCL, DTL, TEL). Only the endpoints show a code, and only their code on a puzzle line (e.g. NS1 → NS7). Name the stations between them: guessed stations show a blank line-coloured badge, suggestions and map popups omit codes, code search and spoken codes are off, and only journeys on the puzzle's lines count. Codes are revealed when the round ends.
- Difficulty levels set how many station names you guess and how many lines the route uses: Easy 1–3 stations on one line, Medium 4–6 on one line, Hard 7–10 on one or two lines, Expert 10–15 across three or four lines. Generate random Expert puzzle (the button names the selected level) draws new lines and stations at that difficulty. The choice applies to the next generated puzzle and is remembered.
- Line-length estimate: a line's capacity is its station count minus two (a loop: half its length minus one, since the other way round would be shorter). A requested count is only tried on lines long enough for it, and lines are weighted by how many endpoint pairs fit, so every suitable pair is equally likely. Multi-line runs are validated as the shortest journey on their lines with exactly one interchange per extra line.
- Share links for Line run puzzles (`?from=…&to=…&lines=EW,DT&difficulty=expert`); links outside 1–15 stations are not opened as Line runs.

## [2.13.0] — 2026-12-04

### Changed
- Station names on the map, code badges, journey lists, endpoints, guess history and suggestions use a station typeface stack: LTA Identity (LTA's proprietary typeface, used only if installed), then the self-hosted open humanist Source Sans 3, then Frutiger/Myriad/Arial. Experimental map labels and the exported scenario SVG use the same stack. The fonts are cached for offline play.
- Speech auto-guess tolerates Singapore English and recogniser mis-transcriptions of Malay, Hokkien and Tamil names ("tower pie oh" → Toa Payoh, "passer rees" → Pasir Ris, "hoe gang" → Hougang), using a sound-alike key (non-rhotic r, ch/j/tj, ng/n, dh/th/gh, merged vowels, silent final e) plus a spelling check. It only auto-guesses when one station is clearly closest; otherwise the field is filled for you to choose. Singlish particles (lah, leh, lor…) are ignored, and browsers that support phrase hints are given the station names.

## [2.12.0] — 2026-12-04

### Changed
- Daily manifest schema v2: each date stores a single `from`/`to` pair used by all three objectives, replacing three per-objective copies. Every published date keeps the same stations; the file is about half the size.
- The validator rejects per-objective pairs; the app, calendar, generator and solution export read the one shared pair.
- The generator upgrades a v1 manifest automatically (keeping each date's shortest-stations pair); the `--share-endpoints` flag is no longer needed.

## [2.11.0] — 2026-12-04

### Added
- Speech dictation: a microphone button on station fields (guess search, Custom puzzle endpoints, Journey planner From/To/Via, Experimental guess and endpoints) using the browser's speech recognition. A clear spoken match (name, alias, code such as "N S one", or a single station named in a phrase) is guessed or selected immediately; anything else fills the field and shows suggestions. Hidden where the browser has no speech recognition.
- Wrong-attempt tally: Nearby detour and Off course guesses stay on the map and in the history, use an attempt, and are now counted as wrong attempts in the guess counter, finish banner, results and copied result.

## [2.10.0] — 2026-12-04

### Changed
- Each daily date now shares the same start/destination for shortest stations, least transfers and fastest journey.
- Existing dates use their original shortest-stations pair; new dates choose one pair validated for all objectives.
- Objective solutions and saved attempts remain independent; endpoint-aware progress keys reject old attempts from different station pairs while preserving matching legacy progress.
- Added explicit, idempotent `--share-endpoints` manifest migration and validation of shared-pair records.

## [2.9.0] — 2026-12-04

### Added
- Random puzzle action in official custom setup, using the selected goal and LRT preference.
- Visible Next puzzle settings in Custom and Unlimited, including Exclude LRT and random generation.
- Per-mode generation preferences persist separately from the current attempt; toggling only affects the next started/generated puzzle. Experimental next-puzzle preferences also persist independently.
- Random pairs are validated as solvable 5–20-stop routes and avoid repeating the current endpoints.

## [2.8.0] — 2026-12-04

### Added
- Exclude LRT option in custom and experimental puzzle setup.
- MRT-only station selection, guesses, hints, route solving, map reveals and experimental random puzzles; MRT interchanges remain selectable.
- Share links and saved attempts preserve the filter; experimental save keys separate MRT-only attempts from full-network attempts.

## [2.7.0] — 2026-12-04

### Fixed
- Every station records sourced EPSG:4326 latitude/longitude; future locations are explicitly estimated and revealed-station popups display coordinates.
- Experimental labels recalculate on zoom/pan/resize, reserve badge space, wrap long names, try alternate positions and defer crowded labels with a zoom hint.
- All experimental track ends connect to their service-specific station nodes; existing LTA curves are retained.
- Numbered station badges sit on tracks with explicit interchange connectors and tap-out indicators for known official interchanges.
- Future connections use horizontal/vertical/45-degree schematic routing, rounded joins and the same station-badge palette; compact nodes prevent badge overlap when zoomed out.
- Experimental searches use line-only badges, including EWL for the airport shuttle.

## [2.6.0] — 2026-12-04

### Added
- Experimental Random puzzle action chooses a solvable 5–20-stop pair for the selected objective, includes a future station and avoids previous endpoint pairs for that objective.
- Random puzzles retain the existing unordered guesses, hints, sharing and progress saves.

## [2.5.2] — 2026-12-04

### Fixed
- Revisiting Experimental automatically loads its already verified cached pack and restores the saved attempt without a download prompt or another pack network request.

## [2.5.1] — 2026-12-04

### Fixed
- Experimental maps identify START and END with pink/teal markers, persistent endpoint labels and a matching legend.
- Endpoint station labels shift away from the map edge and take priority over other station labels.

## [2.5.0] — 2026-12-04

### Changed
- Experimental puzzles use the LTA vector base, exact existing station anchors/curves, approximate future overlays, line-only search suggestions and shared journey-route styling.

### Fixed
- Shared experimental links automatically load the required optional pack and start/resume the linked puzzle.
- Mobile navigation keeps Daily Puzzle and every other mode visible without horizontal scrolling.
- Larger touch targets, accessible selected-mode state and responsive map-heading controls on narrow screens.

## [2.4.0] — 2026-12-04

### Added
- Separate experimental future / 2050+ custom-puzzle section with an optional, integrity-checked network download.
- Adapted MIT-licensed model data with 240 stations, 292 connections, source credit and clear study/speculation labels.
- Custom endpoints, three objectives, unordered guesses, hints, map pan/zoom, solution reveals, separate saves and experimental share links.
- Separate SVG reference-map and JSON pack downloads; removing the offline pack preserves official data/progress.


## [2.3.0] — 2026-12-04

### Added
- Subject-to-change notices and an explicit confirmed-map review gate for future station activation.
- Official PDF checksum, dimensions and individual station-code anchors; whole-map coverage validation in CI.
- Atomic network/map/geodata maintenance with rollback for unsupported or incomplete future designs.


## [2.2.2] — 2026-12-04

### Fixed
- Separate code badges with a two-color connector at Newton, Tampines and Bukit Panjang, following the official out-of-paid-area transfer distinction.
- Add tap-out/tap-in notes to station popups and affected line changes in planner and revealed route cards.


## [2.2.1] — 2026-12-04

### Fixed
- Reuse planner station-code badges, line-colored names and transfer notes in all complete-route result reveals.
- Highlight and fit the actual solution on finished puzzle maps, keeping off-route guesses and unused tracks grey.


## [2.2.0] — 2026-12-04

### Changed
- Add explicit Edit stations / Copy puzzle link controls and a visible share URL for Custom puzzle. Opening Custom puzzle launches its station picker.
- Group hints and the secondary Reveal route action beneath station search.
- Add a clear end-attempt confirmation with Keep playing focused by default.
- Remove viewport-height gaps, improve tablet/mobile layout and keep version credits in the page footer.


## [2.1.8] — 2026-12-03

### Added
- Colored station-code badges and names in planner route lists, with explicit service-change notes in travel order.


## [2.1.7] — 2026-12-03

### Fixed
- Keep every line badge colored at stations on the selected journey, including NS24 at Dhoby Ghaut. Track segments still highlight only the actual services used. Added a whole-network badge audit.


## [2.1.6] — 2026-12-03

### Fixed
- Planner journey selection highlights only its station/service segments and greys the remaining network, including unused interchange badges. Selecting a journey fits its route.


## [2.1.5] — 2026-12-03

### Changed
- Station map labels consistently follow their code badges, such as CC3 Esplanade. Crowded labels defer until zoomed in instead of reversing order.



## [2.1.4] — 2026-12-03

### Added
- README status/version badges and visible app version.
- Documentation adapted from kyroskoh/Finding-Chiikawa: status, quick start, verification, layout, support, contribution and security sections.
- License scope and third-party rights notices.

### Changed

Added repository workflow/version badges, a visible app release number, and a release synchronization script. Includes line-only search badges, cache update fixes and midnight SGT puzzle rollover with advance generation. All 40 tests pass.

## 2.1.0 — 2026-12-03

Added official LTA vector geometry, Leaflet pinch/pan, a WGS84 geographic view, screen-scale label decluttering, daily calendar JSON, append-only full-pool daily generation with automatic solutions and scheduled Pages deployment, and official-opening-gated station maintenance scripts. All 36 tests pass.

## 2.0.1 — 2026-12-03

Restyled the original map to match MRTle’s compact system-map treatment: bold serif station names, solid line-colour code blocks anchored to stops, inline interchange codes, white land, pale blue water and a lighter grid. Removed detached leader labels and large endpoint dots; kept hidden-name/guessing mechanics unchanged.

## 2.0.0 — 2026-12-03

Replaced sequential route crafting with MRTle-inspired unordered station guessing. Added a progressively revealed original map with coast/sea/grid, isolated guessed fragments, colour feedback, attempt limits, three-stage initials/network hints, automatic completion, persistent attempts and solution reveals. Removed auto-expanded segments, neighbour suggestions, drag-only route building and undoable puzzle guesses. Kept Daily, Unlimited, Custom and Planner. Added 14 guessing/map regressions; 31 tests pass.

## 1.0.0 — 2026-12-03

Initial route builder and routing engine. The sequential puzzle mechanic is superseded by 2.0.0.
