# Upstream and local adjustments

Adopted the `full-stop` skill from Theo Browne's tstack (`t3dotgg/tstack`).
[SOURCE.toml](SOURCE.toml) records the exact upstream baseline and maps
`SKILL.md`. The shared
[tstack license](../../licenses/t3dotgg-tstack.txt) covers this skill.

Preserved `SKILL.md` unchanged.

## Update to b4260d8

Upstream made full-stop standalone. It no longer reads full-send; it lists its
own permissions and steps. It also adds a "WIP on pushback" rule: when the user
pushes back on an open PR, convert it to draft and prefix the title with `WIP:`
before working on it. Full-stop no longer depends on full-send being installed.

## Declined

- Omit upstream's `agents/openai.yaml` and its containing directory at the
  user's request. Keep invocation guidance in `SKILL.md` without
  OpenAI-specific metadata.

## Validation

Compared the files with the upstream tree at the baseline and checked the
source record, license, links, and catalog entry with `npm test`. A live
full-stop run was not exercised.
