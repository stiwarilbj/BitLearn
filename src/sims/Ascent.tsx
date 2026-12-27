import { useState } from 'react'
import { ArrowRightLeft, Hammer, Hourglass, Trash2, UsersRound, Wrench } from 'lucide-react'
import {
  Do,
  Goal,
  Pick,
  plural,
  range,
  Reset,
  Row,
  Say,
  Slide,
  Stage,
  Stats,
  Toggle,
  Transport,
  useClock,
} from './kit'
import { flip, Key, Log, Picks, Plot } from './Rig'
import { Timeline } from './Lift'
import * as m from './ascent'
import type { Sims } from './model'

// The Ride to the Top
const euros = (n: number) => '€' + (Number.isInteger(n) ? n : n.toFixed(2))
export function DarkrideSim({ set: _ }: { set: Sims['darkride'] }) {
  const [share, go] = useState(0),
    [days, stay] = useState(1),
    [mails, send] = useState(true),
    [shown, show] = useState(false),
    r = m.dark(share, days, mails, shown)
  return (
    <>
      <Goal now={{ found: r.found, felt: r.felt }} />
      <Slide
        label="Guests for whom the new code runs along"
        value={share}
        set={go}
        max={100}
        step={5}
        show={share + '%'}
      />
      <Slide label="For how long?" value={days} set={stay} min={1} max={7} show={plural(days, 'day')} />
      <Row>
        <Toggle on={mails} set={send}>
          The new code sends mails, too
        </Toggle>
        <Toggle on={shown} set={show}>
          Show the guests the new price
        </Toggle>
      </Row>
      <table className="lf-shadow" aria-label="Where the two prices are different">
        <thead>
          <tr>
            <th>Different for</th>
            <th>Now</th>
            <th>New</th>
            <th>Seen</th>
          </tr>
        </thead>
        <tbody>
          {r.seen.map((q) => (
            <tr key={q.key} data-seen={q.n > 0 || undefined}>
              <td>{q.n ? q.name : 'nothing yet'}</td>
              <td>{q.n ? euros(q.right) : ''}</td>
              <td>{q.n ? euros(q.wrong) : ''}</td>
              <td>{q.n ? q.n + '×' : ''}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Stats
        items={[
          ['Compared', r.ran.toLocaleString('en-US')],
          ['Computers busy', r.load + '%'],
          ['Guests who notice something', r.felt.toLocaleString('en-US')],
        ]}
      />
      <Say>
        {!share
          ? 'The new code hangs up there, but it doesn’t do anything. You don’t learn anything either.'
          : shown
            ? 'Now the guests pay the new price, and with it the mistakes that you’re looking for.'
            : mails
              ? 'Running along is fine as long as it only calculates. This one sends each of those guests a second ticket.'
              : r.slow
                ? 'Everything runs twice, and the computers are at their limit. The page is slow for everybody.'
                : r.found < 3
                  ? 'Rare cases need many guests. Let more of them run along, or wait for some days.'
                  : 'All three mistakes are on your list, and no guest has noticed anything.'}
      </Say>
    </>
  )
}

export function TwelvecabinsSim({ set: _ }: { set: Sims['twelvecabins'] }) {
  const [step, at] = useState(4),
    [spare, hang] = useState(false),
    [doors, look] = useState(false),
    [broken, sick] = useState(false),
    [frame, go] = useState(0),
    r = m.swap(step, spare, doors, broken),
    fine = m.swap(step, spare, doors, false),
    last = r.film.length - 1,
    now = r.film[Math.min(frame, last)]
  const [on, turn] = useClock(() => {
    if (frame >= last) return false
    go(frame + 1)
  }, 650)
  const change = (f: () => void) => {
    f()
    go(0)
    turn(false)
  }
  return (
    <>
      <Goal
        now={{
          least: Math.min(r.least, fine.least),
          bad: m.swap(step, spare, doors, true).bad,
          minutes: fine.minutes,
          broken: broken && frame >= last ? 1 : 0,
        }}
      />
      <Slide
        label="Swapped at the same time"
        value={step}
        set={(v) => change(() => at(v))}
        min={1}
        max={6}
        show={plural(step, 'cabin')}
      />
      <Row>
        <Toggle on={spare} set={(v) => change(() => hang(v))}>
          Hang up the new ones first
        </Toggle>
        <Toggle on={doors} set={(v) => change(() => look(v))}>
          Check the doors
        </Toggle>
        <Toggle on={broken} set={(v) => change(() => sick(v))}>
          The new version is broken
        </Toggle>
      </Row>
      <Stage
        h={236}
        live
        label={`Minute ${frame}. ${now.cabins.filter((c) => c === 'old').length} old cabins, ${now.cabins.filter((c) => c === 'new').length} new ones, ${now.cabins.filter((c) => c === 'bad').length} broken ones.`}
      >
        <path className="lf-rope" d="M36 108L364 69A20 20 0 0 1 366 109L36 148A20 20 0 0 1 36 108Z" />
        {now.cabins.map((c, i) => {
          const up = i < 6,
            k = up ? i : 11 - i,
            x = 62 + k * 55,
            y = (up ? 108 : 148) - (k * 55 + 26) * 0.119
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              {c !== 'gone' ? (
                <g className={'lf-gondola ' + c}>
                  <path d={up ? 'M0 0V-14' : 'M0 0V12'} />
                  <rect x={-17} y={up ? -42 : 12} width={34} height={28} rx={7} />
                  <text y={up ? -23 : 31}>{c === 'new' ? '2' : c === 'old' ? '1' : '!'}</text>
                </g>
              ) : (
                <circle className="lf-gap" r={4} cy={up ? -10 : 10} />
              )}
            </g>
          )
        })}
        {range(now.spare).map((i) => (
          <g key={i} transform={`translate(${34 + i * 40} 218)`} className="lf-gondola spare">
            <rect x={-17} y={-15} width={34} height={28} rx={7} />
            <text y={4}>2</text>
          </g>
        ))}
        {now.spare > 0 && (
          <text className="lf-aside" x={34 + now.spare * 40 - 12} y={223}>
            waiting
          </text>
        )}
      </Stage>
      <Transport
        on={on}
        turn={turn}
        step={() => go(frame + 1)}
        reset={() => change(() => {})}
        done={frame >= last}
        fresh={!frame}
      />
      <Stats
        items={[
          ['Minute', `${Math.min(frame, last)} of ${last}`],
          ['Never fewer than', plural(r.least, 'good cabin')],
          ['Both versions riding', `${r.mixed} min`],
          ['Broken ones with guests', r.bad],
        ]}
      />
      <Say>
        {frame === 0
          ? 'Press Play, and keep an eye on the cable.'
          : r.bad && frame >= last
            ? 'Nobody has looked at the doors, so the swap ran through to the end. All twelve are broken.'
            : now.say}
      </Say>
    </>
  )
}

const moves = [
  ['build', Hammer, 'Build a second cable'],
  ['test', UsersRound, 'Test ride'],
  ['lever', ArrowRightLeft, 'Pull the lever'],
  ['fix', Wrench, 'Repair green'],
  ['down', Trash2, 'Take the idle one down'],
  ['wait', Hourglass, 'Watch for a while'],
] as const
export function TwocablesSim({ set: _ }: { set: Sims['twocables'] }) {
  const [s, put] = useState(m.twoStart),
    done = s.on === 'green' && s.green === 'well' && !s.blue
  return (
    <>
      <Goal now={{ done: done ? 1 : 0, errors: s.errors }} />
      <Stage
        h={176}
        live
        label={`The guests ride ${s.on}. ${s.green === 'none' ? 'There’s no green cable.' : ''} ${s.blue ? '' : 'The blue cable is gone.'}`}
      >
        {(['blue', 'green'] as const).map((c, i) => {
          const there = c === 'blue' ? s.blue : s.green !== 'none',
            sick = c === 'green' && s.green === 'sick',
            y = 40 + i * 80
          return (
            <g key={c} className={'lf-cable ' + c} opacity={there ? 1 : 0.25}>
              <path d={`M96 ${y}H386`} strokeDasharray={there ? undefined : '5 7'} />
              <text x={384} y={y - 12}>
                {!there ? 'not there' : c === 'blue' ? 'version 1' : sick ? 'version 2' : 'version 2.1'}
              </text>
              {there &&
                range(5).map((k) => (
                  <g key={k} transform={`translate(${128 + k * 56} ${y})`}>
                    <path d="M0 0V7" />
                    <rect x={-15} y={7} width={30} height={20} rx={6} />
                    {s.on === c &&
                      [-7, 0, 7].map((x) => (
                        <circle key={x} cx={x} cy={17} r={2.8} className={sick ? 'sad' : ''} />
                      ))}
                  </g>
                ))}
            </g>
          )
        })}
        <g className="lf-lever" data-on={s.on}>
          <circle cx={30} cy={80} r={13} />
          <path d={s.on === 'blue' ? 'M30 80L92 40' : 'M30 80L92 120'} />
          <circle cx={30} cy={80} r={5} className="hub" />
        </g>
      </Stage>
      <div className="lf-moves" role="group" aria-label="What now?">
        {moves.map(([k, Icon, name]) => (
          <button key={k} disabled={!m.canDo(s, k)} onClick={() => put(m.pull(s, k))}>
            <Icon />
            <b>{k === 'build' && s.on === 'green' ? 'Build blue again' : name}</b>
            <small>{m.lasts[k] ? m.lasts[k] + ' min' : 'at once'}</small>
          </button>
        ))}
      </div>
      <Log
        label="What has happened"
        items={
          s.log.length
            ? s.log.slice(-4).map((l) => ({
                at: l.at + ' min',
                say: l.say,
                hue: l.bad ? ('bad' as const) : undefined,
              }))
            : [{ say: 'Version 1 runs on the blue cable. Version 2 is ready in the valley.' }]
        }
      />
      <Row>
        <Reset run={() => put(m.twoStart)} off={!s.log.length} />
      </Row>
      <Stats
        items={[
          ['On the clock', s.minute + ' min'],
          ['With trouble', s.errors + ' min'],
          ['Both cables paid', s.both + ' min'],
        ]}
      />
      <Say>
        {done
          ? s.errors < 4
            ? 'Done. For a minute, something was wrong, and hardly anybody will remember it.'
            : `Done, but the guests had ${s.errors} minutes of trouble. The blue cable was right next to it.`
          : s.on === 'green' && s.green === 'sick'
            ? s.blue
              ? 'The guests are having trouble. What’s the quickest thing you can do right now?'
              : 'And now there’s no blue cable to go back to.'
            : 'The lever changes everything at once, in both directions.'}
      </Say>
    </>
  )
}

export function FirstcabinSim({ set: _ }: { set: Sims['firstcabin'] }) {
  const [share, some] = useState(1),
    [minutes, wait] = useState(10),
    [rate, ill] = useState(3),
    r = m.first(share, minutes, rate / 100),
    most = r.good.length - 1
  return (
    <>
      <Goal now={{ seen: Math.floor(r.seen * 100), hurt: r.hurt, minutes }} />
      <Slide
        label="Guests in the new cabins"
        value={share}
        set={some}
        min={1}
        max={50}
        show={share + '%'}
      />
      <Slide
        label="How long do you watch?"
        value={minutes}
        set={wait}
        min={5}
        max={60}
        step={5}
        show={minutes + ' min'}
      />
      <Slide
        label="The new one goes wrong for"
        value={rate}
        set={ill}
        min={1}
        max={10}
        show={rate + ' in 100'}
      />
      <Plot
        label={`How many troubles you count: a good version around ${(r.rode * m.USUAL).toFixed(1)}, a sick one around ${((r.rode * rate) / 100).toFixed(1)}. The bell rings at ${r.bell}.`}
        rows={[
          { name: 'a good version', at: r.good, hue: 'good', fill: true },
          { name: 'a sick version', at: r.sick, hue: 'bad', fill: true },
        ]}
        marks={[{ x: Math.min(1, Math.max(0, (r.bell - 0.5) / most)), say: `bell at ${r.bell}` }]}
        from="no trouble"
        to={`${most} times`}
        bare
      />
      <Stats
        items={[
          ['Rode with the new one', plural(r.rode, 'guest')],
          ['You’d notice it', `${Math.round(r.seen * 100)} of 100 times`],
          ['Extra guests with trouble', r.hurt],
        ]}
      />
      <Say>
        {r.rode < 30
          ? `${plural(r.rode, 'guest')}, and probably no trouble at all. The same would happen with a sick version.`
          : r.seen < 0.95
            ? 'The two hills overlap. Whatever you count, it could have been either of them.'
            : r.hurt > 10
              ? 'You’d notice it for sure. But more guests had to suffer for it than necessary.'
              : 'Two separate hills: now the number means something. And it took only a handful of unlucky guests.'}
      </Say>
    </>
  )
}

export function SwitchinsideSim({ set: _ }: { set: Sims['switchinside'] }) {
  const [how, by] = useState<m.Lot>('dice'),
    [share, some] = useState(20),
    r = m.drawn(how, share)
  return (
    <>
      <Goal now={{ share, flicker: r.flicker, twice: r.twice }} />
      <Pick
        label="Who gets the new snow report?"
        options={
          [
            ['dice', 'roll dice at each visit'],
            ['name', 'work it out from the name'],
            ['both', 'from the name and the feature'],
          ] as const
        }
        value={how}
        set={by}
      />
      <Slide label="Switched on for" value={share} set={some} max={100} step={5} show={share + '%'} />
      <div className="lf-visits" role="group" aria-label="Fifty guests, four visits">
        {[...r.map, r.pay[0]].map((row, v) => (
          <div key={v} className={v === m.VISITS ? 'other' : ''}>
            <span>{v < m.VISITS ? `Visit ${v + 1}` : 'New ticket page'}</span>
            <p role="img" aria-label={`On for ${row.filter(Boolean).length} of 50 guests`}>
              {row.map((on, i) => (
                <i
                  key={i}
                  className={
                    (on ? 'on' : '') +
                    (v === m.VISITS && on && r.map[0][i] ? ' both' : '') +
                    (v && v < m.VISITS && on !== r.map[v - 1][i] ? ' new' : '')
                  }
                />
              ))}
            </p>
          </div>
        ))}
      </div>
      <Key
        items={[
          ['new snow report', 'cool'],
          ['new ticket page', 'warm'],
          ['gets both experiments', 'bad'],
        ]}
      />
      <Stats
        items={[
          ['On for', `${r.on} of 50`],
          ['Different from visit to visit', plural(r.flicker, 'guest')],
          ['In both experiments', r.twice],
        ]}
      />
      <Say>
        {how === 'dice'
          ? 'Look down a column: on, off, on. A guest reloads the page, and the snow report looks different again.'
          : how === 'name'
            ? 'Stable now. But it’s always the same people: whoever tries out one feature gets every other one, too.'
            : 'Stable, and each feature picks its own guests. If you raise the share, those who have it keep it.'}
      </Say>
    </>
  )
}

export function TworoomsSim({ set: _ }: { set: Sims['tworooms'] }) {
  const [read, a] = useState(2),
    [stop, b] = useState(3),
    [drop, c] = useState(4),
    r = m.wayDown(read, stop, drop)
  // The three things can’t change places.
  const first = (v: number) => {
      a(v)
      if (stop <= v) b(v + 1)
      if (drop <= Math.max(stop, v + 1)) c(Math.min(m.LAST, Math.max(stop, v + 1) + 1))
    },
    second = (v: number) => {
      b(v)
      if (read >= v) a(v - 1)
      if (drop <= v) c(v + 1)
    },
    third = (v: number) => {
      c(v)
      if (stop >= v) b(v - 1)
      if (read >= Math.min(stop, v - 1)) a(Math.max(1, Math.min(stop, v - 1) - 1))
    }
  return (
    <>
      <Goal now={{ back: r.back, tidy: r.tidy, wrong: r.wrong }} />
      <Slide
        label="Read the new column from"
        value={read}
        set={first}
        min={1}
        max={6}
        show={`release ${read}`}
      />
      <Slide
        label="Stop writing the old one in"
        value={stop}
        set={second}
        min={2}
        max={7}
        show={`release ${stop}`}
      />
      <Slide
        label="Drop the old one in"
        value={drop}
        set={third}
        min={3}
        max={8}
        show={`release ${drop}`}
      />
      <div
        className="lf-stairs"
        role="img"
        aria-label={`From each release, you can go back at least ${r.back} steps.`}
      >
        <span className="corner">you are at</span>
        {range(m.LAST + 1).map((k) => (
          <b key={k}>{k}</b>
        ))}
        {r.rows.map((row, now) => [
          <b key={'h' + now}>{now}</b>,
          ...range(m.LAST + 1).map((back) => (
            <i
              key={now + '-' + back}
              className={back > now ? 'none' : row[back] + (back === now ? ' here' : '')}
            >
              {back > now ? '' : row[back] === 'ok' ? '✓' : row[back] === 'lost' ? '?' : '✕'}
            </i>
          )),
        ])}
        <span className="foot">and go back to</span>
      </div>
      <Key
        items={[
          ['works', 'good'],
          ['runs, but doesn’t see new guests', 'warm'],
          ['crashes', 'bad'],
        ]}
      />
      <Stats
        items={[
          ['You can always go back', plural(r.back, 'release')],
          ['The old column is gone in', `release ${r.tidy}`],
        ]}
      />
      <Say>
        {r.wrong
          ? 'Release 1 reads the new column at once. While the cabins are being swapped, the old ones don’t fill it yet.'
          : r.back < 1
            ? 'There’s a moment at which no way back is left. If something is wrong then, you can only go forward.'
            : r.back < 2
              ? 'One step back always works. If a mistake is noticed only one release later, though, you’re stuck.'
              : `Two steps back, at any time. That’s why the old column stays until release ${r.tidy}.`}
      </Say>
    </>
  )
}

export function WaydownSim({ set: _ }: { set: Sims['waydown'] }) {
  const [ready, put] = useState<m.Ready[]>([]),
    [hunt, search] = useState(40),
    [line, take] = useState(15),
    r = m.outage(ready, hunt, line),
    lay = (list: { name: string; len: number; tone: string }[]) => {
      let t = 0
      return list.map((x) => ({ from: t, to: (t += x.len), name: x.name, tone: x.tone }))
    }
  return (
    <>
      <Goal now={{ down: Math.min(999, r.down) }} />
      <Picks
        label="Prepared on a calm day"
        items={[
          {
            key: 'alarm',
            name: 'An alarm that counts failed tickets',
            say: 'without it, a guest calls',
          },
          {
            key: 'shelf',
            name: 'Yesterday’s cabin is still on the shelf',
            say: 'without it, build it again',
          },
          { key: 'button', name: 'Everybody may press “Go back”', say: 'without it, find Wim first' },
          {
            key: 'table',
            name: 'The table still understands the old cabin',
            say: 'without it, there’s no way back',
          },
        ]}
        on={ready}
        flip={(k) => put(flip(ready, k))}
      />
      <Slide
        label="Finding the mistake takes"
        value={hunt}
        set={search}
        min={5}
        max={90}
        step={5}
        show={hunt + ' min'}
      />
      <Slide
        label="One run of the pipeline takes"
        value={line}
        set={take}
        min={5}
        max={45}
        step={5}
        show={line + ' min'}
      />
      <Timeline
        label="The guests are waiting"
        rows={[
          { name: 'Go back', bars: r.possible ? lay(r.back) : [{ from: 0, to: 2, tone: 'bad' }] },
          { name: 'Repair it', bars: lay(r.forth) },
        ]}
        span={Math.max(60, r.fix + 4)}
        unit="min"
      />
      <Stats
        items={[
          ['Going back takes', r.possible ? r.down + ' min' : 'not possible'],
          ['Repairing takes', r.fix + ' min'],
        ]}
      />
      <Say>
        {!r.possible
          ? 'The new release has dropped a column that the old one needs. So you have to find the mistake, while everybody waits.'
          : r.down <= 10
            ? 'The guests hardly notice. And afterward, you can look for the mistake as long as you like.'
            : r.down < r.fix
              ? 'Going back is quicker, since you don’t have to understand anything first. What takes the longest now?'
              : 'This time, repairing would be just as quick. But would you have known that before?'}
      </Say>
    </>
  )
}

export function FridayplanSim({ set: _ }: { set: Sims['fridayplan'] }) {
  const [rules, put] = useState<m.Rule[]>([]),
    s = m.season(rules)
  return (
    <>
      <Goal now={{ ruined: s.ruined, bad: s.bad, wait: s.wait }} />
      <Picks
        label="The rules of the mountain"
        items={[
          { key: 'friday', name: 'No rides on Fridays', say: 'what’s finished waits until Monday' },
          { key: 'duty', name: 'Somebody is on duty at the weekend' },
          {
            key: 'first',
            name: 'The first cabin carries only a few guests',
            say: 'and somebody counts the troubles',
          },
          { key: 'back', name: 'If the count is bad, it goes back by itself' },
          { key: 'tests', name: 'Better tests in the valley', say: 'fewer mistakes get through' },
        ]}
        on={rules}
        flip={(k) => put(flip(rules, k))}
      />
      <div className="lf-season" role="group" aria-label="Twelve weeks">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((d, i) => (
          <div key={d}>
            <span>{d}</span>
            {range(m.WEEKS).map((w) => {
              const x = s.days[w * 5 + i]
              return (
                <i
                  key={w}
                  className={x.state + (x.weekend ? ' weekend' : '')}
                  title={x.size ? plural(x.size, 'change') : 'no ride'}
                >
                  {x.size || ''}
                </i>
              )
            })}
          </div>
        ))}
      </div>
      <Key
        items={[
          ['good ride', 'good'],
          ['noticed and gone back by itself', 'warm'],
          ['all guests have trouble', 'bad'],
        ]}
      />
      <Stats
        items={[
          ['Bad days for guests', s.bad],
          ['Ruined weekends', s.ruined],
          ['A change waits', s.wait + ' days'],
        ]}
      />
      <Say>
        {rules.includes('friday') && s.bad
          ? `Quiet weekends, and busy Mondays: three times as much rides up at once, and ${plural(s.monday, 'Monday')} went wrong.`
          : s.bad === 0
            ? rules.includes('friday')
              ? 'Nobody has trouble anymore. Then what do you still need the rule about Fridays for?'
              : 'Mistakes still ride up, but they come down again by themselves. A Friday is now a day like any other.'
            : rules.includes('duty')
              ? 'The weekend is saved, except for the one who’s on duty. And the guests still had their trouble.'
              : 'A ride every day, and now and then one goes wrong. If that’s a Friday, somebody’s weekend is gone.'}
      </Say>
    </>
  )
}
