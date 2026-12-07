# Vinklubben Version Log

## Maintenance rules

This file is a concise history of meaningful Vinklubben changes that exist in Git. It is not a task log, a list of uncommitted work, or proof that a feature was released publicly.

### Evidence

- Add or revise entries only after the relevant commits exist. Do not log the current working tree.
- Review the actual patch for every commit included. Use Git history and patch inspection; a commit subject alone is not evidence of behavior.
- Confirm behavior claims against changed source, SQL, or documentation. Keep entries factual and proportional to the change.
- Record meaningful features, product-visible changes, scoring/data behavior, architecture changes, substantial fixes, and major documentation changes. Skip routine formatting or small maintenance unless it is part of a larger change.
- Group commits only when they form one coherent change. List every full commit hash and date. Give aggregate text-line statistics for grouped commits, and do not count a merge patch twice when its feature commits are already listed.
- Use the exact version label from the relevant commit subject when one exists. A subject label is not a Git tag or proof of a public release. State a release only when a release/tag is verified.
- Keep newest entries first. Include changed paths and why they matter; mark added or removed files when that is material.
- Do not create a commit, tag, or release as part of updating this file.

### Entry format

Use this compact structure:

    ## Version <label> — <short title>
    **Date:** YYYY-MM-DD or YYYY-MM-DD to YYYY-MM-DD | **Commit(s):** full hashes | **Diff:** files and line totals

    ### Summary
    - What changed and its user or project effect.

    ### Changes
    - path/to/file — concrete behavior or ownership change.

    ### Notes
    - Only material limits, data implications, or merge accounting.

Keep a short single-commit entry to a few lines. Omit empty Notes sections.

---

Entries are based on reviewed commits and patches. Version labels reproduce commit-subject labels; they are not public release claims or Git tags.

## Version 0.00022 — Profile and person pages with shared charts
**Date:** 2026-12-07 | **Commit(s):** 21ab748b092bf34eb70ebf5a2f72011e9ff51ae4 (2026-12-07) | **Diff:** 11 files, +152/-147 lines

### Summary
- Renamed the event and standings pages and updated the home links and navigation labels to match.
- Organized member wine profiles into sections and extracted a shared radar visualization for profiles and tastings.

### Changes
- src/events/EventPage.tsx and src/scores/StandingsPage.tsx — replaced the older page module names.
- src/profiles/Profiles.tsx — organize profile content into about, preferences, taste profiles, and stories.
- src/home/HomePage.tsx and src/ui/Navigation.tsx — update destinations to the renamed event and standings pages.
- src/ui/Radar.tsx and src/wines/WineSheet.tsx — shared radar chart implementation between wine and profile views.
- AGENTS.md — added language and naming guidance for code and user-facing text.

## Version 0.00021 — Event deletion and navigation cleanup
**Date:** 2026-12-07 | **Commit(s):** 8b95e51203b5beedd25471e4241991375a4d648f (2026-12-07) | **Diff:** 10 files, +88/-17 lines

### Summary
- Added guarded event deletion that removes the event's activities, wines, guesses, and tastings while retaining cellar entries.
- Put group switching and person/profile links in the user menu and made past-event activity cards start collapsed.

### Changes
- src/data/sharedTrip.ts and src/events/PlanPage.tsx — call the event-delete operation and expose the action.
- supabase/event_deletion.sql, supabase/schema.sql, and supabase/person_groups_migration.sql — define the guarded deletion function for new and existing setups.
- src/ui/Navigation.tsx and docs/WorkingDocs/PROJECT_INFO.md — update navigation and explain the SQL setup.

### Notes
- Integrated by merge commit 3159d195870520a3ed5485458900165111f4cbb8; the merge is not counted again in patch totals.

## Version 0.00020 — People, groups, and group-level wines
**Date:** 2026-12-07 | **Commit(s):** 1a3434a4def00592ee48cdef1ca93356757f7909 (2026-12-07), 337cd999c4330a76905fad8da1297c0b1f07c0be (2026-12-07) | **Diff:** 26 files, +705/-217 lines

