# Changelog

All notable changes are documented here, following Keep a Changelog and Semantic Versioning. The app/package version is v2.2.1; no GitHub tagged release has been published. Deployment tracks `main`.

## [Unreleased]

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
