# Vinklubben

A mobile-friendly site for four wine-club members to share wine experiences and tastings, follow the trip plan, and guess wine prices while traveling together.

## Current status

The React and TypeScript prototype stores trip data in Supabase for sharing between devices. Member selection remains local to each browser. Profiles use separate photos for member selection and in-app avatars; members can upload replacements on their profile page after `supabase/member_photo_storage.sql` is applied. The home page features the shared group photo. See [project status](docs/WorkingDocs/PROJECT_INFO.md) for the connection and access model.

## Run the prototype

Create a local `.env.local` containing `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` for the configured project. Restart Vite after changing these variables. Install dependencies and start the development server:

```sh
npm install
npm run dev
```

Create a production build with `npm run build`.

## Project documentation

- [Product direction](docs/WorkingDocs/design.md) records confirmed goals and open decisions.
- [Project status](docs/WorkingDocs/PROJECT_INFO.md) records repository facts confirmed from this checkout.
- [Documentation workflow](docs/WorkingDocs/documentation-workflow.md) assigns document ownership and update rules.
- [Vinklubben project router](skills/vinklubben-project/SKILL.md) routes project work.
