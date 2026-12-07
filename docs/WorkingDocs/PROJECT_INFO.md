# Project Information

This page records current repository and implementation facts from the checkout. Product direction belongs in [design.md](design.md), and document ownership is defined in the [documentation workflow](documentation-workflow.md). This is an inventory, not a test log.

## Current application

Vinklubben is the app name; the app is intended for public use. The initial group has the stable ID `vinklubben` and the display name Vinklubben LKGS. The project is a Vite application using React and TypeScript. Its main navigation opens Forside, Event, Vin, Kælder, and Stillingen; the Vin page is titled Smagte vine. A camera action starts a wine entry. The user menu opens Vinprofiler and Person og billeder and allows switching groups. The app loads and saves events, activities, wines, guesses, tastings, cellar records, and wine profiles through Supabase.

The identity flow lets a visitor choose or create a person, then choose a group, create one, or join a listed group. Person, group, and membership records use stable IDs; a person can join multiple groups, and group names need not be unique. The Person og billeder view can edit the selected person's display name. The selected person ID is stored in browser localStorage; group selection is made on each visit. The app has no login, authentication, or access control. Person selection and group membership do not verify identity or restrict access. The database and Storage policies allow anonymous public access through the public client key; anyone with the configured project URL and public key can read and change shared data. There are no invitations, roles, or private member boundary, and edits are not queued offline.

Wine facts, member guesses, and tastings are separate records. Wines may be attached to a group, event, or activity. A blind marker displays known facts in a Facit column and the selected person's guess separately; known facts are visible, and the detail view can show everyone's contributions. It does not implement a timed reveal. Wine deletion uses a dedicated Supabase function and compares the expected wine data before deleting it and its guesses and tastings. Event deletion checks group membership and the expected event before deleting its activities, event wines, guesses, and tastings. Cellar entries remain; the optional link to a deleted wine is cleared. Shared record writes compare the previous record to reject stale edits.

## Current scoring behavior

The source of truth for these formulas is [scoring.ts](../../src/scores/scoring.ts). Current behavior is:

- Type, country, region, and producer award fixed pools of 1, 3, 5, and 10 points, split among correct guesses; no minimum guess count applies.
- Grape facts award 5 points shared among correct single-grape or blend answers. Single-grape answers are reduced by extra wrong grapes; multi-grape answers award 3 points for the first correct grape plus 1 per additional correct grape, divided by 1 plus the number of wrong grapes. Extra grapes alongside a correct blend are scored separately.
- NV awards 3 points split among correct answers.
- Vintage, oak, and price use placement plus distance points, capped at 10. At least two valid guesses are required; all exact guesses earn 5 points each. Otherwise, each answer earns one placement point per farther answer plus the furthest error minus its own error. Price requires a positive fact price and scales the distance component by 10 divided by that price.
- General wine ratings from tastings use the submitted average, placement and distance scoring capped at 10, then multiplied by 4 (maximum 40); unanimous exact ratings from at least two members award 20 each.
- Characteristic guesses are compared with their submitted average. Two or more identical guesses earn 5 points each; otherwise, at least three guesses are required for placement and distance points.
- A tasting-note selection earns +1 for each selecting member if at least two members choose it and they make up at least one third of submitted tastings. When at least three tastings exist, a note selected by less than one third gives -1 to each selector. Note selection is separate from optional intensity: two or more identical intensity ratings earn 5 points each; otherwise, at least three ratings are required for placement and distance points against their average.
- Point-giving activities use places 1–4 with awards of 10, 5, 3, and 1. Tied members share the points for the occupied places; the next rank advances past the tie.

These are descriptions of the current code. Confirmed product scoring direction belongs in [design.md](design.md).

## Data and setup

Database changes use ordered SQL files under [supabase/migrations](../../supabase/migrations/). The baseline migration verifies that the group-scoped tables and group_id exist. The next migration normalizes profile and cellar data and installs record-link checks; another removes stale cellar-to-wine links and clears a link when its wine is deleted. The latest migration renames the original group's display name to Vinklubben LKGS. The presence of these files does not establish which migrations have been applied to a remote project. Check that project's Supabase migration history before applying changes.

