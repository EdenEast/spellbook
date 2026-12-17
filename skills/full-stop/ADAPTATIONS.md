# Upstream and local adjustments

Adopted the `full-stop` skill from Theo Browne's tstack (`t3dotgg/tstack`).
[SOURCE.toml](SOURCE.toml) records the exact upstream baseline and maps the
complete upstream skill tree. The shared
[tstack license](../../licenses/t3dotgg-tstack.txt) covers this skill.

Preserved the whole skill unchanged, including `agents/openai.yaml`, the Codex
display metadata.

## Update to b4260d8

Upstream made full-stop standalone. It no longer reads full-send; it lists its
own permissions and steps. It also adds a "WIP on pushback" rule: when the user
pushes back on an open PR, convert it to draft and prefix the title with `WIP:`
before working on it. Full-stop no longer depends on full-send being installed.

## Validation

Compared the files with the upstream tree at the baseline and checked the
source record, license, links, and catalog entry with `npm test`. A live
full-stop run was not exercised.
