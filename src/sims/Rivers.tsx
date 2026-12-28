import { useState } from 'react'
import { Bell, BellOff, Zap } from 'lucide-react'
import { Do, Goal, Pick, plural, Reset, Row, Say, Slide, Stats, Toggle } from './kit'
import { Crowd, flip, Key, Picks, Plot } from './Rig'
import { Timeline } from './Lift'
import { n0 } from './Plans.tsx'
import * as m from './rivers'
import type { Sims } from './model'
import './night.css'

const span = (s: number) =>
  s < 60 ? plural(s, 'second') : s < 3600 ? plural(s / 60, 'minute') : plural(s / 3600, 'hour')

export function TwoclocksSim({ set: _ }: { set: Sims['twoclocks'] }) {
  const [clock, read] = useState<m.Clock>('arrival'),
    [cut, last] = useState(0),
    [exact, fix] = useState(false),
    r = m.minutes({ clock, cut, exact }),
    top = Math.max(...r.seen, ...m.real)
  return (
    <>
      <Goal now={{ wrong: r.wrong, cut, camera: +(clock === 'camera') }} />
      <Pick<m.Clock>
        label="Count each flash by"
        options={[
          ['arrival', 'when it arrives'],
          ['camera', 'when the camera saw it'],
        ]}
        value={clock}
        set={read}
      />
      <Slide
        label="The Andes have no line for"
        value={cut}
        set={last}
        min={0}
        max={12}
        show={plural(cut, 'minute')}
      />
      <Toggle on={exact} set={fix}>
        Set the cameras’ clocks by satellite
      </Toggle>
      <div
        className="nw-minutes"
        role="img"
        aria-label={`Flashes per minute, ${r.wrong} minutes are wrong`}
      >
        {r.seen.map((n, i) => (
          <i key={i} data-off={n !== m.real[i] || undefined}>
            <b style={{ height: `${(n / top) * 100}%` }} />
            <u style={{ height: `${(m.real[i] / top) * 100}%` }} />
            {i % 5 === 0 && <small>22:{String(i).padStart(2, '0')}</small>}
          </i>
        ))}
      </div>
      <Stats
        items={[
          ['Wrong minutes', `${r.wrong} of 20`],
          ['The peak seems to be at', `22:${String(r.peak).padStart(2, '0')}`],
        ]}
      />
      <Say>
        {r.wrong === 0
          ? cut
            ? 'The bars match the dashed outline. It doesn’t matter anymore how late a flash arrives.'
            : 'Everything fits. But nobody has cut the line yet.'
          : clock === 'arrival'
            ? 'When the line comes back, all the waiting flashes arrive in the same minute. It looks like a firework in the sky.'
            : 'The camera at the Cape is three minutes ahead. A clock is only useful if it’s right.'}
      </Say>
    </>
  )
}

