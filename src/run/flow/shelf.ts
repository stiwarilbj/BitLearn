// The setup of a pipeline in words: which files each commit holds, and which rules apply. It only reads the
// lines, so the page doesn’t need the pipeline itself before somebody presses Run.
export type Shelf = { title: string; files: { name: string; text: string }[] }
export function shelves(before: string): { groups: Shelf[]; notes: string[] } {
  const groups: Shelf[] = [{ title: 'In the repository:', files: [] }],
    notes: string[] = [],
    secrets: string[] = []
  for (const l of before.split('\n')) {
    const [what, ...rest] = l.split(' ')
    const option = (k: string) => rest.find((x) => x.startsWith(k + '='))?.slice(k.length + 1)
    if (what === '@on') {
      const say = l.match(/ say=(.*)$/)?.[1] ?? 'More changes',
        by = option('by') ?? 'Jonna'
      groups.push({
        title: rest[0] === 'main' ? `Then ${by}: ${say}` : `${by} on ${rest[0]}: ${say}`,
        files: [],
      })
    } else if (what === '@secret') secrets.push(l.slice(8).split('=')[0])
    else if (what === '@var') notes.push(`Variable ${l.slice(5)}`)
    else if (what === '@environment') {
      const who = option('reviewers')?.replaceAll(',', ' or '),
        wait = option('wait'),
        from = option('branches')
      const rules = [who && `needs ${who}`, wait && `waits ${wait}`, from && `only from ${from}`].filter(
        Boolean,
      )
      notes.push(`Environment ${rest[0]}${rules.length ? ': ' + rules.join(', ') : ''}`)
    } else if (what === '@require') notes.push(`Required checks: ${rest.join(' ')}`)
    else if (what === '@runners')
      notes.push(rest[0] === '1' ? 'Only one runner' : `Only ${rest[0]} runners`)
    else if (what === '@trust') notes.push(`The cloud trusts ${rest[1]} as ${rest[0]}`)
    else if (what === '@package')
      notes.push(
        `Package ${rest[0]} ${rest[1]}${option('from') ? ` appears after ${option('from')}` : ''}`,
      )
    else if (!/^[@$>-]/.test(l) && l.includes('='))
      groups.at(-1)!.files.push({
        name: l.slice(0, l.indexOf('=')),
        text: l.slice(l.indexOf('=') + 1).replaceAll('\\n', '\n'),
      })
  }
  if (secrets.length) notes.unshift(`${secrets.length > 1 ? 'Secrets' : 'Secret'} ${secrets.join(', ')}`)
  // A long history is told in one line
  const full = groups.filter((g) => g.files.length)
  if (full.length > 5) notes.push(`${full.length - 1} more commits`)
  return { groups: full.length > 5 ? full.slice(0, 1) : full, notes }
}
