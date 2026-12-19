# Project memory

## Product intent & audience

- Web app (Vite + React) with Supabase backend; includes navigation to "Decide" and "Report" pages — a decision-support/reporting workflow.
- Audience inferred as end users of the hosted app; details not yet established.

## Brand personality & voice

- Not yet inferred; no explicit brand guidance provided.

## Visual design & UX direction

- App has a persistent navigation menu with entries including Decide and Report.
- UX rule established by debugging: every nav link must resolve to a registered route; avoid dead-end links.
- No color, typography, or layout decisions recorded yet.

## Decisions, constraints & rationale

- Supabase configuration is supplied via a `.env` file (e.g. `VITE_`-prefixed URL/key variables). The app intentionally fails fast with an uncaught error when these are absent — that caused the blank preview.
- Constraint: the `.env` file must exist for the preview to boot; it is excluded from version control (gitignored) because it holds the Supabase public key. Reference the file's role only; never store actual key values in memory.
- Vite restarts on env file changes, so editing `.env` takes effect without manual reload.
- Code hygiene decisions from this session: remove unused helpers and icon imports; avoid duplicated function declarations (a duplicate `median` block overwrote a declaration and broke the build).

## Open questions & assumptions

- Assumption: Supabase anon/public key in `.env` is acceptable for client-side use; row-level security posture unverified.
- Unknown: full feature scope of Decide and Report pages beyond their existence and routing.
- If the preview blanks with a missing-env error again, `.env` is the first thing to check.