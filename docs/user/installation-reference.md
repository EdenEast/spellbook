# Installation paths and behavior

The checkout installer uses the current user's standard home paths.
[Home Manager](home-manager.md) exposes options for custom resource locations.

## Destinations

The selected targets determine which links the installer manages:

| Resource | Destination | Selected target |
| --- | --- | --- |
| Codex global instructions | `~/.codex/AGENTS.md` | Codex |
| Claude Code global instructions | `~/.claude/CLAUDE.md` | Claude Code |
| Pi global instructions | `~/.pi/agent/AGENTS.md` | Pi |
| Antigravity global instructions | `~/.gemini/AGENTS.md` | Antigravity |
| Shared skills | `~/.agents/skills/<name>/` | Codex or Pi |
| Claude Code skills | `~/.claude/skills/<name>/` | Claude Code |
| Antigravity skills | `~/.gemini/config/skills/<name>/` | Antigravity |
| Shared references | `~/.agents/references/spellbook/` | Any target |
| Pi extensions | `~/.pi/agent/extensions/spellbook-<name>` | Pi |

All instruction links point to `instructions/AGENTS.md`. The root `AGENTS.md`
contains repository maintenance instructions.

The reference destination is shared by all agents and remains fixed even
when Home Manager customizes their configuration paths.

## Command options

`spellbook` accepts `install`, `uninstall`, and `status`. The repeatable
`--target codex|claude|pi|antigravity` option selects agents. Without it, all
four are selected. `--dry-run` reports planned operations without changing links or settings.

Each command prints a short report grouped by outcome. `install` lists what it
installed, updated, and removed, then counts unchanged resources. `uninstall`
lists what it removed. `status` lists resources that are not installed, need an
update, are stale, or conflict with paths spellbook does not manage.

Skills come last, one line per skill with its status. When a skill's status
differs between agents, the line names the agents, for example
`needs update (Antigravity); up to date elsewhere`.

## Link handling

The checkout installer links individual instructions, skill directories, and extensions,
except Antigravity skills, which it temporarily copies into `~/.gemini/config/skills/<name>/`
with a `.spellbook-source` marker so Antigravity's boundary check accepts them when T3 Code
junctions its config skills directory (tracked upstream in
[pingdotgg/t3code#53393](https://github.com/pingdotgg/t3code/pull/53393)). Re-run `install`
after editing skills to refresh Antigravity copies; legacy Antigravity skill symlinks
migrate automatically on reinstall.
Skills are visible, immediate child directories of `skills/` containing a regular
`SKILL.md`; supporting files travel with the directory. Other entries are ignored.
Both adapted and adopted skills install identically. Installed skill names and
contents preserve upstream identity.
Codex and Pi share one destination, so selecting both creates one link per skill.
A skill installed for either is visible to both harnesses on that account.
It links the shared reference directory as one resource.

The installer checks all selected destinations for conflicts before creating
links or copies. Resource containers, including `~/.agents/references/`, must be real
directories rather than files or directory symlinks. Conflicting files, unowned
directories, and foreign links are preserved.

Reinstalling removes stale links and copies for resources deleted from this checkout.
Uninstall removes only managed links and copies owned by this checkout, including
broken links. Neither action claims legacy links from the old `source/` layout.

## Code Mode settings

When Claude Code is selected, `install` sets
`env.CLAUDE_CODE_EXPERIMENTAL_CODE_MODE` to `"1"` in
`~/.claude/settings.json`, replacing an explicit `"0"` while preserving other
settings and environment variables. The `env` value, if present, must be a JSON
object. Claude Code requires a supported version and an interactive terminal
session, and asks for confirmation before the first Code Mode session. See
[Claude Code Mode](https://code.claude.com/docs/en/code-mode) for requirements.

When Pi is selected, `install` enables codemode in
`~/.pi/agent/settings.json`. It adds `+codemode` to the default tool selection,
or `codemode` to an explicit tool list, preserving other tools and settings.
An explicit `-codemode` is replaced, and `-builtin:codemode` is removed from
`extensions` if present.

For both agents, existing settings must be a regular file containing a
JSON object; invalid settings or a settings symlink stop installation before
any links are changed.

`status` reports whether codemode is configured for each selected agent.
Dry runs do not write settings, and reinstalling leaves already configured
settings unchanged. `uninstall`
removes resource links but leaves the codemode preferences in place. Pi project
settings and command-line options can still override its user-level default.
Claude's configured preference does not establish runtime availability.

## claude.ai publishing block

When Claude Code is selected, `install` also adds deny rules to
`permissions.deny` in `~/.claude/settings.json` for every tool that publishes to
claude.ai: `Artifact`, `ArtifactComments`, `ArtifactData`, the
`claude-artifacts` MCP server and the Claude Docs connector
(`mcp__claude_ai_Claude_Docs`). The list lives in `CLAUDE_DENIED_TOOLS` in
`scripts/install.ts`. A deny rule blocks the call outright, including in
bypass-permissions mode, so agent output stays on this machine. Existing allow
and deny rules are kept, and `permissions.deny`, if present, must be an array of
strings. `uninstall` leaves the rules in place.

The installer does not change credentials or install agent executables.
These settings changes apply to the checkout installer, not Home Manager.

## Agent documentation

These upstream pages describe instruction files and skill discovery:

- [Codex instructions](https://learn.chatgpt.com/docs/agent-configuration/agents-md).
- [Claude Code instructions](https://code.claude.com/docs/en/memory).

## T3 Code

### Background service privacy

Regardless of the selected harness, `install` sets `T3CODE_TELEMETRY_ENABLED=false`
in `~/.t3/service.env`, or in `$T3CODE_HOME/service.env` if `T3CODE_HOME` is set.
It creates the file if needed and preserves existing entries. If telemetry was
explicitly enabled, the appended setting takes precedence. A symlink or other
non-regular file at that path stops installation before any links change.

`status` checks the saved setting, not the running service. Dry runs do not
write it, and `uninstall` leaves the opt-out in place. Run `t3 service restart`
if the service is already running.

This disables product analytics and T3 Connect relay tracing for the background
service. The installer does not change shell profiles. For standalone desktop or
foreground CLI launches, set `T3CODE_TELEMETRY_ENABLED=false` in their environment
and restart. Mobile diagnostics and any OpenTelemetry endpoints you configured
are separate. See [T3 Code’s telemetry documentation](https://github.com/pingdotgg/t3code/blob/571d187ce5a5419edb2b877ee7fa97f2650f3873/docs/user/telemetry.md).

### Skill discovery

Install for the harness and execution account used by the T3 backend: select
`--target codex` for Codex or `--target claude` for Claude Code. T3 Code is not a
separate skill target. For remote execution, install on the remote machine as
that account; a local install does not configure it. If the backend overrides
its harness configuration directory, use the matching Home Manager directory
option for instructions and Claude skills; the shared skill location stays fixed.
Restart or reload the harness session after installation and confirm
that a skill appears in its discovered skills before relying on it.

Skill discovery follows the upstream [Codex skill locations](https://learn.chatgpt.com/docs/build-skills),
[Claude Code skill locations](https://code.claude.com/docs/en/skills), and
[Pi skill discovery](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/skills.md).
