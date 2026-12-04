# Third-party materials

## Official LTA vector map

The map base and extracted schematic line geometry are adapted from LTA's official Singapore system map **SM-26-01-EN**, English CCL6 edition (21 July 2026):
https://www.lta.gov.sg/content/dam/ltagov/getting_around/public_transport/rail_network/pdf/SM_EN_(Ver210726)_CCL6.pdf

© 2026 Land Transport Authority, Singapore. The source map and derived vector artwork are not covered by this repository's MIT software licence. The game removes unrevealed text, crops the title/legend, and adds interactive gameplay labels; it is an adaptation, not an unmodified official travel map. No LTA endorsement is claimed. Source terms: https://www.lta.gov.sg/content/ltagov/en/terms-of-use.html

## Official station location data

URA Amendment to Master Plan 2019 Rail Station layer (2025), dataset `d_9a6bdc9d93bd041eb0cfbb6a8cb3248f`, and LTA MRT Station Exit (GEOJSON), dataset `d_b39d3a0871985372d7e1637193335da5`, retrieved from data.gov.sg on 3 December 2026. Representative geographic points are derived from polygons/exits. Data is available under the Singapore Open Data Licence: https://data.gov.sg/open-data-licence

## Source Sans 3

Source Sans 3 (Latin subset, weights 600 and 700, from the `@fontsource/source-sans-3` 5.3.1 package) © 2010–2020 Adobe, licensed under the SIL Open Font License 1.1; full licence in `dist/vendor/fonts/source-sans-3/LICENSE`. Font files are unchanged. It is used as the open stand-in for station names. LTA Identity, the Land Transport Authority's own typeface, is proprietary and is not distributed; the stylesheet names it first so devices that already have it installed use it.

## Leaflet

Leaflet 1.9.4 © 2010–2023 Vladimir Agafonkin and contributors. BSD 2-Clause licence in `dist/vendor/leaflet/LICENSE`. Vendored JavaScript/CSS are unchanged. https://leafletjs.com

## Geographic tiles

Geographic view requests standard OpenStreetMap tiles. © OpenStreetMap contributors, https://www.openstreetmap.org/copyright . Geographic tiles require an internet connection; the official schematic assets are local.

## Optional unofficial future-network data

The experimental scenario adapts MIT-licensed data from [alvations/future-mrt-stations](https://github.com/alvations/future-mrt-stations), pinned to commit `c63cbec99fbc35c402fb7ea9802ec817b0d0ce51`. Copyright (c) 2026 alvations. Its full MIT notice is preserved at `scripts/sources/future-network/LICENSE`, inside the separately downloaded JSON pack and in the exported SVG's metadata.

Source data files are retained under `scripts/sources/future-network/` for reproducibility. The browser loads a derived JSON pack, never executes these external UMD files. MRT Craft retains its current active network as isolated scenario context and adapts source project names, line links and approximate locations for game play. This unofficial, hypothetical map is not an LTA map, endorsement, operational promise or 2050 opening forecast. Source references remain the property of their publishers. No third-party prose articles or original app UI are copied into the game.
