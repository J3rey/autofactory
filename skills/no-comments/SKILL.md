---
name: no-comments
description: "Check the comments a branch adds or changes: delete the ones that repeat the code, and challenge the ones that excuse a shortcut. Foreman runs it on big changes before verifying. Use for /autofactory:no-comments, 'strip the comments', or 'check the comments on this branch'."
disable-model-invocation: true
---

# No comments

A fresh agent judges the comments. You act on its report. Comments that were there before the branch are out of scope, even when they are bad.

## Scope

Use the files or diff the caller names. Otherwise compare with the project's integration branch: the one its `CLAUDE.md` or `.claude/foreman.md` names, or the remote's default branch. Use `git diff $(git merge-base origin/<integration> HEAD)`, which includes uncommitted edits, plus untracked files. If no comment was added or changed, say so and stop.

Collect the keep-list: the `## Comments` section of `.claude/foreman.md` if it has one, every comment marker the project's `CLAUDE.md` requires, and every marker one of its tests or lints reads.

## Steps

1. Start one `Agent` with `subagent_type: "autofactory:comment-sicko"`, `model: "sonnet"`, `effort: "high"`. Give it the repo path, the exact diff command, any untracked files, and the keep-list. Don't share your own view of the comments.
2. Check each finding against the code. Drop one that is outside the diff, hits the keep-list, or is wrong about the code. Then act:
   - **Delete:** remove the comment and nothing else.
   - **Excuse:** fix the cause when the fix fits inside this change, then delete the comment. Otherwise keep it, make it state the limit honestly, and report it as open. Never delete the note and leave the shortcut hidden.
   - **False:** correct the comment, or delete it if the code already says it. If the code is what's wrong, fix the code.
   - **Moved trigger:** the condition that said when to do the real work was reworded or dropped. If that condition has come true, do the work or report it as open. Restore the old wording either way until the work is done.
3. If you changed any code, run the project's typecheck and the tests that cover it.

One pass. Don't start a second agent to review the result. Work that needs a design, a new dependency, or files this change doesn't touch is reported, not done.

**Reply:** how many comments were deleted, what was fixed, and each excuse still open with its `file:line`.
