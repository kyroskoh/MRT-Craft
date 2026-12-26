# Network data and assumptions

Snapshot: SG-2026-12-03. Source verification date: 3 December 2026.

The station order and graph are independently hand-curated; no MRTle source code is included; official LTA vector map derivatives are attributed in THIRD_PARTY_NOTICES.md. Facts and operational changes were checked against LTA references below. This is not an exhaustive audit of every service pattern.

- LTA Rail Network: https://www.lta.gov.sg/content/ltagov/en/getting_around/public_transport/rail_network.html
- LTA Circle Line: https://www.lta.gov.sg/content/ltagov/en/getting_around/public_transport/rail_network/circle_line.html
- LTA CCL6: https://www.lta.gov.sg/content/ltagov/en/upcoming_projects/rail_expansion/circle_line_6.html — passenger opening 12 July 2026.
- LTA Teck Lee opening: https://www.lta.gov.sg/content/ltagov/en/newsroom/2024/7/news-releases/Teck_Lee_LRT_station_to_start_operations.html — opened 15 August 2024.
- SMRT: https://www.smrt.com.sg/
- SBS Transit: https://www.sbstransit.com.sg/

## Model timing

Line-average station intervals, including dwell, are assumptions rather than measured official segment timings:

| Service | Minutes per movement |
| --- | ---: |
| NS | 2.6 |
| EW | 2.5 |
| Airport shuttle | 4 |
| NE | 2.4 |
| CC / branch | 2.1 |
| DT | 2.2 |
| TE | 2.5 |
| BP | 1.8 |
| Sengkang/Punggol LRT | 1.6 |

Initial waiting: 3 min. Each service change: 4 min walking + 3 min waiting. No separately added dwell (already included). No scheduled/live feeds, traffic profile, first/last train checks, service-direction restrictions, weekend closures, out-of-station walks or accessibility graph. Both directions of loops are represented; operating windows are not.

## Maintenance

Before a network update, check operator/LTA opening and closure notices, update explicit line orders/codes, audit transfer families, run all tests and increment the graph version and service-worker cache. New stations must not enter the active graph before their verified opening. Historical archives currently use the fixed release snapshot and are labelled accordingly in documentation.

## Vector and geographic data

Official vector source: https://www.lta.gov.sg/content/dam/ltagov/getting_around/public_transport/rail_network/pdf/SM_EN_(Ver251126)_TEL-DTL3e.pdf (SM-26-02-EN, 26 November 2026 TEL-DTL3e edition). It is the SM-26-01-EN design published at 1/13.85 scale; the importers read it at the authored 5614.75 pt size, so anchors match SM-26-01-EN within 0.19 map units. Schematic anchors and source curves use CRS.Simple. Geographic points derive from URA footprint dataset d_9a6bdc9d93bd041eb0cfbb6a8cb3248f and LTA exits d_b39d3a0871985372d7e1637193335da5 on data.gov.sg. Footprint centroids / exit means represent stations, not surveyed platforms or track geometry. See docs/STATION_MAINTENANCE.md for reproduction.

## Out-of-paid-area interchange audit — 4 December 2026

SimplyGo https://www.simplygo.com.sg/transfer-fare-rules/ and SBS Transit https://www.sbstransit.com.sg/fares-and-concessions identify Newton (NSL/DTL), Tampines (EWL/DTL) and Bukit Panjang (BPLRT/DTL) as tap-out/tap-in interchange exceptions. These correspond to separated badges in the official LTA map. `dist/transfers.js` keeps the station/service pairs explicit; route guidance applies only to actual changes between those lines, in either direction. Other interchanges are not marked this way. The 15-minute fare-transfer limit is not used as a walking-time estimate. Stations remain single puzzle stations and existing transfer-time estimates are unchanged. This does not introduce optional walks between distinct stations.

## Future-design provenance

The vector import records the source URL, map revision, PDF SHA-256, page dimensions and per-code anchors. Future activation requires matching confirmed map-review metadata and complete geometry/location coverage. Announced or speculative layouts remain subject to change, and a new LTA design may require adapting the importer/cartographic layout after public confirmation. No speculative station geometry or additional walking routes are generated for the active network. Journey Planner can separately load the explicitly labelled future scenario; its approximate locations and connections do not activate official stations.

Official schematic track endpoints use the source code anchor for their own service (for example Marina Bay NS27, TE20 and CC33), rather than the mean physical-station coordinate. Where a branch shares a code, the service family supplies the fallback. This preserves interchange geometry while the routing graph continues to use canonical physical stations.
