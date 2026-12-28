import { play, type Played } from '../run/flow/band.ts'
import { blend } from '../run/flow/repo.ts'
import { pastOf, type Past } from '../read/tape.ts'

// The numbers behind the simulators of “Many Versions at Once”
const ferry =
  'ferry.txt=The last ferry leaves at ten\\nI missed it once\\nSo I count the lights\\nAcross the bay'

// ——— Notes on a history. Every button is one command in the practice Git.
export const stickers = {
  commit: 'git commit',
  branch: 'git branch loud',
  loud: 'git switch loud',
  main: 'git switch main',
  loose: 'git switch --detach HEAD~1',
} as const
export type Sticker = keyof typeof stickers
export const most = 9
const shelf = `@git
@commit First songs
${ferry}
@commit by=June Softer drums
set.txt=Ferry`
export function wander(steps: Sticker[]) {
  let n = 0
  const p = play(
      shelf,
      steps.map((s) =>
        s === 'commit'
          ? `echo "${++n}" >> ideas.txt; git add .; git commit -qm "Idea ${n}"`
          : stickers[s],
      ),
    ),
    place = p.places[0],
    r = [...p.scene.git.repos.values()][0],
    at = (name: string) => r.branches.get(name),
    before = (id?: string): Set<string> => {
      const all = new Set<string>(),
        line = id ? [id] : []
      for (let x; (x = line.pop());)
        if (!all.has(x)) {
          all.add(x)
          line.push(...(r.commits.get(x)?.parents ?? []))
        }
      return all
    },
    [main, loud] = [before(at('main')), before(at('loud'))],
    has = !!at('loud'),
    detached = 'id' in r.head
  const last = p.said.at(-1),
    kind = steps.at(-1)
  return {
    place,
    has,
    detached,
    ahead: has ? [...loud].filter((x) => !main.has(x)).length : 0,
    behind: has ? [...main].filter((x) => !loud.has(x)).length : 0,
    ghosts: place.rows.filter((x) => x.ghost).length,
    bad: !!last?.bad,
    say: !kind
      ? 'One history, one note. HEAD shows which note you’re holding right now.'
      : last!.bad
        ? kind === 'branch'
          ? 'There’s already a branch with this name.'
          : kind === 'loud'
            ? 'There’s no branch with this name yet.'
            : 'Git refuses. There’s no commit to go to from here.'
        : kind === 'commit'
          ? detached
            ? 'A new commit, but no note moved along, because HEAD isn’t holding one. If you leave now, nothing points to it.'
            : 'A new commit. Only the note that HEAD is holding moved along.'
          : kind === 'branch'
            ? 'A new note on the same commit. It’s a file with 41 characters, and you’re still holding the old one.'
            : kind === 'loose'
              ? 'HEAD points straight to a commit now, not to a note. That’s good for looking around.'
              : place.rows.some((x) => x.ghost)
                ? 'HEAD is holding a note again. The commit that you made without one is left behind.'
                : 'Only HEAD has moved, and with it the files in the folder. The history stayed the same.',
  }
}

// ——— Where do two lines meet, and what would a merge do?
const net =
  'main:0T First words,2K Louder,5T An encore,8J New order|loud:3K<2 Slower,6K Softer,9K<8 A bridge|bridge:4J<2 Second voice,7J Whistle'
export type Two = { into: number; from: number }
export type Outcome = 'done' | 'forward' | 'both'
export const web = pastOf(net)
const behind = (n: number): number[] => {
  const k = web.knots.find((x) => x.at === n)!
  return [...new Set([n, ...k.from.flatMap(behind)])].sort((a, b) => b - a)
}
export function meet({ into, from }: Two) {
  const [a, b] = [behind(into), behind(from)],
    at = a.find((x) => b.includes(x))!,
    outcome: Outcome = at === from ? 'done' : at === into ? 'forward' : 'both',
    say = (n: number) => web.knots.find((k) => k.at === n)!.say
  return {
    at,
    outcome,
    ours: a.filter((x) => !b.includes(x)).map(say),
    theirs: b.filter((x) => !a.includes(x)).map(say),
    base: say(at),
    picture: pastOf(net, `main*@${into}|loud@${from}`) as Past,
  }
}

// ——— Three texts and what comes out: the same function that merges in the practice Git
export const chorus = [
  'The last ferry leaves at ten',
  'I missed it once',
  'I miss it again',
  'So I count the lights',
  'Across the bay',
].join('\n')
export const hers = chorus
  .replace('leaves at ten', 'left at ten')
  .replace('missed it once', 'missed it twice')
export const his = chorus
  .replace('missed it once', 'missed it, once')
  .replace('Across the bay', 'Along the bay')
