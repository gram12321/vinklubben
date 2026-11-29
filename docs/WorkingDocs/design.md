# Product Direction

This document records confirmed direction and open questions. It does not specify unapproved behavior or claim implementation.

## Confirmed direction

- Build a site for four Vinklubben members to use on their phones while traveling together.
- Support the goals of sharing wine experiences and tastings, consulting the trip plan/agenda, and guessing wine prices.
- The intended technology is React and TypeScript. Tailwind CSS is optional.
- Supabase is a candidate database if the product needs shared persistence; no backend decision or setup has been made.

## Open product decisions

- How members reach the site and whether it needs a private link, sign-in, or another access model.
- Whether member identity is needed, and how entries are attributed to people.
- What data is stored, who can edit it, and how long it remains available.
- Whether the site must work without connectivity during the trip.
- The shape of tasting notes, itinerary editing, price-guess rounds, scoring, and reveal timing.
- Where the site will be hosted and whether it needs a custom domain.

Resolve only the decisions required for the next concrete feature. Do not treat optional tools or proposed flows as approved requirements.
