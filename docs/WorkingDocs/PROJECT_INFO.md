# Project Information

This page inventories the current checkout. Product direction belongs in [design.md](design.md), and document ownership is defined in the [documentation workflow](documentation-workflow.md).

## Repository status

The repository contains a Vite React/TypeScript prototype. Source is in `src/`; Vite configuration is in `vite.config.ts`. Shared events, activities, wines (including images), guesses, tastings and cellar entries are stored in Supabase. Aarhus data is read from shared records; the app no longer seeds a hard-coded itinerary at startup. Gram's profile is display-only; the selected member is kept in browser localStorage.

The project uses `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` from `.env.local`. Restart Vite after changing them. The database setup is recorded in [schema.sql](../../supabase/schema.sql). It uses the publishable key and intentionally permits anonymous reads and writes: choosing a member is not authentication and anyone with the public API details can read or modify shared data. The access token remains server-side only and is not required by the app.

The app refreshes shared data every 10 seconds. It needs connectivity to load and save; edits are not queued offline. Writes reject stale versions of a record. Trip data is loaded from Supabase; only the selected member identity remains in browser localStorage.

## Event and cellar data

The shared record model supports multiple events, event-linked activities and wines, and club cellar entries. Records use the current event, activity, wine, guess, tasting, and cellar shapes directly. The SQL setup in [schema.sql](../../supabase/schema.sql) can create or update the current table constraint and save function; it deletes retired `place` records and does not convert other old record data. The browser still uses the publishable key and the existing anonymous shared-write policy.

## Verified commands

| Command | Purpose |
|---|---|
| `npm install` | Install project dependencies. |
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Type-check TypeScript and create a Vite production build. |
| `npm run preview` | Preview the production build locally. |