const tidy = (s: string) => s.replace(/\n+$/, '') + '\n'
export type Row = { text: string; kind: 'calm' | 'ours' | 'theirs' | 'twin' | 'left' | 'right' | 'mark' }
export function united(tilda: string, kofi: string) {
  const o = chorus.split('\n'),
    m = blend(tidy(chorus), tidy(tilda), tidy(kofi), ['HEAD', 'kofi']),
    rows: Row[] = []
  let side: 'left' | 'right' | '' = ''
  for (const text of m.text.replace(/\n$/, '').split('\n')) {
    if (/^(<{7}|={7}|>{7})/.test(text)) {
      side = text[0] === '<' ? 'left' : text[0] === '=' ? 'right' : ''
      rows.push({ text, kind: 'mark' })
      continue
    }
    const [t, k, was] = [tilda, kofi, chorus].map((s) => s.split('\n').includes(text))
    rows.push({ text, kind: side || (was ? 'calm' : t && k ? 'twin' : t ? 'ours' : 'theirs') })
  }
  const differ = (s: string) => {
    const l = s.replace(/\n+$/, '').split('\n')
    return Math.max(l.filter((x) => !o.includes(x)).length, o.filter((x) => !l.includes(x)).length)
  }
  return {
    rows,
    clashes: rows.filter((r) => r.text.startsWith('<<<<<<<')).length,
    tilda: differ(tilda),
    kofi: differ(kofi),
  }
}

// ——— A branch that Kofi already has. Tilda merges or rebases, then Kofi catches up.
export const catchup = {
  pull: 'git pull --no-rebase',
  rebase: 'git pull --rebase',
  reset: 'git fetch; git reset --hard origin/loud',
} as const
export type Catch = keyof typeof catchup
const shared = `@people tilda kofi june
@commit First songs
${ferry}
@push
@at tilda
@branch loud
@commit Loud verse
ferry.txt~I missed it once~I MISSED IT ONCE
@commit Loud ending
ferry.txt~Across the bay~ACROSS THE BAY
@push -u origin loud
@at kofi
@fetch
@run git switch -q loud
@commit Loud bass
bass.txt=E E G A
@at june
@commit An encore
set.txt=Ferry, twice
@push`
export function replay(way: 'merge' | 'rebase', how?: Catch) {
  const p = play(shared, [
      'cd ~/tilda; git fetch -q',
      way === 'merge' ? 'git merge -q -m "Bring in main" origin/main' : 'git rebase -q origin/main',
      way === 'merge' ? 'git push -q' : 'git push -q --force-with-lease',
      'cd ~/kofi',
      ...(how ? catchup[how].split('; ') : ['git fetch -q']),
    ]),
    kofi = p.places.find((x) => x.name === 'Kofi')!,
    repo = p.scene.git.repos.get('/home/band/kofi')!,
    seen = new Set<string>(),
    says: string[] = [],
    line = [repo.branches.get('loud')!]
  let knots = 0
  for (let id; (id = line.pop());) {
    if (seen.has(id)) continue
    seen.add(id)
    const c = repo.commits.get(id)!
    says.push(c.say.trim())
    if (c.parents.length > 1) knots++
    line.push(...c.parents)
  }
  return {
    places: [p.places.find((x) => x.name === 'Tilda')!, p.places.find((x) => x.server)!, kofi],
    twins: says.length - new Set(says).size,
    knots,
    bass: says.includes('Loud bass'),
    said: p.said,
  }
}

