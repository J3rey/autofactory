#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

# (a) manifest + skills validate
claude plugin validate .

# (b) nothing project-specific leaks into the plugin (this script is excluded so its own pattern doesn't match)
# only files git would push (tracked or untracked-not-ignored); engine-written .claude-plugin/types/ is gitignored
if git ls-files -co --exclude-standard -z | grep -zv '^scripts/check.sh$' | xargs -0 grep -niE 'loopy|betteryourads|lucentwooo|pnwnorqczyzqsxklaqbh|tryloopy'; then
  echo "check: leak found" >&2
  exit 1
fi

# (c) poteto-mode / pstack: names are fully renamed (README.md keeps credit prose)
if grep -rnE 'poteto-mode|poteto-agent|pstack:' --exclude-dir=.git --exclude=README.md skills agents; then
  echo "check: stale pstack names found" >&2
  exit 1
fi

# (d) Claude models only: no Grok/GPT slugs in skills or agents
if grep -rniE 'grok|gpt-[0-9]' skills agents; then
  echo "check: non-Claude model slug found" >&2
  exit 1
fi

# (e) the user-report recipe exists and is registered
test -f skills/foreman/playbooks/user-report.md && grep -q 'user-report.md' skills/foreman/SKILL.md

# (f) hook tests (list files: the directory form fails on Node 22)
node --test hooks/*.test.mjs
node --test skills/foreman/scripts/check-plan.test.mjs skills/foreman/scripts/run-state.test.mjs skills/automate-me/scripts/user-turns.test.mjs

# (g) no Cursor vocabulary or removed-skill references left in skills, agents or hooks
if grep -rnE 'AskQuestion\b|generalPurpose|readonly: true|environment: "cloud"|cursor-team-kit|Bugbot|bugbot|\.cursor/|\.mdc\b|setup-pstack|pstack-models|technical-writing|principle-[a-z]|docs/harness|Harness section' skills agents hooks; then
  echo "check: stale vocabulary found" >&2
  exit 1
fi
if grep -rnE '\bCursor\b' skills agents hooks; then
  echo "check: Cursor mentioned" >&2
  exit 1
fi

# (h) gh is the only forge: no forge-CLI "origin" references in skills
if grep -rnE 'origin pr |command -v origin' skills; then
  echo "check: origin forge CLI mentioned" >&2
  exit 1
fi

claude plugin test . >/dev/null
echo "check: ok"