### Summary
- Replaced the fixed four-name selector with stable person, group, and membership records. People can create groups, join listed groups, and belong to multiple groups.
- Added group-level wines and normalized profile/cellar data with ordered migration files and record-link checks.

### Changes
- src/shared/types.ts, src/shared/people.tsx, src/ui/Identity.tsx, src/profiles/Profiles.tsx, and src/data/sharedTrip.ts — represent people and groups by stable IDs and support person/group selection and editing.
- src/App.tsx — load records for the selected group; group membership does not create authentication or private access.
- src/wines/Forms.tsx and src/wines/WinesPage.tsx — allow wines to be associated with the group, an event, or an activity.
- supabase/schema.sql, supabase/person_groups_migration.sql, and supabase/migrations/ — create the group-scoped schema, migrate the original single-club records, normalize profile/cellar fields, and validate record relationships.
- docs/WorkingDocs/PROJECT_INFO.md — document the people/group model and SQL migration path.

### Notes
- Commit 337cd999c4330a76905fad8da1297c0b1f07c0be has no version label in its subject and is grouped here because it completes the people/group data model. Merge commit ecb7abc2b84ac854d7c34f900e000884f1ee67dd is not counted in patch totals.

## Version 0.00019 — Form input and tasting-score refinements
**Date:** 2026-12-07 | **Commit(s):** 6b2f97da1cfec1e231ea33ad31e4009430122b12 (2026-12-07) | **Diff:** 8 files, +75/-29 lines

### Summary
- Made tasting-note presence independent from its optional intensity rating and separated note-agreement points from intensity points.
- Added automatic saving while members adjust their six characteristic guesses and refined wine form controls.

### Changes
- src/shared/types.ts, src/wines/Forms.tsx, and src/wines/WineSheet.tsx — store a selected note without requiring an intensity and display the updated form state.
- src/scores/scoring.ts — award note selection and intensity separately, including the under-one-third penalty.
- docs/WorkingDocs/design.md — distinguish note selection from the optional intensity rating.

## Version 0.00018 — Rename Jonathan to Kong C
**Date:** 2026-12-07 | **Commit(s):** a3050f473fa5a9715c4fb8bae4bffb39676dceb4 (2026-12-07) | **Diff:** 11 files, +31/-20 lines

### Summary
- Changed the member's displayed name and profile image keys from Jonathan to Kong C.
- Updated score text and photo-storage policies to use the new name and asset paths.

### Changes
- src/shared/catalog.ts, src/profiles/memberPhotos.ts, src/scores/scoring.ts, and profile assets — update member labels and images.
- supabase/schema.sql and supabase/member_photo_storage.sql — update member validation and photo paths.
- docs/WorkingDocs/design.md — update the original member name and record the person/group model.

### Notes
- Binary image renames are excluded from the text-line totals.

## Version 0.00017a — Wine-sheet grape guess fix
**Date:** 2026-12-04 | **Commit(s):** 44bf3472865622a3e047c914754c5b5b320efba3 (2026-12-04) | **Diff:** 2 files, +9/-3 lines

### Summary
- Kept a member's saved grape guess visible in the blind-wine facts view when the grape fact was already known, and adjusted its styling.

### Changes
- src/wines/WineSheet.tsx and src/css/app.css — display and style the saved grape guess beside the known fact.

## Version 0.00017 — Unified scoring and contextual grape picker
**Date:** 2026-12-04 | **Commit(s):** 2bfe9beb3c00bbb953ac9ea3bb6c64991c884c60 (2026-12-04) | **Diff:** 12 files, +305/-60 lines

### Summary
- Applied placement-plus-distance scoring across comparable numeric categories, including price, and kept the unanimous exact-match award consistent.
- Added common grape blends and a picker that prioritizes grape and blend suggestions by country, region, and wine type.

### Changes
- src/scores/scoring.ts — score fixed fact pools, grape answers, and numeric distance categories with explanations for individual awards.
- src/wines/wineCatalog.ts and src/wines/GrapePicker.tsx — add blend presets, contextual suggestions, and editable grape entry.
- src/wines/WineFields.tsx, src/wines/Forms.tsx, and src/wines/WineSheet.tsx — use the grape picker for wine facts and guesses.
- docs/WorkingDocs/design.md — record the updated grape answers and scoring principles.

