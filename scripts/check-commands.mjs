#!/usr/bin/env node
/**
 * Proves that the Meshy CLI has the commands SKILL.md and the references document, with a CLI
 * installed beside the repository:
 *
 *   npm install --prefix /tmp/meshy-cli meshy-cli@1
 *   MESHY_CLI_BIN=/tmp/meshy-cli/node_modules/.bin/meshy npm run check:commands
 *
 * Each command and flag is looked up in the CLI's own help. A command in a shell block that creates
 * a task also runs with --dry-run, which checks its values and prints the request instead of sending
 * it. Every other command, whole or not, has its values compared with the ones `meshy schema` lists;
 * the CLI's own commands (Creative Lab, downloads, local helpers) have no schema, so there only the
 * command and its flags are checked. A flag or a verb the text names alone (`--ai-model`,
 * `create --wait`) is not checked. The meshy-cli files and sections the skill cites are read from
 * the CLI. Nothing needs a login or reaches Meshy: the CLI gets an empty home, its built-in API
 * reference and an unreachable API.
 */
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { documentedCommands, wrongValues } from './documented-commands.mjs'

if (!process.env.MESHY_CLI_BIN) {
  console.error('Set MESHY_CLI_BIN to the meshy command to check against')
  process.exit(2)
}
const cli = resolve(process.env.MESHY_CLI_BIN)
const root = fileURLToPath(new URL('..', import.meta.url))
const skill = join(root, 'skills', 'meshy-openclaw')
const { minCli } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).meshy

const home = mkdtempSync(join(tmpdir(), 'meshy-commands-'))
process.on('exit', () => rmSync(home, { recursive: true, force: true }))
const env = {
  PATH: process.env.PATH,
  HOME: home,
  USERPROFILE: home,
  MESHY_CONFIG_DIR: join(home, 'config'),
  MESHY_KEYRING: 'file',
  MESHY_CATALOG: 'embedded',
  MESHY_BASE_URL_V2: 'http://127.0.0.1:9/openapi/v2',
  MESHY_CLI_NO_BROWSER: '1',
}
for (const name of ['SystemRoot', 'WINDIR', 'PATHEXT', 'TMPDIR', 'TEMP', 'TMP']) {
  if (process.env[name]) env[name] = process.env[name]
}
function meshy(args) {
  const run = spawnSync(cli, args, { cwd: home, encoding: 'utf8', env, timeout: 60000 })
  if (run.error) throw run.error
  return run
}

// What the documents' placeholders stand for. Any other upper-case word stays as it is.
const TASK_ID = '0193a1b2-0000-7000-8000-000000000001'
const PLACEHOLDERS = {
  PRODUCT: 'figure',
  STAGE: 'prototype',
  RESOURCE: 'image-to-3d',
  COMMAND: 'remesh create',
  ACTION_ID: '92',
  ACTION_IDS: '0,1',
  MODEL_SOURCE: 'https://example.com/model.glb',
  TEXTURED_GLB_URL: 'https://example.com/model.glb',
}
function fill(argv) {
  return argv.flatMap((word) => {
    if (word in PLACEHOLDERS) return PLACEHOLDERS[word].split(' ')
    if (/^[A-Z][A-Z0-9_]*_ID$/.test(word)) return TASK_ID
    if (/^[A-Z][A-Z0-9_]*_(PATH|IMAGE)$/.test(word)) return 'https://example.com/image.png'
    return word
  })
}

// The command a line runs and its flags, from the CLI's help. Help for words that name no command
// is the nearest group's, so the usage line tells which one answered.
const helps = new Map()
function help(words) {
  const key = words.join(' ')
  if (!helps.has(key)) helps.set(key, meshy([...words, '--help']).stdout)
  return helps.get(key)
}
function command(argv) {
  const words = []
  for (const word of argv) {
    if (word.startsWith('-') || !/^[a-z][a-z0-9-]*$/.test(word)) break
    if (!new RegExp(`^  meshy ${[...words, word].join(' ')}(?: |$)`, 'm').test(help([...words, word]))) break
    words.push(word)
  }
  const text = help(words)
  const flags = new Set([...text.matchAll(/^ +(?:(-\w), +)?(--[a-z0-9-]+)/gm)].flatMap(([, short, long]) => [short, long]))
  // A group (`meshy tasks`) lists its commands and runs none of its own.
  return { words, flags, group: /^Available Commands:/m.test(text) }
}

