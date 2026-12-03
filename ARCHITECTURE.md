# Architecture

Static ES modules, no mandatory dependencies or paid APIs.

- `dist/network.js`: canonical station/line data, deterministic search, weighted multilayer routing and independent route evaluation. Dijkstra supports allowed-station restrictions and a mandatory waypoint with a separately restricted prefix.
- `dist/puzzle.js`: DOM-free guess state machine. Validates arbitrary guesses, computes feedback/automatic completion, tracks attempts, three-stage hints and results. Accepts injected tiny graphs for regression testing.
- `dist/map.js`: original schematic coordinates, coastline/sea/grid, octilinear edge geometry and progressive SVG rendering. Hidden names and titles are not emitted. Receives map bounds and viewport width for stable label sizing.
- `dist/app.js`: modes, search/autocomplete, map gesture controls, history, dialogs, sharing, planner, local progress and statistics.
- `dist/style.css`: responsive dark/light game interface and light cartographic map.
- `dist/sw.js`: versioned network-first offline shell cache.
- `tests/`: routing, guessing-state and SVG reveal regression tests.

The v2 storage namespace deliberately separates old route-crafting state from the new irreversible guessing attempts. Daily keys include date, objective, dataset version and mechanics version. Shared challenges resume the matching saved attempt. Client data is public; hidden map labels are a gameplay feature, not a security boundary. No backend or trusted online competition.
