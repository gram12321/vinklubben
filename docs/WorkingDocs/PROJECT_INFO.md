# Project Information

This page records current repository and implementation facts from the checkout. Product direction belongs in [design.md](design.md), and document ownership is defined in the [documentation workflow](documentation-workflow.md). This is an inventory, not a test log.

## Current application

The project is a Vite application using React and TypeScript. The browser app provides home, trip plan, wine, scores, cellar, and profile views. It loads and saves shared events, activities, wines, guesses, tastings, cellar records, and member profiles through Supabase.

A person is selected in browser localStorage; groups are selected separately. People, groups, and memberships have stable IDs, and a person can change their shared display name and join multiple groups. Group names are not unique. Selection is not authentication. The database and Storage policies allow anonymous public access through the public client key; anyone who has the configured project URL and public key can read or change shared trip data. The app has no private member boundary and does not queue edits offline.

Wine guesses and tastings are stored separately from wine facts. Wine deletion uses a dedicated Supabase function and checks the expected wine data before deleting the wine and its related records. Event deletion checks group membership and the expected event before deleting its activities, wines, guesses, and tastings; cellar records remain. Shared record writes compare the previous record to reject stale edits.

## Current scoring behavior

The source of truth for these formulas is [scoring.ts](../../src/scores/scoring.ts). Current behavior is:

- Type, country, region, and producer award fixed pools of 1, 3, 5, and 10 points, split among correct guesses; no minimum guess count applies.
- Grape facts award 5 points shared among correct single-grape or blend answers. Single-grape answers are reduced by extra wrong grapes; multi-grape answers award 3 points for the first correct grape plus 1 per additional correct grape, divided by 1 plus the number of wrong grapes. Extra grapes alongside a correct blend are scored separately.
- NV awards 3 points split among correct answers.
- Vintage and oak guesses need at least two values. Price needs at least two numeric guesses and a positive fact price. All exact answers earn 5 points each. Otherwise, each gets 1 placement point per farther answer plus distance points (furthest error minus own error); the combined award is capped at 10. Price distance is scaled by 10 divided by the fact price.
- Characteristic guesses are compared with the average submitted value. At least three are required unless all submitted values match, in which case each receives 5 points.
- A selected tasting note earns 1 point when at least two members select it. Equal intensity across those members earns 5 additional points each; otherwise, at least three intensity ratings are required for capped placement and distance points against their average.
- Point-giving activities use places 1–4 with awards of 10, 5, 3, and 1. Tied members share the points for the occupied places; the next rank advances past the tie.

These are descriptions of the current code. Confirmed product scoring direction belongs in [design.md](design.md).

## Data and setup

Database changes now use ordered SQL files under [supabase/migrations](../../supabase/migrations/). The remote project had no recorded migrations before this transition; its current group-scoped schema is recorded as the baseline, followed by profile/cellar cleanup, record-link validation, and cleanup of stale cellar-to-wine links. For existing databases, apply future migrations through Supabase's migration workflow so each applied version is recorded. Do not rerun the one-time setup or person/group migration scripts on an initialized database.

Profile display names are stored only in `vinklubben_people.name`. A database trigger validates that record members and event/activity/wine relationships refer to the same group, and prevents deleting a parent record while dependent records remain. The cellar keeps its own wine facts; its optional link to a tasted wine is cleared if that wine is deleted.

The browser reads VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY from .env.local. Restart Vite after changing them. Do not place a service-role key or other server secret in a VITE_ variable; browser code must use only the public key.

Choose exactly one database setup path: for an empty database run [schema.sql](../../supabase/schema.sql); for an existing single-club installation run the one-time [person and group migration](../../supabase/person_groups_migration.sql) instead. Both define the group-scoped records, people, groups, memberships, and write/delete functions. For an existing group-enabled installation, run [event deletion SQL](../../supabase/event_deletion.sql) to add event deletion. Then run [member photo SQL](../../supabase/member_photo_storage.sql). The existing-data migration maps the original four members and moves shared records into Vinklubben in one transaction. It stops on unknown members, conflicting records, or old Jonathan photos without corresponding Kong C photos. Review and back up the shared data and photos before applying it. Neither script is evidence that the remote database has been updated.

After either setup path, apply the ordered files in [supabase/migrations](../../supabase/migrations/) through Supabase's migration system. This records the baseline and applies the current profile/cellar normalization and record-link checks. The baseline file assumes the chosen setup path has already created the group-scoped tables.

The app uses separate round 1 identification photos and round 2 in-app avatars. Default member portraits and the group photo are build assets under src/assets/. Member-uploaded photos use the public member-profiles Storage bucket. Apply [member_photo_storage.sql](../../supabase/member_photo_storage.sql) to the configured Supabase project before expecting photo uploads to persist across devices. The SQL limits uploads to paths for existing person IDs and two photo purposes, a 5 MB file size, and image MIME types. This follows the anonymous public access model.

The app requires a network connection to load and save shared data. It refreshes shared records every 10 seconds. Local storage keeps only the selected person ID; trip records are stored in Supabase. Group selection is made on each visit.

## Repository map

| Area | Purpose |
|---|---|
| [src/App.tsx](../../src/App.tsx) | App state, page selection, shared-data loading and user actions. |
| [src/shared](../../src/shared/) | Member, wine, event, activity, tasting, cellar, profile types and catalog data. |
| [src/data/sharedTrip.ts](../../src/data/sharedTrip.ts) | Supabase reads and record save/delete operations. |
| [src/events](../../src/events/) | Event and activity forms and trip-plan presentation. |
| [src/wines](../../src/wines/) | Wine forms, fields, list, facts, guesses, and tastings. |
| [src/scores](../../src/scores/) | Point calculations and standings presentation. |
| [src/cellar](../../src/cellar/) | Shared cellar forms and grouped inventory presentation. |
| [src/profiles](../../src/profiles/) | Member profiles and separate profile photo purposes. |
| [src/home](../../src/home/) | Home page and shared site images. |
| [src/ui](../../src/ui/) | Navigation, identity selection, avatars, and small shared controls. |
| [supabase](../../supabase/) | SQL setup for shared records and profile-photo storage. |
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
