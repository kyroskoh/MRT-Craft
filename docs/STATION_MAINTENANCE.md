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

Edit the catalog entry to `status: opened`, add the official `confirmationUrl`, and copy a short exact `confirmationExcerpt` that explicitly says service opened/commenced. When no single official page names every station, list `confirmations` instead: each item has an official `url`, an exact `excerpt` and the `stations` that page names, and together they must cover every station. Accepted wording is opened, commenced, began, started, or LTA's "completes … opening". Check the announced station names, order, codes and actual opening date. Confirmations must match the fetched official page and mention all listed stations. If an opening is postponed, keep `announced` and update its date/source.

```sh
python scripts/update-stations.py --as-of 2026-12-26 --apply --refresh-map --refresh-geodata
npm run validate:map
npm test
```

A station only activates if the actual opening date has arrived **and** the explicit official confirmation is verified. Dry-run is the default; `--offline` cannot be combined with writes. Scripts never commit, push or deploy. Review failures and diffs before committing. Changing the active graph increments the network version; do not silently replace previously published historical puzzle pairs or claim historical operational fidelity.

## Daily puzzle data

`dist/data/daily-puzzles.json` stores explicit dates and one start/destination pair per date (schema v2: `{"date","from","to"}`, not solution routes). The same pair is used for all three objectives; per-objective pairs are rejected. The calendar reads this file and disables unpublished/future dates. `scripts/generate-daily-puzzles.mjs` preserves existing dates and generates only missing dates from the full active station pool. Use `--date YYYY-MM-DD` or omit it for today in Singapore; `--solutions answers.json` writes optimal station/service paths and model costs for all objectives. Edit individual future entries for curated puzzles. The scheduled GitHub workflow runs at 23:30 SGT and prepares today plus the next 32 days, commits newly generated JSON as kyroskoh, uploads solutions as an artifact and deploys Pages; GitHub may delay scheduled runs. Add future dates as needed; the current manifest covers 2025–2027.

The archive uses the active release's fixed network snapshot. Supporting different historical network graphs requires storing separate graph snapshots; the current game does not pretend old dates use historical service patterns.

## Map coordinates

The official vector map is a schematic, rendered by Leaflet with `CRS.Simple`. It is never assigned fake WGS84 coordinates. The optional Geographic view supplies genuine WGS84 station inputs to Leaflet's Web Mercator display. Geographic route lines are connection diagrams, not surveyed rail alignments. Attribution stays visible in both views.

Daily availability is gated in the browser by 00:00:00 Asia/Singapore, independent of workflow execution. Puzzles are prepared/deployed ahead of time; the open app switches at the boundary and rechecks after device resume. Archive attempts remain accessible. Browser execution may be suspended while a device sleeps, and date selection depends on its clock.

## Transfer-symbol audit

When updating an official map, recheck SimplyGo and operator transfer guidance and `dist/transfers.js`. Keep out-of-paid-area connectors limited to verified station/service pairs, with guidance only for actual line changes. The 15-minute fare-transfer window must not become a walking-time estimate or an extra puzzle stop. See DATA_SOURCES.md for the current audit.

## Confirmed LTA map redesigns and incomplete future designs

Unannounced and unconfirmed station names, numbers, locations, line connections, interchange layouts and proposed map designs are **subject to change**. Keep them inactive and do not fabricate geometry or promise a final layout. The public opening date alone is insufficient.

For each opened entry in `data/station-updates.json`, complete `mapReview` only after reviewing the latest public LTA map:

```json
{
  "status": "confirmed",
  "officialMapUrl": "https://www.lta.gov.sg/path/to/reviewed-map.pdf",
  "revision": "official map revision identifier",
  "sha256": "64 lowercase hexadecimal characters from the reviewed PDF",
  "reviewedOn": "YYYY-MM-DD"
}
```

Use the actual LTA URL and revision; the example is not a real map. Match `officialMapUrl` to the catalog's top-level source URL. Keep `status: pending` and null review fields until checked. If a new station has no public official map design, leave its map review pending even if other announcements exist.

After recording confirmed opening evidence and reviewing the map, run the atomic `--apply --refresh-map --refresh-geodata` command above. It backs up active network JSON and generated network/vector/location/base-SVG outputs, rebuilds them, checks every station code, anchor, edge and WGS84 point, and verifies the imported PDF checksum against the reviewed source. Any import or coverage failure restores the prior outputs. Published daily records are not rewritten.

A changed LTA design may require adapting `scripts/import_lta_map.py` (its current PDF text/shape extraction profile), map bounds, coastline selection, badge placement and transfer metadata. Changing the URL alone is not sufficient. Never substitute guessed coordinates or straight schematic rail segments when source geometry is absent. The importer rejects missing codes/curves, and `npm run validate:map` rejects incomplete generated data. Page dimensions are carried from the PDF into the Leaflet overlay rather than assumed constant.

