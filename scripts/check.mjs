#!/usr/bin/env node
/**
 * Checks what this repository writes itself: SKILL.md, and how it fits the references. Those are
 * vendored from meshy-3d-agent and validated there. sync-references.mjs --check verifies
 * the generated files, and check-commands.mjs tests the documented commands against a real CLI.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { documentedCommands } from './documented-commands.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const skill = join(root, 'skills', 'meshy-openclaw')
const entry = join(skill, 'SKILL.md')
const text = readFileSync(entry, 'utf8')
const problems = []
const require = (ok, message) => ok || problems.push(message)

const front = text.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? ''
require(/^name: meshy-openclaw$/m.test(front), 'frontmatter: name must be meshy-openclaw')
require(/^description: \S/m.test(front), 'frontmatter: missing description')
require(/^ {4}homepage: https:\/\/github\.com\/meshy-dev\/meshy-openclaw$/m.test(front), 'frontmatter: homepage must be this repository')
// The install hint and the documented runner follow the CLI range the references are written for.
const { cli, minCli } = pkg.meshy
require(front.includes(`\n        package: meshy-cli@${cli}\n`), `frontmatter: the install hint must be meshy-cli@${cli}`)
require(text.includes(`${minCli} or later`), `SKILL.md does not name the minimum CLI ${minCli}`)
const setup = readFileSync(join(skill, 'references', 'setup.md'), 'utf8')
for (const [name, document] of [['SKILL.md', text], ['references/setup.md', setup]]) {
  for (const wanted of [`npm install -g meshy-cli@${cli}`, `--package=meshy-cli@${minCli} `]) {
    require(document.includes(wanted), `${name} does not say "${wanted.trim()}"`)
  }
  for (const [, version] of document.matchAll(/meshy-cli@([\w.-]+)/g)) {
    require(version === cli || version === minCli, `${name}: meshy-cli@${version} is neither ${cli} nor ${minCli}`)
  }
}
// An env gate hides the skill from users who sign in through the browser.
require(!/^ {6}env:/m.test(front), 'frontmatter: no env gate under requires')
require(!/required: true/.test(front), 'frontmatter: every environment variable is optional')

// Every link resolves, and every reference can be reached from SKILL.md.
const reached = new Set()
const queue = [entry]
while (queue.length) {
  const file = queue.pop()
  if (reached.has(file)) continue
  reached.add(file)
  for (const [, target] of readFileSync(file, 'utf8').matchAll(/\[[^\]]*\]\(([^)#]+)(?:#[^)]*)?\)/g)) {
    if (/^[a-z]+:\/\//.test(target)) continue
    const path = join(dirname(file), target)
    require(existsSync(path), `${relative(skill, file)}: broken link: ${target}`)
    if (existsSync(path) && path.endsWith('.md')) queue.push(path)
  }
}
for (const entry of readdirSync(skill, { recursive: true, withFileTypes: true })) {
  const path = join(entry.parentPath, entry.name)
  require(!entry.isFile() || !path.endsWith('.md') || reached.has(path), `not linked from SKILL.md or a reference: ${relative(skill, path)}`)
}

for (const { line, argv, block } of documentedCommands(text).commands) {
  if (!block || /^--(help|version)$/.test(argv[0])) continue
  require(line.includes('--format json'), `command without --format json: ${line}`)
}

if (problems.length) {
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log('SKILL.md is valid')
