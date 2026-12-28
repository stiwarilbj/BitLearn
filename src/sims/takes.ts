import { blame } from '../run/flow/deep.ts'
import { blob, commit, fresh, short, treeId, type Repo } from '../run/flow/repo.ts'
import { hex } from '../run/flow/hash.ts'
import { play } from '../run/flow/band.ts'
import type { Past } from '../read/tape.ts'

// The numbers behind the simulators of “Every Version, Kept”

// ——— Eight files that are one song. Each was made from another one by changing a single line.
const first = [
  'The last ferry leaves at ten',
  'I missed it once',
  'I miss it again',
  'So I count the lights',
  'Across the bay',
  'And nobody waits',
]
export type Copy = {
  name: string
  day: string
  from: number
  line: number
  text: string
  lane: number
  at: number
}
export const copies: Copy[] = [
  { name: 'ferry.txt', day: 'March 3', from: -1, line: 0, text: first[0], lane: 0, at: 0 },
  {
    name: 'ferry_final.txt',
    day: 'March 9',
    from: 0,
    line: 5,
    text: 'And somebody waits',
    lane: 0,
    at: 1,
  },
  {
    name: 'ferry_kofi.txt',
    day: 'March 12',
    from: 1,
    line: 0,
    text: 'The last ferry leaves at nine',
    lane: 1,
    at: 2,
  },
  {
    name: 'ferry_final_v2.txt',
    day: 'March 14',
    from: 1,
    line: 3,
    text: 'So I count the boats',
    lane: 0,
    at: 3,
  },
  {
    name: 'ferry_final_FINAL.txt',
    day: 'March 20',
    from: 3,
    line: 1,
    text: 'I missed it twice',
    lane: 0,
    at: 5,
  },
  { name: 'ferry_new.txt', day: 'March 21', from: 2, line: 4, text: 'Along the bay', lane: 1, at: 4 },
  {
    name: 'ferry_final_v3.txt',
    day: 'March 22',
    from: 5,
    line: 2,
    text: 'I miss it tonight',
    lane: 1,
    at: 6,
  },
  // The youngest date belongs to a file that nobody has written in. Somebody has only copied it.
  {
    name: 'ferry_final (1).txt',
    day: 'April 2',
    from: 1,
    line: 5,
    text: 'And somebody waits',
    lane: 2,
    at: 7,
  },
]
export const textOf = (i: number): string[] => {
  const c = copies[i]
  if (c.from < 0) return first
  return textOf(c.from).map((l, n) => (n === c.line ? c.text : l))
}
export const apartOf = (a: number, b: number) => {
  const [x, y] = [textOf(a), textOf(b)]
  return x.filter((l, i) => l !== y[i]).length
}
export const kin = (a: number, b: number) => copies[a].from === b || copies[b].from === a
// Which files hang together with the first one, by the pairs that were found
export function familyOf(found: [number, number][]): number[] {
  const all = new Set([0])
  for (let more = true; more;) {
    more = false
    for (const [a, b] of found)
      if (all.has(a) !== all.has(b)) {
        all.add(a).add(b)
        more = true
      }
  }
  return [...all].sort((a, b) => a - b)
}
export function treeOf(found: [number, number][]): Past {
  const all = familyOf(found),
    who = ['T', 'T', 'K', 'T', 'T', 'K', 'K', 'J']
  return {
    knots: all.map((i) => ({
      at: copies[i].at,
      who: who[i],
      say: copies[i].name.replace(/^ferry_?|\.txt$/g, '') || 'ferry',
      from: copies[i].from < 0 ? [] : [copies[i].from],
      ghost: false,
      lane: copies[i].lane,
    })),
    lanes: ['', '', ''].slice(0, 1 + Math.max(...all.map((i) => copies[i].lane))),
    notes: [],
  }
}

// ——— One messy evening on the desk: five changes that belong to three different things
export const scraps = [
  { key: 'verse', file: 'ferry.txt', text: 'And somebody waits', topic: 'words' },
  { key: 'rhyme', file: 'ferry.txt', text: 'With the light still on', topic: 'words' },
  { key: 'typo', file: 'boats.txt', text: 'Paper boats, not paper goats', topic: 'typo' },
  { key: 'list', file: 'set.txt', text: 'Paper Boats now comes first', topic: 'list' },
  { key: 'call', file: 'set.txt', text: 'CALL THE LANDLORD!!!', topic: 'private' },
] as const
export type Scrap = (typeof scraps)[number]['key']
export const topics: Record<string, string> = {
  words: 'Give the ferry an ending',
  typo: 'Fix a typo in Paper Boats',
  list: 'Open with Paper Boats',
  private: 'A note to yourself',
}
export function packed(commits: Scrap[][]) {
  const of = (c: Scrap[]) => [...new Set(c.map((k) => scraps.find((s) => s.key === k)!.topic))],
    clean = commits.filter((c) => {
      const t = of(c)
      return (
        t.length === 1 &&
        t[0] !== 'private' &&
        scraps.filter((s) => s.topic === t[0]).every((s) => c.includes(s.key))
      )
    })
  return {
    clean: clean.length,
    mixed: commits.filter((c) => of(c).length > 1).length,
    leaked: +commits.some((c) => c.includes('call')),
    topics: commits.map(of),
  }
}

