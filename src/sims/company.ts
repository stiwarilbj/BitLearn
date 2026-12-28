import { play } from '../run/flow/band.ts'
import { ruling } from '../run/flow/git.ts'
import type { Place } from '../run/flow/film.ts'

// The numbers behind the simulators of “Together on GitHub”
const ferry =
  'ferry.txt=The last ferry leaves at ten\\nI missed it once\\nSo I count the lights\\nAcross the bay'

// ——— Two laptops and a server. Every step is a command of the practice Git.
export const moves = ['commit', 'push', 'fetch', 'pull'] as const
export type Move = (typeof moves)[number]
export type Step = { who: 'tilda' | 'kofi'; what: Move }
export const longest = 12
export function copies(steps: Step[]) {
  let n = 0
  const p = play(
      `@people tilda kofi\n@commit First songs\n${ferry}\n@push`,
      steps.map(({ who, what }) => {
        const name = who === 'tilda' ? 'Tilda' : 'Kofi'
        return (
          `cd ~/${who}; ` +
          {
            commit: `echo "${++n}" >> ${who}.txt; git add .; git commit -qm "${name}’s idea"`,
            push: 'git push -q',
            fetch: 'git fetch -q',
            pull: 'git pull -q --no-rebase',
          }[what]
        )
      }),
    ),
    // The long name of an automatic merge would fill the narrow pictures.
    places = p.places.map((x) => ({
      ...x,
      rows: x.rows.map((r) => ({ ...r, say: r.say.replace(/^Merge branch.*/, 'Merge') })),
    })),
    of = (name: string) => places.find((x) => x.name === name)!,
    server = [...p.scene.git.servers.values()][0],
    [tilda, kofi] = ['tilda', 'kofi'].map((w) => p.scene.git.repos.get('/home/band/' + w)!),
    ends = [server, tilda, kofi].map((r) => r.branches.get('main')!),
    writers = new Set<string>(),
    line = [ends[0]],
    seen = new Set<string>()
  for (let id; (id = line.pop());) {
    if (seen.has(id)) continue
    seen.add(id)
    const c = server.commits.get(id)!
    if (/’s idea$/.test(c.say.trim())) writers.add(c.who)
    line.push(...c.parents)
  }
  const last = p.said.at(-1),
    step = steps.at(-1),
    who = step?.who === 'tilda' ? 'Tilda' : 'Kofi',
    other = step?.who === 'tilda' ? 'Kofi' : 'Tilda',
    alike = new Set(ends).size === 1
  return {
    places: [of('Tilda'), of('GitHub'), of('Kofi')],
    same: +alike,
    both: +(writers.size > 1),
    refused: p.said.filter((s) => s.bad).length,
    bad: !!last?.bad,
    say: !step
      ? 'Three places, one history. Nobody has written anything new yet.'
      : last!.bad
        ? `Refused. There’s something on GitHub that ${who} doesn’t have yet, and it would be lost. First pull, then push again.`
        : step.what === 'commit'
          ? `A new commit, and only ${who} has it. GitHub and ${other} know nothing about it.`
          : step.what === 'push'
            ? `GitHub has it now. ${other} still has to come and get it.`
            : step.what === 'fetch'
              ? `${who} has a new photo of GitHub, called origin/main. The songs on the desk haven’t changed.`
              : 'Fetched and merged in one go. The songs on the desk are up to date.',
  }
}

// ——— A week of work, cut into requests
export const pieces = [
  { say: 'Put songs in folders', topic: 'order', lines: 60 },
  { say: 'Second verse', topic: 'words', lines: 14 },
  { say: 'A better rhyme in it', topic: 'words', lines: 6 },
  { say: 'Chords for the verse', topic: 'chords', lines: 40 },
  { say: 'Chords for the chorus', topic: 'chords', lines: 40 },
  { say: 'New set list', topic: 'plan', lines: 10 },
  { say: 'New poster text', topic: 'plan', lines: 20 },
  { say: 'Notes for the drums', topic: 'drums', lines: 50 },
]
export const pause = 20
const slots = [
  'Monday morning',
  'Monday noon',
  'Monday evening',
  'Tuesday morning',
  'Tuesday noon',
  'Tuesday evening',
  'Wednesday morning',
  'Wednesday noon',
]
export type Chunk = {
  say: string
  lines: number
  topics: number
  minutes: number
  when: string
  slot: number
}
// June has 20 minutes three times a day. Ten lines take a minute, and every topic four to get into it.
// What doesn’t fit into a break waits for the free hour on Friday.
export function cutUp(cuts: number[]) {
  const groups: (typeof pieces)[] = [[]]
  pieces.forEach((p, i) => {
    groups.at(-1)!.push(p)
    if (cuts.includes(i) && i < pieces.length - 1) groups.push([])
  })
  let slot = 0,
    left = pause
  const chunks: Chunk[] = groups.map((g) => {
    const lines = g.reduce((n, p) => n + p.lines, 0),
      topics = new Set(g.map((p) => p.topic)).size,
      minutes = topics * 4 + lines / 10,
      say = topics > 1 ? 'Various things' : g[0].say
    if (minutes > pause) return { say, lines, topics, minutes, when: 'Friday, 4 p.m.', slot: 99 }
    if (minutes > left + 1e-9) {
      slot++
      left = pause
    }
    left -= minutes
    return { say, lines, topics, minutes, when: slots[slot], slot }
  })
  return {
    chunks,
    longest: Math.max(...chunks.map((c) => c.minutes)),
    breaks: Math.max(...chunks.map((c) => c.slot)) + 1,
    mixed: chunks.filter((c) => c.topics > 1).length,
    total: chunks.reduce((n, c) => n + c.minutes, 0),
  }
}