export function BucketsSim({ set: _ }: { set: Sims['buckets'] }) {
  const [kind, choose] = useState<m.Cut>('fixed'),
    [size, wide] = useState(10),
    [step, go] = useState(10),
    [gap, rest] = useState(2),
    r = m.buckets({ kind, size, step: Math.min(step, size), gap }),
    lanes = kind === 'sliding' ? Math.ceil(size / Math.min(step, size)) : 1,
    x = (t: number) => 14 + (t / 60) * 392,
    rowH = lanes > 5 ? 12 : 20
  return (
    <>
      <Goal now={{ most: r.most, count: r.count, size }} />
      <Pick<m.Cut>
        label="Cut the river"
        options={[
          ['fixed', 'into equal pieces'],
          ['sliding', 'into overlapping pieces'],
          ['pause', 'wherever there’s a pause'],
        ]}
        value={kind}
        set={choose}
      />
      {kind === 'pause' ? (
        <Slide
          label="A pause is longer than"
          value={gap}
          set={rest}
          min={1}
          max={12}
          show={plural(gap, 'minute')}
        />
      ) : (
        <Slide
          label="A piece lasts"
          value={size}
          set={wide}
          min={5}
          max={20}
          step={5}
          show={plural(size, 'minute')}
        />
      )}
      {kind === 'sliding' && (
        <Slide
          label="A new one begins every"
          value={step}
          set={go}
          min={1}
          max={10}
          show={plural(step, 'minute')}
        />
      )}
      <svg
        className="nw-river"
        viewBox={`0 0 420 ${52 + lanes * rowH + 22}`}
        role="img"
        aria-label={`${r.count} pieces, the fullest one has ${r.most} flashes`}
      >
        <path d="M14 26H406" className="flow" />
        {m.moments.map((t) => (
          <circle key={t} cx={x(t)} cy={26} r={6} />
        ))}
        {r.list.map((b, i) => {
          const y = 46 + (i % lanes) * rowH
          return (
            <g key={i} data-top={b.n === r.most || undefined}>
              <rect
                x={x(b.from) + 1}
                y={y}
                width={Math.max(6, x(b.to) - x(b.from) - 2)}
                height={rowH - 3}
                rx={4}
              />
              {rowH > 14 && (
                <text x={(x(b.from) + x(b.to)) / 2} y={y + 13}>
                  {b.n}
                </text>
              )}
            </g>
          )
        })}
        {[0, 20, 40, 60].map((t) => (
          <text
            key={t}
            className="tick"
            x={x(t) + (t ? (t === 60 ? -12 : 0) : 8)}
            y={46 + lanes * rowH + 18}
          >
            {t} min
          </text>
        ))}
      </svg>
      <Stats
        items={[
          ['Pieces to keep an eye on', r.count],
          ['Most flashes in one', r.most],
        ]}
      />
      <Say>
        {r.most >= 6
          ? r.count > 12
            ? 'You’ve caught all six. But each flash is now counted in many pieces, and that’s a lot of work.'
            : 'All six flashes of the outburst are in one piece.'
          : kind === 'pause'
            ? 'A few of the six have been separated. Is the pause too short?'
            : 'Six flashes within seven minutes, but the cut goes right through the middle. Nobody notices anything.'}
      </Say>
    </>
  )
}

const waits = [0, 1, 2, 5, 15, 60, 600, 3600],
  later = [0, 600, 3600, 10800, 86400]
export function ClosedoorSim({ set: _ }: { set: Sims['closedoor'] }) {
  const [w, hold] = useState(0),
    [a, fix] = useState(0),
    wait = waits[w],
    again = later[a],
    d = m.door({ wait, again })
  return (
    <>
      <Goal now={{ wait, lost: d.lost / 10, open: d.open, first: d.first / 10 }} />
      <Slide
        label="Close the minute after"
        value={w}
        set={hold}
        min={0}
        max={7}
        show={wait ? span(wait) : 'no wait'}
      />
      <Slide
        label="Correct it for another"
        value={a}
        set={fix}
        min={0}
        max={4}
        show={again ? span(again) : 'never'}
      />
      <Crowd
        label="A hundred flashes of one minute"
        groups={[
          ['good', Math.round(d.first / 10), 'counted in the first number'],
          [
            'warm',
            Math.round((d.first + d.fixed) / 10) - Math.round(d.first / 10),
            'added later, as a correction',
          ],
          ['bad', 100 - Math.round((d.first + d.fixed) / 10), 'too late, not counted'],
        ]}
      />
      <Stats
        items={[
          ['The first number after', wait ? span(wait) : 'no time'],
          ['Never counted', `${(d.lost / 10).toFixed(1)}%`],
          ['Minutes kept in memory', d.open],
        ]}
      />
      <Say>
        {d.lost === 0
          ? wait <= 15
            ? 'A first number after a few seconds, and a better one whenever somebody arrives late.'
            : 'Complete, but nobody wants to wait that long for the first number.'
          : wait === 0
            ? 'You close the door while the flashes are still on their way.'
            : 'You could wait longer. But the last ones come from a mountain whose line was cut for three hours.'}
      </Say>
    </>
  )
}

