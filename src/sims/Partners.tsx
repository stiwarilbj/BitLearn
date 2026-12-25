import { useState, type ReactNode } from 'react'
import { Goal, Pick, plural, range, Row, Say, Slide, Stage, Stats, Toggle } from './kit'
import { n0 } from './Gear'
import { Bars, flip, Grid, Head, Key, Picks, Plot } from './Rig'
import type { Sims } from './model'
import * as m from './partners'

const secs = (n: number) => (n === 60 ? 'a minute' : n + ' s')

// ——— How long do you wait?
export function DeadlineSim({ set: _ }: { set: Sims['deadline'] }) {
  const [at, wait] = useState(9),
    [hang, stop] = useState(false),
    limit = m.waits[at],
    now = m.patience(limit, hang),
    bad = m.patience(limit, true),
    // A scale on which 0.1, 1, 10 and 100 seconds are equally far apart
    x = (t: number) => 20 + ((Math.log10(Math.max(0.1, t)) + 1) / 3) * 366
  return (
    <>
      <Goal now={{ cut: now.cut, busy: bad.asked }} />
      <Slide
        label="Give up after"
        value={at}
        set={wait}
        min={0}
        max={m.waits.length - 1}
        show={secs(limit)}
      />
      <Row>
        <Toggle on={hang} set={stop}>
          Tonight, the partner doesn’t answer at all
        </Toggle>
      </Row>
      <Stage
        h={132}
        label={
          hang
            ? 'No answer arrives. Everyone waits until the limit.'
            : `${now.cut} percent of the good answers would come after the limit.`
        }
      >
        <rect x={x(limit)} y={8} width={388 - x(limit)} height={84} fill="#ff8f77" opacity={0.18} />
        {!hang &&
          m.replies
            .filter((_, i) => i % 2 === 0)
            .map((r, i) => (
              <circle
                key={i}
                cx={x(r)}
                cy={84 - ((i * 37) % 68)}
                r={3.6}
                fill={r > limit ? '#e5484d' : '#1f9d63'}
              />
            ))}
        {hang &&
          range(20).map((i) => (
            <path
              key={i}
              d={`M${x(0.1)} ${14 + i * 3.9}H${x(limit)}`}
              stroke="#ff8f77"
              strokeWidth={2.6}
            />
          ))}
        <path d={`M${x(limit)} 6V98`} stroke="var(--ink)" strokeWidth={2.6} strokeDasharray="5 4" />
        <path className="rg-axis" d="M14 100H388" />
        {[0.1, 1, 10, 100].map((t) => (
          <text key={t} className="rg-ink soft" x={Math.min(372, Math.max(24, x(t)))} y={118}>
            {t} s
          </text>
        ))}
      </Stage>
      <Bars
        label="Workers"
        rows={[
          {
            name: 'Workers waiting',
            part: now.busy / 200,
            say: `${n0(now.busy)} of 200`,
            hue: now.full ? 'bad' : now.busy > 100 ? 'warm' : 'good',
          },
        ]}
      />
      <Stats
        items={[
          ['Good answers thrown away', now.cut + '%'],
          ['Workers stuck if it hangs', bad.full ? 'all 200' : n0(bad.asked) + ' of 200'],
        ]}
      />
      <Say>
        <b>
          {now.cut > 1
            ? 'Too impatient. You hang up on people who were about to answer.'
            : bad.full
              ? hang
                ? 'All 200 are holding the line. Nobody’s left to show a page, not even to people who only want to look.'
                : 'On a good day, a long limit costs nothing. Now try a bad one.'
              : 'Whoever hasn’t answered after a few seconds won’t answer after thirty, either.'}
        </b>
      </Say>
    </>
  )
}

