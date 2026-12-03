# MRTle gameplay inspection — 3 December 2026

Directly explored https://mrtle.lol/ through the public UI. Read the expanded “Lines & Connections” and “Scoring” panels, submitted station guesses, exercised all three hints and completed a puzzle. Original code and map files were not inspected or copied.

## Observed

The one-north–Shenton Way puzzle had a 7-intermediate-station solution and 11 allowed guesses. Endpoints were visible/free. Partial-name search produced stations with line abbreviations, selecting one immediately submitted it and cleared the field, and Enter submitted typed selections.

- Maxwell guessed before its missing predecessors was accepted as green. No adjacency rejection.
- Changi Airport was accepted as a red off-route guess and consumed an attempt.
- Outram Park guessed ahead of the frontier was green.
- Buona Vista, Commonwealth, Queenstown, Redhill and Tiong Bahru extended the connected frontier with check-mark feedback.
- Once the missing bridge was guessed, the previously revealed out-of-order correct stations connected and the puzzle completed automatically. It did not require guessing either endpoint. Eight total submissions were compared with a seven-guess solution.
- The rules distinguish perfect exact-next guesses from green on-route-but-disconnected guesses; out-of-order right stations can achieve +0 without being labelled Perfect.
- Unrevealed map content was hidden initially. Guessed stations and connections appeared progressively.
- Hints unlocked in order: next missing stop marker/initials; full unnamed map; tapping stations for initials.

## MRT Craft implementation

Search-driven unordered guesses, permanent history, no automatic segment filling, graph-based connected/green feedback, unique-guess allowance, free endpoints, automatic completion, staged hints and progressive map now follow this concept. The map now uses official LTA vector geometry with original progressive puzzle labels and Leaflet controls. It does not use MRTle map assets.

MRT Craft also supports three objectives, alternate tied routes, custom puzzles and a separate planner. Its orange/red rule (up to four extra stops vs larger detours) is an explicitly documented original threshold. We have not exhaustively verified MRTle's exact detour formula, all tie cases, duplicate handling or every historical ruleset; no exact clone/parity claim is made.

Craft Anything's GitHub project was reviewed in the earlier build. Its local MCP was not available and was not used to generate this implementation.
