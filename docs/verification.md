# Release verification

Prepared 2026-12-01. This is a starter package, not an export of a personal workspace.

- 14 automated tests passed on macOS, including a fresh temporary install, URL deduplication, sourced evaluation saves, user-choice preservation, queue reordering, stale-write rejection, submission/contact confirmation, historical dates, backup export, and restart persistence.
- Dashboard uses only Node built-ins; no package installation is required to run it.
- Clean-starter checks passed: empty jobs, contacts and history, unconfigured candidate profile, blank log destination/timezone, no private runtime folders or symlinks.
- All shipped text was scanned for the source owner's personal identifiers, project paths and cloud-page identifiers; none remained.
- Optional PDF rendering dependencies are pinned to the versions in the source installation. A fictional resume was rendered under the strict one-page gate, checked with a second PDF parser, and visually inspected. Empty optional sections are removed. The package output boundary supports Application/ while rejecting outside paths and escaping/dangling symlinks.
- Browser smoke test passed with disposable data: add a job, find the saved role, explicitly select Pursue, save notes, and trigger the short continuation prompt. The original private records and clean starter records were not used for this test.
- The previously missing host hook scripts now resolve through the installed version 3.29.3; the old hook path was checked directly and both PreToolUse and Stop returned exit 0 without errors. No hooks were disabled.
- Windows and Linux launchers/runtime behavior have not been tested on those operating systems.
- No live application records were changed; no external publishing or sending occurred.
