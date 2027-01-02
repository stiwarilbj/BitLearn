import { n0 } from '../../interview/model.ts'

// Numbers as people say them
export const euro = (n: number) => '€' + n0(n)
export const long = (years: number) =>
  years < 1 / 365 / 24
    ? 'less than an hour'
    : years < 2 / 365
      ? n0(years * 365 * 24) + ' hours'
      : years < 2
        ? n0(years * 365) + ' days'
        : years < 1e6
          ? n0(years) + ' years'
          : 'longer than people exist'
export const chance = (p: number) =>
  p > 0.99
    ? 'nearly certain'
    : p >= 0.001
      ? (100 * p).toFixed(1) + '%'
      : p > 0
        ? '1 in ' + (p < 1e-12 ? 'a trillion, or less' : small(1 / p))
        : 'practically never'
const small = (n: number) =>
  n < 1e6
    ? n0(n)
    : n < 1e9
      ? n0(n / 1e6) + ' million'
      : n < 1e12
        ? n0(n / 1e9) + ' billion'
        : 'a trillion'