// ——— Three times three times three
export function TryagainSim({ set: _ }: { set: Sims['tryagain'] }) {
  const [a, one] = useState(3),
    [b, two] = useState(3),
    [c, three] = useState(3),
    [grow, wait] = useState(false),
    [spread, dice] = useState(false),
    [cap, limit] = useState(false),
    now = m.tries({ a, b, c, grow, spread, cap })
  return (
    <>
      <Goal now={{ works: now.works, load: now.load, peak: now.peak }} />
      <Slide label="The app tries" value={a} set={one} min={1} max={4} show={plural(a, 'time')} />
      <Slide label="The shop tries" value={b} set={two} min={1} max={4} show={plural(b, 'time')} />
      <Slide
        label="The payment code tries"
        value={c}
        set={three}
        min={1}
        max={4}
        show={plural(c, 'time')}
      />
      <Row>
        <Toggle on={grow} set={wait}>
          Wait longer each time
        </Toggle>
        <Toggle on={spread} set={dice}>
          Add a random wait
        </Toggle>
        <Toggle on={cap} set={limit}>
          At most one retry for every ten requests
        </Toggle>
      </Row>
      <Plot
        label={`1,000 calls fail at once. Up to ${now.peak} come back in the same moment.`}
        rows={[
          {
            name: 'Calls coming back',
            hue: now.peak > 500 ? 'bad' : 'good',
            at: now.beats.slice(1, 41),
          },
        ]}
        top={1100}
        from="just failed"
        to="10 seconds later"
        h={150}
      />
      <Stats
        items={[
          ['One click becomes', `${now.times} ${now.times === 1 ? 'call' : 'calls'}`],
          [
            'Load when the partner’s down',
            now.load.toFixed(now.load < 2 && now.load > 1 ? 1 : 0) + ' times',
          ],
          ['Works on an ordinary day', now.works > 99.995 ? '100%' : now.works.toFixed(2) + '%'],
        ]}
      />
      <Say>
        <b>
          {now.times > 9 && !cap
            ? `Three layers, each with good intentions. Together, they send ${now.times} times as many calls to someone who’s already on the floor.`
            : now.times === 1
              ? 'Nobody tries again. One in twenty fails, although a second attempt would have worked.'
              : now.peak > 500
                ? 'They all come back at the same moment, like after a traffic light.'
                : cap
                  ? 'One layer tries again, a little later, each at a different moment, and never too often.'
                  : 'The wave is gone. But if everything fails, it’s still several times the load.'}
        </b>
      </Say>
    </>
  )
}

// ——— The fuse
export function FuseSim({ set: _ }: { set: Sims['fuse'] }) {
  const [on, put] = useState(false),
    [after, blow] = useState(1),
    [rest, pause] = useState(20),
    now = m.fuse({ on, after, rest }),
    hue = { ok: '#7fe3ae', wait: '#e5484d', quick: '#c3c9d3' }
  return (
    <>
      <Goal now={{ waited: now.waited, blocked: now.blocked, wrong: now.wrong, on: +on }} />
      <Row>
        <Toggle on={on} set={put}>
          Put in a fuse
        </Toggle>
      </Row>
      <Slide
        label="It blows after"
        value={after}
        set={blow}
        min={1}
        max={20}
        show={plural(after, 'failure') + ' in a row'}
        off={!on}
      />
      <Slide
        label="Then it rests for"
        value={rest}
        set={pause}
        min={1}
        max={30}
        show={plural(rest, 'second')}
        off={!on}
      />
      <Stage
        h={106}
        label={`${now.waited} calls waited for nothing, ${now.blocked} good ones were blocked.`}
      >
        <rect x={14 + 10 * 6.2} y={4} width={30 * 6.2} height={14} rx={3} fill="#ff8f77" />
        <text className="rg-ink dark" x={14 + 25 * 6.2} y={15}>
          partner gone
        </text>
        {now.line.map((s, t) => (
          <g key={t}>
            {s.cells.map((cell, i) => (
              <rect
                key={i}
                x={14 + t * 6.2}
                y={24 + i * 9}
                width={5}
                height={7.6}
                rx={1}
                fill={hue[cell]}
              />
            ))}
            <rect
              x={14 + t * 6.2}
              y={73}
              width={6.3}
              height={9}
              fill={
                !on || s.state === 'closed' ? '#1f9d63' : s.state === 'half' ? '#ffcf4a' : 'var(--ink)'
              }
            />
          </g>
        ))}
        <text className="rg-ink soft start" x={14} y={99}>
          the fuse
        </text>
        <text className="rg-ink soft" x={362} y={99}>
          one minute
        </text>
      </Stage>
      <Key
        items={[
          ['answered', 'good'],
          ['waited in vain', 'bad'],
          ['not even asked', 'dim'],
        ]}
      />
      <Stats
        items={[
          ['Waited in vain', String(now.waited)],
          ['Blocked for no reason', String(now.blocked)],
          ['Blown for a hiccup', String(now.wrong)],
        ]}
      />
      <Say>
        <b>
          {!on
            ? 'For half a minute, every single one waits for an answer that isn’t coming.'
            : now.wrong
              ? 'A single hiccup, and the fuse is out. Too jumpy.'
              : now.blocked > 5
                ? 'The partner has long been back, and you’re still not asking.'
                : now.waited > 12
                  ? 'It works. But a few more than necessary had to wait.'
                  : 'A few feel it, then nobody does. And seconds after the partner is back, everything flows again.'}
        </b>
      </Say>
    </>
  )
}

