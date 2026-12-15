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

## Personal prototype
- Analysis hover/focus shows details; activating a donut slice opens its subcategories or movements, like the list. Shares use the current breakdown or displayed months; selection stays scoped to filters.
- Keep donut title, amount and share in a separate side readout, never inside the ring, so long names cannot distort the chart.
- Category drill-down/back preserves scroll; never scrollIntoView the list.
- Goals and contributions live in the demo context with pure rules in `goals.ts`; Metas and Inicio derive the same progress and respect family visibility. Contributions update only the goal, avoiding duplicate savings movements.
- Root Outlet shares navigation/state; each section has a route. The shell owns the single back-to-Más link for every Más child screen.
- Prototype data lives only in React context and is explicitly labelled as temporary; no live account, website, or repository is changed.
- Personal uses violet, Business-inspired DM Sans and clear cards; avoid duplicate navigation.
- Use the uploaded logo at intrinsic proportions for desktop/mobile; favicon is a padded local PNG.
- categories.ts owns category seeds/rules; register and manager read the same demo context.
- The Excel file is built in the browser with `write-excel-file`, loaded on demand and prepared before the click, so the download keeps its user gesture on phones.
- The shell mirrors the Business layout: active-space pill and the primary register button live in the sidebar, the account pill and exit button in the top bar; pages do not repeat the register button.
- The chosen period lives in URL search params validated on the root route and kept across pages with `retainSearchParams`; `periods.ts` resolves them, so every screen and the export filter by the same range. Always set period params explicitly (retained params cannot be cleared by omission).
- Movements use ISO dates and derived totals; prototype today is the fixed TODAY constant.
- Movement grouping is the pure `groupByCategory` in `src/components/personal/movements.ts`; edits, deletes and per-movement recurrence go through the demo context so Inicio, Movimientos and the export stay in sync.
- Dictation parsing and receipt acceptance are pure rules in `src/components/personal/dictation.ts`; receipts are in-memory object URLs on the movement until a real backend stores them.
- Budget rules (80 % warning threshold, typical spend, totals) are pure functions in `src/components/personal/budgets.ts`; limits are keyed by expense category name in the demo context and always apply to the current month, independent of the chosen period.
- Charts live on the `/analisis` route, not on Inicio; the category/subcategory split is the pure `breakdown` in `src/components/personal/analysis.ts`, and kind (`tipo`) and drilled category (`cat`) are URL search params next to the shared period.
- People rules (who a movement belongs to, the shared bucket, per-person spend, dictation matching) are pure functions in `src/components/personal/people.ts`; every movement carries a `person` id, shared items use the `compartido` bucket rather than a person, and the person filter is the retained root search param `persona` (use the explicit `todos` value to clear it). The sidebar's active-space select sets it on desktop and the `PersonFilter` chip row sets it on phones (where the sidebar is hidden); Registrar defaults its person to the one being viewed.
- Family access is simulated: each person has an `access` state (profile, pending, active) and the household a `sharing` mode; what each viewer sees is the pure `visibleTo`/`visiblePeople` in `people.ts`, applied once in the demo context (`movements`, `people`) so every screen inherits it. Screens use `me` and `canShare` from the context instead of assuming the owner; `family` is the unfiltered list for the Mi familia manager.
- The top-bar account menu holds exactly Perfil (`/perfil`), Suscripción (`/suscripcion`) and the switch to Business; both pages are simulated and the subscription page shows payment details only to the owner (`me === ME`).
- Mi familia lists people and access only, never amounts; each row links to that person's movements, and access actions sit in the row (wrapping under the name on phones).
- Seed the demo household with only the owner; example movements belong to the owner or the shared bucket, so adding relatives never inherits fictional personal records. Mi familia lists actual people only, not the shared bucket.
- Rename people through the demo context with stable IDs so filters, movements and exports retain their assignments; Perfil and Mi familia use the same name. With one visible person, Espacio activo offers only that person without overriding mobile shared filters. Key profile drafts by viewer so switching viewers never saves another person's draft.

- Scope account desktop grids to profile/subscription; preserve mobile stacking and access.
- currencies.ts owns currency symbols and pure formatting; demo context scopes selection per viewer. All UI and Excel use it without conversion.
- Reminder rules are pure in `reminders.ts`; a reminder with an amount is a payment whose expense is created only by the explicit pay action, so completing never duplicates movements. Inicio, the bell and `/recordatorios` read the same context list.
