import { useState } from 'react'
import { Do, Goal, paint, Pick, plural, range, Reset, Row, Say, Slide, Stats, Toggle } from './kit'
import { Bars } from './Rig'
import { Timeline } from './Lift'
import { n0, hour } from './Plans.tsx'
import * as m from './bigroom'
import type { Sims } from './model'
import './night.css'

export function ChunkupSim({ set: _ }: { set: Sims['chunkup'] }) {
  const [at, cut] = useState(7),
    [servers, use] = useState(20),
    mb = m.cuts[at],
    c = m.chunked(mb, servers)
  return (
    <>
      <Goal now={{ seconds: c.seconds, index: c.index, mb, servers }} />
      <Slide
        label="Size of a chunk"
        value={at}
        set={cut}
        min={0}
        max={7}
        show={mb < 1024 ? `${mb} MB` : '1 GB'}
      />
      <Slide label="Servers" value={servers} set={use} min={1} max={40} />
      <div
        className="nw-chunks"
        role="img"
        aria-label={`One picture in ${plural(c.n, 'chunk')}`}
        style={{ gridTemplateColumns: `repeat(${c.n > 256 ? 64 : c.n > 32 ? 32 : 16}, 1fr)` }}
      >
        {range(Math.min(c.n, 1024)).map((i) => (
          <i key={i} style={{ background: paint(i % servers) }} />
        ))}
      </div>
      <Stats
        items={[
          ['Chunks per picture', n0(c.n)],
          [
            'Read the whole picture',
            c.seconds < 10 ? `${c.seconds.toFixed(1)} s` : `${n0(c.seconds)} s`,
          ],
          ['Index for a year', c.index < 1 ? '600 MB' : `${n0(c.index)} GB`],
        ]}
      />
      <Say>
        {c.index > 32
          ? 'So many chunks that the list of them no longer fits into the memory of one machine.'
          : c.n < servers
            ? `There are only ${plural(c.n, 'chunk')}, so most servers have nothing to do while you wait.`
            : c.seconds > 3
              ? 'The chunks are waiting in line for a few servers. More servers would help now.'
              : 'Many servers read at the same time, and the list stays small enough for one machine.'}
      </Say>
    </>
  )
}

export function AskdeskSim({ set: _ }: { set: Sims['askdesk'] }) {
  const [k, many] = useState(1),
    [through, carry] = useState(true),
    [remember, keep] = useState(false),
    readers = [1, 10, 100, 500, 2000][k],
    d = m.desk({ readers, through, remember })
  return (
    <>
      <Goal now={{ readers, speed: d.speed, asks: d.asks, busy: d.busy }} />
      <Slide label="Programs that read" value={k} set={many} min={0} max={4} show={n0(readers)} />
      <Toggle on={through} set={carry}>
        The pictures travel through the index server
      </Toggle>
      <Toggle on={remember} set={keep}>
        Programs remember the addresses for a while
      </Toggle>
      <svg className="nw-desk" viewBox="0 0 420 150" role="img" aria-label="Where the pictures flow">
        <path d="M70 75Q150 20 205 34" data-on="thin" />
        {range(3).map((i) => (
          <path
            key={i}
            data-on={d.busy > 1 && through ? 'full' : 'data'}
            d={
              through
                ? `M350 ${35 + i * 40}L225 40L70 75`
                : `M350 ${35 + i * 40}Q210 ${100 + i * 18} 70 75`
            }
          />
        ))}
        <g>
          <rect x="22" y="56" width="66" height="38" rx="9" />
          <text x="55" y="80">
            {n0(readers)}
          </text>
          <rect x="178" y="18" width="78" height="38" rx="9" data-hot={d.busy > 1 || undefined} />
          <text x="217" y="42">
            Index
          </text>
          {range(3).map((i) => (
            <g key={i}>
              <rect x="336" y={20 + i * 40} width="66" height="30" rx="8" data-kind="disk" />
              <text x="369" y={40 + i * 40}>
                Disks
              </text>
            </g>
          ))}
        </g>
      </svg>
      <Bars
        label="Load"
        rows={[
          {
            name: 'Index server',
            part: d.busy,
            say: through
              ? `${d.gbs.toFixed(d.gbs < 10 ? 1 : 0)} of 1.2 GB/s`
              : `${n0(d.asks)} questions/s`,
            hue: d.busy > 1 ? 'bad' : 'good',
          },
          {
            name: 'Each program gets',
            part: d.speed / 200,
            say: `${d.speed < 10 ? d.speed.toFixed(1) : n0(d.speed)} MB/s`,
            hue: 'cool',
          },
        ]}
      />
      <Say>
        {through && d.busy > 1
          ? 'Everything squeezes through one door. More disks behind it wouldn’t help at all.'
          : d.busy > 1
            ? 'The pictures take the direct way now, but the questions alone are too many for one server.'
            : through
              ? 'That’s still fine for a handful of readers.'
              : 'A short question here, and gigabytes over there. The two hardly meet.'}
      </Say>
    </>
  )
}

