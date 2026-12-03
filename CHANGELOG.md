# Changelog

## 2.1.0 — 2026-12-03

Added official LTA vector geometry, Leaflet pinch/pan, a WGS84 geographic view, screen-scale label decluttering, daily calendar JSON, append-only full-pool daily generation with automatic solutions and scheduled Pages deployment, and official-opening-gated station maintenance scripts. All 36 tests pass.

## 2.0.1 — 2026-12-03

Restyled the original map to match MRTle’s compact system-map treatment: bold serif station names, solid line-colour code blocks anchored to stops, inline interchange codes, white land, pale blue water and a lighter grid. Removed detached leader labels and large endpoint dots; kept hidden-name/guessing mechanics unchanged.

## 2.0.0 — 2026-12-03

Replaced sequential route crafting with MRTle-inspired unordered station guessing. Added a progressively revealed original map with coast/sea/grid, isolated guessed fragments, colour feedback, attempt limits, three-stage initials/network hints, automatic completion, persistent attempts and solution reveals. Removed auto-expanded segments, neighbour suggestions, drag-only route building and undoable puzzle guesses. Kept Daily, Unlimited, Custom and Planner. Added 14 guessing/map regressions; 31 tests pass.

## 1.0.0 — 2026-12-03

Initial route builder and routing engine. The sequential puzzle mechanic is superseded by 2.0.0.
