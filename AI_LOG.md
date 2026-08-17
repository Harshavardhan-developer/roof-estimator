# AI Log

**Tools used:** Claude (Anthropic), used throughout for scaffolding the
Express API, the Mongoose schemas, the React estimator wizard, and the
owner panel UI, plus drafting these markdown files.

**What AI was used for:**
- Generating the initial project structure and boilerplate (Express app
  setup, Mongoose models, Vite/Tailwind config) so time could go into the
  parts specific to this brief — the calculation/validation engine and
  the config-versioning approach.
- Drafting the dynamic form renderer and owner panel components against
  the config shape defined in the seed data.
- First-draft copy for README/DECISIONS/AI_LOG, which I then edited.

**A specific instance where AI output was wrong or weak, and what I did
about it:**
[Fill this in honestly from your own session — e.g., a spot where the
generated calculation logic didn't validate the `pitch.medium.multiplier`
string ("1.12") before doing arithmetic with it, or where an early draft
of the owner panel let you save a config with an empty `questions` array
and no server-side check, or a case where AI-suggested code trusted a
`config_version` sent from the browser instead of re-fetching the active
config server-side. Describe what you noticed, why it mattered, and the
exact fix you made.]

**Parts I wrote or substantially reworked myself:**
[Be specific and honest here — e.g. "I rewrote the validation error
messages," "I changed the config-versioning approach from in-place edits
to append-only versions after realizing in-place edits couldn't safely
support rollback," "I restructured the estimator wizard's step logic,"
etc. This section is what the live interview will probe hardest, so make
sure every line here is something you can explain and reproduce without
the AI in the room.]

---
*This file is a starting template. Rewrite the two bracketed sections above
with what actually happened in your own build session — a generic or
templated AI_LOG.md is easy for an interviewer to spot, and the brief
explicitly scores honesty here.*