export function RackplaceSim({ set: _ }: { set: Sims['rackplace'] }) {
  const [at, put] = useState<number[]>([0, 1, 2]),
    [down, fall] = useState(-1),
    p = m.placed(at),
    left = at.filter((i) => Math.floor(i / m.wide) !== down).length
  const tap = (i: number) =>
    at.includes(i) ? put(at.filter((x) => x !== i)) : at.length < 3 && put([...at, i])
  return (
    <>
      <Goal now={{ copies: p.n, survive: p.left, cross: p.cross, down: +(down >= 0), left }} />
      <div className="nw-racks" role="group" aria-label="Three racks">
        {range(m.racks).map((r) => (
          <section key={r} data-off={down === r || undefined}>
            <b>Rack {r + 1}</b>
            {range(m.wide).map((k) => {
              const i = r * m.wide + k,
                on = at.includes(i)
              return (
                <button
                  key={k}
                  aria-pressed={on}
                  aria-label={`Server ${r + 1}${'ABCD'[k]}`}
                  disabled={!on && at.length > 2}
                  onClick={() => tap(i)}
                >
                  {on ? 'copy' : ''}
                </button>
              )
            })}
            <Do
              label={`Rack ${r + 1} ${down === r ? 'comes back' : 'goes dark'}`}
              run={() => fall(down === r ? -1 : r)}
            >
              {down === r ? 'Power on' : 'Power off'}
            </Do>
          </section>
        ))}
      </div>
      <Stats
        items={[
          ['Copies', p.n],
          ['Left if a rack goes dark', p.left],
          ['Trips between racks', p.cross],
        ]}
      />
      <Say>
        {p.n < 3
          ? 'Tap an empty server to put a copy there.'
          : down >= 0 && !left
            ? 'All three copies are in the dark. Three copies on one shelf are one copy.'
            : p.used === 1
              ? 'Quick to write, because nothing has to leave the rack. Now switch the rack off.'
              : p.used === 3
                ? 'Very safe. But each chunk has to pass the narrow lines between the racks twice.'
                : 'One here, two over there. Any rack may go dark, and only one trip was needed.'}
      </Say>
    </>
  )
}

