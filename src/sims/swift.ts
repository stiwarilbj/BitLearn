// The calculations behind the sixth unit of Web Applications: quick, even on a bus

// ——— Cooked where?
export const kitchens = [
  ['static', 'ahead of time'],
  ['server', 'on the server, to order'],
  ['browser', 'in the browser'],
  ['mixed', 'frame ahead of time, rest later'],
] as const
export type Kitchen = (typeof kitchens)[number][0]
export const dishes = [
  {
    key: 'recipe',
    name: 'Pumpkin soup, the recipe',
    needs: 'The same for everybody, new once a month',
    views: 50000,
    patience: 1000,
  },
  {
    key: 'saturday',
    name: 'Who’s bringing what on Saturday',
    needs: 'Changes every few minutes',
    views: 4000,
    patience: 1000,
  },
  { key: 'mine', name: 'My dinners', needs: 'Different for each person', views: 10000, patience: 1000 },
  {
    key: 'board',
    name: 'Seating plan, drag and drop',
    needs: 'Opened once, and moved around for an hour',
    views: 500,
    patience: 3000,
  },
] as const
export type Plate = (typeof dishes)[number]['key']
const times: Record<Kitchen, { first: number; all: number; work: number }> = {
  static: { first: 400, all: 400, work: 0 },
  server: { first: 800, all: 800, work: 1 },
  browser: { first: 2100, all: 2100, work: 0.3 },
  mixed: { first: 400, all: 1000, work: 0.3 },
}
export function cook(plate: Plate, how: Kitchen) {
  const d = dishes.find((x) => x.key === plate)!,
    t = times[how],
    wrong =
      plate === 'board'
        ? how === 'browser'
          ? ''
          : how === 'static'
            ? 'Nothing can be moved'
            : 'Each move takes a trip to the server'
        : how === 'static' && plate === 'saturday'
          ? 'This morning’s list'
          : how === 'static' && plate === 'mine'
            ? 'Everybody sees the same dinners'
            : ''
  return { ...d, ...t, wrong, late: t.all > d.patience, load: Math.round(d.views * t.work) }
}
export function menu(plan: Record<Plate, Kitchen>) {
  const list = dishes.map((d) => cook(d.key, plan[d.key]))
  return {
    list,
    wrong: list.filter((d) => d.wrong).length,
    late: list.filter((d) => d.late).length,
    work: list.reduce((n, d) => n + d.load, 0),
  }
}

// ——— Three numbers for a feeling
export type Care = 'early' | 'space' | 'low' | 'thanks'
export const cares = [
  {
    key: 'early',
    name: 'Fetch the photo right away',
    say: 'fetchpriority="high", and not from a script',
  },
  { key: 'space', name: 'Keep the space for the photo free', say: 'width and height at the image' },
  { key: 'low', name: 'The notice lies at the bottom', say: 'and doesn’t push anything down' },
  {
    key: 'thanks',
    name: 'Show the heart first, then count',
    say: 'the work waits for the next picture',
  },
] as const
export function vitals(photo: number, work: number, on: readonly Care[]) {
  return {
    // 600 ms for the page, and then 200 kB a second
    lcp: 600 + (on.includes('early') ? 0 : 700) + Math.round((photo / 200) * 1000),
    inp: 24 + (on.includes('thanks') ? 0 : work),
    cls: Math.round(100 * ((on.includes('space') ? 0 : 0.21) + (on.includes('low') ? 0 : 0.09))) / 100,
  }
}
export const grade = (what: 'lcp' | 'inp' | 'cls', n: number) => {
  const [good, poor] = { lcp: [2500, 4000], inp: [200, 500], cls: [0.1, 0.25] }[what]
  return n <= good ? 'good' : n <= poor ? 'warm' : 'bad'
}

