/**
 * The `meshy` command lines a Markdown document shows: in its shell blocks (`block: true`), and
 * inline in its text. Each is an argv without the leading `meshy`; the pinned temporary package
 * (`npm exec … -- meshy …`) runs the same command and is read as one.
 */
export function documentedCommands(text) {
  const found = []
  const prose = text.replace(/```(\w*)\n([\s\S]*?)```/g, (_, language, body) => {
    if (/^(bash|sh|shell)$/.test(language)) {
      for (const line of body.replace(/\\\n/g, ' ').split('\n')) add(line, true)
    }
    return ''
  })
  for (const [, code] of prose.matchAll(/`([^`]+)`/g)) add(code, false)
  return found

  function add(source, block) {
    const line = source.trim().replace(/\s+/g, ' ').replace(/^npm exec .*? -- (?=meshy )/, '')
    if (!line.startsWith('meshy ')) return
    const words = (line.match(/(?:"[^"]*"|'[^']*'|[^\s"'])+/g) ?? [])
      .slice(1)
      .map((word) => word.replace(/^(["'])(.*)\1$/, '$2'))
    // "…" stands for words the text leaves out: only what comes before it is a command line.
    const argv = words.includes('…') ? words.slice(0, words.indexOf('…')) : words
    if (argv.length) found.push({ line, argv, block })
  }
}