Profile display names are stored only in `vinklubben_people.name`. A database trigger validates that record members and event/activity/wine relationships refer to the same group, and prevents deleting a parent record while dependent records remain. The cellar keeps its own wine facts; its optional link to a tasted wine is cleared if that wine is deleted.

The browser reads VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY from .env.local. Restart Vite after changing them. Do not place a service-role key or other server secret in a VITE_ variable; browser code must use only the public key.

Choose one bootstrap path for the database:

- For an empty database, run [schema.sql](../../supabase/schema.sql).
- For an existing pre-group single-club database, run the one-time [person and group migration](../../supabase/person_groups_migration.sql) instead. It converts the existing records to stable person IDs and scopes them to Vinklubben LKGS. It aborts on unknown members, conflicting records, or legacy Jonathan photos without matching Kong C photos. Review and back up shared records and photos before applying it.
- For a database that is already group-enabled, do not rerun either bootstrap script. If it predates event deletion, first confirm that the function is missing, then use [event_deletion.sql](../../supabase/event_deletion.sql).

Apply [member photo SQL](../../supabase/member_photo_storage.sql) to enable uploaded profile photos. After the chosen setup, track the ordered migration files through Supabase's migration workflow. The baseline checks that the setup created the required group-scoped tables. Do not rerun setup or person/group migration scripts on an initialized database. These scripts document setup; they do not prove that a remote database has been updated.

The app uses separate round 1 identification photos and round 2 in-app avatars. Default member portraits and the group photo are build assets under src/assets/. Member-uploaded photos use the public member-profiles Storage bucket. Apply [member_photo_storage.sql](../../supabase/member_photo_storage.sql) to the configured Supabase project before expecting photo uploads to persist across devices. The SQL limits uploads to paths for existing person IDs and two photo purposes, a 5 MB file size, and image MIME types. This follows the anonymous public access model.

The app requires a network connection to load and save shared data. It refreshes the directory and selected group's records every 10 seconds. Local storage keeps only the selected person ID; records are stored in Supabase. Group selection is made on each visit.

## Repository map

| Area | Purpose |
|---|---|
| [src/App.tsx](../../src/App.tsx) | App state, page selection, shared-data loading and user actions. |
| [src/shared](../../src/shared/) | Person, group, membership, wine, event, activity, tasting, cellar, and profile types; catalogs and person-name lookup. |
| [src/data/sharedTrip.ts](../../src/data/sharedTrip.ts) | Supabase reads and record save/delete operations. |
| [src/events](../../src/events/) | Event and activity forms and event presentation. |
| [src/wines](../../src/wines/) | Wine forms, contextual grape picker, list, facts, guesses, and tastings. |
| [src/scores](../../src/scores/) | Point calculations and standings presentation. |
| [Radar visualization](../../src/ui/Radar.tsx) | Shared radar chart for wine tastings and member taste profiles. |
| [src/cellar](../../src/cellar/) | Shared cellar forms and grouped inventory presentation. |
| [src/profiles](../../src/profiles/) | Member profiles and separate profile photo purposes. |
| [src/home](../../src/home/) | Home page and shared site images. |
| [src/ui](../../src/ui/) | Navigation, identity selection, avatars, and small shared controls. |
| [supabase](../../supabase/) | Database bootstrap, one-time person/group migration, event deletion, Storage setup, and ordered SQL migrations. |
| [WorkingDocs](.) | Product direction, current facts, terms, and documentation workflow. |

Exact record shapes and behavior belong to the TypeScript source and SQL, not duplicated tables in this inventory.

## Commands

The commands below are defined in the checked-in [package.json](../../package.json):

| Command | Purpose |
|---|---|
| npm install | Install project dependencies. |
| npm run dev | Start the Vite development server. |
| npm run build | Run TypeScript checking and create a Vite production build. |
| npm run preview | Preview the production build locally. |

The project does not define a test script in package.json. Do not describe a build or test as run unless it was actually run.
