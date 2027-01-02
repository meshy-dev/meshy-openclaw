import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const rawSkillMd = readFileSync(join(root, 'skills', 'meshy-openclaw', 'SKILL.md'), 'utf8')

function bulletText(headingPrefix) {
  const lines = rawSkillMd.split('\n')
  const start = lines.findIndex((line) => line.startsWith(`- **${headingPrefix}`))
  assert.notEqual(start, -1, `missing bullet starting with **${headingPrefix}`)
  const collected = [lines[start]]
  for (let i = start + 1; i < lines.length; i += 1) {
    if (!lines[i].startsWith('  ')) break
    collected.push(lines[i])
  }
  return collected.join(' ').replace(/\s+/g, ' ')
}

test('SKILL.md remote image guidance separates interactive approval, unattended runs, and finished preview handover', () => {
  const bullet = bulletText('Images in a remote chat')
  assert.match(bullet, /never ask them to approve a local path they cannot see/i)
  assert.match(bullet, /wait for direction only for a reference image awaiting interactive approval/i)
  assert.match(bullet, /never start a paid create without approval/i)
  assert.match(bullet, /unattended or scheduled run.*\[Delivery\]\(references\/delivery\.md\), \*When nobody can answer\*/i)
  assert.match(bullet, /without stalling or adding new paid authorization/i)
  assert.match(bullet, /rendered preview of a finished model.*complete the model handover anyway/i)
})

test('SKILL.md explicitly gives its multi-view face budget rule precedence over references/pipelines.md', () => {
  const bullet = bulletText('Multi-view face budgets')
  assert.match(bullet, /references\/pipelines\.md/)
  assert.match(bullet, /\b(takes precedence|overrides|supersedes)\b/i)
  assert.match(bullet, /separate[- ]remesh|separate paid `remesh`/i)
  assert.match(bullet, /--should-remesh/)
  assert.match(bullet, /--target-polycount/)
  assert.match(bullet, /--texture-model meshy-n1.*--topology triangle` only/i)
  assert.match(bullet, /existing model/i)
  assert.match(bullet, /explicitly approve/i)
})