// ——— Watertight rooms
export function BulkheadSim({ set: _ }: { set: Sims['bulkhead'] }) {
  const [walls, build] = useState(false),
    [hang, leak] = useState(true),
    [sizes, set] = useState([15, 15, 15, 15]),
    now = m.ship(sizes, walls, hang),
    worst = m.ship(sizes, walls, true)
  let left = 60
  return (
    <>
      <Goal now={{ others: worst.others, normal: now.normal }} />
      <Row>
        <Toggle on={walls} set={build}>
          Build walls between the rooms
        </Toggle>
        <Toggle on={hang} set={leak}>
          “You may also like” is hanging
        </Toggle>
      </Row>
      {m.rooms.map((r, i) => (
        <Slide
          key={r.key}
          label={r.name}
          value={sizes[i]}
          set={(v) => set(sizes.map((s, k) => (k === i ? v : s)))}
          min={2}
          max={40}
          show={plural(sizes[i], 'worker')}
          off={!walls}
        />
      ))}
      <Stage h={138} label={walls ? 'A ship with four rooms.' : 'A ship with a single room.'}>
        <path d="M10 22H390L356 112H44Z" fill="#fff" stroke="#15171b" strokeWidth={3} />
        {now.list.map((r, i) => {
          const wide = walls ? (sizes[i] / Math.max(60, now.used)) * 296 : 74,
            x = 52 + ((60 - left) / Math.max(60, now.used)) * 296,
            at = walls ? x : 52 + i * 74
          left -= walls ? sizes[i] : 0
          const wet = hang && (!walls || r.stuck)
          return (
            <g key={r.key}>
              {wet && <rect x={at} y={44} width={wide} height={66} fill="#9dc1ff" />}
              {walls && i > 0 && <path d={`M${at} 24V111`} stroke="#15171b" strokeWidth={3} />}
              {i < 2 || !walls ? (
                <>
                  {wide > 54 && (
                    <text className="rg-ink dark" x={at + wide / 2} y={40}>
                      {['Buying', 'Searching', 'Also like', 'Reports'][i]}
                    </text>
                  )}
                  {wide > 30 && (
                    <text className="rg-ink dark" x={at + wide / 2} y={90}>
                      {Math.round(r.served)}%
                    </text>
                  )}
                </>
              ) : (
                <text
                  className={'rg-ink ' + (i === 2 ? 'end' : 'start')}
                  x={i === 2 ? at + wide - 4 : at + 4}
                  y={130}
                >
                  {i === 2 ? `Also like ${Math.round(r.served)}%` : `Reports ${Math.round(r.served)}%`}
                </text>
              )}
            </g>
          )
        })}
      </Stage>
      <Stats
        items={[
          ['Workers used', walls ? `${now.used} of 60` : 'all 60 for everyone'],
          ['Everything else gets', Math.round(now.others) + '%'],
        ]}
      />
      <Say>
        <b>
          {!walls
            ? hang
              ? 'The least important function on the page has taken all the workers. Nobody can buy a ticket.'
              : 'Without walls, everyone helps everywhere. That’s lovely until something leaks.'
            : now.over
              ? 'You only have 60 workers. The rooms are too large for the ship.'
              : now.normal < 100
                ? 'The walls hold. But some rooms are too small, even on an ordinary day.'
                : 'One room is under water, and people upstairs are buying tickets.'}
        </b>
      </Say>
    </>
  )
}

