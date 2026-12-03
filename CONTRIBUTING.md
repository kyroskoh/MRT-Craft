# Contributing

Use Node 22+ for tests. Serve `dist` over HTTP for browser development. Before a change, reproduce the problem; after the change, run `npm test` and syntax checks. Add correctness tests for graph and algorithm changes. Verify station changes against official operator/LTA sources and update DATA_SOURCES.md. Never label model estimates as live timings. Keep core play available offline and without registration.
