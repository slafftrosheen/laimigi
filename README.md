# Laimīgi bērni

A multilingual family learning portal for the Daugavpils centre: one adult account, several child heroes, a shared learning world, and a separate workspace for educators.

**Learning foundation 0.2.0.** This repository contains a working SvelteKit application and its Supabase migrations. It does not create a hosted Supabase project or a Vercel deployment merely by being cloned.

## Stack

- **SvelteKit 3 / Svelte 5 / TypeScript** for the application, server-rendered pages and protected actions.
- **Supabase** for adult authentication, PostgreSQL, family data, role enforcement and row-level security.
- **Vercel** Node.js 24 runtime through the official SvelteKit adapter.
- **OpenRouter and OpenAI API** server integrations, configured by root admin inside the application.
- **Vitest, PGlite and Playwright** for security, SQL policy and browser checks.

## What works in this base

At [Sky Harbour](https://laimigi.vercel.app/atlas#sky-harbour), match balloons to cargo or build a gear train. Each round is saved independently. Check the six medals for your age band, including the Golden oak for completing all six map stations and the Winged cup for earning the other five medals.

At [Firefly Pond](https://laimigi.vercel.app/atlas#firefly-pond), guide a firefly along a number line or program a repeating lantern pattern. Solve all three puzzles in a game to earn its stamp for that age band. The paw button gives your companion a high five. Ask your companion to inspect the puzzle for a clue.

At [River Ranger Camp](https://laimigi.vercel.app/atlas#ranger-camp), children take three field assignments along the Daugava. They follow a trail, select equipment at each stop and bring their findings back to camp. Earning all three patches in an age band unlocks the Otter Guide rank. Guests keep their patches in the browser and signed-in heroes sync theirs across devices.

In the [Daugava Mail Run](https://laimigi.vercel.app/atlas#mail-run), children program a courier boat to collect letters and deliver them to five river posts. Each age band has its own charts. At Orchard Post the mooring line collects mail from floating pontoons. At Star Post players use a star chart to record sightings for the observatory. Post stamps unlock equipment, and each shortest delivery earns a Kingfisher seal.

| Area              | Included                                                                                                                       |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Public UI         | Illustrated Daugavpils discovery atlas, six playable field stations and LV/RU/EN language switching. Latvian is the default.   |
| Adult access      | Email/password signup, login/logout, email confirmation callbacks, password recovery.                                          |
| Families          | Create and edit heroes with nicknames, age leagues, emblems and learning languages; password-protected return from child mode. |
| Learning          | Reading, choice and reflection steps; ordered progress, resume, revision checks, one-time XP and personal achievements.        |
| Educators         | Visual activity authoring, preview, duplication, editing and publishing; teachers manage their own lessons.                    |
| Roles             | Parent, teacher, admin and root admin; explicit first-root bootstrap; root-only role changes.                                  |
| AI administration | Add/replace/remove encrypted provider keys, select models, enable/disable, token/request limits and connection tests.          |
| Staff AI          | Text draft generation through a chosen enabled provider; output remains a draft for human review.                              |
| Engineering       | Versioned SQL migration, local configuration, CI, lockfile, deployment guide and documented boundaries.                        |

The public `/atlas` and the signed-in hero world share six expeditions and two story quests. The field guide at `/platform` previews the activities for each age band. A public link such as `/atlas?place=observatory&age=10-12` opens that challenge directly. A hero uses the age and learning language on their profile.

- [Light the river beacon](https://laimigi.vercel.app/atlas?trail=beacon#river-beacon) connects the observatory, workshop and meeting tree to a mirror puzzle inside the lighthouse.
- [Wake the moon garden](https://laimigi.vercel.app/atlas?trail=moon-garden#moon-garden) takes explorers through the botanical garden, library and House of Knowledge. In the greenhouse, children plan a seed cart’s route through the planting beds.

Restoring both landmarks opens [the night crossing](https://laimigi.vercel.app/atlas?place=ferry#night-crossing). The ferry carries moonflowers from the greenhouse to the lighthouse. Ages 4–6 navigate by pictures, ages 7–9 plan island deliveries within an oil allowance, and ages 10–12 also time their passage through signal-controlled channels. Each age band earns its own entry in the ferry log. The crossing unlocks [the Signal Workshop](https://laimigi.vercel.app/atlas?place=signal#signal-workshop) for that band. Its six blueprints per age band progress from visual matching to logic clues, and a completed signal earns a local Signal Maker mark. A completed signal opens the [River Archive](https://laimigi.vercel.app/atlas?place=archive#river-archive). Explorers restore torn maps by matching shapes, rotating pieces, and fitting them to a sheet with fixed landmarks. The expedition log shows all five chapters and resumes the next activity for the selected age band.

Filing a map opens the [River Survey](https://laimigi.vercel.app/atlas#river-survey) for that age band. Each age band has three wildlife surveys. Explorers count animals, compare counts across visits, or choose the records that establish a fair comparison. Signed-in heroes can finish a survey on one device and open the next case on another. Guests keep progress in their current browser.

One station stamp at any age counts toward its story. The field journal also records which age-band challenge the explorer completed at each station. Earlier stamps still unlock both stories, and earn an age mark when the explorer plays that band. Guest stamps stay in the current browser. Signed-in heroes sync their earned atlas marks across devices, including marks from earlier versions of the same browser. The family dashboard reports atlas progress for each hero’s age band. Unfinished Signal Workshop and River Archive boards resume on the device where they were started. Published lesson progress and XP use a separate ledger.

Live classrooms, video storage, subscriptions/payments, staff invitations and editorial translation linking are **not implemented** in this release. Nothing charges a family or automatically publishes generated content.

The [digital brandbook](docs/brandbook-digital.md) records the river adventure identity, asset sources and game UI conventions.

On the family dashboard, each hero’s atlas shows Ranger Camp patches, post stamps, Kingfisher seals and filed surveys for their current age group. In the studio, staff can filter materials by publication status, language, age group and learning place. Filtered results have shareable URLs and show 20 materials per page. Teachers see their own work, while curriculum admins and root admins see materials from all authors.

[Lesson coverage](https://laimigi.vercel.app/studio/coverage) shows draft and publication counts for all nine language and age combinations. Select a count to open the corresponding list, or use the plus sign to open a new lesson with the language and age already selected. Only saving the form creates a draft.

## Local development

Use Node.js 24 and npm:

```bash
npm ci
cp .env.example .env.local
npm run dev
```

The public UI works with an empty environment. Authentication and private routes stay unavailable until Supabase is configured. There is no demo login or production authorization bypass.

To enable the data-backed app, follow [deployment setup](docs/deployment.md). All cloud account identifiers, credentials and model choices belong to your own deployment.

## Checks

```bash
npm run verify
npx playwright install chromium
npm run test:e2e
```

`verify` runs TypeScript/Svelte checks, formatting/lint, server unit tests, foundation/learning/child-session PostgreSQL tests and the production Vercel build. `npm run test:http` exercises the server workflows without launching a browser. The SQL suite executes the actual migration in PGlite with minimal Supabase Auth stubs. Browser tests use a separate test-only HTTP service; they do not contact real AI or Supabase accounts.

## Documentation

- [Club information, contact sources and website artwork](docs/club-information.md)

- [Deployment and first root admin](docs/deployment.md)
- [Database schema, RLS and RPCs](docs/database.md)
- [Application flows and architecture](docs/architecture.md)
- [Interactive lessons and child mode](docs/learning-journey.md)
- [STEM lesson templates and tutor review guide](docs/stem-lessons.md)
- [Security boundaries and remaining work](SECURITY.md)

## AI credential handling

After signing in as root admin, open `/admin/ai`. Enter an OpenRouter or OpenAI API key, choose a model ID available to that key, save, and run the connection test. A connection test makes a small billable provider request and counts toward the configured request limit.

The setting is an **OpenAI API credential**, not a ChatGPT website session token. No browser session token or subscription-login mechanism is accepted here. Credentials are encrypted with AES-256-GCM and stored outside the exposed database schema. They are not returned to clients. The server's encryption master key and Supabase service credential stay in deployment environment settings.