// ——— Say no early
export function ShedSim({ set: _ }: { set: Sims['shed'] }) {
  const [asked, more] = useState(300),
    [line, queue] = useState(1000),
    [door, choose] = useState<m.Door>('all'),
    now = m.shed({ asked, line, door }),
    test = m.shed({ asked: 300, line, door })
  return (
    <>
      <Goal now={{ pay: test.pay, useful: test.useful }} />
      <Slide label="Requests a second" value={asked} set={more} min={50} max={330} step={10} />
      <Pick
        label="At the door"
        options={[
          ['all', 'Everyone gets in'],
          ['equal', 'Full means full, for all alike'],
          ['first', 'Full means buyers first'],
        ]}
        value={door}
        set={choose}
      />
      <Slide
        label="The line may hold"
        value={line}
        set={queue}
        min={50}
        max={1000}
        step={50}
        off={door === 'all'}
      />
      <Bars
        label="Who gets an answer in time?"
        rows={(
          [
            ['Buying', now.take.pay, now.groups.pay],
            ['Looking around', now.take.look, now.groups.look],
            ['Robots', now.take.robots, now.groups.robots],
          ] as const
        ).map(([name, got, all]) => ({
          name,
          part: now.late ? 0 : got / all,
          say: `${now.late ? 0 : Math.round(got)} of ${Math.round(all)}`,
          hue: name === 'Buying' ? ('good' as const) : ('cool' as const),
        }))}
      />
      <Stats
        items={[
          ['The shop can do', '100 a second'],
          ['Wait', now.wait > 15 ? 'longer and longer' : now.wait.toFixed(1) + ' s'],
          ['Useful answers', n0(now.useful) + ' a second'],
        ]}
      />
      <Say>
        <b>
          {now.late
            ? 'The shop is working flat out, and answers people who left long ago. Not a single one is of any use.'
            : asked <= 100
              ? 'Everyone fits in. No need to be strict.'
              : door === 'first'
                ? 'Two thirds are turned away right at the door, and every buyer gets a ticket.'
                : 'Now 100 a second get an answer in time. But whether you’re a buyer or a robot is up to chance.'}
        </b>
      </Say>
    </>
  )
}