Visually compare the refreshed official and geographic views at phone and desktop widths before publication. Re-audit out-of-paid-area transfer symbols, line crossings, code ordering, label collisions and route highlighting. Review any intentional layout adaptations, run `npm test`, update the release/cache version and then publish. Scripts do not commit or deploy automatically.

### Official station-name layout

After a reviewed PDF/map import, run `python scripts/import-lta-labels.py /path/to/official.pdf` with the same PDF used for tracks. This regenerates `dist/lta-labels.js` (name text runs/baselines and code-badge rectangles) and fails if any active name cannot be matched near its station. Run `npm test` to verify complete name coverage and close-zoom placement. Commit the label data with the corresponding map revision; do not reuse label positions from another map design.

## 26 December 2026: TEL5 / DTL3e release preparation

LTA announced DT36 Xilin, DT37/TE31 Sungei Bedok and TE30 Bedok South on 4 November 2026. Its official channel specifies passenger service from **12:00 SGT on 26 December**, not midnight. Sources are recorded in `data/station-updates.json`.

`station-release.yml` schedules isolated preparation for **00:00 SGT on 26 December 2026** (`0 16 25 12 *` UTC), with an explicit year guard and manual dispatch for rehearsal. GitHub schedules can be delayed: this is not a guaranteed on-the-dot publication mechanism.

The job verifies the official announcement and reviewed PDF hash, then adds the DTL and TEL extension stations to a temporary checkout. It rebuilds the vector map, station labels, code badges and WGS84 location data, validates coverage and runs the tests. It uploads an artifact only after success. Published daily JSON and the active app are not changed. The job fails if a source is missing, the PDF has changed or the coordinate dataset is incomplete. It never substitutes guessed locations. Official geodata requests identify MRT Craft, request JSON explicitly and bypass cached responses. Up to three attempts handle HTTP 403, throttling, temporary server/network failures and pending downloads; each retry polls for a fresh signed file URL rather than replaying an expired link. Only non-empty GeoJSON FeatureCollections are accepted. The temporary checkout includes root documentation needed by tests, and station-pool assertions compare against the selected network snapshot so both the active and prepared extensions are validated. Persistent failures identify the dataset and failing phase without exposing signed URLs, and leave active data unchanged. API reference: [data.gov.sg download guide](https://guide.data.gov.sg/developer-guide/dataset-apis/download-dataset).

Activation is a separate step. This preparation workflow does **not** commit or deploy the staged network. Automatic station activation requires a separate, configured and validated activation job. Existing daily records remain unchanged. Check solutions against the intended network snapshot before publication.

### Activated on 26 December 2026 (v2.19.0)

The preparation run at 05:04 SGT passed; the stations were activated after the 12:00 SGT start, from the same pipeline re-run in this repository:

- **Evidence.** `data/station-updates.json` records `status: opened` with two official LTA confirmations, each quoted verbatim: the [Downtown Line 2 and 3 Extensions](https://www.lta.gov.sg/content/ltagov/en/upcoming_projects/rail_expansion/downtown_line_2_and_3_extensions.html) page ("…DTL3e opened for passenger service on 26 December 2026…", covering Xilin and Sungei Bedok) and the [Thomson-East Coast Line](https://www.lta.gov.sg/content/ltagov/en/upcoming_projects/rail_expansion/thomson_east_coast_line.html) page ("TEL5 completes the line’s five-stage planned opening on 26 December 2026, with the new additions of Bedok South and Sungei Bedok MRT stations."). A CNA report is listed as supporting only. `update-stations.py` verifies both pages and reports `eligible: true`.
- **Map.** LTA's current map is SM-26-02-EN ([Ver251126 TEL-DTL3e PDF](https://www.lta.gov.sg/content/dam/ltagov/getting_around/public_transport/rail_network/pdf/SM_EN_(Ver251126)_TEL-DTL3e.pdf), SHA-256 `3bb50cee…f54ef`). It is the SM-26-01-EN design published 13.85 times smaller (405.35 pt wide), with about 20 labels nudged and the "Under Construction" note beside TEL5 removed. Both importers now show a scaled-down page at the authored 5614.75 pt size before reading it, so every threshold keeps working and the recorded SHA-256 is still that of LTA's file. All 187 anchors match SM-26-01-EN within 0.19 map units.
- **Locations.** WGS84 points come from the official URA footprint and LTA exit datasets on data.gov.sg (187 verified; the three new stations use footprint centroids).
- **Daily puzzles.** Published daily records are unchanged; new stations appear in puzzles generated after activation.

