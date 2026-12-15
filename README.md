# autofactory

An agentic software factory for Claude Code. One `foreman` skill routes every job through plan, build, review and ship.

**New here?** Read the [guide](docs/guide.md).

## Install

```
/plugin marketplace add J3rey/autofactory
/plugin install autofactory@autofactory
```

## Start

```
/autofactory:foreman <job>
```

## What's in it

**Skills.** Start with `foreman`. It reads the others as a run needs them. Each can also be run directly as `/autofactory:<name>`.

- `foreman`: matches the job to a recipe, runs it to done, pauses only for big decisions. Big features get a written task plan built from the `architect` sketch (files, test first or not, done check per task). Multi-task builds run a task loop: an implementer per task, a task review after each, a capped fix loop, a resume ledger. A mistake seen two or more times gets an automatic check, built in its own commit.
- `how`: explains how a subsystem works before you change it.
- `why`: finds the reasons behind code, from git history, tickets, docs, chat, and incident data.
- `shape`: shapes a fuzzy feature ask into an agreed spec, one question at a time; adapted from superpowers brainstorming.
- `architect`: sketches the types and module shape before code.
- `arena`: runs several candidates at one task, picks a base, grafts the best parts of the rest.
- `swarm`: fans out parallel workers and returns one report.
- `interrogate`: adversaries try to break a change, and only findings proven by a run survive.
- `no-comments`: checks the comments a branch adds or changes, deletes the ones that repeat the code, and challenges the ones that excuse a shortcut. Foreman runs it on big changes.
- `blast-radius`: finds what a change could break somewhere else and proves the one fact it's safe because of. Foreman runs it on every code change before landing.
- `tdd`: red-green test-first for bugs and features with a cheap test target.
- `benchmark-checklist`: vets a performance number before you report it.
- `show-me-your-work`: keeps a reviewable decision log for long or unattended runs.
- `figure-it-out`: designs a bespoke playbook when no recipe fits.
- `unslop`: cuts AI tells from writing.
- `bro`: restates the last message in plain words.
- `ketchup`: catches you up on what changed since your last message and lists every decision waiting on you.
- `in-your-own-words`: plays back your goal and the problem as Claude understands them.
- `automate-me`: mines your recent sessions for repeated corrections and preferences, then turns the ones you approve into a check, a project rule by PR, or a global `CLAUDE.md` diff applied on your yes. Run it after a read-only weekly setup review, such as a Monday scheduled task, to apply what the review found.

**Recipes** (`skills/foreman/playbooks/`). Feature, Bug fix, Refactoring, Perf issue, Hillclimb, Investigation, User report, Runtime forensics, Trace forensics, Prototype, Visual parity, Eval, Authoring a skill, Opening a PR, Autonomous run, Merge batch, Release, Multi-phase plan, Session pickup, Pause safely, Worktree cleanup.

**References** (`skills/foreman/references/`). The 24 engineering principles foreman cites and the project file template for `<repo>/.claude/foreman.md`.

**Run state, hooks and the progress band** are explained in the [guide](docs/guide.md).

**Agents.** `autofactory:comment-sicko` is the read-only judge `no-comments` starts. `autofactory:foreman-agent` is the delegate foreman spawns for code-writing work. Every agent foreman starts reads `skills/foreman/worker.md` first: the kickoff's bar is the whole bar, never ask the owner directly, report choices back.

## Credit

Built on [pstack](https://github.com/backnotprop/pstack) by Lauren Tan (poteto), mirrored from [cursor/plugins](https://github.com/cursor/plugins/tree/main/pstack). Copied at upstream commit `25abb38559ddbabec563646224d09eff9a250eca` (2026-11-01), then trimmed to what foreman uses and rewritten for Claude Code. Synced by hand through upstream commit `bf0c7cd` (2026-11-26): shorter skill texts and the worker rules, adapted so the owner still makes decisions; upstream's Opus-first routing was not taken. `no-comments` and its `comment-sicko` agent were cut in the first trim and brought back rewritten: they judge only new or changed comments, and a reason the code can't show may stay. `blast-radius`, `ketchup` and `in-your-own-words` were added from commit `aa9d1df` (2026-12-04) and adapted. `automate-me` was added from upstream commit `f99500f` (2026-12-15) and rewritten: it reads Claude Code transcripts, defaults to the current project, and routes each approved finding into the existing setup instead of writing a separate personal mode skill. The rest was not synced to that commit. To pull later upstream changes, diff against a newer upstream commit by hand. MIT licensed; see `LICENSE`.

The `shape` skill and foreman's task loop are adapted from the brainstorming and subagent-driven-development skills in [superpowers](https://github.com/obra/superpowers) by Jesse Vincent. MIT licensed, Copyright (c) 2025 Jesse Vincent; the notice ships in `skills/shape/LICENSE` and `skills/foreman/references/task-loop/LICENSE`.
