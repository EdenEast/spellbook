# Upstream and local adjustments

Adopted the `council` skill from Theo Browne's tstack (`t3dotgg/tstack`).
[SOURCE.toml](SOURCE.toml) records the exact upstream baseline and maps the
complete upstream skill tree (`SKILL.md`). The shared
[tstack license](../../licenses/t3dotgg-tstack.txt) covers this skill. There
are no upstream scripts, assets, or supporting references.

Preserved the whole workflow: fix known issues before review, one high-effort
flagship delegate from each of three providers, read-only review, acting on
results as they arrive, per-round scores out of 10, the PR-description results
table, and the rule against scope creep from repeated reviews. Preserved model
invocation and the upstream description, which triggers only on "council".

## Local adjustments

- Default council members are the latest models in three named families:
  Claude Opus, GPT Sol, and Gemini Neon. Upstream gave "Gemini Pro" as an
  example, which matches several orchestrator models in T3 Code and none that
  accept a reasoning-effort setting. The skill now excludes orchestrators so
  Neon resolves to the Gemini model, which accepts an effort level. The example
  results table uses the same names.
- Default reasoning effort is medium instead of upstream's high, to reduce
  cost and latency per round. The user can still ask for another level.

The rest of `SKILL.md` matches the upstream baseline. It already names T3 Code
tools (`orchestrator_capabilities`, `delegate_task`) and falls back to the
harness's own subagent tools elsewhere, so it needs no harness-specific edits.

## Validation

Compared `SKILL.md` with the pinned upstream file to confirm only the member
and effort changes differ, and checked the source
record, license, and catalog entry with `npm test`. Live council runs were not
exercised. Running a council needs access to models from three providers; in
Codex, Claude Code, or Pi without that access, the skill reports the gap
instead of substituting models.
