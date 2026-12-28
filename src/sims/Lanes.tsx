import { useState } from 'react'
import { Coffee } from 'lucide-react'
import { LogView } from '../read/Sky.tsx'
import { Do, Goal, paint, Pick, plural, Reset, Row, Say, Slide, Stats, Toggle } from './kit'
import { Bars } from './Rig'
import { n0, size } from './Plans.tsx'
import * as m from './lanes'
import type { Sims } from './model'
import './night.css'

export function ThreemarksSim({ set: _ }: { set: Sims['threemarks'] }) {
  const [n, write] = useState(6),
    [marks, move] = useState<m.Bookmark>({ Finder: 0, Archive: 0, 'Sky map': 0 }),
    [back, again] = useState(0)
  const step = (r: keyof m.Bookmark, by: number) => {
    if (by < 0) again(back + 1)
    move({ ...marks, [r]: Math.max(0, Math.min(n, marks[r] + by)) })
  }
  const behind = m.readers.map((r) => n - marks[r])
  return (
    <>
      <Goal now={{ n, finder: marks.Finder, back, map: marks['Sky map'], most: Math.max(...behind) }} />
      <Row>
        <Do main off={n >= 14} run={() => write(n + 1)}>
          The camera adds a flash
        </Do>
        <Reset run={() => (write(6), move({ Finder: 0, Archive: 0, 'Sky map': 0 }), again(0))} />
      </Row>
      <LogView rows={m.logWith(n, marks)} label={`A log with ${plural(n, 'entry', 'entries')}`} />
      <div className="nw-readers">
        {m.readers.map((r, i) => (
          <section key={r} aria-label={r} role="group">
            <b>{r}</b>
            <small>{behind[i] ? `${behind[i]} behind` : 'up to date'}</small>
            <Row>
              <Do off={!marks[r]} run={() => step(r, -14)} label="Back to the start">
                ⏮
              </Do>
              <Do off={marks[r] >= n} run={() => step(r, 1)} label="Read one">
                Read 1
              </Do>
              <Do off={marks[r] >= n} run={() => step(r, 14)} label="Read all">
                All
              </Do>
            </Row>
          </section>
        ))}
      </div>
      <Say>
        {back
          ? 'It reads everything again, and neither the camera nor the other two have noticed.'
          : behind.every((x) => !x)
            ? 'All three are at the end. The log hasn’t changed at all, only the bookmarks have.'
            : 'Each one reads as quickly as it can. The log doesn’t know who has read what.'}
      </Say>
    </>
  )
}

export function ClosefilesSim({ set: _ }: { set: Sims['closefiles'] }) {
  const [at, cut] = useState(7),
    [keep, hold] = useState(2),
    hours = [1, 2, 4, 6, 12, 24, 48, 168][at],
    s = m.segments({ hours, keep, day: 7 })
  return (
    <>
      <Goal now={{ oldest: s.oldest, gb: s.gb, files: s.files, keep }} />
      <Slide
        label="A new file every"
        value={at}
        set={cut}
        min={0}
        max={7}
        show={hours < 24 ? plural(hours, 'hour') : plural(hours / 24, 'day')}
      />
      <Slide
        label="Keep everything for"
        value={keep}
        set={hold}
        min={1}
        max={6}
        show={plural(keep, 'day')}
      />
      <div className="nw-week" role="img" aria-label={`${s.files} files are left of ${s.all.length}`}>
        <div>
          {s.all.map((f, i) => (
            <i
              key={i}
              data-how={f.how}
              style={{ flexGrow: f.to - f.from, background: f.how === 'gone' ? undefined : paint(i) }}
            />
          ))}
        </div>
        <p>
          {['7 days ago', '5', '3', 'now'].map((t) => (
            <span key={t}>{t}</span>
          ))}
        </p>
      </div>
      <Stats
        items={[
          ['Files', s.files],
          ['On the disk', size(s.gb / 1000)],
          ['The oldest line is', +s.oldest.toFixed(1) + ' days old'],
        ]}
      />
      <Say>
        {s.files > 60
          ? 'So many files that opening and closing them becomes work of its own. With a thousand lanes, that would be tens of thousands.'
          : s.oldest > keep + 1.1
            ? 'A file can only go as a whole. As long as its last line is needed, the old ones in front of it stay as well.'
            : 'A file goes when its last line is old enough. Nothing has to be copied or rewritten for that.'}
      </Say>
    </>
  )
}

