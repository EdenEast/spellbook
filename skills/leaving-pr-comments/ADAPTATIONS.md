# Upstream and local adjustments

Adopted the `leaving-pr-comments` skill from Theo Browne's tstack (`t3dotgg/tstack`).
[SOURCE.toml](SOURCE.toml) records the exact upstream baseline and maps
`SKILL.md`. The shared [tstack license](../../licenses/t3dotgg-tstack.txt)
covers this skill.

Preserved `SKILL.md` unchanged: the note-callout attribution, the model-name
rules, the privacy check, where the format applies, and the comment style.
`catch-up`, `modernize`, and `takeover` depend on it, and Spellbook's own
`babysit-pr` uses it for replies.

## Declined

- Omit upstream's `agents/openai.yaml` and its containing directory at the
  user's request. Keep invocation guidance in `SKILL.md` without
  OpenAI-specific metadata.

## Validation

Compared the files with the upstream tree at the baseline and checked the
source record, license, links, and catalog entry with `npm test`. A live
leaving-pr-comments run was not exercised.
