// The small languages behind the pictures of the course on version control. The simulators use the same
// shapes.
const split = (s: string, by = '|') =>
  s
    .split(by)
    .map((x) => x.trim())
    .filter(Boolean)
// Who did it. The color belongs to the person in every picture.
export const crew: Record<string, string> = {
  T: 'Tilda',
  K: 'Kofi',
  J: 'June',
  G: 'GitHub',
  S: 'a stranger',
  A: 'an agent',
}

// ——— A history from left to right: 'main:0T First songs,1K Louder,4T<3 Merge|loud:2J<0 Slower,3J'
// The number is both the place and the name of a commit. What’s behind < is what it is built on, and
// without it, that’s the one before. A ~ in front makes it one that nobody points to anymore.
export type Knot = { at: number; who: string; say: string; from: number[]; ghost: boolean; lane: number }
// 'main*@4|loud@3|#v1@1|^origin/main@2|HEAD@0|~old@5': sticky notes, with * for where we are, # for a tag,
// ^ for the photo of a branch on the server, and ~ for one that was here before
export type Note = {
  name: string
  at: number
  kind: 'branch' | 'tag' | 'far' | 'head' | 'past'
  here: boolean
}
export type Past = { knots: Knot[]; lanes: string[]; notes: Note[] }
export function pastOf(s: string, notes = ''): Past {
  const lanes = split(s).map((l) => {
      const i = l.indexOf(':')
      return { name: l.slice(0, i).trim(), list: split(l.slice(i + 1), ',') }
    }),
    knots: Knot[] = []
  lanes.forEach((l, lane) => {
    let last: number | undefined
    // The parents are split by + because a comma already ends the commit.
    for (const x of l.list) {
      const m = x.match(/^(~?)([\d.]+)([A-Z])(?:<([\d.+]+))?(?: (.*))?$/)
      if (!m) throw new Error('No such commit: ' + x)
      const at = +m[2],
        more = m[4]?.split('+').map(Number) ?? []
      knots.push({
        at,
        who: m[3],
        say: m[5] ?? '',
        // <3 alone at the start of a lane says where it began. Later, it joins the one before.
        from: [...(last === undefined ? [] : [last]), ...more],
        ghost: !!m[1],
        lane,
      })
      last = at
    }
  })
  const known = new Set(knots.map((k) => k.at))
  for (const k of knots) for (const f of k.from) if (!known.has(f)) throw new Error('No commit at ' + f)
  return {
    knots: knots.sort((a, b) => a.at - b.at),
    lanes: lanes.map((l) => l.name),
    notes: split(notes).map((n) => {
      const m = n.match(/^([#^~]?)(.+?)(\*?)@([\d.]+)$/)
      if (!m || !known.has(+m[4])) throw new Error('No such note: ' + n)
      return {
        name: m[2],
        at: +m[4],
        kind:
          m[1] === '#'
            ? 'tag'
            : m[1] === '^'
              ? 'far'
              : m[1] === '~'
                ? 'past'
                : m[2] === 'HEAD'
                  ? 'head'
                  : 'branch',
        here: !!m[3],
      }
    }),
  }
}

// ——— Places with papers: 'Your desk:ferry.txt=3,set.txt=1|Next commit:ferry.txt=2|Last commit:…'
// The number is the version of the text, and papers with the same one have the same color.
export type Tray = { name: string; papers: { file: string; v: number }[] }
export const traysOf = (s: string): Tray[] =>
  split(s).map((t) => {
    const i = t.indexOf(':')
    return {
      name: t.slice(0, i),
      papers: split(t.slice(i + 1), ',').map((p) => {
        const [file, v = '1'] = p.split('=')
        return { file, v: +v }
      }),
    }
  })
// 'git add:0>1|git commit:1>2'
export type Step = { say: string; from: number; to: number }
export const stepsOf = (s: string): Step[] =>
  split(s).map((x) => {
    const m = x.match(/^(.*):(\d)>(\d)$/)!
    return { say: m[1], from: +m[2], to: +m[3] }
  })

// ——— A page of a song. 'T The last ferry' was written by Tilda, '+K …' is new, '-T …' is gone, '! <<<<<<< HEAD'
// is a line that Git wrote, and '  …' has no author. '=' in front highlights a line.
export type Line = { mark: '' | '+' | '-' | '!' | '='; who: string; text: string }
export type Sheet = { name: string; lines: Line[] }
export const lineOf = (s: string): Line => {
  const m = s.match(/^([+\-!=]?)([A-Z]?) (.*)$/)
  if (!m) throw new Error('No such line: ' + s)
  return { mark: m[1] as Line['mark'], who: m[2], text: m[3] }
}

// ——— What Git keeps: commits, folders and texts, and who needs whom
// 'c1 First songs>t1|c2 Louder>t2,c1' · 't1>b1 ferry.txt,b2 set.txt' · 'b1 The last ferry…|b2 Ferry'
export type Thing = { id: string; say: string; needs: { id: string; say: string }[] }
export const thingsOf = (s: string): Thing[] =>
  split(s).map((x) => {
    const [head, needs = ''] = x.split('>'),
      [id, ...say] = head.trim().split(' ')
    return {
      id,
      say: say.join(' '),
      needs: split(needs, ',').map((n) => {
        const [to, ...rest] = n.split(' ')
        return { id: to, say: rest.join(' ') }
      }),
    }
  })

// ——— A pull request. 'K I’d end it sooner.' is a comment, 'J+ …' an approval, 'T! …' asks for changes,
// '+ …' is a check that went well and '- …' one that didn’t. '· …' is something that happened.
export type Word = { who: string; kind: 'talk' | 'yes' | 'no' | 'good' | 'bad' | 'event'; text: string }
export const wordOf = (s: string): Word => {
  const m = s.match(/^(?:([A-Z])([+!]?)|([+\-·])) (.*)$/)
  if (!m) throw new Error('No such entry: ' + s)
  const kind = m[1]
    ? m[2] === '+'
      ? 'yes'
      : m[2] === '!'
        ? 'no'
        : 'talk'
    : m[3] === '+'
      ? 'good'
      : m[3] === '-'
        ? 'bad'
        : 'event'
  return { who: m[1] ?? '', kind, text: m[4] }
}
