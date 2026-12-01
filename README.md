# CareerOps Lite

**A local job application toolkit for use with AI assistants such as Claude Code or Codex.** A simple dashboard tracks progress; your assistant follows the included workflows for research, writing and application preparation.

**Bring your own job links.** Lite does not search job boards or discover jobs on its own. Use LinkedIn, job alerts or a separate scheduled AI job search to find opportunities, then bring them here to evaluate, apply and track progress.

Built with selected components from [Career-Ops](https://github.com/career-ops-hq/career-ops), by Santiago Fernández de Valderrama.

## What problems does it solve?

1. **Which jobs are worth pursuing?** `evaluate` compares a role with your background, interests and constraints. A structured review covers the job's business purpose, posting date, responsibilities and methods, required and preferred qualifications, your strengths and gaps, personal fit, and a reasoned **Pursue / Maybe / Skip** recommendation. Assessments include company research and sources. You decide what to pursue.

2. **How do I turn a job link into a prepared application?** Start with `evaluate <job link>`, then `apply <role>`. Your assistant discusses fit, proposes focused resume edits, prepares approved materials and application answers, and can fill the application form when browser tools and the site allow it. Otherwise, it provides answers and manual steps. **You review and submit.**

3. **Who should I contact, and what should I say?** `outreach <person/company>` helps research contacts and draft relevant messages. Keep contact notes, drafts and confirmed progress in the dashboard's Outreach tab. **You send the messages.**

4. **Where did I stop, and what should I do next?** The dashboard keeps job status, notes, priorities and each role's next step. The local checklist, `log/todo.md`, holds daily to-dos. `catch up` reads both plus saved role notes to help you resume; `log` records progress and updates the matching tasks.

## Quick start

1. **Download and unzip** with **Code → Download ZIP**. Install **Node.js 22 or newer** if needed.
2. **Start the dashboard.** Open a terminal in the extracted folder and run:

   ```sh
   npm start
   ```

   Open **http://127.0.0.1:4321** and keep the terminal running. No `npm install` is needed for the dashboard.
3. **Open the same folder in your AI assistant.** It needs local file access and web research tools; browser tools enable form filling. Provide your resume and say:

   > Read AGENTS.md and help me set up CareerOps from my resume.

The dashboard needs no AI API key. Type the prompts below in your assistant, which uses its own account and tools.

## Everyday prompts

| Prompt | Use it to… |
|---|---|
| `evaluate <job link>` | Assess fit and save the recommendation. |
| `evaluate` + several links or a report | Review jobs in bulk, remove duplicates and rank them by fit. |
| `apply <role>` | Tailor approved materials and prepare or fill the application. |
| `outreach <person/company>` | Research a contact and draft a message. |
| `catch up` | Resume from your saved next step. |
| `log I submitted <role> today` | Record the submission and update your checklist. |
| `deep research <company>` | Get a sourced company brief. |

**Suggested routine:** find jobs through LinkedIn or a separate scheduled search → paste the links or report after `evaluate` → choose roles to pursue → use `apply` or `outreach` → return with `catch up`. Bulk evaluation saves recommendations; it does not apply to jobs automatically.

See the [setup guide](docs/setup.md) for resume PDFs, settings, backups and using an external checklist instead of the local one.

## How it differs from Career-Ops

[Career-Ops](https://github.com/career-ops-hq/career-ops) is a broader toolkit with job-board scanning, scoring, application help and interview preparation.

Lite focuses on applying to jobs you provide: a simple local dashboard, six workflows and optional resume PDFs. It does not bundle the upstream scanner, full platform or update system.

## Acknowledgments

Thank you to **Santiago Fernández de Valderrama and the Career-Ops contributors** for the original project. Lite adapts selected resume-rendering components and a template, and pairs them with a custom dashboard and rewritten workflow guides. This is an independent adaptation, not an official Career-Ops release.

## License

Original Lite additions use [Apache 2.0](LICENSE). The adapted Career-Ops components retain their [MIT license](career-ops/LICENSE). Keep the applicable licenses and attribution when sharing; mark your changes to Apache-licensed files. See [NOTICE](NOTICE) for scope and [NOTICE.md](NOTICE.md) for what Lite changed.
