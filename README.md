# VÍM — Kvízová režie

Browser-based moderator-controlled presentation of the supplied 92-slide PowerPoint. No accounts or database.

## Promítání

1. Připojte druhou obrazovku nebo projektor a nastavte **Rozšířit obrazovky**, nikoli duplikování.
2. Otevřete aplikaci a klikněte na **Otevřít promítací okno**.
3. Přesuňte nové okno na projektor a klikněte na **Spustit promítání**.
4. Moderátorský pult ponechte na notebooku. Zvuk se přehrává pouze zde; nastavte systémový zvukový výstup na reproduktory nebo HDMI.
5. Pokud prohlížeč blokuje první automatický zvuk, klikněte na **Přehrát**.
6. Na úvodní obrazovce lze tlačítkem **ORI** spustit příchozí hovor; zvuk hraje pouze v moderátorském okně a po skončení se vrátí úvodní smyčka.

Both windows must use the same browser and origin on one computer. The presenter session ID is saved in the URL, so reloading the moderator page keeps the same BroadcastChannel session as an already-open audience window. An internet connection is required for CDN media. No cross-device synchronization or offline guarantee is provided.

## Controls

- Arrows, Space, PageUp/PageDown: previous/next slide.
- P: play/pause the selected audio sample; resume continues from the paused position.
- R: restart the selected audio sample from zero.
- F: fullscreen the active window. Escape exits fullscreen.
- B: black out the audience screen without changing the selected slide.
- G: slide overview. Home/End: first/last slide.

The audience window contains only the slide after setup. Original PowerPoint links are available as moderator-only buttons. The first audio track starts from the beginning whenever the moderator enters an audio slide; navigation starts it in the same user interaction to improve browser autoplay reliability. Use P to pause/resume, the seek bar to move within a track, R to restart it, and Stop to reset it to zero. If a browser blocks the initial autoplay, click Přehrát once in the moderator console.

The original PowerPoint motion has been rebuilt in the browser for the animated slide families: category tiles, answers, countdown rounds, the five audio buttons, the flag-label reveal and the two final screens. The audience window receives the same animation step and timestamps from the moderator, so both screens stay in sync. The audience window is silent by design; audio plays from the moderator computer's selected speakers or HDMI output.

## Edit or extend the deck through GitHub/GPT

`src/data/deck.json` is the editable ordered slide registry. Each entry has an id, title, image filename, optional audio sample filenames/labels, original internal links, and notes. `src/data/deck.ts` resolves filenames against CDN asset pointers in `src/assets/`.

To add/replace a slide, upload its image/audio with `lovable-assets create --file /tmp/slide.webp --filename slide-093.webp > src/assets/slide-093.webp.asset.json`, then add the registry entry. Keep ids consecutive and update links when reordering. Do not edit CDN pointer JSON manually. A newly uploaded PowerPoint can be converted and the registry replaced while preserving the player.

The imported source deck was `Finální_ropracovana_verze_OPRAVA_ZVUKU.pptx`. Slide images were rendered with LibreOffice and exported to 1600×1200 WebP. Embedded MP3/WAV files and internal slide links were extracted from the original OOXML relationships. Rendering may differ from Microsoft PowerPoint in fonts and animations; compare important slides before an event.

## Development

```sh
bun install
bun run dev
bun run test -- --maxWorkers=2
```

TanStack Start, React, TypeScript and Tailwind CSS. Publish through Lovable for a public browser URL; saving to GitHub does not publish changes.
