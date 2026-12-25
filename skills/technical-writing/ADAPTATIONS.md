# Upstream and local adjustments

Adopted Lauren Tan's pstack `technical-writing` skill from `cursor/plugins`.
[SOURCE.toml](SOURCE.toml) records the exact upstream baseline. The complete
upstream skill tree contains only `SKILL.md`; it has no scripts, assets, or
tool dependencies. Preserved upstream's `disable-model-invocation: true` for
explicit invocation.

## Upstream integration, 2026-12-25

Integrated upstream through `559923e0c823`, which cut each rule to its bare
statement and removed the examples, the Diátaxis compass, and the worked
example. Took the shorter text. The jargon-proposal workflow went with it, so
the local adjustment that pointed it at `unslop` is gone.

## Local adjustments

- Shorten the description to state only when the skill should be used; keep
  the writing standards in the body.
- Link directly to the sibling `unslop` skill so the dependency can be read in
  any harness. Spellbook's locally owned `unslop` adaptation supplies the
  required prose checks.

## Maintenance

`SOURCE.toml` and this note are local-only files. The shared [pstack license](../../licenses/pstack.txt) covers this skill. Retain these local
adjustments when integrating future upstream changes.
