import { n0 } from '../../interview/model.ts'

// Numbers as people say them
export const round = (x: number) => (x < 10 ? x.toFixed(1).replace('.0', '') : n0(x))
export const time = (s: number) =>
  s < 1e-6
    ? round(s * 1e9) + ' ns'
    : s < 1e-3
      ? round(s * 1e6) + ' µs'
      : s < 1
        ? round(s * 1000) + ' ms'
        : s < 90
          ? round(s) + ' s'
          : s < 5400
            ? round(s / 60) + ' min'
            : s < 172800
              ? round(s / 3600) + ' h'
              : n0(s / 86400) + ' days'
export const room = (bytes: number) =>
  bytes < 1e3
    ? n0(bytes) + ' bytes'
    : bytes < 1e6
      ? round(bytes / 1e3) + ' KB'
      : bytes < 1e9
        ? round(bytes / 1e6) + ' MB'
        : bytes < 1e12
          ? round(bytes / 1e9) + ' GB'
          : round(bytes / 1e12) + ' TB'

// What the interviews calculate with: one trip to memory, and how fast memory is read from front to back
export const trip = 100e-9
export const perSecond = 10e9
