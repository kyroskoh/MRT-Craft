# Timed speech input

Tap once to open a **15-second** recognition window. The mic stays highlighted and its accessible label becomes Stop listening. Tap again to stop. A final transcript finishes early and submits at most one match. A partial transcript is retained if recognition ends without a final result. Names only: spoken codes do not become guesses.

A browser may disconnect before the window expires. The app retries recoverable empty/no-speech/unexpected-abort sessions after 1 second, at most fifteen times within the same deadline; retries do not extend it. English locale fallback tries en-SG, en-GB and en-US. Permission, capture and network errors stop immediately. Switching mic fields stops the previous session; late events cannot submit old speech. Deadline/cancellation abort recognition and clear timers. Browser suspension can delay JavaScript timers; the app cannot guarantee uninterrupted hardware capture or an exact wall-clock stop in a suspended tab.

## Cross-device approach

| Capability / device situation | Handling |
| --- | --- |
| SpeechRecognition or webkitSpeechRecognition exposed | Timed recognition, continuous results requested, interim text retained |
| Browser ends recognition early (including mobile implementations) | Bounded restart inside the original window; no claim of uninterrupted recording |
| Permissions denied or OS mic access disabled | Stop and explain the permission/capture error; do not keep prompting |
| Browser/service refuses restart without another gesture | Ask for another tap or keyboard dictation; do not force permission workarounds |
| Recognition unavailable, embedded browser limitations or service failure | Station text search and the device keyboard microphone remain alternatives |
| Bluetooth / headset / desktop microphone | Input is selected by the OS/browser; check the selected input when no words arrive |

This is capability detection, not a promise that every Chrome, Safari, Edge, Firefox, Android or iOS configuration supports browser recognition. No server transcription provider or automatic audio upload has been added. Browser recognition itself may use the browser vendor's remote speech service. Test real microphones on Android Chrome, iOS Safari and desktop browsers before claiming device compatibility; simulated tests do not measure audio recognition.

## Research

- [Web Speech API specification](https://webaudio.github.io/web-speech-api/): recognition start/stop/abort semantics and events. Continuous recognition requests multiple results; it is not a minimum capture-duration guarantee.
- [MDN continuous](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition/continuous): continuous versus single-result behavior and limited availability.
- [MDN end event](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition/end_event): end means the recognition service disconnected, not that the user cancelled.
- [MDN SpeechRecognition](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition): capability, permissions/service behavior and supported events.

See [pronunciation reference](PRONUNCIATIONS.md) for local transcript matching. Tests use a controlled clock and mocked recognition events to verify deadlines, recovery, stop during restart, permission errors, partial/final text, stale events and code rejection. Physical-device audio capture remains a manual check.
