// The small languages behind the pictures of the CI/CD course. The simulators use the same shapes.
export const cabinTones: Record<string, string> = {
  coral: '#ff9d86',
  sun: '#ffcf4a',
  green: '#7fe5b4',
  blue: '#9fc3ff',
  violet: '#cbb5ff',
  sea: '#8fe3ee',
  gray: '#c9ced8',
}
// How something went. Written behind a name: + good, ! broken, - skipped, ~ running, ? waiting
export type Fate = 'ok' | 'bad' | 'skip' | 'on' | 'wait'
const fates: Record<string, Fate> = { '+': 'ok', '!': 'bad', '-': 'skip', '~': 'on', '?': 'wait' }
const split = (s: string) => s.split('|').map((x) => x.trim())
function marked(s: string): { name: string; fate?: Fate } {
  const m = s.trim().match(/^(.*?)([+!\-~?])?$/)!
  return { name: m[1].trim(), fate: fates[m[2]] }
}

// ——— The mountain: stations from the valley to the summit, and cabins somewhere in between
export type Station = { name: string; say: string }
export type Ride = { at: number; tone: string; say: string; bad: boolean; second: boolean }
export const stationsOf = (s: string): Station[] =>
  split(s).map((x) => {
    const [name, say = ''] = x.split(':')
    return { name, say }
  })
// 0.4 coral New prices! is a broken cabin on its way, and b0.4 hangs on the second cable.
export const ridesOf = (s: string): Ride[] =>
  s
    ? split(s).map((x) => {
        const m = x.match(/^(b?)([\d.]+) (\w+) ?(.*?)(!?)$/)!
        return { at: +m[2], tone: m[3], say: m[4], bad: !!m[5], second: !!m[1] }
      })
    : []

// ——— Jobs and what they wait for: 'lint+:12 s|test!:3 min<lint|deploy-:<test'
export type Task = { name: string; fate?: Fate; note: string; needs: number[]; col: number; row: number }
export function tasksOf(s: string): Task[] {
  const raw = split(s).map((x) => {
    const m = x.match(/^([^:<]*)(?::([^<]*))?(?:<(.*))?$/)!
    return {
      ...marked(m[1]),
      note: (m[2] ?? '').trim(),
      wants: m[3] ? m[3].split(',').map((y) => y.trim()) : [],
    }
  })
  const col = (i: number): number => {
    const all = raw[i].wants.map((w) => raw.findIndex((r) => r.name === w))
    if (all.some((k) => k < 0)) throw new Error('No such job: ' + raw[i].wants.join())
    return all.length ? 1 + Math.max(...all.map(col)) : 0
  }
  const used: number[] = []
  return raw.map((r, i) => {
    const c = col(i)
    used[c] = (used[c] ?? 0) + 1
    return {
      name: r.name,
      fate: r.fate,
      note: r.note,
      needs: r.wants.map((w) => raw.findIndex((x) => x.name === w)),
      col: c,
      row: used[c] - 1,
    }
  })
}

// ——— Branches: 'main:0,1,4+=Merge,6!|prices:1>2,3>4'. A branch leaves main, has commits, and comes back.
export type Dot = { at: number; fate?: Fate; say: string }
export type Limb = { name: string; from?: number; dots: Dot[]; into?: number }
export const limbsOf = (s: string): Limb[] =>
  split(s).map((x) => {
    const cut = x.indexOf(':'),
      way = x.slice(cut + 1).split('>'),
      own = way.length > 1 ? way[1] : way[0]
    return {
      name: x.slice(0, cut),
      from: way.length > 1 ? +way[0] : undefined,
      into: way.length > 2 ? +way[2] : undefined,
      dots: own
        ? own.split(',').map((d) => {
            const [head, say = ''] = d.split('='),
              m = marked(head)
            return { at: +m.name, fate: m.fate, say }
          })
        : [],
    }
  })

// ——— Machines in rows: 'Old:v1 v1 v1 v2~:90%'. A dash is an empty place.
export type Post = { version: string; fate?: Fate }
export type Pack = { name: string; posts: (Post | null)[]; share: string }
export const packsOf = (s: string): Pack[] =>
  split(s).map((x) => {
    const [name, posts, share = ''] = x.split(':')
    return {
      name,
      share,
      posts: posts
        .trim()
        .split(/\s+/)
        .map((p) => {
          if (p === '-') return null
          const m = marked(p)
          return { version: m.name, fate: m.fate }
        }),
    }
  })
// Every version keeps its color within one picture.
export const hues = ['blue', 'sun', 'violet', 'coral', 'green']
export const hueOf = (all: string[], v: string) =>
  cabinTones[hues[[...new Set(all)].indexOf(v) % hues.length] ?? 'gray']