export function ManylanesSim({ set }: { set: Sims['manylanes'] }) {
  const [lanes, cut] = useState(set.lanes ?? 4),
    [helpers, hire] = useState(4),
    [by, choose] = useState<m.By>(set.by ?? 'site'),
    s = m.spread(lanes, by, helpers)
  return (
    <>
      <Goal now={{ speed: s.speed, idle: s.idle, order: +s.order, lanes }} />
      <Slide label="Lanes" value={lanes} set={cut} min={1} max={24} />
      <Slide label="Helpers" value={helpers} set={hire} min={1} max={24} />
      <Pick<m.By>
        label="A flash goes into the lane of its"
        options={[
          ['site', 'mountain'],
          ['star', 'star'],
          ['any', 'turn, one after another'],
        ]}
        value={by}
        set={choose}
      />
      <div className="nw-lanes" role="img" aria-label="How full each lane is">
        {s.load.map((p, i) => (
          <i key={i}>
            {lanes < 13 && <small>{Math.round(p)}%</small>}
            <b
              style={{ height: (p / Math.max(...s.load)) * 88 + '%', background: paint(i % helpers) }}
              data-hot={p > 40 || undefined}
            />
            <small>{i}</small>
          </i>
        ))}
      </div>
      <Stats
        items={[
          ['Flashes per second', n0(s.speed)],
          ['Helpers with nothing to do', s.idle],
          ['Each star in order', s.order ? 'yes' : 'no'],
        ]}
      />
      <Say>
        {s.idle > 0 && lanes < helpers
          ? 'A lane is read by only one helper. The others stand around and wait.'
          : by === 'site'
            ? 'Andes finds more than half of all flashes, and they’re all in one lane. Its helper sets the pace for everybody.'
            : by === 'any'
              ? 'Wonderfully even. But two flashes of the same star are now in different lanes, and nobody knows which one came first.'
              : 'There are millions of stars, so the lanes fill up evenly, and each star keeps its order.'}
      </Say>
    </>
  )
}

export function UptodateSim({ set: _ }: { set: Sims['uptodate'] }) {
  const [t, go] = useState(m.start),
    [ack, wait] = useState<m.Ack>('1'),
    [need, ask] = useState(1),
    [slow, limp] = useState(false),
    [falls, count] = useState(0),
    lead = t.copies[0]
  return (
    <>
      <Goal now={{ told: t.told, lost: t.lost, falls, refused: t.refused, slow: +slow }} />
      <Pick<m.Ack>
        label="“Saved” means"
        options={[
          ['1', 'the leader has it'],
          ['all', 'everyone who keeps up has it'],
        ]}
        value={ack}
        set={wait}
      />
      <Slide
        label="At least so many have to keep up"
        value={need}
        set={ask}
        min={1}
        max={3}
        off={ack !== 'all'}
      />
      <Toggle on={slow} set={limp}>
        Copy C hardly gets anything
      </Toggle>
      <Row>
        <Do main off={!lead.up || t.end >= 12} run={() => go(m.send(t, ack, need, slow))}>
          Send a flash
        </Do>
        <Do off={!lead.up || !t.end} run={() => (go(m.fall(t)), count(falls + 1))}>
          The leader dies
        </Do>
        <Reset run={() => (go(m.start()), count(0))} />
      </Row>
      <div className="nw-copies">
        {t.copies.map((c, i) => (
          <section key={c.name} data-off={!c.up || undefined}>
            <b>
              {c.name} {!c.up ? 'is dead' : i ? (c.insync ? 'keeps up' : 'is behind') : 'leads'}
            </b>
            <div>
              {Array.from({ length: c.has }, (_, k) => (
                <i key={k} data-safe={k < t.safe || undefined}>
                  {k}
                </i>
              ))}
            </div>
          </section>
        ))}
      </div>
      <Stats
        items={[
          ['Confirmed to the camera', t.told],
          ['Confirmed and lost', t.lost],
          ['Refused', t.refused],
        ]}
      />
      <Say>
        {!lead.up
          ? 'The leader is dead, and nobody was up to date. The log stands still until it’s back.'
          : t.refused && ack === 'all'
            ? `Only ${plural(t.copies.filter((c) => c.insync).length, 'copy keeps', 'copies keep')} up, and that’s fewer than ${need}. So the log says no, and that’s better than a lie.`
            : t.lost
              ? `${plural(t.lost, 'flash was', 'flashes were')} confirmed, and the new leader has never seen ${t.lost > 1 ? 'them' : 'it'}.`
              : 'Green entries are on every copy that keeps up. Only these may be read.'}
      </Say>
    </>
  )
}

