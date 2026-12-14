---
name: blast-radius
description: "Find what a change could break somewhere else before it ships, beyond the diff, and prove the one fact it's safe because of by running real code. Foreman runs it on every code change before landing. Use for /autofactory:blast-radius, 'blast radius of X', 'what could this break', or reviewing a small diff you don't trust."
disable-model-invocation: true
---

# Blast radius

Find what a change breaks somewhere else, before it ships. Report the risks. Do not apply fixes.

`how` tells you what the code does. `why` tells you why it's shaped that way. Blast radius tells you what it breaks somewhere else. Listing the callers is not the job. The job is the breakage a symbol search won't show you.

## Size it

Run it yourself, without subagents.

- **Skip** a diff that only touches copy, styling, docs, comments or tests. Say so in one line.
- **Small change.** Do steps 1, 2 and 5, and step 3 only for the shared things the diff touches. Hand back a few lines.
- **Big change.** Do every step. Hand the safety fact and the risks to the code review and break-it check as their starting points. Don't run a second review here.

## Steps

1. Read the change. The diff, the symbols it adds, changes, and deletes, and what it now does differently, including the part the diff doesn't spell out.
2. Find the one fact it's safe because of, such as "this call only drops already-dead cache entries and does nothing else". If it holds, most risky cases are cleared at once. Spend your time here, not on a long list of maybes.
3. Look where a symbol search stops. Read the source of the library you call, and check its pinned version and any local patch. Work out when things run: retries, unmount and teardown, two requests at once. Follow the data: rows already saved in the old shape, the JSON an API returns, a DB column, another program reading the same bytes, a feature flag, code three hops downstream.
4. Give each risk a real chance of happening and a real cost if it does. Keep the risks you confirmed. List the ones you checked and cleared separately. Cite a real `file:line`. A search that finds nothing is still an answer. Never make up a caller or an API.
5. Prove the one fact. Write a script or test that runs the real code, run it, and paste what happened.

## How sure are you

A writeup that sounds right is worthless, because it reads as convincing whether or not it's true. Get the safety fact as far down this list as is cheap, and say where it stopped.

1. You said so. Worthless on its own.
2. You pointed at the line. A real `file:line`, or the library's own source.
3. You showed the bad case can't happen. You walked the failure step by step and it doesn't reach.
4. You ran it. A script or test that calls the real code and fails loud if you're wrong.
5. You reproduced it in the running app.

Stay inside the project file's `## Reproduce` limits. Never spend money, write to a production database, or do anything else on foreman's always-pause list to prove a fact. If that is the only way, stop at the level you reached and mark it unproven.

## What to hand back

- **What it does.** What changed, including the part that isn't obvious.
- **The one fact it's safe because of.** State it, say which level you got it to, and show the proof. If you couldn't prove it, write unproven.
- **Risks.** Each names how it breaks, the `file:line`, how likely and how bad, and how to check.
- **Cleared.** What you checked and why it's fine.
- **Before you merge.** The cheapest test or repro that catches the real bug, including the script you wrote.

Inside a foreman run, a confirmed risk goes back to the fix step before landing. An unproven fact goes in the final reply and the PR body, never left out.

Write it through the **unslop** skill (`../unslop/SKILL.md`).

**Reply:** the writeup above, with the one safety fact either proven or marked unproven.
