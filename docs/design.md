# Sharing package design

Intent: let another person use the current simple dashboard and upgraded CareerOps workflow with their own data and assistant.

Chosen approach: copy an explicit allowlist from the current lightweight manager and selected rendering core into a separate starter folder. Keep the existing tab/table interaction. Generalize personal paths, launch commands, profile, timezone, log destination and workflow instructions. Start empty. Supply a ZIP with documentation and privacy checks.

Alternatives considered: the older dashboard-release contains the larger platform and additional setup, contrary to the requested simplicity. Documentation-only sharing would leave recipients without a runnable dashboard. Neither is selected.

One Node server and a JSON file are sufficient. The assistant performs research and writing outside the dashboard. No background execution, database, login, scheduling, cloud dependency, event-store bridge or legacy workbook sync. PDF dependencies are optional. JSON downloads replace environment-specific Excel generation.

Keep current selection semantics, atomic/version-checked saves, draft-versus-submission distinction, six workflow triggers, company research, sourced eight-column evaluation, minimal approved tailoring, source preservation and precise handoffs.

Validation: exercise a fresh empty installation, add/deduplicate/evaluate/select/reorder/save/restart, confirmation and stale-write boundaries, report containment, local-origin protections, backup download, and a clean-file/privacy audit. Smoke-test the dashboard in a browser and optional renderer where available. Keep the starter separate from personal data; publish only the reviewed clean files.
