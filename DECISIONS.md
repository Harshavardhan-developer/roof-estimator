# Decisions

## Stack
Express + MongoDB/Mongoose on the backend, React (Vite) + Tailwind on the
frontend. The brief's "modifiers and question options carry different
optional numeric fields" (rate_per_sqft, multiplier, tear_off_per_sqft)
maps cleanly onto a document store without a join table per option type,
and Mongoose gets a real API running fast within the time budget. A
relational schema (Postgres/Prisma) would work equally well here — this
was a speed/familiarity call, not a claim that Mongo is objectively
better for this domain.

## The calculation formula, in plain language
1. Take the roof area and multiply by the selected material's price per
   square foot, then add 10% on top for wasted material (`waste_factor`).
2. Add the cost of tearing off old layers: area × the selected layer
   option's tear-off rate (0 for a new build).
3. Multiply that subtotal by the pitch multiplier and the stories
   multiplier — steeper and taller roofs cost more to work on regardless
   of material.
4. Add a flat permit fee.
5. That's the "mid" estimate. The low and high numbers shown to the
   homeowner are that mid estimate minus/plus the configured spread
   (12% by default), so nobody quotes a single number Dale would be held
   to.

All rates, multipliers, and the three modifier values above are read from
the active config document at request time — none of them exist as
constants in the code.

## Config versioning instead of in-place edits
`PUT /api/admin/config` doesn't mutate the live config document — it
writes a brand-new one with `config_version` incremented, marks it
`is_active`, and deactivates the previous version. The public estimator
always reads whichever document `is_active` is true. This is what
satisfies "changes appear without a redeploy" and "editing prices can't
break the tool for a homeowner mid-flow": a homeowner mid-wizard is
holding config v3 in memory; when they submit, the server re-validates
and re-prices against whatever is active *at submit time* rather than
trusting a stale version number from the browser. It also means a bad
edit is one document swap away from being undone (not built here, but
the shape supports it — see "stretch" below).

## What I deliberately did not build
- **Config version history / rollback UI** — the data model supports it
  (old versions aren't deleted, just deactivated) but there's no UI to
  browse or restore them. Cut to protect the core flow.
- **CSV export, webhooks, owner-added new questions** — all listed as
  explicit stretch goals in the brief; not attempted until the required
  scope was solid.
- **Role permissions beyond "owner"** — Dale said Marcus needs the same
  access, not different access. One shared login is the right amount of
  complexity for two people who both need full edit rights.
- **Automated tests** — would be the first thing added with more time;
  skipped in favor of getting the two real surfaces correct by hand
  first.

## Seed data oddities and how I handled them
- `pitch.medium.multiplier` arrives as the **string** `"1.12"` while
  every other multiplier is a number. Silently trusting it would make
  `"1.12" * anything` coerce correctly in JS *some* of the time but not
  safely everywhere (e.g. string concatenation bugs if the value ever
  hits a template). I normalize every numeric field with `Number(...)`
  on the way into the calculator rather than assuming the config store
  is clean — the calculator treats config data as untrusted input, the
  same way it treats the homeowner's answers.
- The `ld_0917` seed lead (Bill Tanner) references `slate_natural` as a
  material and `chimney_count` / `gutter_replace` as answer keys — none
  of which exist in config v3. I import it as-is into the leads
  collection (Dale explicitly asked to see historical leads with what
  they answered), but I don't try to force it through today's
  calculator or reconcile it with the current question set. Treating
  each lead's `answers` as a free-form snapshot tied to whatever
  `config_version` was active when it was captured is what makes that
  safe — old leads don't need to match today's schema to be viewable.

## Questions I'd ask Dale before the real build
1. When you change a price, should it only apply to *new* estimates, or
   do you also want a way to see what an old lead *would* cost today?
2. Who besides you and Marcus should ever see the leads list — is there
   a step where a lead should be marked "contacted" or "closed"?
3. Is a phone-only lead (no email) actually enough for your follow-up
   process, or do you want email required?
4. Do you want a floor/ceiling so a price edit that's typo'd (a "0" that
   should've been $400) can't push a real customer's estimate to
   something absurd before anyone notices?

## What I'd do next with another week
Config version history with a one-click revert, CSV export, an
"is this lead contacted yet" status flag, and real tests around the
calculation and validation layer (the highest-value place for tests,
since a silent pricing bug is the most expensive kind of bug in this
system).

---
*Note: this draft was produced with AI assistance as a starting structure. Before submitting, replace/expand this with your own words and genuine reasoning — the interview will ask you to defend it live, so it needs to reflect decisions you actually understand and would make the same way again.*
