import { n0 } from '../../interview/model.ts'

// Large numbers as people say them
export const large = (n: number) =>
  n < 1e6
    ? n0(n)
    : n < 1e9
      ? small(n / 1e6) + ' million'
      : n < 1e12
        ? small(n / 1e9) + ' billion'
        : small(n / 1e12) + ' trillion'
const small = (x: number) => (x < 10 ? x.toFixed(1).replace('.0', '') : n0(x))
// So large that only the number of digits makes sense
export const huge = (log10: number) =>
  log10 < 15 ? large(10 ** log10) : `a number with ${Math.floor(log10) + 1} digits`
export const log2 = Math.log2
