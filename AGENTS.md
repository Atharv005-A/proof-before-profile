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

- Keep the candidate assessment interaction in a dedicated component using the shared task, translations, browser test runner, and submission function so the page does not duplicate scoring logic.
- Employer pages live under the client-gated `_authenticated` subtree and share query options and a workspace shell; server functions independently validate their bearer token.
- Identity reveal writes an append-only employer-scoped audit entry before releasing personal information, so an unlogged reveal cannot succeed.
- Custom tasks use JSON input/output tests and weighted rubric contracts shared by generation, editing, execution and submission; weights must total 100.
- New task submissions are readable and actionable only by their task owner; legacy demo assessments remain shared for the prototype.
- AI output is strict structured data with human review on unavailable, low-confidence or contradictory explain-back results; never automatically replay an ambiguous generation.
- The `/assess` parent renders an Outlet with the built-in assessment at its index and published custom tasks at `/assess/$taskId`; both reuse CandidateAssessment.
- Offline app registration uses one guarded wrapper and VitePWA generateSW; cache only the public built-in assessment navigation and hashed assets, never private employer pages or OAuth.
- Read-only ATS access uses per-employer SHA-256-hashed keys verified by the public handler and the tested `projectATSResults` projection; export only owned-task blind results, keeping all personal information inside the authenticated workspace.

- Proctoring uses shared pure review rules and lazy browser-only monitoring; store only redacted camera snapshots in private storage, never audio/video or screen captures, to preserve blind hiring.
- Workspace runners execute in disposable browser workers (JavaScript, Python, SQL), never the server; shared task contracts distinguish JSON-function, stdin/stdout and SQL seed/result tests.

- Assessment invitation links are bearer capabilities stored as hashes; server checks task, email, expiry and revocation, and saves invited work plus sealed identity atomically under an invitation row lock to prevent duplicate submissions.

- The candidate records page keeps only anonymous record IDs in the browser and loads each through the public proof lookup; never look records up by email without verified candidate sign-in, to keep blind hiring intact.
