### Perf issue

**You own the measurement story. Plan, review, verify the numbers.** Tie every fix to a measurement, don't read source instead of measuring.

A run that spends real money pauses before starting (always-pause).

1. Capture a baseline trace with the matching driver (Playwright or a CDP browser for web, tmux or a PTY for CLIs). Vet the baseline, and each later number, with the **benchmark-checklist** skill.
2. `how` to ground hypotheses. Don't claim a perf ceiling without running it first.
   Try the performance mantras in order, cheapest first:
   1. Don't do it. Stop work whose result nothing uses rather than cheapening it.
   2. Do it, but don't do it again.
   3. Do it less.
   4. Do it later.
   5. Do it when they're not looking.
   6. Do it concurrently.
   7. Do it cheaper.

   When an earlier mantra meets the target, stop.
3. Plan the fix from the trace. If it crosses a function boundary, `architect` first. Delegate implementation to a subagent using `model: "sonnet"`, `effort: "high"` (the code-delegate default). Pick each subagent's reasoning level for the job, per the Subagents section. Review the diff. Capture a post-fix trace.
   Apply the **Sequence Work into Verifiable Units** principle, verifying each attempt before trying the next.
4. Parse and compare the artifacts (JSON to sqlite, diff). "Inconclusive" or wrong-surface is not a pass. Flag it.
5. Run the **blast-radius** skill on the diff: what could this break somewhere else, and is the one fact it's safe because of proven? A confirmed risk goes back to step 3, then measure again.
6. Check for a repeat per **Repeat mistakes**. If this run hit a mistake seen two or more separate times, build the check now, in its own commit. Otherwise log `skip: no repeat`.
7. Cite the measurement in the PR.
8. Run **Opening a PR**.

For sustained improvement against a metric rather than a one-off fix, use the Hillclimb playbook (`playbooks/hillclimb.md`).

**Reply:** baseline number, post-fix number, delta, artifact path.
