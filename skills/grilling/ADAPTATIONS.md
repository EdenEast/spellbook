# Upstream and local adjustments

Adopted the `grilling` skill from Matt Pocock's `mattpocock/skills`.
[SOURCE.toml](SOURCE.toml) records the exact upstream baseline and maps
`SKILL.md`. The shared [mattpocock/skills license](../../licenses/mattpocock-skills.txt)
covers this skill.

Preserved `SKILL.md` unchanged: the design tree, rounds of numbered questions
with recommended answers, fact-finding by the agent, and the user's
confirmation before acting. It allows model invocation, as upstream does.

## Declined

- Omit upstream's `grill-me` skill at the user's request. It is a one-line,
  explicit-only entry point to `grilling`, which can be invoked directly.
- Omit upstream's `agents/openai.yaml` and its containing directory, as the
  other adopted skills do. Keep invocation guidance in `SKILL.md` without
  OpenAI-specific metadata.

## Validation

Compared the files with the upstream tree at the baseline and checked the
source record, license, links, and catalog entry with `npm test`. A live
grilling session was not exercised.