// ——— A little worse is fine
export function GracefullySim({ set: _ }: { set: Sims['gracefully'] }) {
  const [plan, set] = useState<m.Plan[]>(['fail', 'fail', 'fail', 'fail', 'fail']),
    [night, go] = useState(3),
    now = m.nights(plan),
    broken = now.list[night],
    gone = broken.how === 'fail',
    show = (i: number, draw: ReactNode, say: string, x: number, y: number) =>
      i !== night ? (
        draw
      ) : broken.how === 'old' ? (
        <g opacity={0.6}>{draw}</g>
      ) : (
        <text className="rg-ink soft" x={x} y={y}>
          {say}
        </text>
      )
  return (
    <>
      <Goal now={{ sold: now.sold, wrong: now.wrong }} />
      <Pick
        label="What’s broken tonight?"
        options={m.pieces.map((p, i) => [i, p.name] as const)}
        value={night}
        set={go}
      />
      <Pick
        label={`If ${broken.key === 'like' ? broken.name : broken.name.toLowerCase()} can’t be loaded`}
        options={[
          ['fail', 'Show an error page'],
          ['leave', 'Leave it out'],
          ['old', 'Show the last known'],
        ]}
        value={plan[night]}
        set={(v) => set(plan.map((p, i) => (i === night ? v : p)))}
      />
      <Stage h={168} label={gone ? 'The whole page shows an error.' : 'The page is still there.'}>
        <rect
          x={70}
          y={6}
          width={260}
          height={156}
          rx={10}
          fill="#fff"
          stroke="#15171b"
          strokeWidth={2.5}
        />
        {gone ? (
          <>
            <text className="rg-ink big dark" x={200} y={80}>
              Oops!
            </text>
            <text className="rg-ink dark" x={200} y={102}>
              Something went wrong.
            </text>
          </>
        ) : (
          <>
            <text className="rg-ink start dark" x={164} y={32}>
              Hamlet
            </text>
            {show(
              2,
              <rect x={84} y={18} width={68} height={54} rx={6} fill="#cbb5ff" />,
              '(no picture)',
              118,
              46,
            )}
            {show(
              4,
              <text className="rg-ink start dark" x={164} y={50}>
                ★★★★☆ 214 reviews
              </text>,
              '',
              0,
              0,
            )}
            {show(
              1,
              <text className="rg-ink start dark" x={164} y={68}>
                $40
              </text>,
              'price on request',
              220,
              68,
            )}
            {show(
              0,
              <g>
                {range(24).map((i) => (
                  <circle
                    key={i}
                    cx={96 + (i % 12) * 18}
                    cy={88 + Math.floor(i / 12) * 15}
                    r={5.4}
                    fill={(i * 7) % 5 < 2 ? '#c3c9d3' : '#7fe3ae'}
                  />
                ))}
              </g>,
              'Seats can’t be shown right now.',
              200,
              98,
            )}
            {show(
              3,
              <g>
                {range(3).map((i) => (
                  <rect
                    key={i}
                    x={84 + i * 80}
                    y={120}
                    width={72}
                    height={34}
                    rx={6}
                    fill={['#ffcf4a', '#9dc1ff', '#ffa593'][i]}
                  />
                ))}
              </g>,
              '',
              0,
              0,
            )}
          </>
        )}
      </Stage>
      <Grid
        label="Five nights"
        head={['Broken', 'Your plan', 'Tickets sold', 'Sold twice']}
        rows={now.list.map((p) => ({
          key: p.key,
          cells: [
            p.name,
            { fail: 'error page', leave: 'leave it out', old: 'last known' }[p.how],
            p.sold + '%',
            String(p.wrong),
          ],
          hue: p.wrong ? ('bad' as const) : p.sold > 90 ? ('good' as const) : ('warm' as const),
        }))}
      />
      <Stats
        items={[
          ['Sold on average', n0(now.sold) + '%'],
          ['Seats sold twice', String(now.wrong)],
        ]}
      />
      <Say>
        <b>
          {broken.how === 'fail'
            ? broken.key === 'seats'
              ? 'Without seats, there’s nothing to sell. But does Ana have to see “Oops”?'
              : `${broken.name.replace(/^“(.*)”$/, '“$1”')}? Nobody came for that. And yet, the whole page is gone.`
            : broken.how === 'old'
              ? broken.say
              : broken.leave === 'lost'
                ? broken.key === 'seats'
                  ? 'Honest, at least. Nobody can buy, and nobody gets a wrong seat.'
                  : 'Would you buy something without a price?'
                : 'A gap on the page, and tickets are still being sold.'}
        </b>
      </Say>
    </>
  )
}

