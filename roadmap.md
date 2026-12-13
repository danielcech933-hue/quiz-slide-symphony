# Current work

- [x] Convert all 92 original slides and extract audio mappings.
- [x] Build moderator console and synchronized clean audience window.
- [x] Preserve internal PowerPoint navigation as moderator-only controls.
- [x] Start the first audio track from the moderator's slide-navigation interaction when entering an audio slide.
- [x] Add explicit Play/Pause, resume, replay, stop, volume and seek controls.
- [x] Add keyboard shortcut P for Play/Pause and R for replay.
- [x] Persist the presenter session ID in the URL so a console reload can reconnect to the already-open audience window.
- [x] Validate slide order, image/audio asset pointers and every internal link with automated tests.
- [x] Run lint, tests and production build in GitHub Actions on pushes and pull requests.

## Known boundaries

- Original PowerPoint animations, click-to-reveal effects and timed transitions are represented by static slide images; recreating them requires rebuilding those effects as interactive web states.
- Audio is intentionally played by the moderator computer, not the audience window, so the sound goes through the connected room speakers or HDMI output.
- The current registry is based on the 92-slide source deck named in README.md. Replace the registry and asset pointers when a newer approved master deck is supplied.
