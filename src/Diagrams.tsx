import { ArrowDown, Check, X } from 'lucide-react'

function range(count: number, start = 0) {
  return Array.from({ length: count }, (_, i) => i + start)
}

function Intervals({ tick, point }: { tick: number; point: boolean }) {
  return (
    <div className="intervals">
      {range(10).map((i) => (
        <div key={i} className={tick === i ? 'cursor' : ''}>
          <small>{i}</small>
          <i className={i >= 2 && i <= (point ? 8 : 6) ? 'blue' : ''} />
          <i className={(point ? i === 5 : i >= 4 && i <= 8) ? 'gold' : ''} />
        </div>
      ))}
    </div>
  )
}
function Columns({
  values,
  labels,
  limit,
  scale,
}: {
  values: number[]
  labels: string[]
  limit?: number
  scale?: number
}) {
  const top = scale ?? Math.max(...values, limit ?? 0, 1)
  return (
    <div className="bars">
      {values.map((v, i) => (
        <div key={i}>
          <i
            className={limit !== undefined ? (v > limit ? 'coral' : 'mint') : i % 2 ? 'gold' : 'blue'}
            style={{ height: (100 * v) / top + '%' }}
          >
            <b>{+v.toFixed(2)}</b>
          </i>
          <small>{labels[i]}</small>
        </div>
      ))}
      {limit !== undefined && <span style={{ bottom: (100 * limit) / top + '%' }} />}
    </div>
  )
}
// These figures accompany the numerical readout. Each update is recomputed from the same slider value.
export function Diagram({ id, n }: { id: number; n: number }) {
  const bars = (values: number[], labels: string[], limit?: number, scale?: number) => (
    <Columns {...{ values, labels, limit, scale }} />
  )
  const jobs = (count: number, sum: number, capacity: number) =>
    bars(
      range(count).map((i) => Math.floor(sum / count) + (i < sum % count ? 1 : 0)),
      range(count, 1).map(String),
      capacity,
    )
  const strip = (labels: string[], chosen: number, states: string[]) => (
    <div className="strip">
      {labels.map((v, i) => (
        <div key={i} className={states[i]}>
          {chosen === i && <ArrowDown />}
          {v}
        </div>
      ))}
    </div>
  )
  function chart() {
    switch (id) {
      case 91:
        return bars([12, 36, 57, 90], ['A', 'B', 'C', 'D'], n, 100)
      case 92:
        return bars(
          range(n + 1, 1).map((i) => 4 * i),
          ['Send', ...range(n, 1).map((i) => 'Retry ' + i)],
          12,
          28,
        )
      case 95:
        return bars(
          range(n).map((i) => 50 * 2 ** i),
          range(n, 1).map((i) => 'Wait ' + i),
          350,
        )
      case 97:
        return bars([18, 11 + n], ['Clock A', 'Clock B'], undefined, 24)
      case 100:
        return bars([12, 7, 13, n], ['Local', 'Message', 'Receive', 'Send'], undefined, 20)
      case 113:
      case 115:
        return (
          <>
            <Intervals tick={n} point={id === 115} />
            <small>Blue · Write &nbsp; &nbsp; Yellow · Read</small>
          </>
        )
      case 122:
        return strip(
          range(5).map((i) => 'Bin ' + i),
          n % 5,
          range(5).map((i) => (i === n % 5 ? 'gold' : '')),
        )
      case 123:
        return jobs(n, 900, 250)
      case 125:
        return bars([96 - n, 24 + n], ['Shard A', 'Shard B'], undefined, 100)
      case 127:
        return bars([Math.ceil((12 - n) / 2), Math.floor((12 - n) / 2), n], ['A', 'B', 'C'], 4, 8)
      case 130:
      case 136: {
        const size = id === 130 ? 7 : 9,
          writes = id === 130 ? 5 : 6
        return (
          <>
            <div className="sets">
              {range(size).map((i) => (
                <div key={i}>
                  <b>{'ABCDEFGHI'[i]}</b>
                  <i className={i < writes ? 'blue' : ''}>W</i>
                  <i className={i >= size - n ? 'gold' : ''}>R</i>
                </div>
              ))}
            </div>
            <small>Write and read sets placed as far apart as possible</small>
          </>
        )
      }
      case 140:
        return strip(
          range(7).map((i) => (i < n ? 'Yes' : '?')),
          -1,
          range(7).map((i) => (i < n ? 'mint' : '')),
        )
      case 154:
        return strip(
          range(4, 1).map((i) => (i > n ? '…' : i === 4 ? 'ACK' : 'Lost')),
          Math.min(n - 1, 3),
          range(4, 1).map((i) => (i > n ? '' : i === 4 ? 'mint' : 'coral')),
        )
      case 157:
      case 160: {
        const gap = id === 157 ? 13 : 11
        return (
          <>
            <div className="strip">
              {range(id === 157 ? 7 : 6, id === 157 ? 10 : 8).map((i) => (
                <div key={i} className={i === gap ? 'coral' : i <= gap + 1 ? 'mint' : ''}>
                  {i === n && <ArrowDown />}
                  {i} {i === gap ? <X /> : i <= gap + 1 ? <Check /> : null}
                </div>
              ))}
            </div>
            <small>Arrow · Next offset &nbsp; &nbsp; × · Unfinished</small>
          </>
        )
      }
      case 159:
        return bars([n, 65], ['Input', 'Drain'], 65, 100)
      case 164:
        return bars([15, 11 + n], ['A', 'B'], undefined, 20)
      case 166:
        return bars([6, 5, n], ['A slot', 'B slot', 'Total'], undefined, 16)
      case 168:
        return bars([5, 3, n, 8 + n], ['West', 'Central', 'East', 'Total'], 12, 18)
      case 169:
        return strip(
          range(11, 90).map(String),
          n - 90,
          range(11, 90).map((i) => (i <= 95 ? 'blue' : i < 100 ? 'gold' : 'coral')),
        )
      case 170:
        return bars(
          range(n, 1).map((i) => 100 * (1 - 0.99 ** i)),
          range(n, 1).map(String),
          5,
          10,
        )
      case 171:
        return bars(
          range(6).map((i) => Math.max(0, 150 + (35 - n) * i)),
          range(6).map((i) => i + ' s'),
          undefined,
          180,
        )
      case 172:
        return bars([2, 4, n * 4], ['Gateway', 'Service', 'Database'], 12, 24)
      case 173:
        return jobs(n, 60, 15)
      case 174:
        return bars([70, 50 - n, 120 - n], ['Core', 'Optional', 'Total'], 90, 120)
    }
  }
  return (
    <div className="diagram" aria-hidden="true">
      {chart()}
    </div>
  )
}
