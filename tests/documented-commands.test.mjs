import assert from 'node:assert/strict'
import { test } from 'node:test'
import { documentedCommands, wrongValues } from '../scripts/documented-commands.mjs'

const NAMES = ['tasks', 'print', 'view']
const read = (...lines) => documentedCommands(lines.join('\n'), NAMES)
const fence = (language, ...lines) => ['```' + language, ...lines, '```']

test('reads commands in shell blocks and inline', () => {
  const { commands, unread } = read(
    ...fence('bash', '# a note', 'meshy tasks get "TASK ID" \\', '  --format json', 'ls'),
    'Then `meshy tasks wait ID`, or `tasks', 'wait ID` for short. `tasks` alone and `view.html` are not commands.',
  )
  assert.deepEqual(commands.map(({ argv, block }) => [argv.join(' '), block]), [
    ['tasks get TASK ID --format json', true],
    ['tasks wait ID', false],
    ['tasks wait ID', false],
  ])
  assert.deepEqual(unread, [])
})

test('reads the temporary package and a variable set for one command as the command', () => {
  const { commands } = read(...fence('sh', 'MESHY_REGION=cn meshy tasks list', 'A="b c" npm exec --yes --package=meshy-cli@1.2.0 -- meshy tasks list'))
  assert.deepEqual(commands.map(({ argv }) => argv), [['tasks', 'list'], ['tasks', 'list']])
})

test('stops at words the text leaves out', () => {
  assert.deepEqual(read('`meshy tasks get … --bogus`').commands[0].argv, ['tasks', 'get'])
})

test('reports a command it cannot read', () => {
  for (const lines of [
    fence('', 'meshy tasks list'),
    fence('text', 'meshy tasks list'),
    fence('bash', 'cd x && meshy tasks list'),
    fence('bash', 'meshy tasks list | head'),
    fence('bash', 'ID=$(meshy tasks list)'),
    ['', '    meshy tasks list'],
  ]) {
    const { commands, unread } = read(...lines)
    assert.equal(commands.length, 0, lines.join(' '))
    assert.equal(unread.length, 1, lines.join(' '))
  }
})

test('finds the values a flag does not take', () => {
  const flags = [
    { name: '--type', schema: { enum: ['fdm', 'resin', null] } },
    { name: '--formats', schema: { type: 'array', items: { enum: ['glb', 'stl'] } } },
    { name: '--prompt', schema: { type: 'string' } },
  ]
  const wrong = (line) => wrongValues(line.split(' '), flags)
  assert.deepEqual(wrong('print analyze create --type laser'), ['--type laser'])
  assert.deepEqual(wrong('print analyze create --type=laser --formats glb,xyz'), ['--type laser', '--formats xyz'])
  assert.deepEqual(wrong('print analyze create --type fdm|resin --formats glb,stl --prompt laser'), [])
  assert.deepEqual(wrong('print analyze create --type TYPE --formats --type'), [])
})
