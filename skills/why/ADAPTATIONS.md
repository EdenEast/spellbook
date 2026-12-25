# Upstream and local adjustments

## pstack

Adopted Lauren Tan's pstack `why` from `cursor/plugins`. [SOURCE.toml](SOURCE.toml)
records the exact upstream baseline and every file mapping. The unchanged
`pstack/LICENSE` is kept as the shared [pstack license](../../licenses/pstack.txt).
Preserved upstream's `disable-model-invocation: true` for explicit invocation.

## Upstream integration, 2026-12-25

Integrated upstream through `559923e0c823`, where pstack cut its skills down to
their bare requirements. Took the simplified upstream text as the new basis.
Upstream deleted every reference file, including the investigator and
synthesizer prompts, the epistemics guide, and the source playbooks. The
skill now answers inline from the record, so the parallel investigators,
synthesizer, coverage reporting, and Preserve / Change / Avoid / Risk output
are gone along with the local adjustments to them.

## Local adjustments

None. The upstream `SKILL.md` is used unchanged. It no longer names Cursor
tools, model slugs, or poteto-mode, so it needs no harness changes.

## Maintenance

`SOURCE.toml` and this note are local-only files. Retain these local
adjustments when integrating future upstream changes.