### Notes
- Integrated by merge commit d5933ccf5cffe95bbeab05119ec5b4ac843c9ef2; the merge is not counted again in patch totals.

## Version 0.00016 — One characteristic rating source
**Date:** 2026-12-04 | **Commit(s):** b40f9df34b61dcd1720d340cde46f2e22b2a7754 (2026-12-04) | **Diff:** 7 files, +39/-23 lines

### Summary
- Removed the duplicate characteristic rating from tastings. Members now enter their six characteristic assessments once under their guesses, and those values also supply the chart averages.

### Changes
- src/shared/types.ts and src/wines/Forms.tsx — remove tasting-level characteristic fields and use the single assessment input.
- src/wines/WineSheet.tsx and src/scores/scoring.ts — use the same submitted values for chart overlays and characteristic scoring.
- docs/WorkingDocs/design.md — document that characteristic assessments are entered once.

### Notes
- Integrated by merge commit d55c8703fb30057314427f6ac76cf059acfb0acf; the merge is not counted again in patch totals.

## Version 0.00014a — Clarify the cleanup-review prompt
**Date:** 2026-12-03 | **Commit(s):** bb94caad3d3522657133e4026a6452ceba31dd82 (2026-12-03) | **Diff:** 2 files, +13/-2 lines

### Summary
- Replaced the cleanup prompt's placeholder scope with the requested scope and linked the code-cleanup skill.

### Changes
- docs/WorkingDocs/cleanup-review-prompt.md and docs/WorkingDocs/versionlog.md — make the cleanup prompt directly usable and explain the history backfill.

## Version 0.00015 — Camera shortcut for wine entry
**Date:** 2026-12-03 | **Commit(s):** f08e495e52202744c7d71dc3ce3f809eb0d221b6 (2026-12-03) | **Diff:** 4 files, +11/-6 lines

### Summary
- Added a camera action to the bottom navigation that opens a new wine form with the captured photo.

### Changes
- src/ui/Navigation.tsx and src/App.tsx — connect camera capture to wine creation.
- src/wines/Forms.tsx and src/css/app.css — load the selected image into the new-wine form.

## Version 0.00014 — Documentation boundaries and status refresh
**Date:** 2026-12-03 | **Commit(s):** c0bfb0f515ce009437c29006e7409ee9996547e9 | **Diff:** 12 files, +378/-144 lines

### Summary
- Reconciled the project guides and status docs with the current app and its anonymous shared-data model.
- Defined document ownership and evidence rules, restored version-log instructions, and backfilled earlier versioned commits.

### Changes
- AGENTS.md, readme.md, skills/vinklubben-project/SKILL.md, and the documentation-maintenance skill — aligned agent entry points and project model.
- docs/WorkingDocs/design.md, PROJECT_INFO.md, CONTEXT.md, documentation-workflow.md, cleanup-review-prompt.md, and versionlog.md — separated product decisions, implementation facts, vocabulary, and committed history.
- docs/Vinklub_Aarhus_4-6_december_2026.md and docs/Personlig_vinprofil.md — clarified that these are time-bound or personal references, not app authority.

## Version 0.00013 — Add wine type to member guesses
**Date:** 2026-12-03 | **Commit(s):** ab7f56e064137edbf8b2cbf98fb18af08b6c6d6a (2026-12-03) | **Diff:** 4 files, +7/-6 lines

### Summary
- Added wine type as a member guess and included correct type guesses in scoring.

### Changes
- src/shared/types.ts and src/scores/scoring.ts — add the optional wine-type guess and score it as Type.
- src/wines/WineSheet.tsx and src/wines/Forms.tsx — let members enter type guesses for blind wines and clarify the characteristic section labels.

## Version 0.0012 — Compact plan display
**Date:** 2026-12-03 | **Commit(s):** a303ee432fd53636a2e66898ee1c7e3a52667c69 | **Diff:** 2 files, +3/-3 lines