// ——— Two requests, three buttons
export type Way = 'merge' | 'squash' | 'rebase'
const asked = `@people tilda kofi june
@commit First songs
${ferry}
@push
@at tilda
@branch verse
@commit Second verse
ferry.txt+=The bakary takes in the chairs
@commit wip
ferry.txt+=A dog walks home alone
@commit typo
ferry.txt~bakary~bakery
@push -u origin verse
@run gh pr create --title "Second verse" --body "It was too short."
@at june
@branch drums
@commit Brushes in the verse
drums.txt=Verse: brushes
@commit Sticks in the chorus
drums.txt+=Chorus: sticks
@push -u origin drums
@run gh pr create --title "Softer drums" --body "Only in the verse."`
export function agreed(verse?: Way, drums?: Way) {
  const p = play(asked, [
      'cd ~/kofi',
      ...(verse ? [`gh pr merge 1 --${verse} --delete-branch`] : []),
      ...(drums ? [`gh pr merge 2 --${drums} --delete-branch`] : []),
    ]),
    server = [...p.scene.git.servers.values()][0],
    place: Place = { ...p.places.find((x) => x.server)!, pulls: undefined },
    seen = new Set<string>(),
    line = [server.branches.get('main')!],
    says: string[] = []
  let knots = 0
  for (let id; (id = line.pop());) {
    if (seen.has(id)) continue
    seen.add(id)
    const c = server.commits.get(id)!
    says.push(c.say.split('\n')[0])
    if (c.parents.length > 1) knots++
    line.push(...c.parents)
  }
  return {
    place,
    knots,
    noise: says.filter((s) => s === 'wip' || s === 'typo').length,
    steps: says.filter((s) => /^(Brushes|Sticks)/.test(s)).length,
    commits: says.length - 1,
    ready: !!verse && !!drums,
  }
}

// ——— Who has to say yes? The last rule that fits a file decides.
export const files = [
  { path: 'songs/ferry.txt', want: 'tilda' },
  { path: 'songs/boats.txt', want: 'tilda' },
  { path: 'songs/ferry-drums.txt', want: 'june' },
  { path: 'set.txt', want: 'kofi' },
  { path: 'poster.txt', want: 'kofi' },
  { path: '.github/CODEOWNERS', want: 'tilda' },
]
export const firstRules = `*-drums.txt  @june
songs/       @tilda
*            @kofi`
export function owned(text: string) {
  const rows = text.split('\n').map((l) =>
      l
        .replace(/\s*#.*/, '')
        .trim()
        .split(/\s+/),
    ),
    list = files.map((f) => {
      const at = ruling(
          rows.map((r) => r[0] ?? ''),
          f.path,
        ),
        who = at < 0 ? [] : rows[at].slice(1).map((w) => w.replace('@', '').toLowerCase())
      return { ...f, line: at + 1, who, right: who.length === 1 && who[0] === f.want }
    })
  return {
    list,
    right: list.filter((f) => f.right).length,
    strangers: list.flatMap((f) => f.who).filter((w) => !['tilda', 'kofi', 'june'].includes(w)),
  }
}

// ——— A key is out. What do you do first?
export type Deed = 'remove' | 'rewrite' | 'rotate' | 'ask'
export const deeds: Record<Deed, { name: string; say: string; minutes: number; takes: string }> = {
  remove: { name: 'Delete the file', say: 'and commit', minutes: 2, takes: '2 min' },
  rewrite: {
    name: 'Rewrite the history',
    say: 'without the file, force-push, and everybody clones again',
    minutes: 50,
    takes: '50 min',
  },
  rotate: {
    name: 'Replace the key',
    say: 'at Bandpay: a new one, and switch off the old one',
    minutes: 8,
    takes: '8 min',
  },
  ask: {
    name: 'Write to GitHub support',
    say: 'so that they clear old views',
    minutes: 2880,
    takes: '2 days',
  },
}
export const noticed = 5
export function leaked(order: Deed[]) {
  let now = noticed
  const done: { deed: Deed; from: number; to: number }[] = []
  for (const deed of order) {
    done.push({ deed, from: now, to: now + deeds[deed].minutes })
    now += deeds[deed].minutes
  }
  const has = (d: Deed) => order.includes(d),
    after = (a: Deed, b: Deed) => has(a) && has(b) && order.indexOf(a) > order.indexOf(b),
    off = done.find((d) => d.deed === 'rotate')?.to
  return {
    done,
    now,
    usable: off,
    places: [
      { name: 'In the newest files', there: !has('remove') && !has('rewrite') },
      { name: 'In the history', there: !has('rewrite') },
      { name: 'In old views on GitHub', there: !after('ask', 'rewrite') },
      { name: 'On Kofi’s laptop', there: !has('rewrite') },
      { name: 'With the stranger who found it', there: true },
    ],
  }
}

// ——— One line, two reasons and a limit
export const start = 'I missed it twice'
export function heard(text: string) {
  const line = text.replace(/\s+/g, ' ').trim(),
    count = line ? line.split(' ').filter((w) => /\w/.test(w)).length : 0,
    miss = /\bmiss/i.test(line)
  return {
    tilda: +(miss && /\b(twice|again|two|three|both|every|always|times|often|each)\b/i.test(line)),
    kofi: +(miss && /\bit\s*(,|\.|…|;|:|!|\?|–|—)\s*\w/i.test(line)),
    june: +(count > 0 && count <= 6),
    count,
  }
}