export function SixofnineSim({ set: _ }: { set: Sims['sixofnine'] }) {
  const [k, cut] = useState(4),
    [extra, add] = useState(1),
    [broken, hit] = useState<number[]>([]),
    all = m.pieces(k, extra),
    back = m.rebuilt(all, broken, k)
  return (
    <>
      <Goal now={{ space: (k + extra) / k, broken: broken.length, ok: +!!back, k, extra }} />
      <Slide label="Pieces of the original" value={k} set={(v) => (cut(v), hit([]))} min={1} max={9} />
      <Slide label="Extra pieces" value={extra} set={(v) => (add(v), hit([]))} min={0} max={4} />
      <div className="nw-pieces" role="group" aria-label="The pieces. Tap one to break its disk">
        {all.map((v, i) => (
          <button
            key={i}
            aria-pressed={broken.includes(i)}
            aria-label={`Disk ${i + 1}`}
            data-extra={i >= k || undefined}
            onClick={() => hit(broken.includes(i) ? broken.filter((x) => x !== i) : [...broken, i])}
          >
            <b>{broken.includes(i) ? '✕' : i < k ? String.fromCharCode(v) : v}</b>
            <small>{i < k ? 'original' : 'extra'}</small>
          </button>
        ))}
      </div>
      <div className="nw-word" aria-live="polite">
        {back || '?'.repeat(k)}
      </div>
      <Stats
        items={[
          ['Space needed', `${+((k + extra) / k).toFixed(2)}×`],
          ['May break', extra],
          ['Read to repair one', plural(k, 'piece')],
        ]}
      />
      <Say>
        {!back
          ? `Only ${all.length - broken.length} pieces are left, and it takes ${k}. The word is gone.`
          : broken.length
            ? `Any ${k} pieces are enough. The missing ones were just computed from the others.`
            : 'Each yellow piece is computed from all the letters. Break a few disks.'}
      </Say>
    </>
  )
}

export function RepairraceSim({ set: _ }: { set: Sims['repairrace'] }) {
  const [copies, copy] = useState(2),
    [helpers, help] = useState(0),
    [share, give] = useState(20),
    many = [1, 10, 50, 200, 900][helpers],
    r = m.repairs({ copies, tb: 20, helpers: many, share })
  const clash = r.windows.map((w, i) =>
    r.windows.some((x, j) => i !== j && x.from < w.to && w.from < x.to),
  )
  return (
    <>
      <Goal now={{ every: r.every, hours: r.hours, copies, share }} />
      <Slide label="Copies of each chunk" value={copies} set={copy} min={1} max={3} />
      <Slide
        label="Disks that help to repair"
        value={helpers}
        set={help}
        min={0}
        max={4}
        show={n0(many)}
      />
      <Slide
        label="Each gives up"
        value={share}
        set={give}
        min={5}
        max={100}
        step={5}
        show={`${share}% of its speed`}
      />
      <div
        className="nw-deaths"
        role="img"
        aria-label="Twenty dead disks in a year, and how long each repair takes"
      >
        {r.windows.map((w, i) => (
          <i
            key={i}
            data-bad={clash[i] || undefined}
            style={{
              left: (w.from / 365) * 100 + '%',
              width: `max(3px, ${(Math.min(365, w.to) - w.from) / 3.65}%)`,
            }}
          />
        ))}
      </div>
      <Stats
        items={[
          [
            'One repair takes',
            r.hours > 48
              ? plural(Math.round(r.hours / 24), 'day')
              : r.hours < 1
                ? `${n0(r.hours * 60)} min`
                : `${n0(r.hours)} h`,
          ],
          [
            'A chunk is lost',
            r.every > 1 ? `every ${n0(r.every)} years` : `${n0(1 / r.every)} times a year`,
          ],
        ]}
      />
      <Say>
        {copies === 1
          ? 'With a single copy, there’s nothing to repair from. Each dead disk is a loss.'
          : clash.some(Boolean)
            ? 'The red repairs overlap: the next disk died while the last one was still being repaired.'
            : share > 50
              ? 'Very quick. But all these disks also have to answer the astronomers, and they’ve become slow for them.'
              : 'The more disks help, the shorter the dangerous time. No spare disk could write that fast on its own.'}
      </Say>
    </>
  )
}

