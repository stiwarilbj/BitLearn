// "3 -1 3" means: three beats of light, one beat of darkness, three beats of light.
export const strips = (s: string): [on: boolean, beats: number][] =>
  s
    .trim()
    .split(/\s+/)
    .map((x) => [x[0] !== '-', Math.abs(+x)])
