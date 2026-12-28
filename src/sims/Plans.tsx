import { useState } from 'react'
import { Bell, Camera, MessageCircle, Move } from 'lucide-react'
import { Goal, Hit, Pick, plural, Say, Slide, Stats, Toggle } from './kit'
import { curve, place, World } from './Nets'
import { Bars, Plot } from './Rig'
import * as m from './plans'
import type { Sims } from './model'
import './night.css'

export const n0 = (n: number) => Math.round(n).toLocaleString('en-US')
export const size = (tb: number) =>
  tb >= 1000 ? +(tb / 1000).toFixed(1) + ' PB' : tb >= 1 ? +tb.toFixed(1) + ' TB' : n0(tb * 1000) + ' GB'
// 25.5 is half past one in the morning.
export const hour = (h: number) => {
  const all = Math.round(h * 60)
  return `${String(Math.floor(all / 60) % 24).padStart(2, '0')}:${String(all % 60).padStart(2, '0')}`
}
const share = (x: number) => (x < 0.095 ? (x * 100).toFixed(1) : n0(x * 100)) + '%'

export function BigboxSim({ set }: { set: Sims['bigbox'] }) {
  const [sites, many] = useState(set.sites ?? 1),
    [pictures, shoot] = useState(1000),
    [gb, sharp] = useState(4),
    [keep, hold] = useState<m.Keep>('all'),
    b = m.onebox({ sites, pictures, gb, keep })
  return (
    <>
      <Goal now={{ sites, lasts: b.lasts, over: +(b.computing > 1) + +(b.writing > 1) }} />
      <Slide label="Observatories" value={sites} set={many} min={1} max={5} />
      <Slide
        label="Pictures per night"
        value={pictures}
        set={shoot}
        min={200}
        max={4000}
        step={200}
        show={n0(pictures)}
      />
      <Slide label="Size of a picture" value={gb} set={sharp} min={1} max={12} show={gb + ' GB'} />
      <Pick<m.Keep>
        label="What stays on the disks"
        options={[
          ['all', 'Everything'],
          ['half', 'Packed, half the size'],
          ['changed', 'Only the spots that changed'],
        ]}
        value={keep}
        set={hold}
      />
      <div
        className="nw-box"
        role="img"
        aria-label={`${share(Math.min(1, 30 / b.lasts))} of the disks are full after a month`}
      >
        {Array.from({ length: m.box.disks }, (_, i) => (
          <i key={i}>
            <b
              style={{ height: Math.max(0, Math.min(1, (30 / b.lasts) * m.box.disks - i)) * 100 + '%' }}
            />
          </i>
        ))}
        <small>24 disks, after 30 nights</small>
      </div>
      <Bars
        label="One large server"
        rows={[
          {
            name: 'Processors',
            part: b.computing,
            say: share(b.computing),
            hue: b.computing > 1 ? 'bad' : 'cool',
          },
          {
            name: 'Writing',
            part: b.writing,
            say: share(b.writing),
            hue: b.writing > 1 ? 'bad' : 'cool',
          },
        ]}
      />
      <Say>
        {size(b.tb)} a night.{' '}
        {b.lasts < 1
          ? 'The disks are full before the first night is over.'
          : `The disks are full after ${plural(Math.floor(b.lasts), 'night')}.`}{' '}
        {b.computing > 1
          ? 'And the processors can’t keep up, either.'
          : b.lasts < 300
            ? 'The work itself is no problem. It’s the keeping.'
            : 'For almost a year, one computer is enough. Think of that before you draw ten.'}
      </Say>
      <p className="nw-fine">
        A server with 192 cores and 24 disks of 30 TB. Every byte is kept twice, so half of the space
        counts.
      </p>
    </>
  )
}

