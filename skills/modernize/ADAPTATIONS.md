# Upstream and local adjustments

Adopted the `modernize` skill from Theo Browne's tstack (`t3dotgg/tstack`).
[SOURCE.toml](SOURCE.toml) records the exact upstream baseline and maps
`SKILL.md`. The shared [tstack license](../../licenses/t3dotgg-tstack.txt)
covers this skill.

Preserved `SKILL.md` unchanged: the guardrails, the drift checks, the
MODERNIZE, REWORK, or CLOSE disposition, and the report. Requested PR comments
go through `leaving-pr-comments`, also adopted from tstack.

## Declined

- Omit upstream's `agents/openai.yaml` and its containing directory at the
  user's request. Keep invocation guidance in `SKILL.md` without
  OpenAI-specific metadata.

## Validation

Compared the files with the upstream tree at the baseline and checked the
source record, license, links, and catalog entry with `npm test`. A live
modernize run was not exercised.