// ——— Pack a smaller suitcase
export type Fate = 'in' | 'later' | 'swap' | 'out'
export const things = [
  { name: 'Framework', kb: 45, use: 'everywhere', first: true, needed: true, swap: '' },
  { name: 'List of dishes', kb: 18, use: 'on the first screen', first: true, needed: true, swap: '' },
  { name: 'Count me in', kb: 6, use: 'the main button', first: true, needed: true, swap: '' },
  {
    name: 'Calendar dates',
    kb: 72,
    use: 'writes “Saturday” in 12 languages',
    first: true,
    needed: true,
    swap: 'The browser can do that itself: Intl',
  },
  {
    name: 'Map',
    kb: 140,
    use: 'after a tap on “How do I get there?”',
    first: false,
    needed: true,
    swap: '',
  },
  { name: 'Photo editor', kb: 110, use: 'one person in fifty', first: false, needed: true, swap: '' },
  {
    name: 'Emoji picker',
    kb: 60,
    use: 'in the comments',
    first: false,
    needed: true,
    swap: 'Every phone has one on its keyboard',
  },
  {
    name: 'Snow for December',
    kb: 38,
    use: 'nowhere since January',
    first: false,
    needed: false,
    swap: '',
  },
] as const
export function pack(plan: readonly Fate[]) {
  const start = things.reduce(
      (n, t, i) => n + (plan[i] === 'in' ? t.kb : plan[i] === 'swap' && !t.swap ? t.kb : 0),
      0,
    ),
    broken = things.filter(
      (t, i) => (plan[i] === 'out' && t.needed) || (plan[i] === 'later' && t.first),
    ),
    later = things.reduce((n, t, i) => n + (plan[i] === 'later' ? t.kb : 0), 0)
  return {
    start,
    later,
    broken: broken.map((t) => t.name),
    // 100 kB a second on the bus, and then an old phone has to read it all
    ms: Math.round(start * 10 + start * 2.5),
  }
}
export type Tile = { i: number; x: number; y: number; w: number; h: number }
// Cuts a rectangle into tiles whose areas match the weights
export function tiles(
  items: { i: number; kb: number }[],
  x: number,
  y: number,
  w: number,
  h: number,
): Tile[] {
  if (!items.length) return []
  if (items.length === 1) return [{ i: items[0].i, x, y, w, h }]
  const all = items.reduce((n, t) => n + t.kb, 0)
  let cut = 1,
    sum = items[0].kb
  while (cut < items.length - 1 && sum + items[cut].kb / 2 < all / 2) sum += items[cut++].kb
  const k = sum / all,
    [a, b] = [items.slice(0, cut), items.slice(cut)]
  return w > h
    ? [...tiles(a, x, y, w * k, h), ...tiles(b, x + w * k, y, w * (1 - k), h)]
    : [...tiles(a, x, y, w, h * k), ...tiles(b, x, y + h * k, w, h * (1 - k))]
}

// ——— Don't move the button
export const screen = 600
export type Entry = 'push' | 'space' | 'over'
export const late = [
  { key: 'photo', name: 'Photo of the soup', at: 900, h: 180 },
  { key: 'letters', name: 'The nicer letters', at: 1300, h: 24 },
  { key: 'notice', name: 'A notice: “Two seats left”', at: 2000, h: 70 },
] as const
export type Late = (typeof late)[number]['key']
// Things on the page from top to bottom
export function page(t: number, plan: Record<Late, Entry>) {
  const has = (k: Late) => t >= late.find((l) => l.key === k)!.at,
    room = (k: Late) =>
      plan[k] === 'space' || (plan[k] === 'push' && has(k)) ? late.find((l) => l.key === k)!.h : 0,
    list: { key: string; y: number; h: number; there: boolean }[] = []
  let y = 0
  const put = (key: string, h: number, there = true) => {
    if (h) list.push({ key, y, h, there })
    y += h
  }
  put('title', 60)
  put('photo', room('photo'), has('photo'))
  put('text', 90 + room('letters'))
  put('notice', room('notice'), has('notice'))
  put('order', 56)
  put('cancel', 56)
  put('more', Math.max(40, screen - y))
  return { list, over: late.filter((l) => plan[l.key] === 'over' && has(l.key)).map((l) => l.key) }
}
const under = (y: number, t: number, plan: Record<Late, Entry>) =>
  page(t, plan).list.find((b) => y >= b.y && y < b.y + b.h)!.key