export function PhotofloatSim({ set: _ }: { set: Sims['photofloat'] }) {
  const [s, go] = useState(m.spring),
    [wait, hold] = useState(false),
    done = m.still(s) && !s.draft,
    x = (i: number, d: m.Drop) => 330 - (Math.max(0, d.left) / (i ? 3 : 1)) * (i ? 230 : 210)
  return (
    <>
      <Goal
        now={{
          crashed: s.crashed,
          photos: s.photos,
          wrong: done ? Math.abs(s.sum - m.total) : 99,
          again: s.again,
        }}
      />
      <Toggle on={wait} set={hold}>
        Hold back a river after its marker, until the other marker is there
      </Toggle>
      <svg className="nw-river" viewBox="0 0 420 150" role="img" aria-label={`The sum is ${s.sum}`}>
        {[40, 104].map((y, i) => (
          <g key={y}>
            <path d={`M84 ${y}H330`} className="flow" />
            <rect x={6} y={y - 18} width={78} height={36} rx={9} className="site" />
            <text x={45} y={y - 1}>
              {i ? 'Cape' : 'Andes'}
            </text>
            <text x={45} y={y + 12} className="tick">
              {m.river[i].length - s.pos[i]} left
            </text>
            {s.pipe[i].map((d, k) =>
              d.mark ? (
                <path
                  key={k}
                  className="mark"
                  d={`M${x(i, d)} ${y - 15}v30M${x(i, d)} ${y - 15}l13 6l-13 6`}
                />
              ) : (
                <g key={k} className="drop">
                  <circle cx={x(i, d)} cy={y} r={12} />
                  <text x={x(i, d)} y={y + 5}>
                    {d.v}
                  </text>
                </g>
              ),
            )}
          </g>
        ))}
        <rect x={342} y={40} width={72} height={64} rx={12} className="sum" />
        <text x={378} y={64}>
          Sum
        </text>
        <text x={378} y={90} className="big">
          {s.sum}
        </text>
        <text x={210} y={142} className="tick">
          {s.photo
            ? `last photo: sum ${s.photo.sum}, read ${s.photo.pos[0]} and ${s.photo.pos[1]}`
            : 'no photo yet'}
        </text>
      </svg>
      <Row>
        <Do main off={done} run={() => go(m.flow(s, wait))}>
          Next moment
        </Do>
        <Do off={!!s.draft || done} run={() => go(m.marker(s))}>
          Send markers
        </Do>
        <Do off={done} run={() => go(m.crash(s))}>
          Crash
        </Do>
        <Reset run={() => go(m.spring())} />
      </Row>
      <Stats
        items={[
          ['Should be at the end', m.total],
          ['Read a second time', s.again],
          ['Photos', s.photos],
        ]}
      />
      <Say>
        {done
          ? s.sum === m.total
            ? s.crashed
              ? s.photos
                ? 'Correct, in spite of the crash. The photo and the bookmarks belonged together.'
                : 'Correct, but everything had to be read again from the beginning.'
              : 'Correct. But nothing went wrong, either.'
            : `${s.sum} instead of ${m.total}. Some drops are in the photo, and they were read again as well.`
          : s.got.some(Boolean)
            ? wait
              ? 'One marker is there. Whatever comes after it has to wait for the other one.'
              : 'One marker is there, and the numbers behind it are already being added. Is that a good idea?'
            : s.draft
              ? 'Two markers are floating down the rivers. The bookmarks were noted when they set off.'
              : 'Each number floats down its river and is added up at the end.'}
      </Say>
    </>
  )
}

export function RingonceSim({ set: _ }: { set: Sims['ringonce'] }) {
  const [how, choose] = useState<m.Ring>('now'),
    [every, photo] = useState(10),
    r = m.rings({ how, every })
  return (
    <>
      <Goal now={{ twice: r.twice, wait: r.wait, every }} />
      <Pick<m.Ring>
        label="When does the phone ring?"
        options={[
          ['now', 'right away'],
          ['hold', 'after the next photo'],
          ['number', 'right away, with a number'],
        ]}
        value={how}
        set={choose}
      />
      <Slide
        label="A photo every"
        value={every}
        set={photo}
        min={2}
        max={20}
        step={2}
        show={plural(every, 'second')}
      />
      <div
        className="nw-phone"
        role="img"
        aria-label={`The phone rings ${r.list.length - r.quiet} times`}
      >
        {r.list.map((x, i) => (
          <p key={i} data-how={x.how}>
            {x.how === 'quiet' ? <BellOff size={16} /> : <Bell size={16} />}
            <b>{x.name}</b>
            <span>
              {x.how === 'first'
                ? 'a new flash'
                : x.how === 'again'
                  ? 'the same one again!'
                  : 'known, stays quiet'}
            </span>
            <small>{Math.round(x.at)} s</small>
          </p>
        ))}
        <small>
          <Zap size={13} /> The counter crashed at {m.broken} s. Its last photo was from {r.last} s
        </small>
      </div>
      <Stats
        items={[
          ['Rang twice', plural(r.twice, 'flash', 'flashes')],
          ['Longest wait for a photo', `${Math.round(r.wait)} s`],
        ]}
      />
      <Say>
        {r.twice
          ? 'After the crash, the counter goes back to its last photo and does its work again. The phone can’t know that.'
          : how === 'hold'
            ? 'Nothing twice. But every alarm waits until the next photo is complete.'
            : how === 'now'
              ? 'Nothing twice this time. That was luck: no flash fell between the last photo and the crash.'
              : 'The alarm goes out twice, and it only rings once. The phone has kept a list of the numbers it knows.'}
      </Say>
    </>
  )
}

