# Upstream and local adjustments

Adopted the `takeover` skill from Theo Browne's tstack (`t3dotgg/tstack`).
[SOURCE.toml](SOURCE.toml) records the exact upstream baseline and maps the
complete upstream skill tree. The shared
[tstack license](../../licenses/t3dotgg-tstack.txt) covers this skill.

Preserved the rest of the skill unchanged: credit preservation, the
replacement-PR default, and independent verification. Its `modernize`,
`file-pr`, and `babysit-pr` steps resolve to the Spellbook skills of the
same names. Only `modernize` comes from tstack.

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
takeover run was not exercised.
