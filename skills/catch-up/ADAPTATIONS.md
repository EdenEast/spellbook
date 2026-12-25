# Upstream and local adjustments

Adopted the `catch-up` skill from Theo Browne's tstack (`t3dotgg/tstack`).
[SOURCE.toml](SOURCE.toml) records the exact upstream baseline and maps
`SKILL.md`. The shared [tstack license](../../licenses/t3dotgg-tstack.txt)
covers this skill.

Preserved `SKILL.md` unchanged: the DROP or CONTINUE choice, its
authorization grant, the cleanup rules, and the ELI5 summary. The T3 Code
steps (`unwatch_pull_request`, `t3_thread_organize`) stay conditional on
running in T3 Code. GitHub comments go through `leaving-pr-comments`, also
adopted from tstack.

## Declined

- Omit upstream's `agents/openai.yaml` and its containing directory at the
  user's request. Keep invocation guidance in `SKILL.md` without
  OpenAI-specific metadata.

## Validation

Compared the files with the upstream tree at the baseline and checked the
source record, license, links, and catalog entry with `npm test`. A live
catch-up run was not exercised.