// The values each flag of an API command takes, from its schema; none for the CLI's own commands.
const schemas = new Map()
function schema(words) {
  const key = words.join(' ')
  if (!schemas.has(key)) {
    const run = meshy(['schema', ...words, '--format', 'json'])
    schemas.set(key, (run.status === 0 && JSON.parse(run.stdout).result.flags) || [])
  }
  return schemas.get(key)
}

const problems = []
const counts = { commands: 0, dryRuns: 0 }
function check(where, { line, argv: documented, block }) {
  const argv = fill(documented)
  const fail = (message) => problems.push(`${where}: ${message}: ${line}`)
  if (/^--(version|help)$/.test(argv[0])) return
  counts.commands++
  const { words, flags, group } = command(argv)
  const next = argv[words.length]
  if (!words.length || (group && (block || (next && !next.startsWith('-'))))) return fail('no such command')
  for (const word of argv) {
    const flag = word.split('=')[0]
    if (word.startsWith('-') && !flags.has(flag)) fail(`no flag ${flag}`)
  }
  if (!block || !flags.has('--dry-run')) {
    for (const value of wrongValues(argv, schema(words))) fail(`no value ${value}`)
    return
  }
  counts.dryRuns++
  const run = meshy([...argv, ...(argv.includes('--dry-run') ? [] : ['--dry-run'])])
  let envelope
  try {
    envelope = JSON.parse(run.stdout)
  } catch {
    return fail(`no JSON envelope (exit ${run.status})`)
  }
  if (!envelope.ok) fail(envelope.error?.message ?? `exit ${run.status}`)
  for (const warning of envelope.warnings ?? []) fail(warning.message)
}

const version = meshy(['--version']).stdout.trim()
const older = version.localeCompare(minCli, 'en', { numeric: true }) < 0
if (!/^\d+\.\d+\.\d+/.test(version) || older || version.split('.')[0] !== minCli.split('.')[0]) {
  console.error(`${cli} is "${version}", not a ${minCli.split('.')[0]}.x from ${minCli}`)
  process.exit(1)
}

const [, listed = ''] = help([]).match(/^Available Commands:\n((?: .*\n)+)/m) ?? []
const names = [...listed.matchAll(/^ +([a-z][a-z0-9-]*) /gm)].map(([, name]) => name)
if (!names.includes('tasks')) throw new Error('cannot read the command list in meshy --help')

const cited = new Map()
const files = readdirSync(skill, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
  .map((entry) => join(entry.parentPath, entry.name))
for (const file of files) {
  const text = readFileSync(file, 'utf8')
  const where = relative(root, file)
  const { commands, unread } = documentedCommands(text, names)
  for (const found of commands) check(where, found)
  for (const line of unread) problems.push(`${where}: cannot read this command (write one per line in a bash block, or inline): ${line}`)
  // `meshy-cli/references/auth.md`, sections 1 and 2
  const citation = /`(meshy-cli\/[\w./-]+\.md)`(?:, sections? (\d+)(?: and (\d+))?)?/g
  for (const [, path, ...sections] of text.replace(/\s+/g, ' ').matchAll(citation)) {
    if (!cited.has(path)) cited.set(path, new Map())
    for (const number of sections.filter(Boolean)) cited.get(path).set(number, where)
  }
}
for (const [path, sections] of cited) {
  const run = meshy(['skills', 'read', path, '--format', 'json'])
  if (run.status !== 0) {
    problems.push(`the CLI carries no ${path}`)
    continue
  }
  const { content } = JSON.parse(run.stdout).result
  for (const [number, where] of sections) {
    if (!new RegExp(`^## ${number}\\. `, 'm').test(content)) problems.push(`${where}: ${path} has no section ${number}`)
  }
}

if (problems.length) {
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log(`meshy-cli ${version} has the ${counts.commands} documented commands (${counts.dryRuns} dry runs) and the ${cited.size} cited files`)
