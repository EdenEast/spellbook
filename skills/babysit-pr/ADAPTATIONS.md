# Upstream and local adjustments

Adopted the `babysit-pr` skill from Theo Browne's tstack (`t3dotgg/tstack`).
[SOURCE.toml](SOURCE.toml) records the exact upstream baseline and maps the
complete upstream skill tree. The shared
[tstack license](../../licenses/t3dotgg-tstack.txt) covers this skill.

Preserved the whole skill unchanged: the one-watcher rule, T3 Code's
`watch_pull_request`, the bundled `scripts/pr-wait` watcher for other
harnesses, the review and CI rules, and the base-branch and merge rules.
Replies go through `leaving-pr-comments`, also adopted from tstack.

This replaces a skill Spellbook had written itself. It had a TypeScript
watcher with its own tests. Those scripts and tests were removed with it.

## Requirements

`scripts/pr-wait` needs Python 3.9 or later and an authenticated `gh` CLI. It
keeps its state and locks in `~/.local/state/pr-wait/`.

## Validation

Compared the files with the upstream tree at the baseline, ran
`scripts/pr-wait --help`, and checked the source record, license, links, and
catalog entry with `npm test`. A live watch was not exercised.
