# Routing, unordered guessing and scoring

The service-aware Dijkstra engine searches `(physical station, previous service, mandatory waypoint visited)` states. Routing uses lexicographic costs: stops/transfers/model-time, transfers/model-time/stops, or model-time/transfers/stops. Optional allowed-station and pre-waypoint allowed-station sets support guessing without changing the public graph.

## A standard puzzle guess

1. Reject finished games, invalid IDs, pre-revealed endpoints and duplicates without consuming attempts.
2. Solve the origin–destination journey with the guessed station as a mandatory waypoint. A tied primary cost means it lies on some optimal route. In least-transfers games the comparison also includes model time, preventing zero-transfer cycles and arbitrary detours.
3. To classify “connected”, solve via the candidate while restricting all movement before reaching it to already revealed stations plus this guess. If an optimal complete journey is still possible, it extends the revealed frontier. Otherwise an on-route candidate is green and waits for missing connections.
4. Off-route proximity uses shortest-stop detour through the guessed station: up to four extra stops is orange; more is red. This is an original rule, not MRTle's undisclosed implementation.
5. Record exactly one guess. Solve the complete journey restricted to endpoints plus all guessed stations. If this contains a tied optimal route, win automatically; otherwise lose at the guess cap. Winning takes priority on the final allowed guess.

Map display connects any explicitly revealed graph neighbours, including isolated correct fragments and off-route fragments. Display connectivity does not by itself guarantee an optimal solution. No graph edges or station sequences are fabricated.

## Results

Budget = reference optimal route's interior count + 4. Endpoints are free. Extra guesses compare the total submissions with the reference interior count, capped below at zero. Perfect requires a win, every guess receiving connected feedback, and zero hints. Unordered correct guesses may win with zero extras.

Hints are separate state and never add to the guess set. Give-up ends the attempt without fabricating guesses. All scores are local and unverified.

## Future journey planning

The optional future planner uses the validated scenario graph and its own solver. It compares the same three objectives and supports a mandatory waypoint while carrying the previous service through it. Model edges, initial waits and transfer penalties supply hypothetical times. Switching graphs remaps shared station IDs without mutating the official graph or daily records.

## Line Run targets

Line Run restricts the solver to selected MRT services and the stops objective. Its `given` set contains ordinary non-target route stations: these satisfy connectivity without revealing their names, and guesses of them are rejected without cost. Randomly selected remaining intermediates are the targets. Budget and minimum guesses subtract the given count, so the budget is targets plus four. A complete optimal route through endpoints, given stations and accepted guesses wins. The map still draws the full reference route from the start. See [Line Run](docs/LINE_RUN.md) for generation constraints and sharing limitations.
