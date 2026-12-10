# Upstream and local adjustments

Adopted the `full-stop` skill from Theo Browne's tstack (`t3dotgg/tstack`).
[SOURCE.toml](SOURCE.toml) records the exact upstream baseline and maps the
complete upstream skill tree. The shared
[tstack license](../../licenses/t3dotgg-tstack.txt) covers this skill.

Preserved the whole skill unchanged, including `agents/openai.yaml`, the Codex
display metadata. Full-stop reads [full-send](../full-send/SKILL.md) for its
workflow and replaces only the merge and report steps. It needs `full-send`
installed beside it, and inherits that skill's local adjustment: the review
step follows full-send's bundled `sol-loop` reference.

## Validation

Compared the files with the pinned upstream tree and checked the source
record, license, links, and catalog entry with `npm test`. A live full-stop
run was not exercised.
