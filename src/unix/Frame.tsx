import { bars, shares, steps, flow, grid } from '../sims/figures'
import type { Art } from '../read/model'
import {
  ink,
  blue,
  mint,
  sun,
  coral,
  fog,
  violet,
  each,
  text,
  box,
  dot,
  link,
  strip,
} from '../sims/diagram'
type Props = Extract<Art, { art: 'unixFrame' }>
function comparison(title: string, left: string, right: string, x: number, y: number) {
  return (
    <>
      {text(180, 24, title, 14)}
      {[left, right].map((s, i) => (
        <g key={i}>
          {box(13 + i * 175, 43, 159, 106, i && x !== y ? coral : i ? mint : blue, 12)}
          {text(92 + i * 175, 68, s)}
          {link(26 + i * 175, 80, 158 + i * 175, 80, ink, 1)}
          {text(92 + i * 175, 123, i ? y : x, 28)}
          {[0, 1].map((k) => (
            <circle key={k} cx={13 + i * 175 + k * 159} cy={80} r={6} fill="#f1f4ff" />
          ))}
        </g>
      ))}
    </>
  )
}
function slots(
  title: string,
  count: number,
  color: (i: number) => string,
  key: string,
  value?: (i: number) => string | number,
) {
  return (
    <>
      {text(180, 26, title, 14)}
      {strip(78, count, color, value)}
      {text(180, 143, key, 12)}
    </>
  )
}
function scene({ index, a, b, result: r }: Props) {
  switch (index) {
    case 0:
      return (
        <>
          {text(180, 25, 'Color changes mark separate reads', 14)}
          {each(a).map((i) => (
            <g key={i}>
              {box(
                19 + (i % 9) * 36,
                37 + Math.floor(i / 9) * 30,
                34,
                26,
                [blue, mint, sun, violet][Math.floor(i / b) % 4],
              )}
              {text(36 + (i % 9) * 36, 55 + Math.floor(i / 9) * 30, i + 1, 12)}
            </g>
          ))}
        </>
      )
    case 1:
      return slots(
        'Header bytes',
        a,
        (i) => (i < b ? mint : coral),
        'Green received · coral still missing',
      )
    case 2:
      return slots(
        'Retry from the beginning',
        a,
        (i) => (i < b ? coral : blue),
        'Coral bytes arrive twice',
      )
    case 3:
      return bars('Attempt ledger', ['Completed', a], ['Interrupted', b], ['Total', r])
    case 4:
      return comparison('Seconds charged to one request', 'Monotonic', 'Wall clock', a, r)
    case 5:
      return steps(
        'Each generation can also fork',
        each(b + 1).map((i) => a * 2 ** i),
        'Round number',
      )
    case 6:
      return slots(
        'Extra descriptors after exec',
        a,
        (i) => (i < b ? fog : mint),
        'Gray closed · green inherited',
        (i) => i + 3,
      )
    case 7:
      return slots(
        'Child exit records',
        a,
        (i) => (i < b ? mint : coral),
        'Green collected · coral waiting',
      )
    case 8:
      return flow('When the supervisor exits', ['Children', a], ['Reaped', a - r], ['Adopted', r])
    case 9:
      return comparison('Bash exit status', 'Default', 'pipefail', b, r)
    case 10:
      return slots(
        'Lowest slot available',
        a + 1,
        (i) => (i === r ? sun : i < r ? blue : fog),
        'Blue in use · yellow next open',
        (i) => i,
      )
    case 11:
      return (
        <>
          {text(180, 25, 'Two descriptors move the same cursor', 14)}
          {each(2).map((i) => (
            <g key={i}>
              {box(20, 46 + i * 58, 96, 44, i ? mint : blue)}
              {text(68, 73 + i * 58, 'fd ' + (3 + i) + '  +' + (i ? b : a))}
              {link(117, 68 + i * 58, 186, 97)}
            </g>
          ))}
          {box(186, 60, 150, 74, sun, 12)}
          {text(261, 84, 'Shared offset')}
          {text(261, 118, r, 25)}
        </>
      )
    case 12:
      return slots(
        'File positions read by pread',
        8,
        (i) => (i >= a && i < a + b ? mint : fog),
        'Green inside the requested interval',
        (i) => i,
      )
    case 13:
      return flow('One program, two destinations', ['Screen', a], ['Log', b], ['All writes', r])
    case 14:
      return slots(
        'Numbers below the current limit',
        a,
        (i) => (i < b ? blue : mint),
        'Green slots can accept new files',
        (i) => i,
      )
    case 15:
      return slots(
        'Path components in lookup order',
        a,
        (i) => (i < b ? mint : sun),
        'Green cached · yellow needs a lookup',
      )
    case 16:
      return (
        <>
          {text(180, 23, 'Directory names and their shared inode', 14)}
          {each(a).map((i) => {
            const x = 180 + (i - (a - 1) / 2) * 36
            return (
              <g key={i}>
                {i >= b && link(x, 69, 180, 120)}
                {box(x - 15, 41, 30, 29, i < b ? fog : blue)}
                {text(x, 60, i < b ? '×' : i + 1)}
              </g>
            )
          })}
          {box(117, 113, 126, 38, r ? mint : fog)}
          {text(180, 137, 'Inode 42')}
        </>
      )
    case 17:
      return flow(
        'No pathname remains',
        ['Links', 0],
        ['Readers', b],
        ['Data', b ? 'Held' : 'Freeable'],
      )
    case 18:
      return bars('File extent in KiB', ['Hole', a], ['Written', b], ['Length', r])
    case 19:
      return slots(
        'Published directory entries',
        a,
        (i) => (i < a - r ? mint : sun),
        'Green confirmed · yellow awaiting sync',
      )
    case 20:
      return slots(
        'Producer sends one byte at a time',
        a,
        (i) => (i < b ? blue : coral),
        'Blue queued · coral at the sender',
      )
    case 21:
      return flow(
        'A blocking read on the pipe',
        ['Writers', a],
        ['Bytes', b],
        ['Read', r ? 'EOF' : b ? 'Data' : 'Wait'],
      )
    case 22:
      return slots(
        'Writes with SIGPIPE ignored',
        a,
        (i) => (i < b ? mint : coral),
        'Green delivered · coral EPIPE',
      )
    case 23:
      return slots(
        'Pending arrivals per window',
        b,
        (i) => (i < a ? sun : fog),
        'One delivery per yellow window',
        (i) => Math.ceil((a - i) / b),
      )
    case 24:
      return slots(
        'Every member receives SIGINT',
        a,
        (i) => (i < b ? blue : coral),
        'Blue ignore · coral terminate',
      )
    case 25:
      return slots(
        'Runnable threads',
        a,
        (i) => (i < b ? mint : sun),
        'Green executing · yellow waiting',
      )
    case 26:
      return shares('Ideal division of one CPU', 'First task', 'Second task', a / (a + b))
    case 27:
      return slots(
        'Eight logical processors',
        8,
        (i) => (i >= b ? fog : i < a ? mint : sun),
        'Green busy · yellow idle · gray excluded',
        (i) => i,
      )
    case 28:
      return shares('Where the cycle goes', 'Switch', 'Useful work', r / 100)
    case 29:
      return bars('One Linux load sample', ['Runnable', a], ['Blocked', b], ['Included', r])
    case 30:
      return slots(
        'One square per mapped page',
        a,
        (i) => (i < b ? mint : fog),
        'Green resident · gray untouched',
      )
    case 31:
      return copies(a, each(Math.min(a, b)))
    case 32:
      return slots(
        'First accesses to mapped file pages',
        a,
        (i) => (i < b ? blue : sun),
        'Blue cache hit · yellow storage fetch',
      )
    case 33:
      return slots(
        'Second pass through the same pages',
        a,
        () => (r ? coral : mint),
        'Coral miss · green hit',
      )
    case 34:
      return steps(
        'Dirty pages after each tick',
        each(5).map((i) => i * Math.max(0, a - b)),
        'Writeback tick',
      )
    case 35:
      return slots(
        'One chunk of the TCP stream',
        Math.min(b, 4 * a),
        (i) => (i >= a * r ? sun : Math.floor(i / a) % 2 ? blue : mint),
        'Yellow bytes start an unfinished record',
        (i) => Math.floor(i / a) + 1,
      )
    case 36:
      return slots(
        'Arrivals before the next accept',
        a,
        (i) => (i < b ? mint : coral),
        'Green queued · coral over capacity',
      )
    case 37:
      return slots(
        'One event flag per watched socket',
        a,
        (i) => (i < b ? mint : fog),
        'Green ready · gray quiet',
      )
    case 38:
      return slots(
        'Socket after one callback',
        a,
        (i) => (i < b ? blue : coral),
        'Blue consumed · coral still readable',
      )
    case 39:
      return steps(
        'Elapsed time in the loop',
        each(a + 1).map((i) => i * b),
        'Completed callbacks',
      )
    case 40:
      return comparison(
        'Read bit per permission class',
        'Owner',
        'Group member',
        a & 4 ? 1 : 0,
        b & 4 ? 1 : 0,
      )
    case 41:
      return (
        <>
          {['Request', 'Mask', 'Result'].map((label, j) => (
            <g key={label}>
              {text(63, 40 + j * 49, label)}
              {[4, 2, 1].map((bit, i) => (
                <g key={bit}>
                  {box(
                    122 + i * 74,
                    17 + j * 49,
                    70,
                    36,
                    [a, b, r][j] & bit ? (j === 1 ? coral : mint) : fog,
                  )}
                  {text(157 + i * 74, 40 + j * 49, ['r', 'w', 'x'][i] + ' ' + +!!([a, b, r][j] & bit))}
                </g>
              ))}
            </g>
          ))}
        </>
      )
    case 42:
      return slots(
        'Search rights in path order',
        a,
        (i) => (i < b ? mint : i === b ? coral : fog),
        'Coral stops the walk · gray never reached',
      )
    case 43:
      return flow('One process in two namespaces', ['Inner', a], ['Table', 'B' + b], ['Outer', r])
    case 44:
      return bars('Configured limits in GiB', ['Parent', a], ['Child', b], ['Tightest', r])
    case 45:
      return comparison('Time in seconds', 'Wall time', 'CPU time', b, a / 100)
    case 46:
      return bars('Memory per worker in MiB', ['Resident', a + 2], ['Private', 2], ['Attributed', r])
    case 47:
      return shares('Source of file data', 'From cache', 'From storage', 1 - r / a)
    case 48:
      return stalls(a, b)
    case 49:
      return shares('One hundred millisecond period', 'Running', 'Throttled', 1 - r / 100)
  }
}
export function copies(n: number, written: number[]) {
  const w = 300 / n
  return (
    <>
      {text(180, 23, 'Virtual pages after fork', 14)}
      {each(n).map((i) => {
        const x = 30 + w * (i + 0.5),
          privatePage = written.includes(i)
        return (
          <g key={i}>
            {link(x, 62, x, 111, privatePage ? coral : ink, 2)}
            {box(x - w * 0.46, 37, w * 0.92, 28, blue)}
            {text(x, 56, i, 12)}
            {box(x - w * 0.46, 108, w * 0.92, 28, privatePage ? sun : blue)}
            {text(x, 127, privatePage ? 'copy' : i, n > 7 ? 10 : 12)}
            {privatePage && dot(x, 86, mint, 5)}
          </g>
        )
      })}
      {text(180, 157, 'Parent above · child below · blue originals', 12)}
    </>
  )
}
function stalls(a: number, b: number) {
  return (
    <>
      {['Task A', 'Task B', 'Either', 'Both'].map((n, i) => (
        <g key={n}>
          {text(53, 37 + i * 36, n)}
          {each(10).map((j) => (
            <g key={j}>
              {box(
                97 + 24 * j,
                19 + i * 36,
                21,
                24,
                j < [a, b, Math.max(a, b), Math.min(a, b)][i] ? [blue, sun, violet, mint][i] : fog,
              )}
            </g>
          ))}
        </g>
      ))}
    </>
  )
}
export function UnixFrame(p: Props) {
  const note = p.x + ' ' + p.a + ' · ' + p.y + ' ' + p.b
  return (
    <svg
      viewBox="0 0 360 226"
      role="img"
      aria-label={note + ' · ' + p.metric + ' ' + p.result}
      style={{
        display: 'block',
        width: '100%',
        maxWidth: 540,
        marginInline: 'auto',
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {box(1, 1, 358, 224, '#f1f4ff', 17)}
      {scene(p)}
      {text(180, 184, note, 13)}
      {text(180, 209, p.metric + ' · ' + p.result, 16)}
    </svg>
  )
}
