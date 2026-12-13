# Screenshots

Captured from the local `dist/` build with `scripts/capture-screenshots.cjs` (Playwright, Chromium). Desktop shots are 1280 px wide at 2× pixel density; phone shots use Playwright's Pixel 7 profile. Each run starts from a fresh browser with no saved progress.

| File | Shows |
| --- | --- |
| `puzzle-desktop.png` | Custom puzzle (Jurong East → Bishan) with Connected, Nearby detour and Off course guesses and the wrong-attempt tally |
| `results-desktop.png` | Results after a perfect win (one-north → Shenton Way) |
| `line-run-map-phone.png` | Line run on a phone: whole route, only Start and End named, `?` stations to guess, one found (Bedok) |
| `line-run-goal-phone.png` | Line run goal ("Guess 4 stations", "1 of 4 found") and the route strip |
| `line-run-expert-desktop.png` | Line run at Expert: a four-line route with 10 stations to guess (randomly generated, so a new capture shows a different route) |
| `journey-planner-desktop.png` | Journey planner comparing routes on the official vector map |
| `dictation-phone.png` | Speech dictation feedback, "Heard “tower pie oh”: Toa Payoh." The recogniser is simulated in the capture so the result is repeatable; on a real device the browser's speech service provides the words |
| `experimental-desktop.png` | Experimental future-network page with a random puzzle (the share link box is set to the public URL form) |

To regenerate after a UI change:

```sh
python3 -m http.server 8132 --directory dist
node scripts/capture-screenshots.cjs
```

The map base in every capture is © 2026 Land Transport Authority, adapted for the puzzle; see [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md).
