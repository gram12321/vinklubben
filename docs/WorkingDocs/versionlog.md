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

The earlier history was backfilled through 0.0012; the committed 0.00014 documentation update was added afterward. No Git tags were present at review, so these labels are commit labels rather than verified public releases.

## Version 0.00014 — Documentation boundaries and status refresh
**Date:** 2026-12-03 | **Commit(s):** c0bfb0f515ce009437c29006e7409ee9996547e9 | **Diff:** 12 files, +378/-144 lines

### Summary
- Reconciled the project guides and status docs with the current app and its anonymous shared-data model.
- Defined document ownership and evidence rules, restored version-log instructions, and backfilled earlier versioned commits.

### Changes
- AGENTS.md, readme.md, skills/vinklubben-project/SKILL.md, and the documentation-maintenance skill — aligned agent entry points and project model.
- docs/WorkingDocs/design.md, PROJECT_INFO.md, CONTEXT.md, documentation-workflow.md, cleanup-review-prompt.md, and versionlog.md — separated product decisions, implementation facts, vocabulary, and committed history.
- docs/Vinklub_Aarhus_4-6_december_2026.md and docs/Personlig_vinprofil.md — clarified that these are time-bound or personal references, not app authority.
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