// ——— The names of four commits, made from everything inside them
export const plot = [
  { who: 'Tilda', say: 'First words', text: 'The last ferry leaves at ten' },
  { who: 'Kofi', say: 'Slower', text: 'I missed it once' },
  { who: 'June', say: 'Softer drums', text: 'I miss it again' },
  { who: 'Tilda', say: 'An ending', text: 'So I count the lights' },
]
export type Card = { who: string; say: string; text: string }
const start = 1797843600
export function chain(cards: Card[]) {
  const r = fresh(),
    seen: string[] = []
  return cards.map((c, i) => {
    seen.push(c.text)
    const tree = new Map([['ferry.txt', seen.join('\n') + '\n']]),
      made = commit(r, {
        who: c.who,
        mail: `${c.who.toLowerCase()}@band.example`,
        at: start + i * 3600,
        parents: i ? [[...r.commits.keys()].at(-1)!] : [],
        tree,
        say: c.say,
      })
    return {
      text: blob(tree.get('ferry.txt')!),
      folder: hex(treeId(tree)),
      id: made.id,
      short: short(made.id),
    }
  })
}
export const names = chain(plot)
export const renamed = (cards: Card[]) => chain(cards).filter((c, i) => c.id !== names[i].id).length

// ——— One song, nine commits. The seventh only moves every line two spaces to the right.
const evenings: { who: string; say: string; edit: (l: string[]) => string[] }[] = [
  {
    who: 'Tilda',
    say: 'First words',
    edit: () => ['The ferry leaves at ten', 'I missed it', 'So I count the stars', 'Across the bay'],
  },
  { who: 'Tilda', say: 'It’s the last ferry', edit: (l) => l.with(0, 'The last ferry leaves at ten') },
  {
    who: 'June',
    say: 'Stars don’t rhyme with anything',
    edit: (l) => l.with(2, 'So I count the lamps'),
  },
  {
    who: 'Kofi',
    say: 'A second time',
    edit: (l) => [...l.slice(0, 2), 'I miss it again', ...l.slice(2)],
  },
  { who: 'Tilda', say: 'Once, to make it funnier', edit: (l) => l.with(1, 'I missed it once') },
  { who: 'June', say: 'Lights are easier to sing', edit: (l) => l.with(3, 'So I count the lights') },
  { who: 'Kofi', say: 'Make room for the chords', edit: (l) => l.map((x) => '  ' + x) },
  { who: 'Tilda', say: 'An ending', edit: (l) => [...l, '  And somebody waits'] },
  { who: 'June', say: 'A title', edit: (l) => ['THE LAST FERRY', ...l] },
]
export type Evening = { id: string; who: string; say: string; lines: string[] }
export const evening: { r: Repo; list: Evening[] } = (() => {
  const r = fresh(),
    list: Evening[] = []
  let now: string[] = []
  evenings.forEach((e, i) => {
    now = e.edit(now)
    const c = commit(r, {
      who: e.who,
      mail: 'x@band.example',
      at: start + i * 86400,
      parents: list.length ? [list.at(-1)!.id] : [],
      tree: new Map([['ferry.txt', now.join('\n') + '\n']]),
      say: e.say,
    })
    list.push({ id: c.id, who: e.who, say: e.say, lines: now })
  })
  return { r, list }
})()
// The same history without its spaces, for looking past them
const flat = (() => {
  const r = fresh(),
    ids: string[] = []
  evening.list.forEach((e, i) => {
    const c = commit(r, {
      who: e.who,
      mail: 'x@band.example',
      at: start + i * 86400,
      parents: ids.length ? [ids.at(-1)!] : [],
      tree: new Map([['ferry.txt', e.lines.map((l) => l.trim()).join('\n') + '\n']]),
      say: e.say,
    })
    ids.push(c.id)
  })
  return { r, ids }
})()
// Who last touched each line, as a place in the list of commits
export function touched(at: number, spaces: boolean): number[] {
  const r = spaces ? evening.r : flat.r,
    ids = spaces ? evening.list.map((e) => e.id) : flat.ids
  return blame(r, 'ferry.txt', ids[at]).map((l) => ids.indexOf(l.c.id))
}
// Every commit that has written this line anew, the latest first
export function trail(at: number, line: number, spaces: boolean): { at: number; text: string }[] {
  const out: { at: number; text: string }[] = []
  let now = at,
    n = line
  while (now >= 0) {
    const when = touched(now, spaces)[n],
      there = evening.list[when].lines,
      // Where this line stood in the commit that has written it
      own = touched(when, spaces),
      own2 = own.map((x, i) => (x === when ? i : -1)).filter((i) => i >= 0)
    const text = evening.list[now].lines[n],
      spot = own2.find((i) => there[i].trim() === text.trim()) ?? own2[0]
    out.push({ at: when, text: there[spot] })
    if (!when) break
    // What stood in its place before. A line that was put in between has no past.
    const past = evening.list[when - 1].lines
    if (there.length !== past.length) {
      const same = past.findIndex((l) => l.trim() === there[spot].trim())
      if (same < 0) break
      n = same
    } else n = spot
    now = when - 1
  }
  return out
}

