# Upstream and local adjustments

Adopted the `full-send` skill from Theo Browne's tstack (`t3dotgg/tstack`).
[SOURCE.toml](SOURCE.toml) records the exact upstream baseline and maps every
managed file. The shared [tstack license](../../licenses/t3dotgg-tstack.txt)
covers this skill.

Preserved the whole workflow: the autonomy grant and its limits, the testing
permission, the seven steps from change to merge, the proof rules, the merge
gate, and the rules for asking the user. Preserved model invocation and the
upstream description, which triggers only on "full send". Kept
`agents/openai.yaml`, the Codex display metadata.

The `file-pr` and `babysit-pr` steps resolve to Spellbook's own skills of the
same names. They are not adopted from tstack, but they serve the same roles,
and `babysit-pr` names T3 Code's `watch_pull_request`.

## Local adjustments

- Bundled tstack's `sol-loop` skill as
  [references/sol-loop.md](references/sol-loop.md), and step 3 links to it
  instead of invoking a `sol-loop` skill. Full-send is the workflow that runs
  the loop. Direct review requests use `council` or `interrogate`, so
  `sol-loop` is not registered as a skill. The reference drops the upstream
  skill frontmatter; the rest matches `skills/sol-loop/SKILL.md` at the
  baseline. `full-stop` reaches it through full-send.

The rest of `SKILL.md` matches the upstream baseline.

## Validation

Compared `SKILL.md` and the reference with the pinned upstream files to
confirm only the step 3 link and the removed frontmatter differ. Checked the
source record, license, links, and catalog entry with `npm test`. A live
full-send run was not exercised. The review step needs GPT Sol; without it,
sol-loop reports the blocker instead of substituting a model.