export function TenfoldSim({ set: _ }: { set: Sims['tenfold'] }) {
  const [on, put] = useState<m.Help[]>([]),
    r = m.squeezed(on)
  return (
    <>
      <Goal now={{ worst: r.worst, crashed: r.crashed, tricks: on.length }} />
      <Picks<m.Help>
        label="When too much arrives"
        items={[
          {
            key: 'log',
            name: 'Leave the pile in the log',
            say: 'The finder fetches only as much as it can manage',
          },
          {
            key: 'drop',
            name: 'Skip the dim ones for now',
            say: 'Only if the pile is older than 30 seconds',
          },
          { key: 'people', name: 'Call for more helpers', say: '5 become 16, but it takes 3 minutes' },
        ]}
        on={on}
        flip={(k) => put(flip(on, k))}
      />
      <Plot
        label="How long a flash waits, over 40 minutes"
        rows={[{ name: 'wait', at: r.line, hue: r.worst > 60 ? 'bad' : 'good', fill: true }]}
        limit={{ at: 60, say: '60 s' }}
        zones={[{ from: 600 / 2400, to: 1200 / 2400, hue: 'violet' }]}
        marks={
          r.crashed ? [{ x: r.line.indexOf(Math.max(...r.line)) / r.line.length, say: 'crash' }] : []
        }
        unit=" s"
        from="22:30"
        to="23:10"
      />
      <Stats
        items={[
          ['Longest wait', `${n0(r.worst)} s`],
          ['Largest pile', n0(r.most)],
          ['Dim ones for tomorrow', n0(r.dropped)],
        ]}
      />
      <Say>
        {r.crashed
          ? 'The pile was in the finder’s memory, and the memory was full. Now the pile’s gone, and so is the finder.'
          : r.worst > 60
            ? 'Nothing breaks, and nothing’s lost. But an alarm after several minutes is no alarm.'
            : 'Bright flashes stay under a minute the whole time. The dim ones are safe in the log and will be done later.'}
      </Say>
    </>
  )
}

const holds = [0, 0.5, 1, 2, 4, 10],
  keeps = [0, 1, 3, 10, 60]
export function TworiversSim({ set: _ }: { set: Sims['tworivers'] }) {
  const [newest, take] = useState(true),
    [w, wait] = useState(0),
    [k, keep] = useState(0),
    r = m.meet({ wait: holds[w], keep: keeps[k], newest }),
    x = (t: number) => 14 + (t / 14) * 392,
    few = r.sample.filter((p) => p.flash < 9).slice(0, 26)
  return (
    <>
      <Goal now={{ right: r.right, memory: r.memory, newest: +newest }} />
      <Toggle on={newest} set={take}>
        Just take the newest weather there is
      </Toggle>
      <Slide
        label="A flash waits for its weather"
        value={w}
        set={wait}
        min={0}
        max={5}
        off={newest}
        show={holds[w] ? span(holds[w] * 60) : 'not at all'}
      />
      <Slide
        label="Weather is kept for"
        value={k}
        set={keep}
        min={0}
        max={4}
        off={newest}
        show={keeps[k] ? span(keeps[k] * 60) : 'not at all'}
      />
      <svg
        className="nw-river"
        viewBox="0 0 420 140"
        role="img"
        aria-label="Flashes and weather reports as they arrive"
      >
        <path d="M14 34H406M14 106H406" className="flow" />
        <text x={14} y={14} className="left">
          flashes arrive
        </text>
        <text x={14} y={134} className="left">
          weather arrives
        </text>
        {few.map((p, i) => (
          <path
            key={i}
            className="tie"
            data-how={p.how}
            d={`M${x(p.arrives)} 34L${x(p.how === 'wrong' ? Math.max(0.33, Math.floor(p.arrives) - 0.67) : p.weather)} 106`}
          />
        ))}
        {few.map((p, i) => (
          <circle key={i} cx={x(p.arrives)} cy={34} r={5} />
        ))}
        {[...new Set(few.map((p) => p.weather))].map((t) => (
          <rect key={t} x={x(t) - 6} y={100} width={12} height={12} rx={3} className="site" />
        ))}
      </svg>
      <Stats
        items={[
          ['With the right weather', `${n0(r.right)}%`],
          ['With the wrong one', `${n0(r.wrong)}%`],
          ['With none', `${n0(r.alone)}%`],
          ['Memory for waiting', r.memory < 1 ? 'hardly any' : `${n0(r.memory)} MB`],
        ]}
      />
      <Say>
        {newest
          ? 'Each flash gets some weather, and nearly always the one from a minute before. That looks fine, and it’s wrong.'
          : r.right >= 98
            ? 'Whichever comes first waits for the other one. Two short memories, and nearly everything finds its match.'
            : holds[w] === 0
              ? 'The report about a minute is written when the minute is over. So the flash is nearly always first.'
              : 'Better. Some reports are late, and some flashes come from the mountain with the bad line.'}
      </Say>
    </>
  )
}

