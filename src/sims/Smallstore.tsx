import { useState } from 'react'
import { BandView, LogView, RingView } from '../read/Sky.tsx'
import { Do, Goal, Pick, plural, Reset, Row, Say, Slide, Stats, Toggle } from './kit'
import { Bars, Plot } from './Rig'
import { n0 } from './Plans.tsx'
import * as m from './smallstore'
import type { Sims } from './model'
import './night.css'

export function TailwriteSim({ set: _ }: { set: Sims['tailwrite'] }) {
  const [t, go] = useState(m.blank),
    [backs, count] = useState(0),
    old = t.file.filter((e) => !e.torn).length - m.alive(t),
    torn = t.file.some((e) => e.torn)
  return (
    <>
      <Goal now={{ old: t.on ? old : 0, back: backs, alive: m.alive(t) }} />
      <Row>
        {m.starsHere.map((s, i) => (
          <Do
            key={s}
            off={!t.on || t.file.length > 15}
            run={() => go(m.put(t, s, 2 + ((t.file.length * 3 + i) % 7)))}
          >
            Write {s}
          </Do>
        ))}
        <Do off={!t.on || !('Algol' in t.index)} run={() => go(m.put(t, 'Algol', null))}>
          Delete Algol
        </Do>
      </Row>
      {t.file.length ? (
        <LogView rows={m.logOf(t)} label={`A file with ${plural(t.file.length, 'line')}`} />
      ) : (
        <p className="nw-fine">The file is empty.</p>
      )}
      <Row>
        <Do off={!t.on || !t.file.length} run={() => go(m.pull(t))}>
          Pull the plug
        </Do>
        <Do main off={t.on} run={() => (go(m.back(t)), count(backs + 1))}>
          Start again
        </Do>
      </Row>
      <Stats
        items={[
          ['Lines in the file', t.file.length],
          ['Index in memory', t.on ? (m.alive(t) ? plural(m.alive(t), 'star') : 'empty') : 'gone'],
        ]}
      />
      <Say>
        {!t.on
          ? 'The memory is empty, and with it the index. The last line is only half there. The rest of the file is untouched.'
          : backs && !torn && t.file.length
            ? 'It read the file once from the front to the back. That was enough to rebuild the index, and the torn line was thrown away.'
            : old
              ? `${plural(old, 'faded line is', 'faded lines are')} out of date. Nobody has changed them. The index points past them.`
              : 'Each line goes to the end. The labels show where the index points.'}
      </Say>
      <Reset run={() => (go(m.blank()), count(0))} off={!t.file.length} />
    </>
  )
}

