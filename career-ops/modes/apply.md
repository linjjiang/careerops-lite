# Apply

`apply <role>` is explicit pursuit. Resolve its stable ID and original URL, preserve any existing queue position, and select pursue if needed. Read the evaluation, company brief, factual CV, user notes and handoff. If missing, evaluate first.

## Discuss before tailoring

Show the verified original link and discuss:
1. What the position actually does: problem, team, duties and methods.
2. Required/preferred qualifications and likely hiring evidence priorities, labeled as assessment.
3. Why this job matches the user's documented interests and practical constraints.
4. Why this candidate: supported evidence, transferable strengths, material gaps and the best defensible hiring argument.

Let the user respond before a new tailoring proposal. Save the checkpoint. On resumption, recap briefly and continue the first unresolved step; do not demand repeated approvals.

## One minimal proposal

Choose the nearest approved role-family baseline and an adjacent comparison if one exists. If this is the first resume, establish a factual baseline with the user. Present JD need → evidence → emphasis → exact wording/change. Favor competency/skills/order changes and approved wording reuse. Stable skill groups must reflect real evidence. AI-assisted coding is included only if true for this recipient. Keep the goal broad: role direction and application domain, not an employer-specific product or disease.

Obtain approval for the consolidated wording before editing/rendering. Never replace approved historical materials. Preserve source JSON, approval record, dates and the final PDF in the role folder. Use problem/action/demonstrated-impact bullets with only supported metrics and authorship.

## Render and prepare

Read cv/preferences.md and the PDF steps in the package-root docs/setup.md. Create an approved payload, validate it with tools/validate-resume.mjs, build HTML with the included template, then generate PDF with --max-pages=1 --strict-pages. No fonts are bundled. Check actual page count, inspect the PDF visually when tools are available, and verify contact details, links, all text and layout. Never claim a visual check without performing one.

If overflow occurs, report page count and concrete fit options; wait for approval before content cuts or layout changes. A failed render's draft PDF is not final. Never shrink fonts or ship two pages without an explicit preference change. Update the resume stage only after the internal artifact is complete.

Then prepare/fill the original application form with approved facts and artifacts, when browser tools are available. Otherwise save form answers and a precise manual checklist. Stop for missing facts, login, CAPTCHA or attestations as needed. Present filled answers/files for review. The user submits. Applied requires explicit submission confirmation.

Save `handoff.md` with stable ID/link, completed steps, approved decisions, artifact paths, unresolved questions and one next action. Save that action with `tools/job.mjs checkpoint`; do not let a resume-completion checkbox erase an unresolved form-review step.