const about = {
  alert: { name: 'Alert: a star has exploded', Icon: Bell },
  picture: { name: 'Picture from the camera', Icon: Camera },
  command: { name: 'Command for the telescope', Icon: Move },
  comment: { name: 'Comment by a visitor', Icon: MessageCircle },
}
export function BadwishSim({ set: _ }: { set: Sims['badwish'] }) {
  const [way, choose] = useState<Record<m.Thing, m.Way>>({
      alert: 'stop',
      picture: 'stop',
      command: 'stop',
      comment: 'stop',
    }),
    b = m.badNight(way)
  return (
    <>
      <Goal now={b} />
      <p className="nw-fine">The line between the mountain and the rest is cut from 22:00 to 01:00.</p>
      <ul className="nw-things">
        {m.things.map((t) => {
          const { name, Icon } = about[t],
            end = m.ends[t][way[t]]
          return (
            <li
              key={t}
              role="group"
              aria-label={name}
              data-state={end.harm ? 'bad' : end.annoyed ? 'meh' : 'good'}
            >
              <b>
                <Icon /> {name}
              </b>
              <Pick<m.Way>
                label="Without the line"
                options={m.ways}
                value={way[t]}
                set={(w) => choose({ ...way, [t]: w })}
              />
              <p aria-live="polite">{end.say}</p>
            </li>
          )
        })}
      </ul>
      <Stats
        items={[
          ['Damage that lasts', b.harm],
          ['Somebody grumbles', b.annoyed],
        ]}
      />
    </>
  )
}

export function NapkinSim({ set }: { set: Sims['napkin'] }) {
  const [pictures, shoot] = useState(1000),
    [gb, sharp] = useState(set.gb ?? 4),
    [gbit, line] = useState(1),
    n = m.napkin({ pictures, gb, gbit })
  return (
    <>
      <Goal now={{ gb, gbit, late: n.late, pictures }} />
      <Slide
        label="Pictures per night"
        value={pictures}
        set={shoot}
        min={200}
        max={3000}
        step={100}
        show={n0(pictures)}
      />
      <Slide label="Size of a picture" value={gb} set={sharp} min={1} max={12} show={gb + ' GB'} />
      <Slide
        label="Line to Palma"
        value={gbit}
        set={line}
        min={0.5}
        max={10}
        step={0.5}
        show={gbit + ' Gbit/s'}
      />
      <div className="nw-napkin">
        <p>
          {n0(pictures)} × {gb} GB <b>= {size(n.tb)}</b>
        </p>
        <p>
          × 8 bits <b>= {n0(n.gbits)} Gbit</b>
        </p>
        <p>
          ÷ {gbit} Gbit/s × 80% <b>= {n.hours.toFixed(1)} hours</b>
        </p>
        <p>
          one picture: <b>{n.perPicture.toFixed(0)} seconds</b>, a new one every {n0(36000 / pictures)}
        </p>
      </div>
      <Bars
        label="The night"
        rows={[
          {
            name: 'Arrived by ' + hour(n.done),
            part: Math.min(1, (n.done - 20) / 24),
            limit: 0.5,
            say: n.late > 0 ? hour(n.done - 8).replace(/^0/, '') + '' : 'in time',
            hue: n.late > 0 ? 'bad' : 'good',
          },
        ]}
      />
      <Say>
        {n.late > 0
          ? `The last picture arrives at ${hour(n.done)}, long after breakfast. ${n.hours > 24 ? 'And by then, the next night has begun. It never catches up.' : ''}`
          : `Everything is in Palma by ${hour(n.done)}. The line would only need ${n.need.toFixed(1)} Gbit/s to keep pace with the camera.`}
      </Say>
    </>
  )
}

export function DeaddisksSim({ set }: { set: Sims['deaddisks'] }) {
  const [at, more] = useState(m.wall.indexOf(set.disks ?? 100)),
    [afr, wear] = useState(1.4),
    disks = m.wall[at],
    y = m.year(disks, afr)
  return (
    <>
      <Goal now={{ disks, red: y.red, quiet: y.quiet, broken: y.broken }} />
      <Slide label="Disks" value={at} set={more} max={m.wall.length - 1} show={n0(disks)} />
      <Slide
        label="Fail within a year"
        value={afr}
        set={wear}
        min={0.2}
        max={6}
        step={0.2}
        show={afr + '%'}
      />
      <div
        className="nw-year"
        role="img"
        aria-label={`A calendar of 365 days. A disk fails on ${plural(y.red, 'day')}.`}
      >
        {y.days.map((d, i) => (
          <i key={i} data-n={Math.min(4, d)} title={`Day ${i + 1}: ${d}`} />
        ))}
      </div>
      <Stats
        items={[
          ['Dead disks in this year', n0(y.broken)],
          ['Days with a dead disk', y.red],
          ['Longest quiet time', plural(y.quiet, 'day')],
        ]}
      />
      <Say>
        {y.expect < 0.5
          ? 'You could work here for decades without seeing a disk die.'
          : y.red < 40
            ? 'Now and then. Each time, somebody has to look up how that worked again.'
            : y.red < 180
              ? 'Somebody is replacing a disk every few days. This should be a routine and not an emergency.'
              : 'On most days, something’s broken. If a dead disk still wakes anybody up, the design is wrong.'}
      </Say>
    </>
  )
}