### Summary
- Reduced the plan header's vertical space and tightened its event metadata and event-choice layout.

### Changes
- src/events/PlanPage.tsx and src/css/app.css — compact event heading and plan spacing.

## Version 0.0011 — Plan page redesign
**Date:** 2026-12-03 | **Commit(s):** d03789986a96f9ef9a874738219523ea3774c456 | **Diff:** 2 files, +6/-4 lines

### Summary
- Reworked the plan page heading and event selection layout.

### Changes
- src/events/PlanPage.tsx and src/css/app.css — adjusted the plan page structure and responsive styling.

## Version 0.0010 — Point-giving activities
**Date:** 2026-12-03 | **Commit(s):** a319c1556a097114a6c33b85bfeb7949bfe61b8f | **Diff:** 7 files, +94/-5 lines

### Summary
- Added a point-giving option to activities and included member placements in the standings.

### Changes
- src/events/EventForms.tsx and src/events/PlanPage.tsx — edit activity point status and placements and show results.
- src/scores/scoring.ts and src/shared/types.ts — calculate and represent the 10/5/3/1 place awards, including ties.

### Notes
- Integrated by merge commit 0b8ef9d1c281adae5d4c8ea3c40b66fea2feddcd; the merge is not counted again in the patch totals.

## Version 0.0009 — Wine sheet and form refinements
**Date:** 2026-12-03 | **Commit(s):** bd907d375f8dd8da3d187d1171a62284a6afb658 | **Diff:** 9 files, +51/-38 lines

### Summary
- Refined wine details, fact and guess presentation, and related form controls.

### Changes
- src/wines/WineSheet.tsx, src/wines/Forms.tsx, src/wines/WineFields.tsx, and wine-list styling — adjusted the wine sheet and entry flow.

## Version 0.00081 — Expanded wine catalog
**Date:** 2026-12-03 | **Commit(s):** 93e37b0df0ab2cd95fa1171af5cc20df8f52f649 | **Diff:** 4 files, +35/-25 lines

### Summary
- Expanded the wine suggestions used in the wine fields and wine sheet.

### Changes
- src/shared/catalog.ts, src/wines/Forms.tsx, src/wines/WineSheet.tsx, and src/css/app.css — updated catalog choices and their presentation.

## Version 0.0008 — Grouped tasting-note catalog
**Date:** 2026-12-03 | **Commit(s):** 323b789522e4c98f8ea4f63d522a09d8538f874d | **Diff:** 6 files, +98/-12 lines

### Summary
- Organized tasting notes into colored groups and used the groups in profile and wine presentation.

### Changes
- src/shared/catalog.ts, src/profiles/Profiles.tsx, src/wines/WineSheet.tsx, and related styles — added grouped note choices and family-based visual cues.

## Version 0.0007 — Wine deletion
**Date:** 2026-12-03 | **Commit(s):** cb966af370a16a31c3029d940a7221af387da922 | **Diff:** 7 files, +61/-8 lines

### Summary
- Added wine deletion with a stale-record check and removal of the wine's related guesses and tastings.

### Changes
- src/data/sharedTrip.ts and src/wines/Forms.tsx — call the delete operation and expose the delete action.
- supabase/schema.sql — define the guarded delete function and its record cleanup.

## Versions 0.0005–0.00061 — Profiles, wine forms, cellar, and standings
**Date:** 2026-11-30 to 2026-12-01 | **Commit(s):** dbea82740142ed18eaa10d596c63d1e88d91a5ff, 6a3a1b254075a178fdd8b5e5724b005b93a22fc7, 6e46d9908cb1b5c7919de59fed47a9a1dd4a0443, 417fcc4f1b610b10972b6dffee5cf149ac191363, 1e9402f69aa47daf8c138d65084383c3c7397566 | **Diff:** 5 commits, +502/-160 lines

### Summary
- Added editable member taste profiles and named taste charts, then refined profile editing.
- Added contextual wine-field suggestions and expanded the grape catalog.
- Improved cellar location and sublocation entry and grouped cellar inventory by location.
- Updated standings presentation and scoring details.

