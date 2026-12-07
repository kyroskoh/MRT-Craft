# Experimental future-network custom puzzles

## Purpose

A separate what-if game, not an update to the official active network. The **Future / 2050+ sandbox** can include unconfirmed station names, codes, alignments, studied corridors and entirely speculative connections. “2050+” is a scenario label, not an opening-date prediction. Cross Island and Jurong Region are announced projects; the scenario's individual details and service patterns are not treated as official.

## Optional downloads and play

1. Open Experimental from MRT Craft's navigation.
2. Choose Download & load pack. The button shows the current download size. Standard puzzles do not fetch or precache this pack.
3. Pick start/destination stations and one of the three objectives. All intermediate stations must be guessed in any order, using the same core game rules.
4. Share the experimental puzzle URL, download the adapted reference SVG, or save the JSON pack. These are separate from the official LTA map.

Line styles distinguish existing/planned scenario edges, studied/guessed layouts and fully speculative links. Search/route cards identify station tiers. Existing positions and curves match the LTA vector map; future positions and schematic overlays are approximate and do not claim real track alignments. Future movements assume 2.5 minutes, initial wait 3 minutes and service changes 7 minutes; existing context uses the existing game timing model. Branches, infills and service families are simplified. No live fares, operations or future travel advice is supplied.

![Experimental future-network page with a random puzzle loaded](screenshots/experimental-desktop.png)

## Journey Planner option

In the main app, open **Journey planner** and enable **Include future lines and stations**. The planner loads the same verified model on demand, then offers its stations in origin, destination, waypoint and speech searches. Compare all three objectives and select **Show this journey** to highlight the chosen future route. Results identify the model as unofficial and hypothetical. Disable the option to return to the active graph. Existing endpoints are preserved where possible; future-only endpoints reset and a future-only waypoint is cleared. Official daily data and puzzle attempts are unchanged.

## Provenance and adaptations

- Source model: https://github.com/alvations/future-mrt-stations
- Source map: https://alvations.github.io/future-mrt-stations/
- Pinned source commit: `c63cbec99fbc35c402fb7ea9802ec817b0d0ce51`.
- License: MIT, copyright (c) 2026 alvations. Full notice retained in source files, downloadable JSON and SVG metadata.
- Raw model files: `scripts/sources/future-network/{network,future,lrt,sources}.cjs`.

The builder copies the 184-station official game context into namespaced scenario records, then overlays future project routes. It preserves current canonical codes for existing station families, resolves source aliases by place name, groups modeled service families and joins source-indicated interchanges by normalized names. It does not infer interchange access from coordinate proximity. Explicit source infill paths replace their modeled direct bypasses. Source references and adaptation notes stay in the pack. Some future codes reflect an older author snapshot and can differ from newer LTA announcements; they remain illustrative rather than silently becoming official facts.

The SVG is MRT Craft's adapted visualization of this data, not a copy of LTA's official PDF and not an original source-author artwork file. The source map remains linked for comparison. The raw data modules are evaluated only by the developer build script in a bounded VM; the browser downloads JSON and never executes external data scripts. Do not replace those files with unreviewed code.

## Rebuild and update

```sh
npm run build:experimental
npm test
npm run validate:map
```

Review the source revision and licence and all model changes before updating raw files. Update the pinned commit and revision in the builder. The builder writes `dist/experimental/packs/future-2050.json` and its byte-count/SHA-256 manifest. The download loader verifies the digest before use. Keep official activation rules in `docs/STATION_MAINTENANCE.md`; an experimental station must never be promoted into the active graph merely because it appears here.

## Isolation and offline storage

- Station IDs start with `xp:`; graph and solver instances are independent.
- Experimental attempts: browser key `mrtcraft-experimental-v1`, keyed by pack/revision/endpoints/objective.
- Optional offline cache: `transitcraft-optional-packs-v1`.
- Official progress remains under `mrtcraft-v2`.
- Daily puzzle JSON/generation never imports the experimental pack.
- Experimental links use the experimental page and pack/revision parameters.

Removing the offline pack keeps both official and experimental progress. The package can be redownloaded later. Cache shells for offline use are stored only after opting in; usual browser storage availability/eviction rules apply. The app does not accept arbitrary imported JSON or SVG files.

## Verification

Tests cover pack integrity, source/license metadata, tier separation, whole-network connectivity, reversible edges, all three objectives, unordered solution completion, save/resume, corrupt-state rejection, SVG attribution/line styles and a functional download/play/reveal/remove/export flow. Browser layout and actual touch behavior still require a functioning interactive browser connection.

## Vector-map presentation

The interactive experimental puzzle uses the existing LTA vector base and exact existing station anchors/track curves. Future stations are interpolated relative to nearby official anchors; their connections remain illustrative and subject to change. These overlays are not reviewed LTA geometry. Search suggestions show station names and line-only badges; completed routes use the same journey-card design as official puzzles. The separately exported reference SVG uses the same vector-base/service-node geometry.

Opening a valid experimental share link automatically downloads/caches the required pack and starts or resumes the linked endpoints/objective. The general experimental landing page keeps downloading opt-in. Internet is required the first time; later loads can reuse the verified offline pack.

Revisiting the experimental landing page automatically restores an already downloaded, matching verified pack from Cache Storage and resumes the saved attempt. The pack is fetched again only if absent or its manifest hash changes. Removing the offline pack restores the first-visit download choice.

Use **Random puzzle** to start a generated pair for the selected goal. Each pair includes a future station, has a solved route of 5–20 stops, and avoids previously saved pairs in either direction for that goal. Generated puzzles use the same sharing, progress and unordered-guess mechanics as manual custom puzzles.

## Track and station node design

Existing service-specific code anchors and track curves come from the LTA vector extraction. Each curve is joined to the corresponding service node to eliminate gaps. Future tracks use horizontal/vertical/45-degree schematic segments with rounded joins and service-colored numbered badges. Interchange ports are connected explicitly; known official tap-out interchanges retain tap-out indicators. At small zoom levels, overlapping badge blocks become compact nodes with codes in the name label. Future alignments/interchange access remain model assumptions. All experimental edges are checked for finite coordinates and exact endpoint-to-node contact.

## Geographic coordinates

Every station contains finite `lat`, `lon`, `coordinateCRS: EPSG:4326`, `coordinateStatus` and `coordinateSource`. Future stations use the pinned model’s estimates, explicitly marked `estimated`; existing points are `representative`. These are separate from schematic vector-map x/y positions. Revealed-station popups show WGS84 coordinates and uncertainty. Replace future estimates only with sourced public coordinates after review; official network activation remains separately gated.

Labels recalculate for the current map viewport on pan, zoom and resize. The layout reserves service-node badge space, collapses colliding badges into compact nodes, wraps names, tries alternate positions and prioritizes endpoints. Labels without a collision-free location are deferred until zoomed in; revealed-node popups keep details available.

## MRT-only puzzles

Select **Exclude LRT** before starting or randomizing to remove Bukit Panjang, Sengkang and Punggol LRT services from playable routes and station suggestions. MRT/LRT interchanges remain available on their MRT services. The option is included as `excludeLRT=1` in shared URLs and in save keys; toggling the setup choice takes effect on the next started puzzle. Existing full-network links and attempts keep their behavior.

The Experimental checkbox stores a next-puzzle preference independently from the active attempt. Changing it updates the next manual/random generation and its station choices, while preserving the current map, guesses, hints and rules. The saved preference survives revisits.
