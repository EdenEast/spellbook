# Upstream and local adjustments

Adopted the `full-send` skill from Theo Browne's tstack (`t3dotgg/tstack`).
[SOURCE.toml](SOURCE.toml) records the exact upstream baseline and maps
`SKILL.md`. The shared [tstack license](../../licenses/t3dotgg-tstack.txt)
covers this skill.

Preserved the whole skill unchanged: the autonomy grant and its limits, the
testing permission, the steps from change to merge, the merge gate, and the
rules for asking the user. Preserved model invocation and the upstream
description, which triggers only on "full send".

The `babysit-pr` step resolves to the skill adopted from the same tstack
baseline.

## Update to b4260d8

Upstream rewrote the skill shorter and removed the review step. Full-send no
longer runs `sol-loop`, and it describes the PR body itself instead of calling
`file-pr`. The new merge step adds an explicit rebase when GitHub reports the
branch as `BEHIND` or `DIRTY`.

The bundled `references/sol-loop.md` was a local adjustment that only step 3
used. With that step gone, the reference and its file mapping were removed.
Direct review requests still use `council` or `interrogate`.

## Declined

- Omit upstream's `agents/openai.yaml` and its containing directory at the
  user's request. Keep invocation guidance in `SKILL.md` without
  OpenAI-specific metadata.

## Validation

Compared the files with the upstream tree at the baseline and checked the
source record, license, links, and catalog entry with `npm test`. A live
full-send run was not exercised.
