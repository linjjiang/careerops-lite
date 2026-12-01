# Setup reference

Start with the [quick start](../README.md#quick-start). All paths below are relative to the package folder.

## Personalize

- `career-ops/cv.md`: factual work and education evidence. No sample accomplishments are supplied.
- `career-ops/modes/_profile.md`: targets, interests, constraints, geography, authorization and availability.
- `career-ops/modes/_custom.md`: language, workflow and writing preferences.
- `career-ops/cv/preferences.md`: approved resume families and formatting choices.
- `settings.json`: port, IANA time zone, and optional external to-do log URL. Blank time zone uses the computer's zone. Restart after editing.

`log/todo.md` is the single daily checklist by default. The dashboard's **To-do log** displays it; edit it with your assistant or text editor. To use your own cloud document instead, set `workLogUrl` in settings and have your assistant read/edit that document with its connector. Once configured, keep the cloud document as the sole log; do not maintain two lists. If the connector is unavailable, report that limitation.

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

## Checks

Run `npm test` for the server and workflow tests. Run `npm run check` on a clean starter before sharing. See [verification notes](verification.md) for tested platforms and known limits.
