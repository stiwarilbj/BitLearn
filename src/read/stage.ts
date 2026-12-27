// What the drawings of the puppet theater are made of
export type Role = { who: string; hand?: string; say?: string; gone?: boolean; lies?: boolean }
export type Wall = { x: [number, number]; y: [number, number]; say?: string }
export type Tie = { from: string; to: string; say?: string; wants?: boolean; hot?: boolean }
export type Bar = { from: number; to: number; say?: string; kind?: 'wait' | 'bad' | 'hot' | 'done' }
export type Shift = { name: string; bars: Bar[]; tone?: string }
// Points inside a wall, and points from which no way leads to the end anymore
export function fields(w: number, h: number, walls: Wall[]) {
  const shut = (i: number, j: number) =>
    walls.some((r) => i >= r.x[0] && i <= r.x[1] && j >= r.y[0] && j <= r.y[1])
  const good = Array.from({ length: w + 1 }, () => Array<boolean>(h + 1).fill(false))
  const seen = Array.from({ length: w + 1 }, () => Array<boolean>(h + 1).fill(false))
  for (let i = w; i >= 0; i--)
    for (let j = h; j >= 0; j--)
      good[i][j] = !shut(i, j) && ((i === w && j === h) || !!good[i + 1]?.[j] || !!good[i][j + 1])
  for (let i = 0; i <= w; i++)
    for (let j = 0; j <= h; j++)
      seen[i][j] = !shut(i, j) && ((!i && !j) || !!seen[i - 1]?.[j] || !!seen[i][j - 1])
  return {
    shut,
    good: (i: number, j: number) => good[i]?.[j] ?? false,
    // Reachable, but there’s no way out
    doomed: (i: number, j: number) => (seen[i]?.[j] ?? false) && !good[i][j],
  }
}