### Changes
- src/profiles/Profiles.tsx and profile defaults — edit member profiles and named taste charts.
- src/wines/WineFields.tsx and src/wines/wineCatalog.ts — provide contextual fields and grape suggestions.
- src/cellar/CellarForm.tsx and src/cellar/CellarPage.tsx — support and group locations and shelves.
- src/scores/scoring.ts and src/scores/ScoresPage.tsx — refine award calculation and show a point overview.

### Notes
- Merge commits fb465d7ad3df1fdb3959fc301a9afa28f5c8349a and 9aab5746f981979247e9f8aec7edb3065d267c60 integrate the listed feature commits; their changes are not counted twice.

## Version 0.0004 — Member photos, profiles, events, and cellar
**Date:** 2026-11-30 | **Commit(s):** 4bb573d9d6743b9fac28a0d1b72e0adf1814c20c | **Diff:** 41 files, +453/-115 text lines

### Summary
- Separated member-identification photos from in-app avatars and added the shared photo-upload setup.
- Reorganized the prototype into event, cellar, profile, wine, and shared-data areas.

### Changes
- src/profiles/memberPhotos.ts, src/profiles/Profiles.tsx, src/events, src/cellar, and src/data/sharedTrip.ts — introduced feature-oriented UI and data modules.
- supabase/member_photo_storage.sql — set up the public member photo bucket and fixed-path policies.

### Notes
- Git's line totals exclude the binary photo assets added in this commit.

## Version 0.0003 — Shared types and scoring module
**Date:** 2026-11-29 | **Commit(s):** 3685c33124b820228a1419ea16b998f572a9aa3d | **Diff:** 24 files, +314/-243 lines

### Summary
- Consolidated shared domain types and moved scoring into a separate module.
- Reorganized shared defaults, catalogs, and styles and aligned the Supabase record schema with the new model.

### Changes
- src/types.ts, src/scoring.ts, src/sharedTrip.ts, and supabase/schema.sql — separated reusable types and scoring behavior from the app shell.

## Version 0.0002 — First shared trip prototype
**Date:** 2026-11-29 | **Commit(s):** cc520dedcf8ee0ab716a0c4c92645ebc362ac907 | **Diff:** 51 files, +1,115/-60 text lines

### Summary
- Added the first React trip experience with shared Supabase records, an event itinerary, wine sheets, guesses, tastings, scores, and member profiles.
- Added profile and group photo assets and the initial product and repository documentation.

### Changes
- src/App.tsx, src/sharedTrip.ts, src/domain.ts, src/Profiles.tsx, src/WineSheet.tsx, and supabase/schema.sql — created the initial shared app flow and persisted records.
- docs/WorkingDocs/design.md, docs/WorkingDocs/PROJECT_INFO.md, docs/Personlig_vinprofil.md, and docs/Vinklub_Aarhus_4-6_december_2026.md — recorded product direction, implementation context, and dated personal/trip references.

### Notes
- Git's text-line totals exclude the added binary image files.

## Version 0.00011 — React and TypeScript scaffold
**Date:** 2026-11-29 | **Commit(s):** a983914ab84160746c056443c2919843f869c39c | **Diff:** 12 files, +1,473/-5 lines

### Summary
- Added the Vite, React, and TypeScript application scaffold and its initial browser entry point.

### Changes
- package.json, package-lock.json, vite.config.ts, src/main.tsx, and src/App.tsx — configured dependencies, build tooling, and the first app shell.

## Version 0.0001 — Agent workflow and project reset
**Date:** 2026-11-29 | **Commit(s):** 8065618b1aaef1994dbf16a296b841ede6e6e815 | **Diff:** 85 files, +3,013/-0 lines

### Summary
- Established the Vinklubben-specific agent workflow and project documentation structure.
- Added the project router and local skills for documentation, cleanup, and implementation guidance.

### Changes
- AGENTS.md, CLAUDE.md, readme.md, docs/WorkingDocs, and skills/ — created the initial project rules, document owners, and skill set.
