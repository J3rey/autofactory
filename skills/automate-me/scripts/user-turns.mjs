#!/usr/bin/env node
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import readline from 'node:readline'
import { fileURLToPath } from 'node:url'

const MAX_CHARS = 2000

export const projectSlug = (dir) => dir.replace(/[^A-Za-z0-9]/g, '-')

export function projectDirs(root, project) {
  const names = fs.readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)
  if (!project) return names.map((n) => path.join(root, n))
  const base = projectSlug(project)
  return names
    .filter((n) => n === base || n.startsWith(`${base}--claude-worktrees-`))
    .map((n) => path.join(root, n))
}

function userText(entry) {
  if (entry.type !== 'user' || entry.isMeta || entry.isSidechain) return null
  const content = entry.message?.content
  const parts = typeof content === 'string'
    ? [content]
    : Array.isArray(content)
      ? content.filter((p) => p.type === 'text').map((p) => p.text)
      : []
  const text = parts
    .filter((t) => !/^\s*<(system-reminder|local-command|command-stdout|task-notification)/.test(t))
    .join('\n')
    .trim()
  return text || null
}

export async function* userTurns({ root, project, since }) {
  for (const dir of projectDirs(root, project)) {
    for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.jsonl'))) {
      const full = path.join(dir, file)
      if (fs.statSync(full).mtime < since) continue
      const lines = readline.createInterface({ input: fs.createReadStream(full), crlfDelay: Infinity })
      for await (const line of lines) {
        let entry
        try {
          entry = JSON.parse(line)
        } catch {
          continue
        }
        const at = new Date(entry.timestamp)
        if (!(at >= since)) continue
        const text = userText(entry)
        if (text) {
          yield { project: path.basename(dir), session: path.basename(file, '.jsonl'), at: entry.timestamp, text: text.slice(0, MAX_CHARS) }
        }
      }
    }
  }
}

function parseArgs(argv) {
  const args = { root: path.join(os.homedir(), '.claude', 'projects') }
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i]
    if (flag === '--all') args.all = true
    else if (flag === '--since') args.since = new Date(argv[++i])
    else if (flag === '--project') args.project = path.resolve(argv[++i])
    else if (flag === '--root') args.root = argv[++i]
    else throw new Error(`unknown flag ${flag}`)
  }
  if (!args.since || Number.isNaN(args.since.getTime())) throw new Error('--since <ISO date> is required')
  if (Boolean(args.all) === Boolean(args.project)) throw new Error('pass exactly one of --project <path> or --all')
  return args
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const args = parseArgs(process.argv.slice(2))
    for await (const turn of userTurns(args)) process.stdout.write(`${JSON.stringify(turn)}\n`)
  } catch (err) {
    console.error(`user-turns: ${err.message}`)
    console.error('usage: user-turns.mjs --since <ISO> (--project <path> | --all) [--root <dir>]')
    process.exit(1)
  }
}
