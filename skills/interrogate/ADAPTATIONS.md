# Upstream and local adjustments

## pstack

Adopted Lauren Tan's pstack `interrogate` from `cursor/plugins`. [SOURCE.toml](SOURCE.toml)
records the exact upstream baseline and every file mapping. The unchanged
`pstack/LICENSE` is kept as the shared [pstack license](../../licenses/pstack.txt).
Preserved upstream's `disable-model-invocation: true` for explicit invocation.

## Upstream integration, 2026-12-25

Integrated upstream through `559923e0c823`, where pstack cut its skills down to
their bare requirements. Took the simplified upstream text as the new basis.
Upstream replaced the reviewer panel, rubric, code-quality lens, and
lead-judgment buckets with adversaries that run on arena's fan-out. Only
findings proven by a command survive. All four reference files are deleted.

## Local adjustments

- Spawn one adversary per `interrogate reviewer <label>` role in the shared
  [model roles](../../references/models/README.md), in place of upstream's
  `interrogate reviewers` line.
- Name local arena's Phase A steps 3 to 5, which cover runners, the input
  snapshot, and output locations. Upstream's arena has these as steps 3 and 4.
- Let adversaries write in their own worktree, in place of Cursor's
  `generalPurpose` agent type.

### Declined

- The Cursor Task API and model-slug defaults. The shared model roles set choice
  and fallback.

## Maintenance

`SOURCE.toml` and this note are local-only files. Retain these local
adjustments when integrating future upstream changes.
