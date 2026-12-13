# Current work

- [x] Convert all 92 original slides and extract audio mappings.
- [x] Build moderator console and synchronized clean audience window.
- [x] Preserve internal PowerPoint navigation as moderator-only buttons.
- [x] Start the first audio track from the moderator's slide-navigation interaction when entering an audio slide.
- [x] Add explicit Play/Pause, resume, replay, stop, volume and seek controls.
- [x] Add keyboard shortcut P for Play/Pause and R for replay.
- [x] Persist the presenter session ID in the URL so a console reload can reconnect to the already-open audience window.
- [x] Restore original slide transitions (fade, doors, ripple, switch, warp, vortex and cut) as browser effects.
- [x] Rebuild the 12 category tiles on slide 4 with a first-click reveal and staggered follow-on entrance.
- [x] Rebuild answer choices on slides 5–8, 11 and 13–19 as click-to-reveal cards with working answer links.
- [x] Restore timed countdowns and automatic slide changes on slides 24–28, 32–36, 40–44, 48–52, 62–66, 70–74 and 78–82.
- [x] Make the five slide-59 audio tiles playable from their original on-slide hit areas.
- [x] Reveal the 16 country labels on slide 89 one at a time.
- [x] Reveal “Soundtrack” on slide 90 and restore the timed SLOVO/KONEC sequence on slide 91.
- [x] Synchronize animation steps and timing between moderator and audience windows.
- [x] Validate slide order, image/audio asset pointers and every internal link with automated tests.

## Known boundaries

- Several PowerPoint effects are recreated with CSS/SVG equivalents; exact pixel motion can differ slightly from Microsoft PowerPoint.
- Physical projector and room-speaker behaviour still needs a local device test.
