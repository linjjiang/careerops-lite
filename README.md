# CareerOps Lite

A local job application toolkit to use with **Claude Code, Codex, or another AI assistant**. It helps you decide which jobs to apply for, prepare applications, and manage progress in a simple dashboard.

It does **not** search for jobs on its own. Find jobs through LinkedIn, job alerts, or a scheduled AI search, then paste the links or report into your assistant for review.

## What it helps with

1. **Evaluate jobs — `evaluate <job link>`**
   Compare the role with your background and interests: what the job does, requirements, your strengths and gaps, practical constraints, and why it might suit you. Get a structured evaluation with sources and a **Pursue / Maybe / Skip** recommendation. Paste several links or a report to evaluate them together.

2. **Prepare applications — `apply <role>`**
   Discuss fit, tailor your resume and application answers, then fill in the application with your assistant's browser tools where supported. You approve the edits, review the form, and submit it yourself.

3. **Prepare outreach — `outreach <person/company>`**
   Research contacts, draft messages, and track follow-ups. You send the messages.

4. **Keep track — `catch up` and `log`**
   The dashboard holds your jobs, priorities, notes and application status. A local to-do list holds your tasks. Use `catch up` to see where you left off and what to do next; use `log` to record progress, for example: `log I submitted <role> today`.

For more company research, use `deep research <company>`.

## Get started

1. Download this repo using **Code → Download ZIP** and unzip it. You need **Node.js 22+**.
2. Open a terminal in that folder and run:

   ```sh
   npm start
   ```

   Open **http://127.0.0.1:4321**. Keep the terminal running. No package installation is needed for the dashboard.
3. Open the same folder in Claude Code or Codex, provide your resume, and say:

   > Read AGENTS.md and help me set up CareerOps from my resume.

Type the workflow commands in your AI assistant. It needs access to local files and web research; form filling also needs browser tools. The dashboard itself does not run AI.

[Setup guide](docs/setup.md): resume PDFs, settings, to-do lists and backups.

## Based on Career-Ops

Thanks to **Santiago Fernández de Valderrama and the [Career-Ops](https://github.com/career-ops-hq/career-ops) contributors**. Lite uses selected resume-rendering components and an adapted template, with a custom dashboard and rewritten workflows focused on applications. It leaves out the broader platform and job scanner. This is an independent adaptation. [What changed](NOTICE.md).

## License

Original additions: [Apache 2.0](LICENSE). Adapted Career-Ops components: [MIT](career-ops/LICENSE). Preserve the applicable licenses and attribution, and mark changes to Apache-licensed files. See [NOTICE](NOTICE) for details.
