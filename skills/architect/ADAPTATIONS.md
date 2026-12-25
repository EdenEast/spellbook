# Upstream and local adjustments

## pstack

Adopted Lauren Tan's pstack `architect` from `cursor/plugins`. [SOURCE.toml](SOURCE.toml)
records the exact upstream baseline and every file mapping. The unchanged
`pstack/LICENSE` is kept as the shared [pstack license](../../licenses/pstack.txt).
Preserved upstream's `disable-model-invocation: true` for explicit invocation.

## Upstream integration, 2026-12-25

Integrated upstream through `559923e0c823`, where pstack cut its skills down to
their bare requirements. Took the simplified upstream text as the new basis.
Upstream deleted the phased workflow and its reference files: the runner
prompt, design red flags, and rationale template. The skill now sketches two
shapes inline and defers large or contested designs to arena. The local
`architect runner` roles, design-it-twice wording, and principle links went
with them.

## Local adjustments

None. The upstream `SKILL.md` is used unchanged. Arena runs with its own
`arena runner` roles.

## Maintenance

`SOURCE.toml` and this note are local-only files. Retain these local
adjustments when integrating future upstream changes.
