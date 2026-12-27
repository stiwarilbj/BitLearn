// The numbers behind the simulators of “The Long Way to the Warehouse”

// ——— Four things, three places: where should each of them lie?
export type Place = 'pocket' | 'shelf' | 'yard'
export const cost: Record<Place, number> = { pocket: 1, shelf: 30, yard: 500 }
export const limit: Record<Place, number> = { pocket: 256, shelf: 32768, yard: 1e12 }
export const goods = [
  { key: 'sum', name: 'My running total', bytes: 4, uses: 200, size: '4 bytes' },
  { key: 'weights', name: 'A list of 256 weights', bytes: 1024, uses: 40, size: '1 KB' },
  { key: 'tile', name: 'A tile of the wall', bytes: 16384, uses: 25, size: '16 KB' },
  { key: 'wall', name: 'The whole wall', bytes: 33e6, uses: 1, size: '33 MB' },
] as const
export function stock(where: Record<string, Place>) {
  const full = (p: Place) =>
      goods.filter((g) => where[g.key] === p).reduce((n, g) => n + g.bytes, 0) > limit[p],
    rows = goods.map((g) => {
      const place = where[g.key]
      // Whatever is kept nearby has to be fetched once at the start.
      const first = place === 'yard' || g.key === 'sum' ? 0 : cost.yard
      return { ...g, place, first, beats: first + g.uses * cost[place], fits: g.bytes <= limit[place] }
    })
  return {
    rows,
    beats: rows.reduce((n, r) => n + r.beats, 0),
    fits: !full('pocket') && !full('shelf'),
  }
}

// ——— Which stones do 32 people take, and how many trolleys and trays have to come for them?
export type Way = 'step' | 'mixed' | 'same'
export const picked = (way: Way, step: number, first: number) =>
  Array.from({ length: 32 }, (_, i) =>
    way === 'same' ? first : way === 'mixed' ? (i * 181 + 77 * first) % 512 : first + i * step,
  )
export function trips(stones: number[]) {
  const own = [...new Set(stones)],
    lines = [...new Set(own.map((s) => Math.floor(s / 32)))].sort((a, b) => a - b),
    trays = new Set(own.map((s) => Math.floor(s / 8)))
  return { lines, trays: trays.size, used: own.length / (trays.size * 8), own }
}

// ——— Eight facts about each stone: one box per stone, or one box per fact?
export const facts = ['x', 'y', 'size', 'red', 'green', 'blue', 'kind', 'age'] as const
export type Pack = 'stone' | 'fact' | 'eight'
// Where the fact f of stone i lies, with n stones in all
export const spot = (pack: Pack, i: number, f: number, n = 32) =>
  pack === 'stone' ? i * 8 + f : pack === 'fact' ? f * n + i : Math.floor(i / 8) * 64 + f * 8 + (i % 8)
export function packed(pack: Pack, needs: number[]) {
  const places = needs.flatMap((f) => Array.from({ length: 32 }, (_, i) => spot(pack, i, f))),
    trays = new Set(places.map((p) => Math.floor(p / 8)))
  return { places, trays, used: places.length / (trays.size * 8) }
}

// ——— Row by row or column by column? A wall of 32 by 8 stones, and what a trolley or a cache line holds
export const plot = { wide: 32, high: 8 }
export function walk(who: 'one' | 'crew', way: 'rows' | 'columns') {
  const { wide, high } = plot,
    order: number[][] = []
  if (who === 'one') {
    // One person takes one stone after the other.
    if (way === 'rows') for (let i = 0; i < wide * high; i++) order.push([i])
    else for (let x = 0; x < wide; x++) for (let y = 0; y < high; y++) order.push([y * wide + x])
  } else {
    // 32 people take one stone each, with every call.
    if (way === 'columns')
      // Each one walks down a column, so together they cover a row.
      for (let y = 0; y < high; y++) order.push(Array.from({ length: 32 }, (_, k) => y * wide + k))
    // Each one walks along a stretch of 8 stones in a row.
    else
      for (let s = 0; s < 8; s++)
        order.push(Array.from({ length: 32 }, (_, k) => Math.floor(k / 4) * wide + (k % 4) * 8 + s))
  }
  // The processor keeps the last two lines of 16 stones; for a crew, each call orders its trays.
  let fetched = 0
  const kept: number[] = [],
    counts: number[] = []
  for (const stones of order) {
    if (who === 'one') {
      const line = Math.floor(stones[0] / 16),
        at = kept.indexOf(line)
      if (at >= 0) kept.splice(at, 1)
      else fetched += 16
      kept.push(line)
      if (kept.length > 2) kept.shift()
    } else fetched += new Set(stones.map((s) => Math.floor(s / 8))).size * 8
    counts.push(fetched)
  }
  return { order, counts, fetched, used: (wide * high) / fetched }
}

// ——— Bring a tile and its edge onto the shelf once, or let everybody fetch their own neighbors
export function shelfTile(tile: number, reach: number) {
  const each = (2 * reach + 1) ** 2,
    whole = tile + 2 * reach,
    fetched = whole * whole
  return {
    each,
    whole,
    fetched,
    per: fetched / (tile * tile),
    saved: (each * tile * tile) / fetched,
    kb: (fetched * 4) / 1024,
    threads: tile * tile,
  }
}

// ——— How many stones have to be on the way at the same time, so that a wide road is full?
export const roads = [
  { name: 'A desktop processor', gb: 90, ns: 90 },
  { name: 'An RTX 4090', gb: 1008, ns: 250 },
  { name: 'An H100', gb: 3350, ns: 330 },
] as const
export function road(k: number, threads: number) {
  const { gb, ns } = roads[k],
    needed = gb * ns, // bytes on the way when the road is full
    sent = threads * 4
  return { needed, sent, full: Math.min(1, sent / needed), gb: Math.min(gb, (sent / ns) * 1), ns }
}

// ——— A shelf for eight trolleys, and four coats of paint for 24 of them
export const cache = { room: 8, lines: 24, coats: 4 }
export function coats(piece: number) {
  const { room, lines, coats: n } = cache,
    kept: number[] = [],
    seen: { line: number; coat: number; hit: boolean }[] = []
  for (let from = 0; from < lines; from += piece)
    for (let coat = 0; coat < n; coat++)
      for (let line = from; line < Math.min(lines, from + piece); line++) {
        const at = kept.indexOf(line)
        if (at >= 0) kept.splice(at, 1)
        kept.push(line)
        if (kept.length > room) kept.shift()
        seen.push({ line, coat, hit: at >= 0 })
      }
  const hits = seen.filter((s) => s.hit).length
  return { seen, hits, share: hits / seen.length, trips: seen.length - hits }
}

// ——— Turn a wall of 32 by 32 stones in tiles of one size: how much of what’s moved is needed?
export function turned(tile: number) {
  // Reading takes stretches of `tile` stones in a row, writing as well (they were columns before).
  const trays = Math.ceil(tile / 8),
    waste = (trays * 8) / tile
  return {
    waste,
    trays: (32 * 32 * trays) / tile,
    moved: 32 * 32 * waste * 2,
    kb: (tile * tile * 4) / 1024,
  }
}
