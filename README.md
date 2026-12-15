# Role Trail

[Live demo](https://www.roletrail.io/demo) · [Sample portfolio](https://www.roletrail.io/p/demo) · [Private workspace](https://www.roletrail.io/app) · [Privacy Policy](https://www.roletrail.io/privacy) · [Terms of Use](https://www.roletrail.io/terms) · [Contact](https://www.roletrail.io/contact)

A job search workspace, an interactive demo with fictional data and a portfolio that employers can open without an account. Built with Next.js App Router, React, TypeScript and Supabase.

| Route          | What you can do                                                                                                             |
| -------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `/` or `/demo` | Explore sample jobs, bookmark roles, track an application, edit a résumé and preview a portfolio. Reset from the Demo menu. |
| `/app`         | Invited members aged 16 and up can sign in, manage their job search, search company boards, back up your data and publish a portfolio.                          |
| `/invite`      | Activate a private workspace with an invited email address and its one-time code. |
| `/contact`     | Submit a private request for access, correction, deletion, support or accessibility help. |
| `/p/demo`      | See a fictional employer-facing profile.                                                                                    |
| `/p/[slug]`    | Read the latest explicitly published snapshot.                                                                              |

## A short walkthrough

1. Search the demo for a role. Compare required skills with the profile under **Demo mode → Settings**. Each required match is worth two points and each preferred match one. No listed skills means no score.
2. Check the annual base minimum. A range of $90,000–$120,000 misses a $95,000 floor. Cash-only packages and ambiguous ranges stay unverified. Review the full posting before relying on automated extraction.
3. Create a résumé draft for the job. It starts with a copy of the latest master. Review, save a version, then export a DOCX. The exporter checks the document text, placeholders and the optional LinkedIn hyperlink. It cannot verify the truth of claims or contact ownership.
4. Track the role and record the date, follow-up and stage. Marking a role Applied requires confirmation. The app never applies for you. Changing the posting does not change an application outcome.
5. In a signed-in workspace, choose portfolio fields and projects, preview the result and publish. Save draft edits separately. Unpublish to remove the public record. Only publish information you intend anyone with internet access to see.

## Running locally

Use Node.js 24 and npm. The demo runs without credentials.

```sh
npm ci
npm run dev
```

Visit [localhost:3000](http://localhost:3000). The demo keeps edits in session storage for the current tab. Use fictional data in the demo. The sample portfolio is independent of demo edits.

### Connecting a private workspace

1. Create a Supabase project. Apply the SQL files in `supabase/migrations` in timestamp order to a fresh database. Supabase Auth and Storage must be available. Use the CLI migration history for existing installations.
2. Copy `.env.example` to `.env.local`. Set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` using the project's API settings. The app does not need a secret or service-role key.
3. Follow the [operator guide](docs/operations.md) to disable open registration, configure the [Supabase invitation email](supabase/templates/invite.html), and invite your team email. Supabase’s built-in email service restricts delivery to project team members. Configure custom SMTP before inviting others.
4. Restart the server. Accept your email invitation at `/invite` and sign in at `/app`. The server and database require a confirmed invitation and an agreement recorded when the member selects **Activate workspace**. The record identifies the eligibility rule and terms version without collecting a birth date or exact age. Existing installations should review account eligibility before applying the membership migration.
5. Under **Account → Settings**, set your salary floor, skills and Greenhouse or Ashby board tokens. The included starter tokens are editable. Run manual searches by title. Each search requests up to 15 results per board and reports partial failures. Review the results before saving and add required and preferred skills from the full description. No scheduled search, AI service or paid API is required.

### Privacy operations

Use the [operator guide](docs/operations.md) to review the private inbox, verify requests, handle account closure and update policy notices. The form stores requests in Supabase without sending email. Monitor it regularly.

### Data and deployment

- Private state lives in an owner-scoped JSON document in Postgres. Each write compares a revision number to prevent stale-device overwrites. Reload to fetch another device's changes. The 3.5 MB limit makes this a small personal workspace. Export portable backups from Settings. New backups use `roletrail/1`. Imports accept earlier backups, preview record counts and skip duplicates. Backups are plaintext and should stay offline.
- Server endpoints validate input, verify the authenticated user, require same-origin JSON mutations and access the database with the user's permissions. RLS isolates each owner's row and private Storage folder. Optional DOCX archives use a SHA-256 content hash under the user's ID. The data backup excludes binary archives and published snapshots.
- Publishing uses a field allowlist and a separate table. The public reader has no cookies or access to owner IDs. Portfolio URLs are public, including to anyone querying the public projection. Pages are dynamic and use no-store headers. Unpublishing cannot erase copies made by others.
- For Vercel use the Next.js preset and configure both variables only for Production. Without variables, deployments serve the fictional demo with private endpoints disabled. Use an isolated Supabase project if you need authenticated previews. Never put production credentials in PR workflows.
- The repository includes no personal tracking data. Keep local backups, screenshots, real documents and environment files outside source control.

## Checks

```sh
npm run check
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Tests cover salary thresholds, board parsing, deduplication, snapshot isolation, repeated imports, DOCX validation and RLS using PostgreSQL in PGlite. Browser checks cover the demo, navigation, document download, publication preview and unauthenticated requests. CI uses a local service fixture and no production credentials.
