# Model roles

Read when a skill spawns a subagent for a named role. This file sets the model
and reasoning effort for each role. Edit a line to change a role's choice.

## Roles

```text
how explorer: openai/gpt-6-luna low, anthropic/claude-haiku-5-5 low
how explainer: anthropic/claude-opus-5-5 medium, openai/gpt-6.1-sol medium, google/gemini-4-neon medium
why investigators: openai/gpt-6-luna low, anthropic/claude-haiku-5-5 low
why synthesizer: anthropic/claude-opus-5-5 medium, openai/gpt-6.1-sol medium, google/gemini-4-neon medium
interrogate reviewer A: anthropic/claude-opus-5-5 high, openai/gpt-6.1-sol high, google/gemini-4-neon high
interrogate reviewer B: openai/gpt-6.1-sol high, google/gemini-4-neon high, anthropic/claude-opus-5-5 high
interrogate reviewer C: google/gemini-4-neon high, anthropic/claude-opus-5-5 high, openai/gpt-6.1-sol high
arena runner A: anthropic/claude-opus-5-5 medium, openai/gpt-6.1-sol medium, google/gemini-4-neon medium
arena runner B: openai/gpt-6.1-sol medium, google/gemini-4-neon medium, anthropic/claude-opus-5-5 medium
arena runner C: google/gemini-4-neon medium, anthropic/claude-opus-5-5 medium, openai/gpt-6.1-sol medium
arena cross-judge: anthropic/claude-opus-5-5 high, openai/gpt-6.1-sol high, google/gemini-4-neon high
architect runner A: anthropic/claude-opus-5-5 medium, openai/gpt-6.1-sol medium, google/gemini-4-neon medium
architect runner B: openai/gpt-6.1-sol medium, google/gemini-4-neon medium, anthropic/claude-opus-5-5 medium
architect runner C: google/gemini-4-neon medium, anthropic/claude-opus-5-5 medium, openai/gpt-6.1-sol medium
automate-me miners: openai/gpt-6-luna low, anthropic/claude-haiku-5-5 low
brainstorm builder: openai/gpt-6.1-sol medium, anthropic/claude-opus-5-5 medium, google/gemini-4-neon medium
```

Each entry is `<vendor>/<model> <effort>`. Effort is one of `low`, `medium`,
`high`, `xhigh`, or `max`. A comma-separated list is in preference order: use
the first entry the harness can reach. The value `inherit` means the session
model at its current effort.

The defaults favor usage over depth. Workers that read many files run at `low`
on a small model. Roles that reconcile findings run at `medium`. The worker and
judgment roles prefer different vendors so their usage draws on separate
subscriptions. Interrogate reviewers run at `high` because the skill is invoked
explicitly, and each prefers a different vendor because model diversity is the
review's signal. Add or remove `interrogate reviewer <label>` lines to change
the panel size. Arena and architect runners follow the same pattern for
candidates. The arena
cross-judge takes the first entry whose vendor differs from the session model's.
Automate-me miners read transcripts, so they run like the other file-reading workers.
The brainstorm builder reads a brief cold, so, like the arena cross-judge, it
takes the first entry whose vendor differs from the session model's.

## Choose a model for a role

1. A model the user names for the task overrides this file.
2. Otherwise take the role's first entry the harness can reach:
   - Use the harness's native subagent tool when it supports the vendor, model,
     and effort. Claude Code's agent tool takes a model alias, such as `opus`
     for `anthropic/claude-opus-5-5`.
   - Otherwise use T3 Code's `delegate_task` when it is available. Map `openai`
     to the `codex` provider instance, `anthropic` to `claudeAgent`, and
     `google` to `antigravity`, and confirm the model in
     `orchestrator_capabilities`.
3. If no entry is reachable, or the role is missing from this file, use the
   session model at the role's lowest listed effort.

State the model and effort each spawn used when it differs from the first
entry, so a fallback is visible. Never substitute a model that is not listed or
detected; report the gap instead.
