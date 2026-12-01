# Local API

Default base is `http://127.0.0.1:4321`; read settings.json or PORT. Only loopback host access is accepted. GET `/api/jobs` returns records plus a content-hash `version`. GET `/` contains a per-process token in `const token='...'`. Writes need `Origin: <base>`, `X-Job-Token: <token>` and JSON Content-Type. These protect the local UI against cross-site mutation; this is not a network server or multi-user authentication system.

POST `/api/update` body always includes a freshly read `version`. HTTP 409 means reread and reconcile. All supported mutations use the same atomic save, previous backup and history. Do not run two server processes against one data file.

Examples (omit explanatory placeholders when sending):

```json
{"version":"HASH","kind":"jobs","action":"create","fields":{"company":"Example","role":"Example role","url":"https://example.com/jobs/1","location":"Unverified"}}
```

Job creation deduplicates normalized original URLs, preserves existing records and never selects pursue. The response includes all jobs. Alternate ATS URLs need identity checking by the evaluator.

```json
{"version":"HASH","id":"job-ID","field":"userDecision","value":"pursue"}
{"version":"HASH","id":"job-ID","fields":{"notes":"User note","nextActionText":"Review the exact proposed resume edits"}}
{"version":"HASH","id":"job-ID","field":"checkpoint","value":{"text":"Review role discussion","handoffPath":"Application/Example--Role/handoff.md","companyBriefPath":"Application/Example--Role/company-brief.md"}}
{"version":"HASH","id":"job-ID","stage":3,"checked":true,"confirmed":true,"confirmedAt":"2026-01-15T10:30:00-05:00"}
```

`confirmedAt` is optional ISO timestamp with explicit zone, for a user-confirmed historical event; missing means now. It cannot be in the future. The server converts it into the configured display timezone. Do not invent an exact time if the user gives only a date: use `confirmedDate: "YYYY-MM-DD"` instead, stored without a time. Do not send both. This applies to outcome changes and contact stages as well. The actual confirmation evidence belongs in the role handoff. `confirmed: true` asserts that the caller has user confirmation; it does not prove an external event occurred.

Job stage indices: 0 Evaluation, 1 Resume, 2 Outreach, 3 Application, 4 Interview, 5 Outcome (use field=outcome for 5). Values for outcome: empty string, Rejected, Offer, Withdrawn, Closed. Contact stages: 0 Sent connect, 1 Connected, 2 Sent follow-up, 3 Coffee chat invite. Internal draft creation never sets external stages. Clearing a stage is also a user decision.

Contact creation/edit:

```json
{"version":"HASH","kind":"outreach","action":"create","fields":{"contact":"Example Person","role":"Example role","whyContact":"Documented reason","commonGround":"Only if true","questions":"Draft questions","message":"Unsent draft","contactLink":"https://example.com/person","jobId":"job-ID"}}
{"version":"HASH","kind":"outreach","id":"contact-ID","stage":0,"checked":true,"confirmed":true}
```

Evaluation uses `field: "evaluation"`, `value: <evaluation-template.json shape>`. Save the report first inside the package. Saving evaluation updates only assessment metadata and the internal Evaluation stage; it preserves user notes, decisions, order and external stage dates.

GET `/download` exports raw records/history. GET `/log` displays the local checklist or redirects to the configured external log. `/brief?id=...`, `/notes?id=...` and `/evaluation?id=...` serve only saved Markdown/text within the project. Reports can contain personal data; keep the server local and share only the clean starter ZIP.