// ——— Nine steps that nobody else needs to see
export type Act = 'pick' | 'fixup' | 'drop'
export type Task = { key: number; act: Act }
export const messy: { say: string; file: string }[] = [
  { say: 'Second verse', file: 'ferry.txt' },
  { say: 'wip', file: 'ferry.txt' },
  { say: 'New set list', file: 'set.txt' },
  { say: 'typo', file: 'ferry.txt' },
  { say: 'fix', file: 'ferry.txt' },
  { say: 'set list again', file: 'set.txt' },
  { say: 'just a test', file: 'test.txt' },
  { say: 'delete the test', file: 'test.txt' },
  { say: 'now really', file: 'ferry.txt' },
]
const mess = `@git
@commit First songs
${ferry}
set.txt=The Last Ferry\\nPaper Boats
@branch verse
@commit Second verse
ferry.txt+=The bakary puts out the chairs
@commit wip
ferry.txt+=A dog walks home alone
@commit New set list
set.txt=Paper Boats\\nThe Last Ferry
@commit typo
ferry.txt~bakary~bakery
@commit fix
ferry.txt~puts out the chairs~takes in the chairs
@commit set list again
set.txt=Paper Boats\\nThe Last Ferry\\nEncore
@commit just a test
test.txt=Does this work?
@commit delete the test
-test.txt
@commit now really
ferry.txt~A dog walks home alone~A dog walks home without me`
export const plan = (): Task[] => messy.map((_, key) => ({ key, act: 'pick' }))
export function tidied(tasks: Task[]) {
  const p = play(mess),
    r = [...p.scene.git.repos.values()][0],
    old: string[] = []
  for (
    let c = r.commits.get(r.branches.get('verse')!);
    c?.parents.length;
    c = r.commits.get(c.parents[0])
  )
    old.unshift(c.id)
  const want = r.commits.get(old.at(-1)!)!.tree,
    list = tasks.map((t) => `${t.act} ${old[t.key].slice(0, 7)} ${messy[t.key].say}`).join('\n')
  p.scene.sh.put('/tmp/plan', { text: list + '\n', mode: 0o666 } as never)
  const said = p.scene.sh
      .run('GIT_SEQUENCE_EDITOR="cp /tmp/plan" git rebase -i main', false)
      .map((e) => e.out ?? e.error?.text ?? '')
      .join('\n'),
    stopped = !!r.merging || /error|CONFLICT|cannot/.test(said),
    now: { say: string; files: string[] }[] = []
  if (!stopped)
    for (
      let c = r.commits.get(r.branches.get('verse')!);
      c?.parents.length;
      c = r.commits.get(c.parents[0])
    ) {
      const was = r.commits.get(c.parents[0])!.tree
      now.unshift({
        say: c.say.trim().split('\n')[0],
        files: [...new Set([...c.tree.keys(), ...was.keys()])].filter(
          (f) => c!.tree.get(f) !== was.get(f),
        ),
      })
    }
  const tree = stopped ? undefined : r.commits.get(r.branches.get('verse')!)!.tree,
    missing = tree
      ? [...new Set([...want.keys(), ...tree.keys()])].filter((f) => want.get(f) !== tree.get(f))
      : []
  return {
    said,
    stopped,
    first: tasks.find((t) => t.act !== 'drop')?.act === 'fixup',
    now,
    same: +(!stopped && !missing.length),
    missing,
    // Commits that touch more than one topic
    mixed: now.filter((c) => c.files.length > 1).length,
  }
}

// ——— Two days before the concert: what goes to the printer?
export const wishes = [
  { say: 'Third verse, not done yet', who: 'Tilda' },
  { say: 'Doors open at eight', who: 'June' },
  { say: 'Try a new song', who: 'Kofi' },
  { say: 'Eight on the poster, too', who: 'June' },
  { say: 'The chorus in English?', who: 'Tilda' },
] as const
const gig = `@git
@commit First songs
${ferry}
program.txt=Doors open at 7\\nThe Last Ferry\\nPaper Boats\\nGood Night
poster.txt=Saturday, 7 o'clock
@tag v1.0 As printed
@commit Third verse, not done yet
ferry.txt+=And then, la la la
@commit by=June Doors open at eight
program.txt~Doors open at 7~Doors open at 8
@commit by=Kofi Try a new song
program.txt~Paper Boats~Paper Boats\\nHarbor (needs work)
@commit by=June Eight on the poster, too
poster.txt~7 o'clock~8 o'clock
@commit The chorus in English?
ferry.txt~So I count the lights~TODO: find a rhyme`
export function printed(start: 'tag' | 'main', picks: number[]) {
  const names = picks.map((i) => `main~${wishes.length - 1 - i}`),
    p: Played = play(gig, [
      `git switch -q -c gig ${start === 'tag' ? 'v1.0' : 'main'}`,
      ...(names.length && start === 'tag' ? [`git cherry-pick ${names.join(' ')}`] : []),
    ]),
    text = (f: string) => (p.read(`/home/tilda/songs/${f}`) ?? '').trimEnd().split('\n'),
    pages = ['program.txt', 'poster.txt', 'ferry.txt'].map((name) => ({
      name,
      lines: text(name).map((t) => ({
        text: t,
        kind: /8/.test(t)
          ? 'good'
          : /7/.test(t)
            ? 'old'
            : /la la|needs work|TODO|[<>=]{7}/.test(t)
              ? 'strange'
              : 'calm',
      })),
    })),
    all = pages.flatMap((x) => x.lines)
  return {
    place: p.places[0],
    pages,
    fixed: all.filter((l) => l.kind === 'good').length,
    strange: all.filter((l) => l.kind === 'strange').length,
    clash: +!!p.said.at(-1)?.bad,
  }
}
