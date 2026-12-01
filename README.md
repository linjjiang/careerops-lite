# CareerOps Lite

A simple local job dashboard plus an AI-assisted job-search workflow. Keep your queue, notes, research and approved resume sources in one folder. Bring your own AI assistant with workspace file access and web research tools.

## Start in three steps

1. Install Node.js 22 or newer if you do not already have it (`node --version`). Download this repository with **Code → Download ZIP** and unzip it somewhere you can write files, or clone it with Git.
2. Open a terminal **in this folder** and run `npm start`. No `npm install` is needed for the dashboard. Open **http://127.0.0.1:4321** and keep the terminal running. On macOS you can also double-click `Start CareerOps.command`; on Windows use `Start CareerOps.cmd`.
3. Open the same folder as a project in your AI coding assistant. Say: **“Read AGENTS.md and help me set up CareerOps from my resume.”** Provide your factual resume and targeting preferences. Then add a job in the dashboard or say **`evaluate <original job URL>`**.

The dashboard works without an AI subscription or API key. Research and writing happen in your chosen assistant and use that assistant's tools/account; the dashboard does not call a model. A plain chat without local file access requires you to transfer the files yourself.

## What you get

- **Pursue → Focus:** your ordered application queue plus separately labeled AI suggestions.
- **Pursue → Applied:** confirmed submissions, with outcomes retained.
- **Maybe / Skip:** every assessed role stays findable, including its reasons.
- **Outreach:** contacts, drafts, and stages you confirm yourself.
- Editable notes, phase-specific next steps, saved research, and short copyable assistant prompts.
- Version-checked saves, a previous-save backup, and a JSON backup download.
- Six workflows: `catch up`, `log`, `evaluate`, `apply`, `outreach`, `deep research`.

The assistant researches the company and role before proposing resume changes. You choose which roles to pursue, approve wording, submit applications, and send outreach. Recommendations never reorder your queue or imply that anything was sent.

New jobs start unclassified. **Find saved role** opens after adding one; use **Copy evaluate** and paste into your assistant. After evaluation, the role appears in Pursue suggestions, Maybe or Skip. Choose **Pursue** when you want it in your actual queue.

## Personalize

- `career-ops/cv.md`: factual work and education evidence. No sample accomplishments are supplied.
- `career-ops/modes/_profile.md`: targets, interests, constraints, geography, authorization and availability.
- `career-ops/modes/_custom.md`: language, workflow and writing preferences.
- `career-ops/cv/preferences.md`: approved resume families and formatting choices.
- `settings.json`: port, IANA time zone, and optional external to-do log URL. Blank time zone uses the computer's zone. Restart after editing.

`log/todo.md` is the single daily checklist by default. The dashboard's **To-do log** displays it; edit it with your assistant or text editor. To use your own cloud document instead, set `workLogUrl` in settings and have your assistant read/edit that document with its connector. Once configured, keep the cloud document as the sole log; do not maintain two lists. If the connector is unavailable, report that limitation.

## Everyday prompts

| Prompt | Result |
|---|---|
| `catch up` | Read the log, queue and role handoffs; resume the next pending step. |
| `evaluate <link>` | Verify the posting, research the company, assess fit and save all eight evaluation columns. |
| `evaluate` + pasted report | Deduplicate and recheck every role from a manually copied job-search report. |
| `apply <role>` | Discuss the role and evidence, propose minimal resume changes, then prepare approved materials and the form for review. |
| `outreach <person/company>` | Research a contact and draft a short, grounded message. |
| `deep research <company>` | Save current sourced company research independently of applying. |
| `log I submitted <role> today` | Record your confirmed submission and update the matching checklist item. |

## Optional resume PDFs

The dashboard needs no additional packages. For deterministic resume HTML/PDF generation only:

```sh
cd career-ops
npm install
npx playwright install chromium
```

The included renderer and monochrome template come from the locally upgraded CareerOps core. Proprietary fonts are not bundled; the template uses locally available Calibri/Carlito/Arial fallbacks. Rendering on another machine may wrap differently, so the actual PDF page count is checked each time.

After the assistant builds an **approved** editable payload, from the package root:

```sh
node tools/validate-resume.mjs Application/Company--Role/resume.json
node career-ops/build-cv-html.mjs Application/Company--Role/resume.json Application/Company--Role/resume.html career-ops/templates/cv-template.html
```

Then from `career-ops/`:

```sh
node generate-pdf.mjs ../Application/Company--Role/resume.html ../Application/Company--Role/resume.pdf --format=letter --max-pages=1 --strict-pages
```

`examples/resume-shape.json` documents the payload shape with placeholders. It is intentionally rejected by validation until real evidence replaces them. The validator checks basic structure and placeholders; the assistant checks facts and approval. A failed page check may leave a draft PDF on disk: it is **not approved for use**. Show fit options and obtain approval before cutting content or changing layout. Preserve JSON alongside every approved PDF. See `career-ops/modes/apply.md`.

## Backup and restore

**Download backup** exports all job/contact records and history, including personal notes. It does not contain your CV, reports, handoffs or resume artifacts. Back up the complete folder for a full recovery.

To restore records: stop the server, preserve the current `data/jobs.json`, then replace it with your chosen JSON backup and restart. `data/jobs.json.bak` holds only the previous save. Do not edit JSON while the server is running. Do not run two servers against the same data file.

## Included and deliberately small

One local Node server, one dashboard, JSON records, Markdown research/logs, and an optional PDF renderer. No hosted service, accounts, Docker, database, background agent runner, automatic search schedule, email integration or automatic submissions. There is no older dashboard event-store/XLSX synchronization layer. Excel export is replaced by a portable JSON backup.

Core server tests run with `npm test`. `npm run check` verifies the clean starter package. The shell launcher is for macOS; the `.cmd` launcher is for Windows; `npm start` is the general entry point. Windows/Linux launch behavior needs verification on those operating systems.

## Sharing

Share this repository link or a fresh **Code → Download ZIP** download. After use, your working folder contains personal data. Do **not** upload or zip your personalized working folder for others. The included `.gitignore` reduces accidental commits but does not protect starter files already tracked by Git, including the profile, CV, settings and empty records. Use a downloaded ZIP for your personal workspace, and keep the repository checkout clean. See `NOTICE.md` for provenance and license boundaries.
