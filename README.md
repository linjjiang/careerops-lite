# CareerOps Lite

A simple job-search dashboard with AI help for research, applications and outreach. Keep your jobs, notes, resume drafts and next steps in one local folder.

Built with selected components from [Career-Ops](https://github.com/career-ops-hq/career-ops), by Santiago Fernández de Valderrama.

## What you get

- **A clear job queue:** Pursue, Maybe and Skip, with your chosen priorities separate from AI suggestions.
- **Help preparing applications:** company research, fit assessments and resume changes for you to approve.
- **A place to pick up where you left off:** saved notes, outreach progress, a daily checklist and a next step for each role.

You choose priorities, approve edits, submit applications and send messages yourself.

## Quick start

1. **Download and unzip** this repository using **Code → Download ZIP**. Install **Node.js 22 or newer** if needed.
2. **Start the dashboard.** Open a terminal in the extracted folder and run:

   ```sh
   npm start
   ```

   Open **http://127.0.0.1:4321**. Keep the terminal running. No `npm install` is needed for the dashboard.
3. **Set up your profile.** Open the same folder in an AI coding assistant that can read and edit local files and research the web. Provide your resume and say:

   > Read AGENTS.md and help me set up CareerOps from my resume.

The dashboard runs on its own. Research and writing use your chosen assistant and its account.

## Everyday use

Type these prompts in your AI assistant:

| Prompt | What you get |
|---|---|
| `evaluate <job link>` | A checked posting, company research and a fit recommendation saved to the dashboard. |
| `apply <role>` | A discussion of fit, proposed resume edits, then approved materials and application preparation. |
| `outreach <person/company>` | Contact research and a message draft. |
| `catch up` | A short recap and the next step to work on. |
| `log I submitted <role> today` | Your confirmed submission recorded and checklist updated. |
| `deep research <company>` | A saved company brief with sources. |

Start with `evaluate <job link>`, choose which roles to pursue, then use `apply <role>`. Return with `catch up` next time. You can also paste a job-search report after `evaluate`.

For resume PDFs, settings and backup instructions, see the [setup guide](docs/setup.md).

## How it differs from Career-Ops

[Career-Ops](https://github.com/career-ops-hq/career-ops) is a broader toolkit with job-board scanning, scoring, application help and interview preparation.

Lite keeps a smaller scope: a simple local dashboard, six everyday workflows and an optional resume PDF renderer. It adds a user-controlled queue, research before resume edits, and saved next steps. It does not bundle the full upstream toolkit, scanner or update system.

## Acknowledgments

Thank you to **Santiago Fernández de Valderrama and the Career-Ops contributors** for the original project. Lite adapts selected resume-rendering components and a template, and pairs them with a custom dashboard and rewritten workflow guides. This is an independent adaptation, not an official Career-Ops release.

The original [MIT license](career-ops/LICENSE) is included for the upstream components. See [NOTICE.md](NOTICE.md) for attribution and license boundaries.

## Sharing and backups

Share the repository or a fresh ZIP download. Keep your personalized folder private; Git ignore rules do not protect files already tracked by Git. Back up the whole folder to preserve your records and materials.
