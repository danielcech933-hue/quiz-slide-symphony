<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Presentation app
- Keep the original deck registry in `src/data/deck.json` and resolve media through CDN pointers in `src/assets`; this allows slide updates without changing the player.
- `/` is the Slide Studio dashboard, project library, editor and player. New project data is stored locally through `src/lib/studio/`; keep the project model, repository and UI separated.
- The original VÍM presenter console lives at `/show/vim` (`src/routes/show.vim.tsx`) and keeps its validated `slide`, `mode` and `session` search parameters; old VÍM links with those parameters are redirected from `/` to `/show/vim`.
- Synchronize presenter and audience with a session-scoped BroadcastChannel on one browser/computer; no database or accounts are needed.
- Play audio only in the moderator window and restart it on slide entry or replay; this avoids duplicated audio and audience autoplay restrictions.
- Preserve original 4:3 slide proportions using the shared SlideImage renderer; no cropping or reconstructed quiz content.
- Original slideshow animation families are recreated in `src/data/animationManifest.ts` and `src/components/AnimatedSlide.tsx`; preserve the category, answer, countdown, audio-button, country-label and ending animations when changing the player.
- Internal PowerPoint navigation links remain available as moderator-only actions, except interactive elements explicitly recreated inside the slide renderer.
- Answer slides reveal A–D on timers started only in the moderator window (`startAutoReveal` in `src/lib/presentation.ts`); the audience window follows the broadcast `step` and runs no reveal timers, so both screens stay in step.