// ——— Twenty-three hours of work in three days, and then the wrong command
export const worked = 23
export type Push = 'never' | 'evening' | 'always'
// Local commits that nothing points to are kept for 30 days, and thrown away at the next cleanup.
export const grace = 30
export function rescue(every: number, push: Push, day: number) {
  const commits = Array.from({ length: Math.floor(worked / every) }, (_, i) => (i + 1) * every),
    // The evenings are after hour 8 and hour 16.
    sent = push === 'always' ? commits : push === 'evening' ? commits.filter((h) => h <= 16) : [],
    here = day < grace ? (commits.at(-1) ?? 0) : 0,
    there = sent.at(-1) ?? 0,
    back = Math.max(here, there)
  return {
    commits,
    sent,
    here,
    there,
    back,
    lost: worked - back,
    from: back ? (here >= there ? 'reflog' : 'server') : 'nowhere',
  }
}

// ——— Four ways to undo, on three evenings. Real commands run in the background.
const both = `@people tilda kofi
@commit First songs
ferry.txt=The last ferry leaves at ten\\nI missed it once\\nSo I count the lights\\nAcross the bay
@push`
export const mishaps = {
  desk: {
    name: 'Half the song is deleted',
    say: 'The cat walked over the keyboard, and you’ve saved it like that. Nothing is committed.',
    before: `${both}\n@at tilda\n@commit Slower\nferry.txt~I missed it once~I missed it, once\n@desk\nferry.txt=The last ferry leavesssssss`,
    want: 'The last ferry leaves at ten\nI missed it, once\nSo I count the lights\nAcross the bay\n',
  },
  typo: {
    name: 'A typo in the message',
    say: 'Your last commit is called “Slwoer”. It’s only on your laptop so far.',
    before: `${both}\n@at tilda\n@commit Slwoer\nferry.txt~I missed it once~I missed it, once`,
    want: 'The last ferry leaves at ten\nI missed it, once\nSo I count the lights\nAcross the bay\n',
  },
  shared: {
    name: 'A bad idea that Kofi already has',
    say: 'Yesterday’s commit turned the ferry into a bus. It’s on GitHub, and Kofi has written something on top.',
    before: `${both}\n@at tilda\n@commit It’s a bus now\nferry.txt~The last ferry~The last bus\n@push\n@at kofi\n@commit Kofi’s chords\nchords.txt=Am F C G`,
    want: 'The last ferry leaves at ten\nI missed it once\nSo I count the lights\nAcross the bay\n',
  },
} as const
export type Mishap = keyof typeof mishaps
export const undos = {
  restore: 'git restore ferry.txt',
  amend: 'git commit --amend -m "Slower"',
  reset: 'git reset --hard HEAD~1',
  revert: 'git revert --no-edit HEAD',
} as const
export type Undo = keyof typeof undos
export function undone(what: Mishap, how?: Undo) {
  const m = mishaps[what],
    p = play(
      m.before,
      how ? ['cd ~/tilda', undos[how], 'git push', 'cd ~/kofi', 'git pull --no-rebase'] : [],
    ),
    text = p.read('/home/band/tilda/ferry.txt') ?? '',
    kofi = p.read('/home/band/kofi/ferry.txt') ?? '',
    tilda = p.places.find((x) => x.name === 'Tilda')!,
    names = tilda.rows.filter((r) => !r.ghost).map((r) => r.say),
    pushed = !p.said[2]?.bad,
    good =
      text === m.want &&
      !names.includes('Slwoer') &&
      names.includes(what === 'shared' ? 'It’s a bus now' : 'Slower')
  const fixed = !!how && pushed && good && kofi === text
  return {
    places: p.places,
    text,
    said: p.said[1]?.text ?? '',
    pushed,
    fixed,
    say: !how
      ? ''
      : fixed
        ? {
            desk: 'The page is back as it was in the last commit. The history didn’t change at all.',
            typo: 'A new commit took the place of the old one. Nobody noticed, since nobody had it.',
            shared:
              'A second commit does the opposite of the first. Both stay, and Kofi gets the ferry back with a normal pull.',
          }[what]
        : !pushed
          ? 'GitHub doesn’t take this. It still has the old commit, and so does Kofi. You’ve only changed your own copy.'
          : what === 'desk'
            ? how === 'reset'
              ? 'The deleted lines are back, but “Slower” is gone from your history. That was one step too far.'
              : how === 'revert'
                ? 'Git refuses, because it would have to write into a page with changes that aren’t committed.'
                : 'This only changed the name of a commit. The page on the desk is still broken.'
            : what === 'typo'
              ? how === 'reset'
                ? 'The typo is gone, and so is your work.'
                : how === 'revert'
                  ? 'Now there are two commits, the typo is still in the first one, and your new line is gone.'
                  : 'Nothing happened. There’s nothing on the desk that differs from the last commit.'
              : 'Nothing happened. The page on the desk is the one from the last commit, bus included.',
  }
}