export function BoxesfullSim({ set: _ }: { set: Sims['boxesfull'] }) {
  const [k, many] = useState(1),
    [way, how] = useState<m.Memo>('files'),
    millions = [10, 100, 1000, 6000][k],
    p = m.packing({ millions, way, kb: 200 })
  return (
    <>
      <Goal now={{ trips: p.trips, memory: p.memory, millions }} />
      <Slide
        label="Small pictures"
        value={k}
        set={many}
        min={0}
        max={3}
        show={millions < 1000 ? `${millions} million` : `${millions / 1000} billion`}
      />
      <Pick<m.Memo>
        label="How they’re stored"
        options={[
          ['files', 'each one a file'],
          ['disk', 'in boxes, with a list on the disk'],
          ['memory', 'in boxes, with a list in memory'],
        ]}
        value={way}
        set={how}
      />
      <div className="nw-trips" role="img" aria-label={`${plural(p.trips, 'trip')} to the disk`}>
        {(way === 'files'
          ? ['folder', 'entry', 'picture']
          : way === 'disk'
            ? ['list', 'picture']
            : ['picture']
        ).map((t, i) => (
          <span key={t} data-last={i === p.trips - 1 || undefined}>
            <b>{i + 1}</b> {t}
          </span>
        ))}
      </div>
      <Stats
        items={[
          ['Trips to the disk', p.trips],
          ['Pictures per second and disk', p.reads],
          ['Files on the disks', p.files < 1e6 ? n0(p.files) : `${n0(p.files / 1e6)} million`],
          ['Memory for the list', `${p.memory < 1 ? p.memory : n0(p.memory)} GB`],
        ]}
      />
      <Say>
        {way === 'files'
          ? `Two of three trips only find out where the picture is. Keeping all entries in memory would take ${n0(p.full)} GB.`
          : way === 'disk'
            ? 'A box holds 500 pictures. You still have to look up where yours begins.'
            : '“Box 71, from byte 8,204,112” fits into ten bytes. So the list fits into memory, and each trip brings a picture.'}
      </Say>
    </>
  )
}

export function BreakfastSim({ set: _ }: { set: Sims['breakfast'] }) {
  const [early, start] = useState(false),
    [small, press] = useState(false),
    [scheme, pick] = useState<m.Scheme>('three'),
    d = m.morning({ early, small, scheme }),
    to = Math.min(48, d.end)
  const parts =
    d.begin < 25 && d.end > 25
      ? [
          { from: d.begin - 18, to: 7, name: 'sends', tone: 'cool' },
          { from: 7, to: 10, name: 'cut', tone: 'bad' },
          { from: 10, to: to - 18, name: 'sends', tone: 'cool' },
        ]
      : [{ from: d.begin - 18, to: to - 18, name: 'sends', tone: 'cool' }]
  return (
    <>
      <Goal now={{ ready: d.ready, space: d.space, dark: d.dark }} />
      <Toggle on={early} set={start}>
        Send each picture as soon as it’s taken
      </Toggle>
      <Toggle on={small} set={press}>
        Squeeze it first, without losing anything
      </Toggle>
      <Pick<m.Scheme>
        label="How is it stored?"
        options={[
          ['three', 'three mountains, a copy each'],
          ['local', 'nine pieces, all in Palma'],
          ['spread', 'nine pieces, on five mountains'],
        ]}
        value={scheme}
        set={pick}
      />
      <Timeline
        label="From 18:00 to 18:00"
        span={30}
        unit="h"
        limit={14}
        rows={[
          { name: 'Camera', bars: [{ from: 2, to: 12, name: 'takes pictures', tone: 'good' }] },
          { name: 'Line', bars: parts },
        ]}
      />
      <Stats
        items={[
          ['Everything’s safe at', hour(d.end % 24) + (d.end >= 48 ? ' the day after' : '')],
          ['One mountain sends', `${d.tb.toFixed(1)} TB`],
          ['Disks for a year', `${+d.space.toFixed(1)} PB`],
          ['A mountain may go dark', d.dark ? 'yes' : 'no'],
        ]}
      />
      <Say>
        {d.ready > 8
          ? 'Breakfast is at 08:00, at the dotted line. The pictures aren’t there yet.'
          : !d.dark
            ? 'In time. But if Palma goes dark, the whole sky goes dark with it.'
            : d.space > 10
              ? 'Safe and in time, and it fills more disks than necessary.'
              : 'In time, in spite of the cut line, and any mountain may go dark.'}
      </Say>
      <Row>
        <Reset run={() => (start(false), press(false), pick('three'))} />
      </Row>
    </>
  )
}