export const reach = 400 // From looking to pressing, in milliseconds
export function press(t: number, plan: Record<Late, Entry>) {
  const seen = page(Math.max(0, t - reach), plan).list.find((b) => b.key === 'cancel')!,
    y = seen.y + seen.h / 2
  return { y, hits: under(y, t, plan) }
}
export function shifts(plan: Record<Late, Entry>) {
  // For each thing that pushes: the share of the screen that moves, times how far it moves
  let score = 0
  for (const l of late) {
    if (plan[l.key] !== 'push') continue
    const b = page(l.at, plan).list.find((x) => x.key === (l.key === 'letters' ? 'text' : l.key))!,
      from = l.key === 'letters' ? b.y + 90 : b.y
    score += ((screen - from) / screen) * (l.h / screen)
  }
  let wrong = 0
  for (let t = reach; t <= 3000; t += 100) if (press(t, plan).hits !== 'cancel') wrong++
  // A notice comes on one day in ten. On the others, its space is an empty hole.
  return { score: Math.round(score * 100) / 100, wrong, holes: +(plan.notice === 'space') }
}

// ——— Ten thousand rows
export const rowHeight = 32
export const tall = 224
export function windowed(rows: number, all: boolean, spare: number, top: number, speed: number) {
  const fits = Math.ceil(tall / rowHeight) + 1,
    first = all ? 0 : Math.max(0, Math.floor(top / rowHeight) - spare),
    last = all ? rows : Math.min(rows, Math.floor(top / rowHeight) + fits + spare)
  return {
    first,
    last,
    built: last - first,
    // Scrolling is one picture ahead of the program.
    gap: all ? 0 : Math.max(0, speed - spare),
    ms: Math.round((last - first) * 0.09 + 1),
  }
}

// ——— The tab that stayed open all week
export type News = 'never' | 'force' | 'hint' | 'turn'
export const manners = [
  ['never', 'nothing happens'],
  ['force', 'reload at once'],
  ['hint', 'a small hint'],
  ['turn', 'with the next change of page'],
] as const
export const week = [
  { day: 'Monday', act: 'opens the tab', kind: 'open' },
  { day: 'Tuesday', act: 'opens a photo. Its program is loaded only now', kind: 'chunk' },
  { day: 'Wednesday', act: 'writes a long comment', kind: 'write' },
  { day: 'Thursday', act: 'sends the comment', kind: 'send' },
  { day: 'Friday', act: 'goes to the guest list', kind: 'turn' },
] as const
export function oldTab(keep: number, back: number, news: News) {
  let version = 1,
    errors = 0,
    lost = 0
  const list = week.map((w, i) => {
    // A release on each evening
    const now = i + 1,
      age = now - version
    let say: string = w.act,
      hue: 'good' | 'bad' | 'warm' = 'good'
    if (w.kind === 'chunk' || w.kind === 'turn') {
      if (w.kind === 'turn' && news === 'turn' && age) {
        version = now
        say += '. The new version comes along'
      } else if (age && keep < age) {
        errors++
        hue = 'bad'
        say += '. “File not found”'
      } else if (age) say += '. The old file is still there'
    }
    if (w.kind === 'write' && news === 'force' && age) {
      lost++
      version = now
      hue = 'bad'
      say += '. In the middle of a sentence, the page reloads'
    }
    if (w.kind === 'send') {
      const behind = now - version
      if (lost) {
        say = 'has nothing to send anymore'
        hue = 'bad'
      } else if (behind > back) {
        errors++
        hue = 'bad'
        say += '. The server doesn’t understand it anymore'
      } else {
        if (behind) say += '. The server still knows the old form'
        if (news === 'hint') {
          version = now
          say += ', and then follows the hint: “There’s a new version”'
        }
      }
    }
    return { ...w, say, hue, version, now }
  })
  return { list, errors, lost, version }
}

// ——— Where did the focus go?
export type Manner = 'enter' | 'esc' | 'back'
export const courtesies = [
  { key: 'enter', name: 'When the window opens, the focus moves in and stays there' },
  { key: 'esc', name: 'Esc closes the window' },
  { key: 'back', name: 'Afterward, the focus goes back to its place' },
] as const
export type Desk = {
  dishes: string[]
  open: string
  focus: string
  keys: number
  lost: number
  escaped: number
  heard: string
}
export const desk = (): Desk => ({
  dishes: ['Soup', 'Bread', 'Pie'],
  open: '',
  focus: 'Menu',
  keys: 0,
  lost: 0,
  escaped: 0,
  heard: 'Menu, button',
})
const stops = (d: Desk, on: readonly Manner[]) => {
  const page = ['Menu', 'Search', ...d.dishes.map((x) => 'Delete ' + x), 'Help'],
    box = ['Keep it', 'Yes, delete it']
  return d.open ? (on.includes('enter') && box.includes(d.focus) ? box : [...page, ...box]) : page
}
const said = (focus: string) =>
  focus ? focus + ', button' : 'Potluck, web page. (Back at the very top)'
