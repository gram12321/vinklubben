# Project Information

This page inventories the current checkout. Product direction belongs in [design.md](design.md), and document ownership is defined in the [documentation workflow](documentation-workflow.md).

## Repository status

The repository contains a Vite React/TypeScript prototype. Source is in `src/`; Vite configuration is in `vite.config.ts`. Shared events, activities, wines (including images), guesses, tastings, cellar entries and member profiles are stored in Supabase. Aarhus data is read from shared records; the app no longer seeds a hard-coded itinerary at startup. Member selection is kept in browser localStorage. The app uses separate round 1 identification photos and round 2 in-app avatars, with member-uploaded replacements stored in a public Supabase Storage bucket when the Storage SQL has been applied. The home page uses the shared group photo.

The project uses `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` from `.env.local`. Restart Vite after changing them. The database setup is recorded in [schema.sql](../../supabase/schema.sql). It uses the publishable key and intentionally permits anonymous reads and writes: choosing a member is not authentication and anyone with the public API details can read or modify shared data. The access token remains server-side only and is not required by the app.

The app refreshes shared data every 10 seconds. It needs connectivity to load and save; edits are not queued offline. Writes reject stale versions of a record. Trip data is loaded from Supabase; the selected member identity remains in browser localStorage. Profile uploads are stored in Supabase Storage as documented below.

## Member photos

The default member portraits and home-page group photo are optimized build assets under `src/assets/`. Profile uploads use fixed object paths in the public `member-profiles` Storage bucket, with a 5 MB limit and image MIME types. The idempotent [member_photo_storage.sql](../../supabase/member_photo_storage.sql) setup creates the bucket and limits anonymous upload/replace policies to the eight member photo paths. Apply that script to the configured Supabase project before expecting uploads to persist across devices. This follows the existing public anonymous model; member selection is not authentication.

## Event and cellar data

The shared record model supports multiple events, event-linked activities and wines, and club cellar entries. Records use the current event, activity, wine, guess, tasting, and cellar shapes directly. The SQL setup in [schema.sql](../../supabase/schema.sql) can create or update the current table constraint and save function; it deletes retired `place` records and does not convert other old record data. The browser still uses the publishable key and the existing anonymous shared-write policy.

## Member profiles

The profile page provides one editable profile for each of the four configured members. Profiles include background, wine preferences, interests, stories, and any number of named taste charts using the wine sheet's characteristic and tasting-note scales. Gram's profile text is prefilled as an editable example; members add their own wine types and preferred characteristics and flavours. Profile records use `kind = 'profile'` in [schema.sql](../../supabase/schema.sql). Apply the updated SQL setup to the configured Supabase project before profile edits can be saved there. Like other shared records, profile records use anonymous shared read/write access and member selection is not authentication.

## Verified commands

| Command | Purpose |
|---|---|
| `npm install` | Install project dependencies. |
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Type-check TypeScript and create a Vite production build. |
| `npm run preview` | Preview the production build locally. |
