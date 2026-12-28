# Skills

Active skills live in this directory. The installer discovers each `SKILL.md`
and makes the skill and its supporting files available together. These skills
allow model invocation by default; arena, architect, automate-me, how,
why, create-verification-skill, in-your-own-words, interrogate,
maintain-verification-skill, retro, teach, technical-writing, and wait-what require
explicit invocation. Their task instructions still determine when an action is authorized.

| Skill | Use when |
| --- | --- |
| [arena](arena/SKILL.md) | Running parallel candidates at one task from model roles, picking a base against a rubric, and grafting the strongest parts of the others into it. |
| [architect](architect/SKILL.md) | Sketching types, signatures, and module structure through an arena of design candidates before implementing against the chosen sketch. |
| [automate-me](automate-me/SKILL.md) | Turning the user's working style into a personal `-mode` skill from mined transcripts and a few structured questions, or updating it. |
| [babysit-pr](babysit-pr/SKILL.md) | Monitoring a requested PR through review and CI with T3 Code's watcher or the bundled `pr-wait` script. Merging requires an explicit request. |
| [catch-up](catch-up/SKILL.md) | Getting back into an old thread when the user says "catch up": drop finished or obsolete work, or rebase it and summarize where it stands. |
| [commit](commit/SKILL.md) | Creating a requested Git or Jujutsu commit, or drafting a commit message. |
| [council](council/SKILL.md) | Getting review or feedback from the latest Claude Opus, GPT Sol, and Gemini Neon models when the user says "council", with scored rounds recorded in the PR description. |
| [create-verification-skill](create-verification-skill/SKILL.md) | Generating and proving a project-local app verification skill with a maintained feature map. |
| [file-pr](file-pr/SKILL.md) | Filing a requested PR with a concise title and description. |
| [full-send](full-send/SKILL.md) | Taking work to a merged PR unattended when the user says "full send": proof, filing, babysitting, and merging once the merge gate passes. |
| [full-stop](full-stop/SKILL.md) | Taking work to a PR when the user says "full stop", but stopping with the PR ready for the user to merge. |
| [grilling](grilling/SKILL.md) | Stress-testing a plan, decision, or idea through rounds of questions with recommended answers until every open decision is settled. |
| [how](how/SKILL.md) | Explaining runtime behavior, subsystem architecture, or ownership and layering; investigates inline by default. |
| [in-your-own-words](in-your-own-words/SKILL.md) | Restating the user's goals and the problem they are trying to solve. |
| [interrogate](interrogate/SKILL.md) | Adversarially reviewing code changes with one reviewer per model role, then judging every finding as act on, consider, noted, or dismissed. Does not apply changes. |
| [leaving-pr-comments](leaving-pr-comments/SKILL.md) | Leaving any GitHub comment on the user's behalf, with a note-callout attribution and a direct style. |
| [maintain-verification-skill](maintain-verification-skill/SKILL.md) | Auditing an existing verification skill and feature map against source and live app behavior. |
| [modernize](modernize/SKILL.md) | Rebasing an old PR, or when the user says "modernize", and judging whether it should be updated, reworked, or closed. |
| [retro](retro/SKILL.md) | Reviewing a requested coding session to suggest improvements to the agent environment, ordered by severity. |
| [takeover](takeover/SKILL.md) | Taking over an existing PR, branch, or agent thread and finishing its goal while keeping the original contributors' credit. |
| [teach](teach/SKILL.md) | Learning a change or subsystem through a plain explanation grounded in `how` and `why`, at the learner's pace. |
| [technical-writing](technical-writing/SKILL.md) | Writing or reviewing docs, RFCs, READMEs, PR descriptions, or commit messages using pstack's layered writing standard. Uses the included unslop skill. |
| [unslop](unslop/SKILL.md) | Drafting or editing prose to remove AI writing patterns while preserving meaning and voice. |
| [wait-what](wait-what/SKILL.md) | Restating the last result in simple, direct language while preserving its meaning and uncertainty. |
| [why](why/SKILL.md) | Investigating historical rationale and tradeoffs with cited evidence and calibrated confidence; searches relevant sources in parallel with bounded cross-source follow-up. |
| [writing-for-agents](writing-for-agents/SKILL.md) | Authoring or reviewing skills and other agent instructions. |

Locally authored skills do not need external source records.
Externally adapted or adopted skills retain their provenance beside the skill;
see [skill maintenance](../docs/agents/skills.md). Shared guidance lives in the
[reference catalog](../references/README.md).
