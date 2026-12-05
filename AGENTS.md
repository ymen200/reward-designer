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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Game architecture
- Keep the Q-learning engine browser-safe and independent from React in `src/lib/reward-game.ts` so reward, transition, and goal rules can be tested directly.
- Yield between small training batches and use cancellation generations for training and animation so the interface stays responsive and Reset cancels pending work.
- Keep game visuals in `src/components/game` and semantic game colors in `src/styles.css` so the board, robot, and chart share the same theme.

## Deployment architecture
- Enable static prerendering and disable Nitro only with `GITHUB_PAGES=true` so GitHub Pages receives browser-only files without changing Lovable hosting.
- Use Vite's `BASE_URL` for router basepath and app-root asset links so repository-subpath hosting stays navigable.
