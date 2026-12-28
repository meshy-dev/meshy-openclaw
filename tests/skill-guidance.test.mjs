import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const skillMd = readFileSync(join(root, 'skills', 'meshy-openclaw', 'SKILL.md'), 'utf8').replace(/\s+/g, ' ')

test('SKILL.md remote image guidance separates interactive approval, unattended runs, and finished preview handover', () => {
  assert.match(skillMd, /pause and wait for direction only for a reference image awaiting interactive approval \(never start a paid create without approval\)/i)
  assert.match(skillMd, /for an authorized unattended or scheduled run follow \[Delivery\]\(references\/delivery\.md\), \*When nobody can answer\*, without stalling or adding new paid authorization/i)
  assert.match(skillMd, /for a rendered preview of a finished model, note that it could not be shown and complete the model handover anyway/i)
})

test('SKILL.md overrides vendored pipelines.md for upfront multi-view face budgets without extra paid remesh', () => {
  assert.match(skillMd, /Multi-view face budgets \(`multi-image-to-3d`\)\..*?--should-remesh.*?--target-polycount.*?instead of defaulting to a separate paid `remesh` task/i)
  assert.match(skillMd, /With `--texture-model meshy-n1`, a remeshed create takes `--topology triangle` only/i)
})
