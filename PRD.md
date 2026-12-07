# MRT Craft — station guessing release

This document describes standard station-guessing puzzles. Current mode coverage and controls are maintained in the [README](README.md); [Line Run](docs/LINE_RUN.md) has different visibility and target rules.

## Core mechanic

A player sees a start station and destination on a mostly hidden map. Search/select any station by name/code to submit a guess. Valid station guesses are never restricted to adjacency or input sequence. Each unique intermediate station is revealed on the map; only known neighbouring stations connect. Guesses are permanent for that attempt.

The player wins when revealed stations contain a complete optimal route. This is discovery of all intermediate stations, not choosing only interchanges or automatically expanding segments. Wrong guesses reveal their location and consume attempts. Duplicate guesses, endpoints and invalid names do not. Exhausting attempts or giving up ends the attempt and reveals the answer.

## Feedback

Connected, on-route-but-not-connected, nearby detour, off course. The latter two thresholds are original transparent rules; see ALGORITHMS.md. Out-of-order correct stations are retained and connect once gaps are found. Their original feedback stays in history.

## Map

Official LTA vector schematic, with interaction inspired by MRTle: coast, sea, subtle grid, line colours, station nodes, start/end markers, progressive labels and pan/zoom. No unknown names in SVG/accessibility labels until legitimately revealed. Hint 1 gives a missing station's initials; hint 2 reveals an unnamed network; hint 3 enables initials on tap. No hint automatically submits a station.

## Other modes

Daily/archived puzzles have isolated saved attempts; Unlimited chooses nontrivial random pairs; Custom supports endpoints/share links; Planner shows complete routes and can optionally include future lines and stations from the unofficial scenario. Line Run draws a complete MRT route with difficulty-based random targets and names-only input. Experimental uses a separate optional future-network model.

## Acceptance

Complete an entire puzzle with guesses in reverse route order. Verify no intermediate stations are silently added. Win only when all gaps form an optimal route; accept tied alternate routes. Verify one-at-a-time search, wrong guesses, limits, duplicate handling, three hints, give-up/reveal, persistence, keyboard/touch-sized controls and responsive map.
