# Keeping stations current

Source files are versioned and reviewable; public openings are not inferred from a station appearing in a planning layer.

- `data/network.json`: active line orders, station codes and timing-model assumptions.
- `data/station-updates.json`: official announcements, effective dates and reviewed proposed insertions.
- `scripts/update-stations.py`: source verification, date gating, active-network updates and optional location/vector refreshes.
- `scripts/import_lta_map.py`: converts the official vector PDF into station anchors, source-curve segments and a coastline/base SVG. Requires PyMuPDF (`python -m pip install pymupdf`).
- `scripts/import_geo_stations.py`: WGS84 representative station locations from official URA polygons and LTA exit points. Uses polygon centroids, or means of exits when no matching polygon exists; not surveyed track/platform positions.
- `scripts/build-network.mjs`: builds the browser's dependency-free network module from the active JSON source.

## Check announcements without changing the game

```sh
python scripts/update-stations.py --offline
python scripts/update-stations.py
```

The online command reads only official LTA/operator notices and reports their hashes and named stations. It never runs instructions from those pages. The checked-in TEL5/DTL3e entry remains `announced`, opening 26 December 2026. Even running with a future `--as-of` cannot activate it without confirmed opened status and verified evidence.

## After an official public-opening confirmation

Edit the catalog entry to `status: opened`, add the official `confirmationUrl`, and copy a short exact `confirmationExcerpt` that explicitly says service opened/commenced. Check the announced station names, order, codes and actual opening date. Confirmations must match the fetched official page and mention all listed stations. If an opening is postponed, keep `announced` and update its date/source.

```sh
python scripts/update-stations.py --as-of 2026-12-26 --apply
python scripts/update-stations.py --refresh-map --refresh-geodata
npm test
```

A station only activates if the actual opening date has arrived **and** the explicit official confirmation is verified. Dry-run is the default; `--offline` cannot be combined with writes. Scripts never commit, push or deploy. Review failures and diffs before committing. Changing the active graph increments the network version; do not silently replace previously published historical puzzle pairs or claim historical operational fidelity.

## Daily puzzle data

`dist/data/daily-puzzles.json` stores explicit dates and three station pairs per date (not solution routes). The calendar reads this file and disables unpublished/future dates. `scripts/generate-daily-puzzles.mjs` preserves existing dates and generates only missing dates from the full active station pool. Use `--date YYYY-MM-DD` or omit it for today in Singapore; `--solutions answers.json` writes optimal station/service paths and model costs for all objectives. Edit individual future entries for curated puzzles. The scheduled GitHub workflow runs at 23:30 SGT and prepares today plus the next 32 days, commits newly generated JSON as kyroskoh, uploads solutions as an artifact and deploys Pages; GitHub may delay scheduled runs. Add future dates as needed; the current manifest covers 2025–2027.

The archive uses the active release's fixed network snapshot. Supporting different historical network graphs requires storing separate graph snapshots; the current game does not pretend old dates use historical service patterns.

## Map coordinates

The official vector map is a schematic, rendered by Leaflet with `CRS.Simple`. It is never assigned fake WGS84 coordinates. The optional Geographic view supplies genuine WGS84 station inputs to Leaflet's Web Mercator display. Geographic route lines are connection diagrams, not surveyed rail alignments. Attribution stays visible in both views.

Daily availability is gated in the browser by 00:00:00 Asia/Singapore, independent of workflow execution. Puzzles are prepared/deployed ahead of time; the open app switches at the boundary and rechecks after device resume. Archive attempts remain accessible. Browser execution may be suspended while a device sleeps, and date selection depends on its clock.
