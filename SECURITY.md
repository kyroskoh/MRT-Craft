# Security

## Reporting a vulnerability

Use a private GitHub security advisory if **Security → Advisories → Report a vulnerability** is available. Otherwise contact the maintainer privately through [Kyros Koh's GitHub profile](https://github.com/kyroskoh). Do not publish exploit details or personal data in a public issue.

## Privacy model

- **Gameplay stays in the browser.** Guesses, hints, results, statistics and preferences persist in browser `localStorage`. The app has no game account, analytics or cloud progress synchronization. Clearing site data removes progress; different origins have separate saves.
- **Offline assets are cached locally.** A service worker caches the static app and daily manifest. Release updates refresh app assets while retaining `localStorage`.
- **Geographic view makes external requests.** It loads OpenStreetMap tiles. Official vector mode uses bundled SVG/data assets. The app does not request device geolocation. Hosting and tile providers may retain ordinary request logs under their own policies.
- **Optional speech input uses browser recognition.** The browser may send microphone audio to its speech provider. Availability and permissions depend on the browser; text search remains available.
- **Client data is public.** Hidden map names are a gameplay feature, not anti-cheat security. The station graph, prepared daily pairs and route solver can be inspected. Scores are local and unverified.
- **No secrets belong in this repository.** GitHub Pages publishes `dist/`; it must not contain credentials, personal data or private configuration.

## Deployment and maintenance

CI uses read-only repository access. Pages requests `pages: write` and `id-token: write`, with `contents: read`. The separate daily-generation workflow needs `contents: write` to commit missing daily records, then deploys Pages. It uses GitHub's scoped workflow token rather than a personal access token.

The station maintenance script verifies official HTTPS notices before activation and never commits or deploys. Its offline review cannot authorize updates. Future stations require confirmed public opening and a reached effective date. Review source changes and run tests before publishing.

## Scope and accuracy

This is an independent game, not official travel advice or a live service-status tool. Timings are model estimates; disruptions, operating hours and accessibility routing are not supplied. Date unlocking follows the device clock and is not a trusted server-side embargo.

## Experimental future-network sandbox

The optional model is downloaded after choosing the Experimental download, opening a valid shared challenge or enabling future lines in Journey Planner. Its SHA-256 digest is checked against the manifest before use, including when restoring a matching cached pack. It is stored in a separate `transitcraft-optional-packs-v1` cache; experimental attempts use `mrtcraft-experimental-v1`, separate from the official save key. Future Journey Planner routes use the same isolated model without writing guesses or changing either puzzle graph. Removing the offline pack does not clear either set of attempts. Experimental URLs identify the pack/revision and endpoints, with no guesses or hints. No user-supplied JavaScript is executed, and the app has no arbitrary pack-import feature. The downloaded model and reference SVG are publicly inspectable and do not enforce an embargo on hidden station names.
