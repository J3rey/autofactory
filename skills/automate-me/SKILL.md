---
name: automate-me
description: "Mine recent Claude Code sessions for the user's repeated corrections and preferences, then turn the ones they approve into changes: a check, a project rule by PR, or a global CLAUDE.md diff applied on their yes. The apply step for a read-only weekly setup review. Use for /autofactory:automate-me, 'automate me', or 'apply the setup review'."
disable-model-invocation: true
---

# Automate me

Find how the user works from their sessions and fold it into the setup they already have. Foreman, the project's `CLAUDE.md` and `.claude/foreman.md` and the global `~/.claude/CLAUDE.md` already carry their rules. Improve those. Never start a parallel personal mode skill.

This skill applies changes. A read-only weekly review, run on a schedule, can find the friction first. When the user has its report, start from that report and mine only to confirm or extend it.

Nothing is written before the user approves it. A change in a git repo lands by PR. A change outside git, such as `~/.claude/CLAUDE.md` or a memory file, is shown as a diff and written only on an explicit yes to that diff.

## 1. Scope

Ask with `AskUserQuestion`, unless the request already says:

- Projects: the current project and its worktrees (recommended), or all projects. Reading all projects crosses into unrelated private sessions, so use it only on an explicit choice.
- Window: since the last change to the target files (recommended on a repeat run), or the last 2 to 4 weeks. For a file in git, its last change is `git log -1 --format=%cI <path>`. For a file outside git, use its modification time.

## 2. Mine

Dump the user's own turns to a scratch file:

```
node <this skill's dir>/scripts/user-turns.mjs --since <ISO date> (--project <main checkout path> | --all) > <scratch>/turns.jsonl
```

Each line is `{project, session, at, text}`. Tool output, system reminders and subagent turns are already dropped.

Split the file by time into 3 slices with enough material each. Spawn one `autofactory:foreman-agent` per slice in parallel, at `model: "sonnet"`, `effort: "high"`. Each reads only its slice, plus the full assistant turn in the session file when a user turn needs context. Each returns a short list of patterns, and for each one the session id, the date and a quote under 15 words. Signals to hunt:

- The same correction given twice or more.
- Reply preferences: length, tone, format, "say it simpler".
- Autonomy: what the user wants asked and what they want just done.
- Delegation: subagents, models, parallel work.
- What done means: tests, a live check, a review.
- Process: worktrees, commits, PRs, merging.
- Skills that misfired or never fired, and permission prompts the user kept approving.

Keep a pattern seen in 2 or more slices. Drop a lone signal unless the user confirms it in step 3.

Then read the current targets: `~/.claude/CLAUDE.md`, the project's `CLAUDE.md` and `.claude/foreman.md`, and the project's memory folder. Drop a finding a rule already covers. A finding that an existing rule already forbids means the rule is not working, and it becomes a check candidate.

## 3. Ask

Mining misses intent that has not come up yet. Ask one or two `AskUserQuestion` rounds with 4 to 6 options each and `multiSelect` on for category questions. Start broad with "which areas matter most", then follow up on the chosen areas. End with one free-form question in chat. Don't ask 20 questions.

## 4. Route each finding

| Finding | Target | Lands by |
|---|---|---|
| A mistake seen twice or more that a machine can spot | A check: a type, lint, guard test, hook or script, built per the Repeat mistakes section of `../foreman/SKILL.md` | PR in the repo the check guards |
| The user's personal style, in every project | `~/.claude/CLAUDE.md` | Diff, written on yes |
| A fact about one repo that every session there needs | That repo's `CLAUDE.md`. Keep it lean | PR |
| How foreman runs in one project: step map, sizing, proof, always-pause | That repo's `.claude/foreman.md`, from `../foreman/references/project-file-template.md` | PR |
| How foreman works in every project: a recipe, a skill, a principle | The autofactory plugin, through foreman's Authoring a skill recipe | PR in the plugin's repo |
| A stale or wrong memory | The memory file | Diff, written on yes |

Prefer a check over a written rule. Write a rule only for a judgment call no check can make.

## 5. Propose

Show one numbered list. Each item has the finding, its evidence, its target and the exact text or check to add. Ask with `AskUserQuestion`, `multiSelect` on, which items to apply. Apply only those.

## 6. Draft

Edit the target file in place. Keep the sections the evidence does not contradict. Revise the ones with new evidence. Add a section only for a new, non-default rule. Run the **unslop** skill (`../unslop/SKILL.md`) on every line you add. Show the draft and take feedback.

## 7. Land

- A git target: per repo, work in a worktree off its base branch, commit, and open one PR per repo through foreman's Opening a PR recipe (`../foreman/playbooks/opening-a-pr.md`). Never push to the base branch.
- A target outside git: show the final diff, ask for a yes on that diff, then write it. Another approval does not cover it.

Reply with each PR link and each file written.

## Guardrails

- **Don't overfit to one session.** A preference stated once and contradicted later is noise.
- **Reference, don't inline.** Point at a skill or doc by path. Don't paste its text.
- **Keep sections minimal.** "Communicate clearly" is not a rule. "Short paragraphs. Tables when comparing options." is.
- **Write "the user"**, not the user's name, in rules meant for agents.
- **Quote nothing secret.** Leave keys, tokens, passwords and personal data out of findings, PRs and diffs.

## When not to use

- A task-specific skill: use foreman's Authoring a skill recipe. No mining.
- One narrow workflow, such as how the user writes commit messages: that is a regular skill or a single rule.