// ——— Saved, but not sent
export function OutboxSim({ set: _ }: { set: Sims['outbox'] }) {
  const [way, choose] = useState<m.Way>('send'),
    [at, cut] = useState(2),
    [knows, teach] = useState(false),
    now = m.ticket(way, at, knows),
    bad = m.everyMoment(way, knows),
    steps = {
      send: ['Send the ticket', 'Save the order'],
      save: ['Save the order', 'Send the ticket'],
      both: ['Save order and note', 'Send whatever’s noted'],
    }[way]
  return (
    <>
      <Goal now={{ bad }} />
      <Pick
        label="How does the shop do it?"
        options={[
          ['send', 'Send, then save'],
          ['save', 'Save, then send'],
          ['both', 'Save the order with a note “still to send”'],
        ]}
        value={way}
        set={choose}
      />
      <Pick
        label="When does the power fail?"
        options={m.moments.map((x, i) => [i, x] as const)}
        value={at}
        set={cut}
      />
      <Row>
        <Toggle on={knows} set={teach}>
          The mail service remembers order numbers
        </Toggle>
      </Row>
      <Stage
        h={118}
        label={`After the power cut: ${now.order ? 'one order' : 'no order'}, ${now.tickets} tickets.`}
      >
        {steps.map((s, i) => (
          <g key={s}>
            <rect
              x={28 + i * 180}
              y={18}
              width={164}
              height={34}
              rx={8}
              fill={at && at <= i + 1 && way !== 'both' ? '#e6e9ee' : at === 1 ? '#e6e9ee' : '#7fe3ae'}
              stroke="#15171b"
              strokeWidth={2}
            />
            <text className="rg-ink dark" x={110 + i * 180} y={39}>
              {s}
            </text>
          </g>
        ))}
        {at > 0 && (
          <path
            transform={`translate(${[0, 10, 192, 374][at]} 10)`}
            d="M8 0L0 24h7l-3 20L16 16H9l3-16z"
            fill="#ffcf4a"
            stroke="#15171b"
            strokeWidth={1.8}
          />
        )}
        <text className="rg-ink" x={110} y={84}>
          {now.order ? '1 order in the books' : 'No order in the books'}
        </text>
        <text className="rg-ink" x={290} y={84}>
          {now.tickets === 0
            ? 'Ana has no ticket'
            : now.tickets === 1
              ? 'Ana has 1 ticket'
              : 'Ana gets it twice'}
        </text>
        <text className="rg-ink soft" x={200} y={108}>
          {now.fine ? 'That fits together.' : 'That doesn’t fit together.'}
        </text>
      </Stage>
      <Stats items={[['Moments that go wrong', `${bad} of 4`]]} />
      <Say>
        <b>
          {now.fine
            ? bad
              ? 'This time, it went well. Try the other moments.'
              : 'Whenever the power fails, it fits together again afterward.'
            : way === 'send'
              ? 'Ana has a ticket for a seat that nobody has written down. It’s about to be sold again.'
              : way === 'save'
                ? 'The order is there, and nobody knows that the ticket was never sent.'
                : 'It was sent, but the check mark is missing. So it’s sent again. Better twice than never.'}
        </b>
      </Say>
    </>
  )
}

// ——— The payment partner is slow
export function PartnerSim({ set: _ }: { set: Sims['partner'] }) {
  const [on, set] = useState<m.Measure[]>([]),
    now = m.evening(on)
  return (
    <>
      <Goal now={{ sold: now.sold, look: now.look, twice: now.twice, days: now.days }} />
      <Head>Friday, 7 pm. The payment partner answers after 40 seconds, or not at all.</Head>
      <Picks
        label="What did you prepare?"
        items={m.measures.map((x) => ({
          key: x.key,
          name: x.name,
          say: x.say,
          cost: plural(x.days, 'day'),
        }))}
        on={on}
        flip={(k) => set(flip(on, k))}
      />
      <Bars
        label="That evening"
        rows={[
          {
            name: 'Can look at shows',
            part: now.look / 100,
            say: now.look + '%',
            hue: now.look > 90 ? 'good' : 'bad',
          },
          {
            name: 'Seats sold anyway',
            part: now.sold / 100,
            say: now.sold + '%',
            hue: now.sold > 85 ? 'good' : 'bad',
          },
          {
            name: 'Charged twice',
            part: now.twice / 250,
            say: plural(now.twice, 'person', 'people'),
            hue: 'bad',
          },
        ]}
      />
      <Stats items={[['Days of work', `${now.days} of 8`]]} />
      <Say>
        <b>
          {now.twice
            ? 'People are being charged twice. Tomorrow, you’ll be on the phone all day.'
            : now.look < 50
              ? on.length
                ? 'The whole shop is still stuck behind one slow partner.'
                : 'One partner is slow, and nobody can even look at a poster. All workers are on hold.'
              : now.sold < 80
                ? 'The shop is standing. But whoever wants to buy is turned away.'
                : 'The partner’s down, and Ana’s seats are safe. The money follows later.'}
        </b>
      </Say>
    </>
  )
}
