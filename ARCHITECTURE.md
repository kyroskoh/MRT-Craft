# Architecture

Static ES modules, no mandatory dependencies or paid APIs.

- `dist/network.js`: canonical station/line data, deterministic search, weighted multilayer routing and independent route evaluation. Dijkstra supports allowed-station restrictions and a mandatory waypoint with a separately restricted prefix.
- `dist/puzzle.js`: DOM-free guess state machine. Validates arbitrary guesses, computes feedback/automatic completion, tracks attempts, three-stage hints and results. Accepts injected tiny graphs for regression testing.
- `dist/map.js`: official vector station anchors, coastline and rail curves and progressive SVG rendering. Hidden names and titles are not emitted. Receives map bounds and viewport width for stable label sizing.
- `dist/app.js`: modes, search/autocomplete, Leaflet map controller integration, history, dialogs, sharing, planner, local progress and statistics.
- `dist/style.css`: responsive dark/light game interface and light cartographic map.
- `dist/sw.js`: versioned network-first offline shell cache.
- `tests/`: routing, guessing-state and SVG reveal regression tests.

The v2 storage namespace deliberately separates old route-crafting state from the new irreversible guessing attempts. Daily keys include date, objective, dataset version and mechanics version. Shared challenges resume the matching saved attempt. Client data is public; hidden map labels are a gameplay feature, not a security boundary. No backend or trusted online competition.

- `dist/leaflet-map.js`: Leaflet CRS.Simple official vectors and EPSG3857 geographic view; redraws decluttered labels at screen scale.
- `dist/daily.js`, `dist/daily-generator.js`: calendar manifest validation and deterministic full-pool pair generation with automatic solutions.
- `data/` and `scripts/`: reviewable active network sources, official station-opening verification and reproducible map/data imports.

## Experimental isolation

`dist/experimental/` is a separate static section, reached by an ordinary link. Its engine validates a namespaced JSON scenario and builds its own stations, adjacency and solver; it injects those into the shared DOM-free guessing engine. It never mutates official modules or feeds daily generation. The optional pack is excluded from the default service-worker precache and is integrity checked/cached after explicit landing-page download or opening a valid shared challenge; matching cached packs restore on revisits. The reference SVG is regenerated from validated model data and embeds its licence notice. `scripts/build-experimental-pack.mjs` rebuilds the derived data/manifest from pinned source files and a copy of the official context graph.

## Journey planner

`dist/planner-network.js` loads and verifies the optional future pack only when **Include future lines and stations** is enabled. Planner search, dictation, waypoints and all three objectives use the selected graph. Existing endpoint IDs map between the active and namespaced scenario graphs; future-only endpoints reset to active defaults when the option is disabled. `dist/future-planner-map.js` draws the selected scenario route in colour and mutes other tracks. The official map and puzzle graph remain separate.

## Line Run and input

Line Run uses the shared engine with selected MRT services and `given` intermediate stations. Those stations count toward route connectivity but stay unnamed in the UI; the remaining intermediate stations are the random targets. `dist/app.js` draws the route strip and manages difficulty preferences. See [Line Run](docs/LINE_RUN.md) for its distinct visibility and attempt rules.

`dist/dictation.js` manages browser speech recognition and station matching. Line Run disables station-code search and spoken-code matching during play. Custom randomization fills the endpoint editor before starting; next-puzzle generation is a separate action.

Daily schema v2 stores one endpoint pair per date across objectives. Saved attempts distinguish objective and endpoint pair. Custom/Unlimited LRT preferences affect the next generation, independently of the current attempt.
