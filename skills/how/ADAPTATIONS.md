# Upstream and local adjustments

## pstack

Adopted Lauren Tan's pstack `how` from `cursor/plugins`. [SOURCE.toml](SOURCE.toml)
records the exact upstream baseline and every file mapping. The unchanged
`pstack/LICENSE` is kept as the shared [pstack license](../../licenses/pstack.txt).
Preserved upstream's `disable-model-invocation: true` for explicit invocation.

## Upstream integration, 2026-12-25

Integrated upstream through `559923e0c823`, where pstack cut its skills down to
their bare requirements. Took the simplified upstream text as the new basis.
Upstream merged the explorer and explainer prompts into one subagent brief and
deleted both reference files. The explorer fan-out and the inline simple path
are gone.

## Local adjustments

- Spawn the explainer through the harness's agent tool, read-only, in place of
  Cursor's Task tool with `generalPurpose` and `readonly`.
- Take the explainer's model and effort from the `how explainer` role in the
  shared [model roles](../../references/models/README.md).

## Maintenance

`SOURCE.toml` and this note are local-only files. Retain these local
adjustments when integrating future upstream changes.
