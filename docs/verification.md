# Release verification

Prepared 2026-12-01. This is a starter package, not an export of a personal workspace.

- 14 automated tests passed on macOS, including a fresh temporary install, URL deduplication, sourced evaluation saves, user-choice preservation, queue reordering, stale-write rejection, submission/contact confirmation, historical dates, backup export, and restart persistence.
- Dashboard uses only Node built-ins; no package installation is required to run it.
- Clean-starter checks passed: empty jobs, contacts and history, unconfigured candidate profile, blank log destination/timezone, no private runtime folders or symlinks.
- All shipped text was scanned for the source owner's personal identifiers, project paths and cloud-page identifiers; none remained.
- Optional PDF rendering dependencies are pinned to the versions in the source installation. A fictional resume was rendered under the strict one-page gate, checked with a second PDF parser, and visually inspected. Empty optional sections are removed. The package output boundary supports Application/ while rejecting outside paths and escaping/dangling symlinks.
- Browser smoke test passed with disposable data: add a job, find the saved role, explicitly select Pursue, save notes, and trigger the short continuation prompt. The original private records and clean starter records were not used for this test.
- Windows and Linux launchers/runtime behavior have not been tested on those operating systems.
- No live application records were changed. The clean starter was pushed to its own GitHub repository; no applications or outreach messages were sent.

## Public-release review — 2026-12-01

- The two initial commits and all 55 unique file blobs were scanned for source-owner identifiers, private paths, credentials and email addresses. Only the renderer's fictional `test@example.com` fixture matched in file contents. Commit author metadata was reviewed separately.
- Records, contact history and candidate profiles are empty placeholders in both initial commits. No private documents, font binaries, dependency folders or symlinks are tracked.
- The 14 automated tests and clean-starter checks passed again. Dashboard requests use loopback binding, Host checks, and origin/token checks for writes; file-serving routes restrict resolved paths to project Markdown/text files.
- The optional PDF dependency audit found [GHSA-2883-xcg3-v3hh](https://github.com/advisories/GHSA-2883-xcg3-v3hh) in js-yaml 4.3.1. It was updated to 4.3.2 and a lockfile added. A fresh npm audit reports zero known vulnerabilities; profile parsing, style injection and malformed/missing config checks pass with the patched dependency. Windows/Linux behavior remains untested.
- README links, upstream acknowledgment and the preserved Career-Ops MIT license were checked. The scope comparison describes Lite's emphasis without claiming those workflows are exclusive to Lite.

This is a focused release review, not an exhaustive security audit. Run the dashboard locally; the PDF renderer expects trusted, locally prepared HTML/templates. The selected AI assistant has its own data handling and permissions.