export function FlushstackSim({ set }: { set: Sims['flushstack'] }) {
  const [room, size] = useState(set.room ?? 4),
    [n, write] = useState(6),
    [star, seek] = useState('Mira'),
    p = m.fill(n, room),
    f = m.find(p, star)
  return (
    <>
      <Goal now={{ files: p.files.length, looked: f.looked, found: +f.found, n }} />
      <Slide label="The memory holds" value={room} set={size} min={2} max={12} show={room + ' stars'} />
      <Row>
        <Do main off={n >= 24} run={() => write(Math.min(24, n + 1))}>
          Write a star
        </Do>
        <Do off={n >= 24} run={() => write(Math.min(24, n + 4))}>
          Write 4
        </Do>
        <Reset run={() => write(0)} off={!n} name="Empty it" />
      </Row>
      <p className="nw-memory">
        <b>In memory, sorted:</b> {p.memory.join(', ') || 'nothing'}
      </p>
      <BandView
        rows={m.bandsOf(p, f.found ? f.at : -2)}
        end={26}
        ticks={[0, 6, 13, 19, 25].map((at) => [at, String.fromCharCode(65 + at)])}
      />
      <label className="nw-seek">
        Look for
        <select value={star} onChange={(e) => seek(e.target.value)} aria-label="Look for">
          {[...m.written].sort().map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </label>
      <Say>
        {f.found
          ? f.looked
            ? `${star} is in file ${p.files.length - f.at}. That took ${plural(f.looked, 'look')}, from the newest file to the oldest.`
            : `${star} is still in memory. Nobody had to touch the disk.`
          : p.files.length
            ? `${star} isn’t there. To be sure, all ${plural(p.files.length, 'file')} had to be opened.`
            : `${star} isn’t there.`}
      </Say>
    </>
  )
}

export function MaybehereSim({ set: _ }: { set: Sims['maybehere'] }) {
  const [per, give] = useState(4),
    [k, hash] = useState(1),
    [star, seek] = useState(m.outside[0]),
    f = m.maybe(per, k),
    asked = m.spots(star, f.bits, k),
    there = m.inside.includes(star),
    says = f.says(star)
  return (
    <>
      <Goal now={{ wrong: f.chance * 100, bits: per, lied: +(says && !there) }} />
      <Slide label="Bits per star" value={per} set={give} min={2} max={16} />
      <Slide label="Marks for each star" value={k} set={hash} min={1} max={10} />
      <div
        className="nw-bits"
        role="img"
        aria-label={`${f.on.size} of ${f.bits} bits are set, for ten stars`}
      >
        {Array.from({ length: f.bits }, (_, i) => (
          <i key={i} data-on={f.on.has(i) || undefined} data-ask={asked.includes(i) || undefined} />
        ))}
      </div>
      <Pick<string>
        label="Is it in this file?"
        options={[...m.outside.slice(0, 6), ...m.inside.slice(0, 2)].map((s) => [s, s] as const)}
        value={star}
        set={seek}
      />
      <Say>
        {says
          ? there
            ? `All marks of ${star} are set, so it’s probably there. The file is opened, and it is.`
            : `All marks of ${star} are set, but by other stars. The file is opened for nothing.`
          : `One mark of ${star} is missing. So it’s definitely not in this file, and nobody has to open it.`}
      </Say>
      <Stats
        items={[
          ['Opened for nothing', (f.chance * 100).toFixed(f.chance < 0.1 ? 1 : 0) + '%'],
          ['A million stars need', n0((per * 1e6) / 8 / 1000) + ' KB'],
        ]}
      />
    </>
  )
}

export function NightmergeSim({ set: _ }: { set: Sims['nightmerge'] }) {
  const [way, choose] = useState<m.Tidy>('early'),
    [merge, speed] = useState(100),
    [pause, rest] = useState(true),
    t = m.tidy({ way, merge, pause })
  return (
    <>
      <Goal now={{ worst: t.worst, stall: t.stall, busy: t.busy * 100, room: t.room }} />
      <Pick<m.Tidy>
        label="How to tidy up"
        options={[
          ['early', 'Right away, into neat levels'],
          ['late', 'Later, in large piles'],
        ]}
        value={way}
        set={choose}
      />
      <Slide
        label="Merging may use"
        value={merge}
        set={speed}
        min={0}
        max={400}
        step={20}
        show={merge + ' MB/s'}
      />
      <Toggle on={pause} set={rest}>
        No tidying up between 20:00 and 06:00
      </Toggle>
      <Plot
        label="Files that a read has to look into"
        rows={[{ name: 'files', at: t.files, hue: t.stall ? 'bad' : 'cool', fill: true }]}
        top={60}
        limit={{ at: 40, say: 'writes have to wait' }}
        zones={[{ from: 0, to: 10 / 24, hue: 'violet' }]}
        from="20:00"
        to="20:00"
      />
      <Stats
        items={[
          ['Files per read, at worst', t.worst >= 60 ? '60 or more' : t.worst],
          ['Hours of standstill', t.stall],
          ['Disk busy at night', Math.round(t.busy * 100) + '%'],
          ['Space for 1 TB', t.room + ' TB'],
        ]}
      />
      <Say>
        {t.stall
          ? 'New files come in faster than the old ones are merged. At 40, the store pulls the brake, and the finder waits.'
          : t.after > (way === 'late' ? 9 : 5)
            ? 'It holds tonight, but there’s something left over in the evening. Tomorrow, it starts from there.'
            : 'By the evening, everything’s tidy again.'}
      </Say>
    </>
  )
}

export function StarhomeSim({ set: _ }: { set: Sims['starhome'] }) {
  const [n, hire] = useState(4),
    [each, spread] = useState(1),
    [last, note] = useState<string[]>([]),
    who = m.crew(n),
    s = m.shares(who, each),
    travel = last.length ? m.moved(last, who, each) : 0
  const go = (k: number) => (note(who), hire(k))
  return (
    <>
      <Goal now={{ spread: s.spread, moved: travel * 100, n, each }} />
      <Row>
        <Do main off={n >= 12} run={() => go(n + 1)}>
          Add a server
        </Do>
        <Do off={n <= 3} run={() => go(n - 1)}>
          Remove one
        </Do>
      </Row>
      <Slide
        label="Places on the ring for each"
        value={Math.log2(each)}
        set={(v) => spread(2 ** v)}
        min={0}
        max={8}
        show={String(each)}
      />
      <div className="nw-ring">
        <RingView
          stops={(each <= 4
            ? s.ring
            : s.ring.filter((_, i) => i % Math.ceil(s.ring.length / 24) === 0)
          ).map((p) => ({
            name: p.who,
            at: p.at * 100,
            hot: last.length > 0 && !last.includes(p.who),
            off: false,
          }))}
          keys={[]}
          say={`${n} servers with ${each} places each`}
        />
        <Bars
          label="Stars per server"
          rows={who.map((w) => ({
            name: w,
            part: s.n[w] / (m.keys.length / n) / 3,
            say: n0((s.n[w] / m.keys.length) * 100) + '%',
            limit: 1 / 3,
            hue: s.n[w] > (m.keys.length / n) * 1.5 ? 'bad' : 'cool',
          }))}
        />
      </div>
      <Say>
        The fullest server has {s.spread.toFixed(1)} times its fair share.{' '}
        {last.length
          ? `The last change moved ${Math.round(travel * 100)}% of the stars, and all the others stayed where they were.`
          : 'Add a server, and see how many stars have to move.'}
      </Say>
    </>
  )
}

export function ThreeanswersSim({ set }: { set: Sims['threeanswers'] }) {
  const [read, ask] = useState(set.read ?? 1),
    [write, tell] = useState(set.write ?? 1),
    [all, every] = useState(false),
    [slow, limp] = useState(set.slow ?? false),
    a = m.answers({ read, write, all, slow }),
    bins = Array.from(
      { length: 23 },
      (_, i) => a.reads.filter((t) => t >= i * 10 && t < (i + 1) * 10).length,
    )
  return (
    <>
      <Goal now={{ fresh: +a.fresh, p99: a.p99, w99: a.w99, alone: a.alone, slow: +slow }} />
      <Slide
        label="A read waits for"
        value={read}
        set={ask}
        min={1}
        max={3}
        show={plural(read, 'copy', 'copies')}
      />
      <Slide
        label="A write waits for"
        value={write}
        set={tell}
        min={1}
        max={3}
        show={plural(write, 'copy', 'copies')}
      />
      <Toggle on={all} set={every}>
        Always ask all three, and take the first answers
      </Toggle>
      <Toggle on={slow} set={limp}>
        Copy 3 has a bad day
      </Toggle>
      <Plot
        label="How long 1,000 reads took"
        rows={[{ name: 'reads', at: bins.map((n) => Math.log2(n + 1)), hue: 'cool', fill: true }]}
        top={10.5}
        from="0 ms"
        to="230 ms"
        marks={[{ x: Math.min(1, a.p99 / 230), say: '99 of 100' }]}
        bare
      />
      <Stats
        items={[
          ['Half of the reads', a.p50 + ' ms'],
          ['99 of 100 reads', a.p99 + ' ms'],
          ['99 of 100 writes', a.w99 + ' ms'],
          ['Messages per read', a.messages],
        ]}
      />
      <Say>
        {a.fresh
          ? `${read} and ${write} are more than 3, so each read meets at least one copy that has the last write.`
          : `${read} and ${write} aren’t more than 3. A read can ask exactly the copies that don’t know about the last write yet.`}{' '}
        {a.alone < 2 && 'If one copy is gone, it stops.'}
      </Say>
    </>
  )
}

export function OwnstoreSim({ set: _ }: { set: Sims['ownstore'] }) {
  const [safe, sync] = useState<m.Safe>('never'),
    [bits, filter] = useState(0),
    [merge, tidy] = useState(false),
    [copies, copy] = useState(1),
    g = m.garage({ safe, bits, merge, copies })
  return (
    <>
      <Goal now={{ lost: g.lostOne, all: g.lostAll, write: g.write, read: g.read, disks: g.disks }} />
      <Pick<m.Safe>
        label="The log goes to the disk"
        options={[
          ['never', 'whenever it likes'],
          ['often', 'ten times a second'],
          ['each', 'before every “saved”'],
        ]}
        value={safe}
        set={sync}
      />
      <Slide label="Filter bits per star" value={bits} set={filter} min={0} max={16} step={2} />
      <Slide label="Copies" value={copies} set={copy} min={1} max={5} />
      <Toggle on={merge} set={tidy}>
        Tidy up in the background
      </Toggle>
      <Bars
        label="What it’s like"
        rows={[
          {
            name: 'One write',
            part: g.write / 2,
            say: g.write.toFixed(2) + ' ms',
            hue: g.write < 1 ? 'good' : 'warm',
          },
          {
            name: 'One read',
            part: g.read / 6,
            say: g.read.toFixed(2) + ' ms',
            hue: g.read < 0.2 ? 'good' : 'bad',
          },
          {
            name: 'Disk for 1 TB',
            part: g.disks / 15,
            say: g.disks.toFixed(1) + ' TB',
            hue: g.disks > 4 ? 'bad' : 'cool',
          },
        ]}
      />
      <Stats
        items={[
          ['Lost if one disk breaks', n0(g.lostOne)],
          ['Lost if the power fails everywhere', n0(g.lostAll)],
        ]}
      />
      <Say>
        {g.lostOne
          ? 'There’s one copy, and it’s on one disk. If that breaks, the whole night is gone.'
          : g.lostAll
            ? `A broken disk doesn’t matter. But if the building goes dark, ${n0(g.lostAll)} flashes were “saved” and are gone.`
            : g.read > 0.2
              ? 'Nothing gets lost. But each read looks into far too many files.'
              : 'Safe, quick, and you know what each part is for.'}
      </Say>
    </>
  )
}
