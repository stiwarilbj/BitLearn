// The world as a grid of dots, four degrees apart. Made from the public-domain outlines of Natural
// Earth. Each word is one row from north to south, with one bit per dot from west to east.
const rows =
  'atyg8k3e18qtfy8 25rwxpqha2xhpnbfr4 1clw8zhrrgxe011r0g 9pz79qvejsyic3xfi 2i874ry3cmgov52r4 1d7js84tspjl9w68 olvhbarddhpeha8 caxfph7z8jgu6f4 cavz5hc3n3t51xc cau12s5bcwfsd1c 65d2gpvn3rzwphc 1ipvr7usg42x9fk o81jfy58t9vmdc adqdkad3u6sw74 cz5ywz2z5eob28 1apstvwdr31reo 3emvbg52vdx4w 3rrska6m1aebk 7q3y412gz7j7k 7rr2mvnpph05c 7s5uq18k9gkxs 7s5uq18k9gjk0 3vvjbflyq42yo 1xsuawr1h1q0w 1xsua4otneolc 1wza0oaqo2a2o 1vvv03rbfjs00 1vvuzkgsjvszk 1tp0y8de4huyo 3emprwfed6ww2 2x41irsmllclg 2x41irsmllclc z1ci99jj7474'
const north = 74,
  step = 4
// A map that is 640 wide and 238 high. x and y are the middle of a dot.
export const world = { w: 640, h: 238 }
const size = 640 / 90
const number = (word: string) => [...word].reduce((n, c) => n * 36n + BigInt(parseInt(c, 36)), 0n)
export const land: [x: number, y: number][] = rows
  .split(' ')
  .flatMap((word, r) =>
    [...number(word).toString(2).padStart(90, '0')].flatMap((bit, c): [number, number][] =>
      bit === '1' ? [[(c + 0.5) * size, (r + 0.5) * size]] : [],
    ),
  )
export const spot = (lat: number, lon: number): [x: number, y: number] => [
  ((lon + 180) / 360) * 640,
  ((north + step / 2 - lat) / step) * size,
]
export const cities = {
  London: [51.5, -0.1],
  Lisbon: [38.7, -9.1],
  Marseille: [43.3, 5.4],
  Frankfurt: [50.1, 8.7],
  Vienna: [48.2, 16.4],
  Stockholm: [59.3, 18.1],
  'New York': [40.7, -74],
  Washington: [38.9, -77],
  Montreal: [45.5, -73.6],
  Miami: [25.8, -80.2],
  Chicago: [41.9, -87.6],
  Seattle: [47.6, -122.3],
  'Los Angeles': [34, -118.2],
  Fortaleza: [-3.7, -38.5],
  'São Paulo': [-23.5, -46.6],
  'Buenos Aires': [-34.6, -58.4],
  Lagos: [6.5, 3.4],
  Nairobi: [-1.3, 36.8],
  Djibouti: [11.6, 43.1],
  'Cape Town': [-33.9, 18.4],
  Dubai: [25.2, 55.3],
  Mumbai: [19.1, 72.9],
  Singapore: [1.35, 103.8],
  'Hong Kong': [22.3, 114.2],
  Tokyo: [35.7, 139.7],
  // The five observatories of the course on architecture
  Andes: [-30.2, -70.8],
  Cape: [-32.4, 20.8],
  Hilo: [19.8, -155.5],
  Palma: [28.8, -17.9],
  Alice: [-23.7, 133.9],
  Sydney: [-33.9, 151.2],
  Honolulu: [21.3, -157.9],
} satisfies Record<string, [lat: number, lon: number]>
export type City = keyof typeof cities
const rad = Math.PI / 180
// Kilometers along the shortest way over the globe
export function apart(a: City, b: City) {
  const [[p, q], [r, s]] = [cities[a], cities[b]]
  const h = Math.sin(((r - p) * rad) / 2) ** 2
  const w = Math.cos(p * rad) * Math.cos(r * rad) * Math.sin(((s - q) * rad) / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h + w))
}
// Light in glass covers about 200 kilometers in a millisecond. A round trip goes there and back.
export const roundTrip = (km: number) => (2 * km) / 200
