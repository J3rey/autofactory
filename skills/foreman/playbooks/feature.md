### Feature

**You own the design. Plan, review, verify.** Delegate implementation. Stay in the lead.

1. Check it isn't already done. `git fetch`, then look for the issue number or symptom keywords in the integration branch's recent log (`git log origin/<integration> --since=3.days --grep <issue# or keywords>`) and in open and merged PRs (`gh pr list --state all --search "<issue# or keywords>"`). If a merged change already covers it, verify that fix on the integration branch with the cheapest proof, report, run `node <skill dir>/scripts/run-state.mjs done`, and stop without a new branch. If an open PR or branch is already on it, stop and tell the owner instead of building in parallel.
2. `how` over the affected subsystem.
3. Shape: if the ask is unclear (it doesn't say who it's for, what done looks like, or which screen or surface), run the **shape** skill, or the project's Step map entry for `Shape` if it names one. If the owner's job names an interviewing skill ("grill me", "grill with docs", or a skill name) and it is installed, use it for Shape instead. If it isn't installed, say so and use **shape**. Skip when the job is already specific, and log the skip.
4. `architect` to sketch the design.
5. Write the throughput checkpoint as four task-list items. A dimension that genuinely does not apply (single file, no fan-out) keeps its item with `n/a: <reason>` rather than being dropped:
   - **Blocking first steps.** Gates run before fan-out.
   - **Independent workstreams.** Disjoint files, services, or layers parallelize. Shared writes serialize.
   - **Shared mutable state.** Default to splitting the target (the **Separate Before Serializing Shared State** principle). Serialize only for real invariants.
   - **Smallest safe decomposition.** If one worker is best, name why.
6. Plan: when Shape wrote a spec document or the work splits into three or more tasks, write the build plan. Otherwise skip and log the skip. The plan writes down the `architect` sketch and the throughput checkpoint as tasks. It makes no new design decisions: if writing it shows a gap in the sketch, go back to step 4. Save it as `docs/plans/YYYY-MM-DD-<topic>-plan.md` unless the project's `CLAUDE.md` or `.claude/foreman.md` names another folder, and commit it on the run's branch. Open it with the spec path and the constraints every task must meet, then one section per task, in build order:
   - **Change.** One change, naming the symbol and the file.
   - **Files.** Each file to edit, create, or delete.
   - **Test first.** `yes` for logic (branches, parsers, calculations, money, permissions, state transitions): the implementer writes the failing test before the code, per the **tdd** skill. `no` for layout, styling, copy, and model calls, with the surface step 8 proves it on. One line of reason either way.
   - **Done when.** The exact command and its expected result, or the observable state.
   The task loop's briefs copy each task's section verbatim.
7. Delegate code-writing. For multi-task work, run the task loop in `references/task-loop/README.md` (an implementer per task, a task review after each, a capped fix loop). A single small task may skip the reviewer when the project's Sizing calls it small. Each implementer is a subagent using `model: "sonnet"`, `effort: "high"` (the code-delegate default) with a specific scope (file paths, named data shape and its organizing structure per **Model the Domain**, a state machine over scattered booleans, a table/registry over branching, a typed model over repeated shape assumptions, chosen before the delegate writes logic, and success criteria). Pick each subagent's reasoning level for the job, per the Subagents section. No "standing by" reply that waits on a nested agent. Comments per **Comments**. Surgical edits, re-ground against the source for upstream-derived files. Port shared-primitive improvements to all consumers and verify each. Commit liberally, unless the project sets its own commit granularity.
8. On a big change (per Sizing), first run the **no-comments** skill on the diff. Then verify on the matching surface. "Inconclusive" or wrong-surface is not a pass. Flag it. When the job names an approved mock (an artifact, a design canvas, design screenshots, or a mock folder), or the owner picked one during this run, run **Visual parity** in mock mode (`playbooks/visual-parity.md`) on every screen and state, at desktop and phone width, before **Opening a PR**. A screen that doesn't match blocks the PR.
9. Run the **blast-radius** skill on the diff: what could this break somewhere else, and is the one fact it's safe because of proven? A confirmed risk goes back to the build step, then verify again.
10. Size the change per `## Sizing` in the project file. A big change gets a code review and a break-it check in a fresh subagent before you land, per the project's Step map. Without a project file, use the plugin defaults.
11. Check for a repeat per **Repeat mistakes**. If this run hit a mistake seen two or more separate times, build the check now, in its own commit. Otherwise log `skip: no repeat`.
12. Unless the project sets its own commit granularity, rebase into small, ordered commits. Stack follow-ups.
   Use the **Sequence Work into Verifiable Units** principle, building, verifying, and committing each small unit before the next.
13. Run **Opening a PR**.

Code-coupled work (one feature, one migration) goes to a single owner with the checkpoint inline. That owner fans out internally after the blocking phase. Parent-level fan-out is for slices that produce independent artifacts (audits, cross-subsystem investigations, competing experiments). Rewrite the checkpoint at phase boundaries. Spawn a fresh owner rather than chaining interrupts.

**Reply:** what you built, what you chose and why, the throughput checkpoint, open decisions. Tables for design alternatives.
