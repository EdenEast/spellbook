# Upstream and local adjustments

Adopted the `modernize` skill from Theo Browne's tstack (`t3dotgg/tstack`).
[SOURCE.toml](SOURCE.toml) records the exact upstream baseline and maps the
complete upstream skill tree. The shared
[tstack license](../../licenses/t3dotgg-tstack.txt) covers this skill.

Preserved the rest of the skill unchanged: the guardrails, the drift checks,
the MODERNIZE, REWORK, or CLOSE disposition, and the report. Kept
`agents/openai.yaml`, the Codex display metadata.

## Comment format

Upstream sends every GitHub comment through tstack's `leaving-pr-comments`
skill. Spellbook does not adopt that skill. Its reply format already lives in
`babysit-pr`, and the two formats differ. The reference now points to the
`babysit-pr` reply header instead.

**Declined**

- Adopting `leaving-pr-comments`: it would add a second, conflicting
  attribution format beside the one in `babysit-pr`.

## Validation

Compared the files with the upstream tree at the baseline and checked the
source record, license, links, and catalog entry with `npm test`. A live
modernize run was not exercised.
