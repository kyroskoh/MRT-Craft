# Contributing

Bug reports, fixes and new features are welcome.

1. Open an issue for substantial changes, then create a branch named `<type>/<short-kebab-description>`, such as `feature/daily-calendar` or `fix/map-labels`.
2. Edit the ES modules, HTML and CSS in `dist/` directly. The static app has no build step. Network source data lives in `data/`; use the documented scripts to regenerate browser datasets.
3. Code rules:
   - Keep core gameplay browser-local, with no analytics or unnecessary dependencies.
   - Keep asset paths relative so the app works under `/MRT-Craft/` on GitHub Pages.
   - Preserve unordered station guessing, hidden names, saved attempts and alternate optimal routes.
   - Show line names without station numbers in search suggestions; station-code input remains supported outside active Line Run puzzles.
   - Verify station openings from official sources. Announced future stations must remain outside the active graph; the explicitly labelled future planner and Experimental may use the isolated scenario model.
   - Check phone widths (360/390 px), desktop, pinch/pan, label spacing, reset view and resize behavior.
4. Add meaningful behavior checks for graph, game-state or generation changes, then run `npm test` with Node.js 22 or later. Station-maintenance tests also require Python 3. Logic tests do not replace visual and real-touch browser checks.
5. Add changes under **[Unreleased]** in `CHANGELOG.md`. For an app release, update `package.json` and run `npm run release:sync` to synchronize the footer, module URLs and offline cache.
6. Commit as yourself with a short imperative subject and a wrapped body explaining the change. Do not add automated coauthor trailers or extra contributor credits.
7. Open a pull request with a `## Changes` section of up to three bullets and a `## Verification` paragraph stating what was tested and what remains untested. CI runs the same checks; Pages deploys from `main`.

## Data and map artwork

Follow [station maintenance](docs/STATION_MAINTENANCE.md) and [data sources](DATA_SOURCES.md). Do not assume the software's MIT license covers LTA map artwork, datasets or trademarks. Preserve attribution and identify asset origins and applicable permissions. Never label model journey estimates as live timetable information.

## Daily puzzles

Preserve published date pairs. Generate missing dates using `scripts/generate-daily-puzzles.mjs`; its solutions must match the same saved puzzle. The scheduled job maintains a 32-day buffer so daily availability does not depend on a midnight deployment. Keep the Singapore date boundary and archived local attempts intact.

## Mode and documentation checks

Preserve Line Run target counts, free non-target guesses, MRT-only line restrictions, hidden intermediate codes and difficulty preferences. Test shared challenge round trips, including multi-line Expert cases. Custom Random stations must leave the editor open and the current game intact. Daily endpoints must remain identical across objectives.

When adding or changing a mode, update the README feature/mode tables, its gameplay guide, architecture/algorithm notes, privacy details and changelog where applicable. Check planner graph switching, future-station search, optional waypoints, download failures and return to the active network. Keep screenshot captions accurate and avoid hard-coded test totals that become stale.
