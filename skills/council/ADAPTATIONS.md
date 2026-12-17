# Upstream and local adjustments

Adopted the `council` skill from Theo Browne's tstack (`t3dotgg/tstack`).
[SOURCE.toml](SOURCE.toml) records the exact upstream baseline and maps the
complete upstream skill tree (`SKILL.md`). The shared
[tstack license](../../licenses/t3dotgg-tstack.txt) covers this skill. There
are no upstream scripts, assets, or supporting references.

Preserved the whole workflow: fix known issues before review, three read-only
delegates from different providers, checking results as they arrive, scored
rounds, the PR-description results table, and the rule against scope creep.
Preserved model invocation and the upstream description, which triggers only
on "council".

## Local adjustments

- Default council members are the latest models in three named families:
  Claude Opus, GPT Sol, and Gemini Neon. Upstream gives "Gemini Pro" as an
  example, which matches several orchestrator models in T3 Code and none that
  accept a reasoning-effort setting. The skill excludes orchestrators so Neon
  resolves to the Gemini model, which accepts an effort level. The example
  results table uses the same names.
- Default reasoning effort is medium instead of upstream's high, to reduce
  cost and latency per round. The user can still ask for another level.

The rest of `SKILL.md` matches the upstream baseline.

## Update to b4260d8

Upstream rewrote the skill shorter. Took the new text and reapplied both local
adjustments. Changes taken from upstream:

- `council N` sets the target score for each round.
- Files stay unedited until every delegate finishes the round.
- Review that grows the PR meaningfully stops and checks with the user.
- Results are always reported in the thread, and the table goes in the PR
  description when a PR is open.

Upstream also dropped some guidance. Each loss is accepted, not restored
locally:

- The T3 Code tool names (`orchestrator_capabilities`, `delegate_task`). The
  harness's own delegation guidance covers model selection.
- The rule to report an unreachable provider instead of substituting another.
- Non-blocking delegates whose late results do not get a score.

## Validation

Compared `SKILL.md` with the upstream file at the baseline to confirm only the
member and effort changes differ. Checked the source record, license, and
catalog entry with `npm test`. Live council runs were not exercised. Running a
council needs access to models from three providers.