export function hit(d: Desk, key: 'Tab' | 'Enter' | 'Esc', on: readonly Manner[]): Desk {
  const n = { ...d, keys: d.keys + 1 }
  if (key === 'Tab') {
    const list = stops(d, on),
      i = list.indexOf(d.focus)
    n.focus = list[(i + 1) % list.length]
    n.heard = said(n.focus)
    return n
  }
  const close = (gone: boolean) => {
    const from = 'Delete ' + d.open
    n.open = ''
    if (gone) n.dishes = d.dishes.filter((x) => x !== d.open)
    if (on.includes('back')) {
      // The button is gone together with its row: the neighbor takes over.
      const i = d.dishes.indexOf(d.open)
      n.focus = gone
        ? n.dishes.length
          ? 'Delete ' + n.dishes[Math.min(i, n.dishes.length - 1)]
          : 'Search'
        : from
      n.heard = (gone ? d.open + ' deleted. ' : '') + said(n.focus)
    } else {
      n.focus = ''
      n.lost++
      n.heard = said('')
    }
  }
  if (key === 'Esc') {
    if (d.open && on.includes('esc')) {
      close(false)
      n.escaped++
    } else n.heard = d.open ? '(Nothing)' : '(Nothing to close)'
    return n
  }
  if (d.focus.startsWith('Delete ') && !d.open) {
    n.open = d.focus.slice(7)
    if (on.includes('enter')) {
      n.focus = 'Keep it'
      n.heard = `Delete ${n.open}? Dialog. Keep it, button`
    } else {
      n.lost++
      n.heard = '(Silence. A window has opened, and nobody says so)'
    }
  } else if (d.focus === 'Yes, delete it') close(true)
  else if (d.focus === 'Keep it') close(false)
  else n.heard = d.focus ? '(Something else opens)' : '(Nothing)'
  return n
}

// ——— Dinner at eight
export type Repair =
  'server' | 'split' | 'photos' | 'lock' | 'number' | 'truth' | 'front' | 'second' | 'dark'
export const repairs = [
  { key: 'server', name: 'The first screen comes from the server', minutes: 15 },
  { key: 'split', name: 'Load the map only when it’s asked for', minutes: 10 },
  { key: 'photos', name: 'Small photos, with their space kept free', minutes: 10 },
  { key: 'lock', name: 'Turn the button off after a tap', minutes: 3 },
  { key: 'number', name: 'Give each entry a number, and count it once', minutes: 10 },
  { key: 'truth', name: 'Count the dishes from the list', minutes: 5 },
  { key: 'front', name: 'Ask again when the tab comes to the front', minutes: 5 },
  { key: 'second', name: 'Every phone asks once a second', minutes: 2 },
  { key: 'dark', name: 'Dark mode', minutes: 20 },
] as const
export function eight(on: readonly Repair[]) {
  const has = (k: Repair) => on.includes(k),
    slow = has('second') ? 700 : 0,
    program = has('split') ? 900 : 2000,
    page = 500 + slow,
    list = has('server') ? page + 200 : page + program + 400 + slow,
    photo = list + (has('photos') ? 300 : 1600),
    // A lost answer: the phone sends once more, whatever the button looks like.
    twice = has('number') ? 1 : has('lock') ? 2 : 3,
    fresh = has('front') || has('second'),
    ben = ['Soup', ...Array.from({ length: twice }, () => 'Bread')],
    noor = fresh ? [...ben, 'Pie'] : ['Soup'],
    count = has('truth') ? noor.length : fresh ? noor.length - 1 : 3
  return {
    minutes: repairs.reduce((n, r) => n + (has(r.key) ? r.minutes : 0), 0),
    page,
    program: page + program,
    list,
    photo,
    first: list,
    twice: twice - 1,
    ben: [...ben, 'Pie'],
    noor,
    count,
    stale: +!fresh + +(count !== noor.length),
    jumps: has('photos') ? 0 : 3,
  }
}
