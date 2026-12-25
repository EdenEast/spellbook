# Upstream and local adjustments

Adopted the `takeover` skill from Theo Browne's tstack (`t3dotgg/tstack`).
[SOURCE.toml](SOURCE.toml) records the exact upstream baseline and maps
`SKILL.md`. The shared [tstack license](../../licenses/t3dotgg-tstack.txt)
covers this skill.

Preserved `SKILL.md` unchanged: credit preservation, the replacement-PR
default, and independent verification. Its `modernize` and
`leaving-pr-comments` steps resolve to the skills adopted from the same
tstack baseline. `file-pr` and `babysit-pr` resolve to Spellbook's own
skills of the same names.

## Declined

- Omit upstream's `agents/openai.yaml` and its containing directory at the
  user's request. Keep invocation guidance in `SKILL.md` without
  OpenAI-specific metadata.

## Validation

Compared the files with the upstream tree at the baseline and checked the
source record, license, links, and catalog entry with `npm test`. A live
takeover run was not exercised.
