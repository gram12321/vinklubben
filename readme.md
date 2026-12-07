# Vinklubben

A phone-friendly trip site for the four original wine-club members to share wine experiences, follow trip plans, taste wine, and keep a friendly score.

## Current prototype

The React and TypeScript app supports additional people and multiple groups. In the selected group, people share events, activities, group-level and event wines, guesses, tastings, a cellar, and member wine profiles. People can create groups or join a listed group.

The main navigation opens Forside, Event, Vin, Kælder, and Stillingen; the Vin page is titled Smagte vine. The camera action starts a wine entry. The user menu links to Vinprofiler and Person og billeder and lets a person switch groups.

The app has no login or access control. Member selection is local to each browser and is not authentication. Anyone with the public Supabase project details can read and change shared records. See [current project facts](docs/WorkingDocs/PROJECT_INFO.md) and [product decisions](docs/WorkingDocs/design.md) before changing this model.

Profile photos can be replaced in the app after [member_photo_storage.sql](supabase/member_photo_storage.sql) has been applied to the configured project. Do not expose server-only credentials in browser variables.

## Run locally

Create .env.local with VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY, then install dependencies and start Vite:

    npm install
    npm run dev

Create a production build with npm run build. Preview it locally with npm run preview. The current scripts and data setup are documented in [PROJECT_INFO.md](docs/WorkingDocs/PROJECT_INFO.md).

## Project documents

- [Agent rules](AGENTS.md) define the project authority and workflow.
- [Product direction](docs/WorkingDocs/design.md) records confirmed direction and open product choices.
- [Project information](docs/WorkingDocs/PROJECT_INFO.md) records current code, data, access, and command facts.
- [Shared context](docs/WorkingDocs/CONTEXT.md) defines agreed terms.
- [Documentation workflow](docs/WorkingDocs/documentation-workflow.md) assigns each document a boundary and update rules.
- [Version history](docs/WorkingDocs/versionlog.md) records meaningful committed changes.
- [Aarhus trip planning](docs/Vinklub_Aarhus_4-6_december_2026.md) is a dated planning snapshot, not live app data.
- [Personal wine profile](docs/Personlig_vinprofil.md) is a personal reference, not product or implementation authority.
- [Vinklubben project router](skills/vinklubben-project/SKILL.md) routes repository tasks.