const people = ['Ada', 'Bo', 'Cy', 'Dee', 'Eva', 'Finn']
export function TeamreadSim({ set: _ }: { set: Sims['teamread'] }) {
  const lanes = 12,
    [team, change] = useState(['Ada', 'Bo', 'Cy', 'Dee']),
    [got, deal] = useState(() => m.share(lanes, ['Ada', 'Bo', 'Cy', 'Dee'])),
    [way, choose] = useState<m.Way>('all'),
    [last, note] = useState({ moved: 0, stopped: 0, times: 0 })
  const go = (next: string[]) => {
    const now = way === 'all' ? m.share(lanes, next) : m.keepShare(lanes, next, got),
      moved = m.moves(got, now)
    note({ moved, stopped: way === 'all' ? lanes : moved, times: last.times + 1 })
    change(next)
    deal(now)
  }
  const most = Math.max(...team.map((t) => got[t].length)),
    least = Math.min(...team.map((t) => got[t].length))
  return (
    <>
      <Goal
        now={{
          moved: last.moved,
          stopped: last.stopped,
          times: last.times,
          gap: most - least,
          team: team.length,
        }}
      />
      <Pick<m.Way>
        label="When the team changes"
        options={[
          ['all', 'put all lanes down, deal again'],
          ['some', 'keep yours, share out the rest'],
        ]}
        value={way}
        set={choose}
      />
      <div className="nw-team" role="group" aria-label="The team">
        {people.map((p) => {
          const here = team.includes(p)
          return (
            <section key={p} data-off={!here || undefined}>
              <b>{p}</b>
              <div>
                {here ? (
                  got[p].map((i) => (
                    <i key={i} style={{ background: paint(i) }}>
                      {i}
                    </i>
                  ))
                ) : (
                  <Coffee />
                )}
              </div>
              <button
                disabled={here && team.length === 1}
                onClick={() => go(here ? team.filter((x) => x !== p) : [...team, p])}
                aria-label={here ? `${p} goes for lunch` : `${p} joins`}
              >
                {here ? 'Goes for lunch' : 'Joins'}
              </button>
            </section>
          )
        })}
      </div>
      <Stats
        items={[
          ['Lanes that changed hands', last.moved],
          ['Lanes that stood still', last.stopped],
        ]}
      />
      <Say>
        {!last.times
          ? 'Twelve lanes, four helpers. Send somebody to lunch.'
          : last.stopped === lanes
            ? 'All twelve lanes stood still until everything was dealt again, also those that nobody had to touch.'
            : `Only ${plural(last.stopped, 'lane')} stood still for a moment. In the others, nobody noticed.`}
      </Say>
    </>
  )
}

export function MidnightlogSim({ set }: { set: Sims['midnightlog'] }) {
  const [lanes, cut] = useState(4),
    [machines, buy] = useState(3),
    [copies, copy] = useState(1),
    [keep, hold] = useState(3),
    [helpers, hire] = useState(8),
    [dead, kill] = useState(!!set.dead),
    s = m.night({ lanes, machines, copies, keep, helpers, dead })
  return (
    <>
      <Goal
        now={{
          speed: s.speed,
          gb: s.gb,
          lost: s.lost,
          stands: s.stands,
          dead: +dead,
          machines,
          keep,
          idle: s.idle,
        }}
      />
      <Slide
        label="Machines"
        value={machines}
        set={(v) => (buy(v), copy(Math.min(copies, v)))}
        min={3}
        max={9}
      />
      <Slide label="Copies" value={copies} set={copy} min={1} max={3} />
      <Slide label="Lanes" value={lanes} set={cut} min={1} max={48} />
      <Slide label="Helpers who look for flashes" value={helpers} set={hire} min={1} max={48} />
      <Slide
        label="Keep everything for"
        value={keep}
        set={hold}
        min={1}
        max={14}
        show={plural(keep, 'day')}
      />
      <Toggle on={dead} set={kill}>
        One machine dies at midnight
      </Toggle>
      <Bars
        label="At the peak"
        rows={[
          {
            name: 'Flashes per second',
            part: s.speed / 6000,
            say: `${n0(s.speed)} of ${n0(s.peak)}`,
            hue: s.late ? 'bad' : 'good',
            limit: s.peak / 6000,
          },
          { name: 'Network per machine', part: s.net / 1250, say: n0(s.net) + ' MB/s', hue: 'cool' },
          {
            name: 'Disk per machine',
            part: s.gb / 8000,
            say: size(s.gb / 1000),
            hue: s.gb > 4000 ? 'bad' : 'cool',
            limit: 0.5,
          },
        ]}
      />
      <Say>
        {s.lost
          ? 'The machine is gone, and with it a part of the night. There was no second copy.'
          : s.stands
            ? 'Two have to confirm, and for some lanes, only one is left. They stand still until the machine is back.'
            : s.late
              ? `The helpers can’t keep up. ${s.idle ? 'Some of them have no lane.' : 'More lanes and more helpers would do it.'}`
              : s.gb > 4000
                ? 'It’s quick enough, but the disks with 4 TB are full before the time is up.'
                : dead
                  ? 'A machine died at midnight. The others took over its lanes, and the finder didn’t notice.'
                  : 'It runs. Now let a machine die.'}
      </Say>
    </>
  )
}
