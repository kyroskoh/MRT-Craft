# Line Run

Choose **Line run** in the main navigation. This mode draws a complete route on the official vector map from the beginning. Start and End show their names and all interchange codes. Intermediate names and numbered codes remain hidden during play; search and dictation accept station names only.

| Difficulty | Target stations | MRT lines |
| --- | --- | --- |
| Easy | 1–3 | 1 |
| Medium | 4–6 | 1 |
| Hard | 7–10 | 1–2 |
| Expert | 10–15 | 3–4 |

## Guessing

Name the stations marked `?` in any order. Other intermediate nodes are plain dots, shown as `·` in the route strip. Naming one of those ordinary stops does not reveal it or consume an attempt. An off-route guess consumes an attempt and counts as wrong. Endpoints, duplicate guesses and invalid input are free. The attempt allowance is the number of targets plus four.

The route strip follows travel order and reports targets found and remaining. Winning, exhausting attempts or confirming Reveal route exposes the completed solution with service colors. Hints do not submit guesses. Local browser saves retain the active attempt; there is no account or cross-device synchronization.

## Generating the next puzzle

Select a difficulty under **Next puzzle**, then press the random-generation button. Preferences persist and only affect the next generated puzzle. Line Run always uses MRT services, without LRT.

The generator selects a route and random target stations along it, leaving other stops unnamed. It checks line capacity before trying endpoint pairs. Loop capacity uses the shorter direction; multi-line routes must be shortest on the selected lines with one transfer per additional line. This differs from standard puzzles, which require every missing station on a best route.

## Sharing

Line Run links contain endpoints, selected services (`lines`), difficulty and target station IDs (`guess`). Here `guess` describes the puzzle blanks, not the player's submitted guesses. Attempt history and hints remain local.

Current limitation: the generator supports Expert routes across four lines, but the startup URL parser currently accepts at most three selected lines. Four-line links therefore cannot reliably restore Line Run and can fall back to Custom. This needs an application fix; do not rely on those links for an identical challenge.

See [README](../README.md) for other modes and [algorithms](../ALGORITHMS.md) for the shared scoring engine.