export function TriptimeSim({ set }: { set: Sims['triptime'] }) {
  const [home, move] = useState<m.Site>(set.home ?? 'Hilo'),
    [rounds, ask] = useState(set.rounds ?? 2),
    [copies, confirm] = useState(set.copies ?? 1),
    t = m.trips(home, rounds, copies),
    tone = (ms: number) => (ms < 120 ? 'good' : ms < 220 ? 'warm' : 'bad')
  return (
    <>
      <Goal now={{ worst: t.worst, rounds, copies }} />
      <World label="Five observatories. Tap one to make it the home of the catalog." live>
        {t.waits
          .filter((w) => w.site !== home)
          .map((w) => (
            <path
              key={w.site}
              className={'nw-way ' + tone(w.all)}
              d={curve(place(w.site), place(home), 0.12)}
            />
          ))}
        {t.near.map((s) => (
          <path key={'c' + s} className="nw-way copy" d={curve(place(home), place(s), 0.3)} />
        ))}
        {t.waits.map((w) => {
          const [x, y] = place(w.site)
          return (
            <Hit
              key={w.site}
              label={w.site}
              on={w.site === home}
              run={() => move(w.site)}
              at={`translate(${x} ${y})`}
            >
              <circle r="22" fill="transparent" />
              <circle
                className={w.site === home ? 'nw-site home' : 'nw-site'}
                r={w.site === home ? 11 : 8}
              />
              <text className="nw-name" y={w.site === 'Palma' ? -14 : 24}>
                {w.site}
              </text>
            </Hit>
          )
        })}
      </World>
      <Slide label="Round trips for one entry" value={rounds} set={ask} min={1} max={4} />
      <Slide label="Copies that have to confirm" value={copies} set={confirm} max={2} />
      <Bars
        label="How long each one waits"
        rows={t.waits.map((w) => ({
          name: w.site,
          part: w.all / 900,
          say: n0(w.all) + ' ms',
          hue: tone(w.all) as 'good' | 'warm' | 'bad',
        }))}
      />
      <Say>
        {copies
          ? `${rounds === 1 ? 'One trip' : rounds + ' trips'} to ${home}, and then ${home} waits another ${n0(t.confirm)} ms for ${t.near.join(' and ')}.`
          : `${rounds === 1 ? 'One trip' : rounds + ' trips'} to ${home}. Nobody else has the entry yet when you hear “saved”.`}
      </Say>
    </>
  )
}

export function ChatterSim({ set: _ }: { set: Sims['chatter'] }) {
  const [workers, hire] = useState(8),
    [step, pack] = useState(0),
    bundle = [1, 5, 10, 50, 100, 500, 1000, 5000][step],
    c = m.counting(workers, bundle)
  return (
    <>
      <Goal now={{ rate: c.rate, stale: c.stale, workers, bundle }} />
      <Slide label="Workers" value={workers} set={hire} min={1} max={80} />
      <Slide label="Flashes in one message" value={step} set={pack} max={7} show={n0(bundle)} />
      <div className="nw-hall">
        <div>
          {Array.from({ length: workers }, (_, i) => (
            <i key={i} data-idle={i / workers > c.rate / (workers * 1000) || undefined} />
          ))}
        </div>
        <span
          style={
            {
              '--thick': Math.max(1, Math.min(14, Math.log10(c.messages + 1) * 3.6)) + 'px',
            } as React.CSSProperties
          }
        />
        <b data-full={c.busy >= 1 || undefined}>
          {n0(c.busy * 100)}%<small>counter</small>
        </b>
      </div>
      <Stats
        items={[
          ['Flashes per second', n0(c.rate)],
          ['Messages per second', n0(c.messages)],
          [
            'The number is up to',
            (c.stale < 1000 ? n0(c.stale) + ' ms' : +(c.stale / 1000).toFixed(1) + ' s') + ' old',
          ],
        ]}
      />
      <Say>
        {c.busy >= 1
          ? 'The counter reads as fast as it can. Every further worker only makes the line in front of it longer.'
          : bundle > 999
            ? 'Hardly anybody talks anymore. For a number on a screen, that’s fine, as long as you say how old it is.'
            : 'The counter has air. Now every worker you add really helps.'}
      </Say>
    </>
  )
}

