# Provenance

CareerOps Lite is a curated sharing package: the simple job-search-manager dashboard plus a focused edition of the locally upgraded CareerOps workflow.

The selected CareerOps renderer components (`build-cv-html.mjs`, `cv-sections-core.mjs`, `generate-pdf.mjs`, `theme-style.mjs`) derive from [Career-Ops](https://github.com/career-ops-hq/career-ops) by Santiago Fernández de Valderrama and its contributors. Its original MIT license is preserved at `career-ops/LICENSE`. The HTML template is the locally customized monochrome variant; proprietary font files are omitted. The workflow documents are rewritten for a new recipient rather than copied from a personal profile.

## What CareerOps Lite changes

- **Custom dashboard:** a local Node server, a browser dashboard and JSON storage for jobs, contacts, notes and confirmed stages. AI recommendations stay separate from the user's priorities and queue order.
- **Rewritten workflow guides:** six entry points for research, evaluation, applications, outreach, daily logging and resuming work. They require factual candidate evidence, approval of resume edits and user confirmation of submissions or messages.
- **Adapted resume template:** monochrome styling, system-font fallbacks and generic placeholders. No proprietary font files or personal resume content are bundled.
- **Renderer integration:** package-contained PDF output paths, support for the sibling Application folder, and a patched, pinned YAML dependency. The upstream rendering and section-processing components remain credited above.
- **Smaller distribution:** excludes the full upstream scanner, platform, plugin collection and update system. Includes clean starter data, launchers, setup instructions and focused tests.

These describe this adaptation, not features claimed to be absent from Career-Ops. Git history records subsequent changes.

## Status and licensing

This package is not an official upstream release and does not include the full Career-Ops platform or its update mechanism. No claim is made that the recipient authored the upstream software.

Copyright 2026 Linjing Jiang. Original CareerOps Lite additions are licensed under [Apache License 2.0](LICENSE). The five adapted upstream files listed in [NOTICE](NOTICE), including the resume template, remain under the preserved [Career-Ops MIT license](career-ops/LICENSE). Separately installed dependencies retain their own licenses.

When redistributing the Apache-licensed work, include its license and applicable attribution notices, and mark files you modify with prominent change notices, as required by Apache 2.0 section 4. Preserve the MIT copyright and permission notice when redistributing the MIT components. These requirements preserve attribution without implying endorsement by either project.