export function SixtysecondsSim({ set: _ }: { set: Sims['sixtyseconds'] }) {
  const [place, at] = useState<m.Place>('palma'),
    [e, group] = useState(3),
    [check, look] = useState<m.Check>('photo'),
    [reach, call] = useState<m.Reach>('mail'),
    every = [0, 5, 10, 30][e],
    c = m.chain({ place, every, check, reach })
  const tones = ['blue', 'violet', 'good', '', 'warm', 'coral']
  const bars = (key: 'typical' | 'slow') => {
    let t = 0
    return c.steps.map((s, i) => ({
      from: t,
      to: (t += s[key]),
      name: s[key] / Math.max(75, c.slow) > 0.13 ? s.name : '',
      tone: tones[i],
    }))
  }
  return (
    <>
      <Goal now={{ typical: c.typical, slow: c.slow, wrong: c.wrong }} />
      <Pick<m.Place>
        label="Where is the flash found?"
        options={[
          ['palma', 'in Palma'],
          ['mountain', 'on the mountain'],
        ]}
        value={place}
        set={at}
      />
      <Slide
        label="Collect flashes for"
        value={e}
        set={group}
        min={0}
        max={3}
        show={every ? plural(every, 'second') : 'no time'}
      />
      <Pick<m.Check>
        label="Is it real?"
        options={[
          ['none', 'don’t check'],
          ['list', 'compare with known satellites'],
          ['photo', 'wait for a second picture'],
        ]}
        value={check}
        set={look}
      />
      <Pick<m.Reach>
        label="Tell the astronomer"
        options={[
          ['mail', 'by mail'],
          ['push', 'on the phone'],
          ['both', 'on the phone, and again if nobody answers'],
        ]}
        value={reach}
        set={call}
      />
      <Timeline
        label="From the camera to the phone"
        span={Math.max(75, Math.ceil(c.slow / 60) * 60)}
        unit="s"
        limit={60}
        rows={[
          { name: 'Usually', bars: bars('typical') },
          { name: '1 of 100', bars: bars('slow') },
        ]}
      />
      <Key
        items={c.steps.map((s, i) => [
          s.name,
          (['cool', 'violet', 'good', 'dim', 'warm', 'bad'] as const)[i],
        ])}
      />
      <Stats
        items={[
          ['Usually', `${n0(c.typical)} s`],
          ['1 of 100 takes', `${n0(c.slow)} s`],
          ['False alarms', `${c.wrong}%`],
        ]}
      />
      <Say>
        {c.typical > 60
          ? 'Even a normal flash takes too long.'
          : c.slow > 60
            ? 'Usually in time. But 1 of 100 is too late, and that could be the one everybody’s been waiting for.'
            : c.wrong > 5
              ? 'Quick, but 40 of 100 alarms are satellites. After three nights, all phones will be on silent.'
              : 'Under a minute, even on a bad day, and it’s hardly ever a satellite.'}
      </Say>
    </>
  )
}
