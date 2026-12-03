# Project Information

This page records current repository and implementation facts from the checkout. Product direction belongs in [design.md](design.md), and document ownership is defined in the [documentation workflow](documentation-workflow.md). This is an inventory, not a test log.

## Current application

The project is a Vite application using React and TypeScript. The browser app provides home, trip plan, wine, scores, cellar, and profile views. It loads and saves shared events, activities, wines, guesses, tastings, cellar records, and member profiles through Supabase.

Member selection is stored in browser localStorage. It is not authentication. The database and Storage policies allow anonymous public access through the public client key; anyone who has the configured project URL and public key can read or change shared trip data. The app has no private member boundary and does not queue edits offline.

Wine guesses and tastings are stored separately from wine facts. Wine deletion uses a dedicated Supabase function and checks the expected wine data before deleting the wine and its related records. Shared record writes compare the previous record to reject stale edits.

## Current scoring behavior

The source of truth for these formulas is [scoring.ts](../../src/scores/scoring.ts). Current behavior is:

- For grape, country, region, producer, vintage, and oak months, at least two members must provide a non-empty guess. Correct guesses share (number of guesses - 1) / number of correct guesses points.
- For price, at least two valid numeric guesses are required. The closest guess or tied closest guesses share (number of valid guesses - 1) / number of closest guesses points.
- Characteristic guesses are scored against the average of submitted tasting ratings for that characteristic, using exact numeric equality and the same formula as text guesses.
- A member receives one point for a tasting note when at least two other members have selected that note. Note intensity does not affect these points.
- Point-giving activities use places 1–4 with awards of 10, 5, 3, and 1. Tied members share the points for the occupied places; the next rank advances past the tie.

These are descriptions of the current code, not a separate claim that every rule is final product policy. Product-level changes belong in [design.md](design.md).

## Data and setup

The browser reads VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY from .env.local. Restart Vite after changing them. Do not place a service-role key or other server secret in a VITE_ variable; browser code must use only the public key.

The current [schema.sql](../../supabase/schema.sql) defines the shared records table and write/delete functions. The current setup allows anonymous read and write access. It removes retired place records; it does not convert other old record data. Inspect the SQL before applying it to any project with data.

The app uses separate round 1 identification photos and round 2 in-app avatars. Default member portraits and the group photo are build assets under src/assets/. Member-uploaded photos use the public member-profiles Storage bucket. Apply [member_photo_storage.sql](../../supabase/member_photo_storage.sql) to the configured Supabase project before expecting photo uploads to persist across devices. The SQL limits uploads to the eight fixed member/purpose paths, a 5 MB file size, and image MIME types. This follows the anonymous public access model.

The app requires a network connection to load and save shared data. It refreshes shared records every 10 seconds. Local storage keeps only the selected member identity; trip records are stored in Supabase.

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