export function ReasonsSim({ set: _ }: { set: Sims['reasons'] }) {
  const [weights, set] = useState([...m.usual]),
    w = m.weigh(weights),
    before = m.weigh([...m.usual]).first,
    changed = weights.filter((x, i) => x !== m.usual[i]).length
  return (
    <>
      <Goal now={{ changed, other: +(w.first !== before), gap: w.gap }} />
      {m.wishes.map((name, i) => (
        <Slide key={name} label={name} value={weights[i]} set={(v) => set(weights.with(i, v))} max={9} />
      ))}
      <Bars
        label="Three plans"
        rows={w.list.map((p) => ({
          name: p.name,
          part: p.sum / 5,
          say: p.sum.toFixed(1),
          hue: p.name === w.first ? 'good' : 'dim',
        }))}
      />
      <Say>
        {w.gap < 0.15
          ? 'That’s practically a tie. Write that down as well, because then either one is fine.'
          : `${w.first} wins by ${w.gap.toFixed(1)}.`}{' '}
        {changed === 1 && w.first !== before
          ? `It only took a different opinion on “${m.wishes[weights.findIndex((x, i) => x !== m.usual[i])].toLowerCase()}”. That sentence belongs in the record.`
          : ''}
      </Say>
    </>
  )
}

const begin: m.Plan = { buffer: 1, twin: false, gbit: 2, finder: 'palma', satellite: false }
export function FirstnightSim({ set: _ }: { set: Sims['firstnight'] }) {
  const [p, plan] = useState(begin),
    r = m.firstNight(p),
    put = (x: Partial<m.Plan>) => plan({ ...p, ...x })
  return (
    <>
      <Goal now={{ lost: r.lost, late: r.late, cost: r.cost }} />
      <Pick
        label="Disk on the mountain has room for"
        options={[
          [1, '1 hour'],
          [6, '6 hours'],
          [48, '2 nights'],
        ]}
        value={p.buffer}
        set={(buffer) => put({ buffer })}
      />
      <Pick
        label="Line to Palma, per second"
        options={[
          [0.5, '0.5 Gbit'],
          [1, '1 Gbit'],
          [2, '2 Gbit'],
        ]}
        value={p.gbit}
        set={(gbit) => put({ gbit })}
      />
      <Pick
        label="Flashes are found"
        options={[
          ['here', 'on the mountain'],
          ['palma', 'in Palma'],
        ]}
        value={p.finder}
        set={(finder) => put({ finder })}
      />
      <Toggle on={p.twin} set={(twin) => put({ twin })}>
        A second disk with the same data
      </Toggle>
      <Toggle on={p.satellite} set={(satellite) => put({ satellite })}>
        A satellite phone for the alerts
      </Toggle>
      <Plot
        label="Pictures that wait on the mountain"
        rows={[{ name: 'Waiting', at: r.line, hue: 'cool', fill: true }]}
        limit={r.room < 3 ? { at: r.room, say: 'disk full' } : undefined}
        top={Math.max(1.4, ...r.line) * 1.15}
        marks={[
          { x: 160 / ((r.line.length - 1) * 10), say: 'disk dies' },
          { x: 315 / ((r.line.length - 1) * 10), say: 'line cut' },
        ]}
        from="20:00"
        to={hour(r.done)}
        unit=" TB"
      />
      <Stats
        items={[
          ['Pictures lost', n0(r.lost)],
          ['Latest alert', r.late < 60 ? 'after 1 min' : 'after 3 hours'],
          ['Everything in Palma', hour(r.done)],
          ['Per month', '$' + n0(r.cost)],
        ]}
      />
      <Say>
        {r.lost > 100
          ? 'While the line was cut, the disk filled up, and the camera had to stop.'
          : r.lost
            ? 'Everything that hadn’t left the mountain died with the disk at 22:40.'
            : r.late > 60
              ? 'All pictures are there. But the flash from 01:30 only gets out at 04:15.'
              : 'A dead disk and three hours without a line, and nobody outside has noticed anything.'}
      </Say>
    </>
  )
}
