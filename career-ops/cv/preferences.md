# Approved resume library

No approved baseline exists yet. Establish one from the recipient's factual resume and explicit wording approval. Then save each role-family baseline as `<family>.approved.json` here, with the approval date and provenance documented in this file.

For tailoring, compare the nearest approved baseline with one adjacent family if available. Prefer reordered evidence, competencies and skills to rewrites. Show exact proposed changes; do not render unapproved wording. A job keyword is not evidence of a skill.

Default layout: one page, monochrome. Summary should give background, contribution and broad role/domain direction. Experience describes scope; projects explain concrete work and demonstrated impact. Avoid duplicating a project badge in its bullet. Years only in dates; avoid dashes as prose punctuation. Do not invent quantified results.

The included renderer maps project `tech` to a URL, not a stack label; use `badge` for a short supported outcome. Experience has `company`, `role`, `dates`, `bullets`. Education uses `title`, `org`, `year`; for the supplied template end the title in a comma. `sections` controls displayed titles. `omitted_sections` removes unused sections. The factual CV's section order must agree with rendered headings.

These are starter format preferences, not immutable rules for every recipient. User-approved changes belong here and in modes/_custom.md. Always verify the final rendered PDF; font availability changes wrapping.

Candidate identity and contact data live under `candidate`, including name, email, phone and optional link objects. Skills use `category` and `items`. See the supplied shape file.
