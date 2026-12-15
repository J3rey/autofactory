import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const script = fileURLToPath(new URL('./user-turns.mjs', import.meta.url))

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'user-turns-'))
  const write = (dir, lines) => {
    fs.mkdirSync(path.join(root, dir), { recursive: true })
    fs.writeFileSync(path.join(root, dir, 's1.jsonl'), lines.map((l) => (typeof l === 'string' ? l : JSON.stringify(l))).join('\n'))
  }
  const turn = (text, timestamp = '2026-12-10T00:00:00Z', extra = {}) => ({ type: 'user', timestamp, message: { content: text }, ...extra })
  write('-repo-app', [
    turn('keep replies short'),
    turn('too old', '2026-11-01T00:00:00Z'),
    turn('<system-reminder>noise</system-reminder>'),
    turn([{ type: 'tool_result', content: 'output' }]),
    turn([{ type: 'text', text: 'use rebase, not merge' }]),
    turn('meta', undefined, { isMeta: true }),
    { type: 'assistant', timestamp: '2026-12-10T00:00:00Z', message: { content: 'reply' } },
    'not json',
  ])
  write('-repo-app--claude-worktrees-feature-x', [turn('from a worktree')])
  write('-repo-app-other', [turn('different repo')])
  return root
}

const run = (...args) => spawnSync('node', [script, ...args], { encoding: 'utf8' })
const texts = (out) => out.stdout.trim().split('\n').map((l) => JSON.parse(l).text)

test('current project keeps its worktrees and drops tool output, reminders, meta and old turns', () => {
  const out = run('--root', fixture(), '--since', '2026-12-01', '--project', '/repo/app')
  assert.equal(out.status, 0, out.stderr)
  assert.deepEqual(texts(out).sort(), ['from a worktree', 'keep replies short', 'use rebase, not merge'])
})

test('--all reads every project', () => {
  const out = run('--root', fixture(), '--since', '2026-12-01', '--all')
  assert.ok(texts(out).includes('different repo'))
})

test('scope is required', () => {
  const out = run('--root', fixture(), '--since', '2026-12-01')
  assert.equal(out.status, 1)
  assert.match(out.stderr, /exactly one of --project/)
})
