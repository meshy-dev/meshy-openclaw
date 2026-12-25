/**
 * The Meshy commands a Markdown document shows: in its shell blocks (`block: true`), and inline in
 * its text. Each is an argv without the leading `meshy`; the pinned temporary package
 * (`npm exec … -- meshy …`) and a variable set for one command (`NAME=value meshy …`) run the same
 * command and are read as one. The text also names commands without `meshy` (`tasks wait`): an
 * inline span that starts with one of `names`, the CLI's top-level commands, is read as one too.
 *
 * `unread` holds the lines that run `meshy` in a form this does not read, so that no command is
 * left out without a word.
 */
export function documentedCommands(text, names = []) {
  const commands = []
  const unread = []
  const prose = text.replace(/^( *)(`{3,}|~{3,})([^\n]*)\n([\s\S]*?)^ *\2[`~]* *$/gm, (_, indent, fence, info, body) => {
    const shell = /^(bash|sh|shell)$/.test(info.trim())
    for (const line of body.replace(/\\\n/g, ' ').split('\n')) read(line, shell ? 'block' : 'other block')
    return ''
  })
  const plain = prose.replace(/`([^`]+)`/g, (_, code) => {
    read(code, 'inline')
    return ' '
  })
  // A command on a line of its own, outside any block (an indented one, for example).
  for (const line of plain.split('\n')) if (/^ *meshy +[a-z-]/.test(line)) unread.push(line.trim())
  return { commands, unread }

  function read(source, place) {
    const line = source.trim().replace(/\s+/g, ' ')
    if (line.startsWith('#')) return
    const command = line.replace(/^(?:[A-Za-z_]\w*=(?:"[^"]*"|'[^']*'|[^\s"'])* )+/, '').replace(/^npm exec .*? -- (?=meshy )/, '')
    const tokens = command.match(/(?:"[^"]*"|'[^']*'|[^\s"'])+/g) ?? []
    const named = tokens[0] === 'meshy' || (place === 'inline' && tokens.length > 1 && names.includes(tokens[0]))
    // Another command on the same line, or a block that is not marked as shell.
    const chained = tokens.some((token) => /^(?:[|&;<>]+|\d?>.*)$|;$/.test(token))
    if (!named || chained || place === 'other block') {
      if (/(?:^|[\s(;&|])meshy +[a-z-]/.test(line)) unread.push(line)
      return
    }
    const words = tokens.slice(tokens[0] === 'meshy' ? 1 : 0).map((word) => word.replace(/^(["'])(.*)\1$/, '$2'))
    // "…" stands for words the text leaves out: only what comes before it is a command line.
    const argv = words.includes('…') ? words.slice(0, words.indexOf('…')) : words
    if (argv.length) commands.push({ line, argv, block: place === 'block' })
  }
}

/**
 * The flag values in `argv` that are not among the ones the CLI's schema lists for the flag
 * (`flags` of `meshy schema COMMAND --format json`). `a|b` in the text means either value; a
 * placeholder in capitals stands for the reader's own.
 */
export function wrongValues(argv, flags) {
  const wrong = []
  argv.forEach((word, at) => {
    const [, name, inline] = word.match(/^(--[a-z0-9-]+)(?:=(.*))?$/) ?? []
    const schema = flags.find((flag) => flag.name === name)?.schema
    const known = schema?.enum ?? schema?.items?.enum
    const value = inline ?? argv[at + 1]
    if (!known || value === undefined || (inline === undefined && value.startsWith('--'))) return
    for (const one of value.split(schema.items ? /[|,]/ : '|')) {
      if (!/^[A-Z][A-Z0-9_]*$/.test(one) && !known.map(String).includes(one)) wrong.push(`${name} ${one}`)
    }
  })
  return wrong
}
