import { useState } from 'react'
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
  Stats,
  Toggle,
  Transport,
  useClock,
} from './kit'
import { flip, Key, Picks, Plot } from './Rig'
import { Units } from './Yard'
import type { Sims } from './model'
import * as m from './breath'
import './native.css'

// ——— Nothing in the pockets
type Copy = { id: number; at: string }
const names = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L']
export function PocketsSim({ set: _ }: { set: Sims['pockets'] }) {
  const fresh = (): Copy[] => range(3).map((i) => ({ id: i, at: names[i] })),
    [outside, put] = useState<m.Good[]>([]),
    [copies, change] = useState(fresh),
    [closed, close] = useState(0),
    [gone, lose] = useState<string[]>([]),
    now = m.pockets(outside, closed)
  const again = () => (change(fresh()), close(0), lose([]))
  const inside = (i: number) =>
    m.goods.filter((g) => !outside.includes(g.key) && (g.key === 'prices' || i === 0))
  return (
    <>
      <Goal now={{ closed, lost: gone.length, ms: now.ms }} />
      <Picks
        label="What do you keep outside, on a shelf that all copies can reach?"
        items={m.goods.map((g) => ({
          key: g.key,
          name: g.name,
          say: `${g.cost} ms more for each page`,
        }))}
        on={outside}
        flip={(k) => (put(flip(outside, k)), again())}
      />
      <div className="br-coats" role="group" aria-label="Three copies of the shop">
        {copies.map((c, i) => (
          <section key={c.id} aria-label={'Copy ' + c.at}>
            <b>Copy {c.at}</b>
            <ul>
              {inside(i).map((g) => (
                <li key={g.key} className={g.matters ? 'warm' : ''}>
                  {g.name}
                </li>
              ))}
              {!inside(i).length && <li className="none">empty pockets</li>}
            </ul>
            <Do
              run={() => {
                lose([...gone, ...inside(i).flatMap((g) => (g.matters ? [g.name] : []))])
                change(
                  copies.map((x, j) => (j === i ? { id: x.id + 3, at: names[(closed + 3) % 12] } : x)),
                )
                close(closed + 1)
              }}
              label={'Send copy ' + c.at + ' home'}
            >
              Send it home
            </Do>
          </section>
        ))}
      </div>
      <Row>
        <Reset run={() => (put([]), again())} off={!closed && !outside.length} />
      </Row>
      <Stats
        items={[
          ['Copies sent home', closed],
          ['Things that got lost', gone.length],
          ['A page takes', now.ms + ' ms'],
        ]}
      />
      <Say>
        {gone.length ? (
          <b>
            Gone: {[...new Set(gone)].map((g) => g[0].toLowerCase() + g.slice(1)).join(', ')}. A new copy
            is already there, and it’s never heard of any of that.
          </b>
        ) : now.ms > 30 ? (
          <>
            Safe, and slow. The prices are read fifty times for each page. If that copy gets lost, nobody
            will shed a tear. Leave it in the pocket.
          </>
        ) : closed >= 2 ? (
          <b>
            {closed} copies gone, and nobody noticed. They still have the prices in their pockets, but
            only borrowed ones.
          </b>
        ) : outside.length === 4 ? (
          <>Now it doesn’t matter who goes. Send a few of them home.</>
        ) : (
          <>Copy A knows some things that nobody else knows. What happens if it’s sent home?</>
        )}
      </Say>
    </>
  )
}

// ——— Count the line, not the sweat
export function CountlineSim({ set: _ }: { set: Sims['countline'] }) {
  const start: m.Scaler = { by: 'cpu', per: 60, calm: 0 },
    [s, change] = useState(start),
    [at, look] = useState(20),
    now = m.hour(s),
    set = (x: Partial<m.Scaler>) => change({ ...s, ...x })
  return (
    <>
      <Goal now={{ wait: now.wait, turns: now.turns, paid: now.paid }} />
      <Pick
        label="When do you call more people?"
        options={[
          ['cpu', 'when they sweat (CPU above 70%)'],
          ['line', 'when the line gets long'],
        ]}
        value={s.by}
        set={(by) => set({ by })}
      />
      {s.by === 'line' && (
        <>
          <Slide
            label="One helper for every"
            value={s.per}
            set={(per) => set({ per })}
            min={5}
            max={80}
            step={5}
            show={s.per + ' photos'}
          />
          <Slide
            label="Before sending somebody home, wait"
            value={s.calm}
            set={(calm) => set({ calm })}
            min={0}
            max={12}
            show={s.calm + ' min'}
          />
        </>
      )}
      <Plot
        label="Photos in the line, minute by minute"
        rows={[{ name: 'line', at: now.lines, hue: now.wait > 3 ? 'bad' : 'cool', fill: true }]}
        now={at / 59}
        from="9:00"
        to="10:00"
        h={130}
        top={Math.max(200, ...now.lines) * 1.05}
      />
      <Slide label="Look at minute" value={at} set={look} min={0} max={59} />
      <Units
        label="Helpers"
        wide={26}
        items={range(now.crew[at]).map((i) => ({ key: i, say: '', hue: 'good' as const }))}
      />
      <Stats
        items={[
          [
            `At 9:${String(at).padStart(2, '0')}`,
            `${now.lines[at]} in line, ${plural(now.crew[at], 'helper')}`,
          ],
          ['How much they sweat', Math.round(now.sweat[at]) + '%'],
          ['The longest wait', now.wait > 60 ? 'more than an hour' : now.wait.toFixed(0) + ' min'],
          ['Called or sent home', plural(now.turns, 'time')],
          ['Paid', now.paid + ' min'],
        ]}
      />
      <Say>
        {s.by === 'cpu' ? (
          <b>
            Hundreds of photos in the line, one helper, and no sign of stress. Most of the time, the
            helper is only waiting for another service. CPU will never go above 24%.
          </b>
        ) : now.turns > 8 ? (
          <>
            Called, sent home, called again: {now.turns} times in an hour. Everyone who’s sent home too
            early has to be called back.
          </>
        ) : now.wait > 3 ? (
          <>
            Better. But with one helper for {s.per} photos, the first ones wait for {now.wait.toFixed(0)}{' '}
            minutes.
          </>
        ) : now.paid > 230 ? (
          <>Quick, and more expensive than it has to be. Some of them stand around for a long time.</>
        ) : (
          <b>
            The line says when it’s time, and nobody waits for more than{' '}
            {plural(Math.max(1, Math.round(now.wait)), 'minute')}. Those who aren’t needed go home, but
            not in a hurry.
          </b>
        )}
      </Say>
    </>
  )
}

// ——— Keep a chair warm
export function WarmchairSim({ set: _ }: { set: Sims['warmchair'] }) {
  const start: m.Chairs = { spare: 0, rush: 10, polite: false, at: 0 },
    [c, change] = useState(start),
    now = m.chairs(c),
    set = (x: Partial<m.Chairs>) => change({ ...c, ...x }),
    looks = { shop: 'cool', new: 'good', chair: 'warm', free: '' }
  return (
    <>
      <Goal now={{ wait: now.wait, rush: c.rush, machines: now.before }} />
      <Slide label="Chairs kept warm" value={c.spare} set={(spare) => set({ spare })} min={0} max={16} />
      <Pick
        label="Who has to stand up if it gets tight?"
        options={[
          ['no', 'nobody, all are equal'],
          ['yes', 'whoever only keeps a chair warm'],
        ]}
        value={c.polite ? 'yes' : 'no'}
        set={(v) => set({ polite: v === 'yes' })}
      />
      <Slide label="Copies in the rush" value={c.rush} set={(rush) => set({ rush })} min={4} max={16} />
      <Slide
        label="Seconds"
        value={c.at}
        set={(at) => set({ at })}
        min={0}
        max={150}
        step={10}
        show={c.at + ' s'}
      />
      <div className="br-rooms" role="img" aria-label={`${now.machines} machines with eight seats each`}>
        {range(now.machines).map((i) => (
          <section key={i}>
            <small>Machine {i + 1}</small>
            <div>
              {now.list.slice(i * m.seats, i * m.seats + m.seats).map((s, j) => (
                <i key={j} className={looks[s]} />
              ))}
            </div>
          </section>
        ))}
        {range(now.coming).map((i) => (
          <section key={'c' + i} className="coming">
            <small>on its way</small>
            <div>
              {range(8).map((j) => (
                <i key={j} />
              ))}
            </div>
          </section>
        ))}
      </div>
      <div className="br-stand">
        {now.standing ? (
          <>
            {range(now.standing).map((i) => (
              <i key={i} />
            ))}
            <span>{plural(now.standing, 'copy', 'copies')} without a seat</span>
          </>
        ) : (
          <span>
            {c.at < 30 ? 'It’s quiet. The rush comes after 30 seconds.' : 'Everybody has a seat.'}
          </span>
        )}
      </div>
      <Key
        items={[
          ['working', 'cool'],
          ['came with the rush', 'good'],
          ['keeps a chair warm', 'warm'],
        ]}
      />
      <Stats
        items={[
          ['The rush waits', now.wait + ' s'],
          ['Machines before the rush', now.before],
          ['A new machine needs', m.boot + ' s'],
        ]}
      />
      <Row>
        <Reset run={() => change(start)} off={JSON.stringify(c) === JSON.stringify(start)} />
      </Row>
      <Say>
        {now.wait && c.spare && !c.polite ? (
          <b>
            {plural(c.spare, 'chair')} kept warm, and nobody gets up! A placeholder with the same rights
            as everybody else is just one more guest.
          </b>
        ) : now.wait ? (
          <>
            {now.standing || 'Some'} copies have to wait until a new machine has started. For {m.boot}{' '}
            seconds, the shop is slow, and that’s when the ad is on TV.
          </>
        ) : now.before > 4 ? (
          <>Nobody waits. But the last machine was only for chairs that nobody needed.</>
        ) : (
          <b>
            The placeholders got up at once and are now the ones who wait. For them, a new machine is
            being started, and nobody minds.
          </b>
        )}
      </Say>
    </>
  )
}

// ——— Slower, please
const tables = ['Binding', 'Wrapping', 'Courier']
export function SlowerpleaseSim({ set: _ }: { set: Sims['slowerplease'] }) {
  const start: m.Pull = { pull: [false, false, false], second: false, at: 0 },
    [b, change] = useState(start),
    now = m.belt(b),
    [on, turn] = useClock(() => {
      change({ ...b, at: b.at + 1 })
      return b.at + 1 < 30
    }, 260),
    set = (x: Partial<m.Pull>) => change({ ...b, ...x })
  return (
    <>
      <Goal now={{ at: b.at, lost: now.lost, out: now.out }} />
      <div className="br-belt" role="group" aria-label="Four stations with a box in front of each table">
        <section className="first">
          <b>Shop</b>
          <small>{b.pull[0] && now.box[0] >= 10 ? 'takes fewer orders' : '12 a minute'}</small>
        </section>
        {tables.map((t, i) => (
          <div key={t} className="br-step">
            <Toggle
              on={b.pull[i]}
              set={() => set({ pull: b.pull.map((p, j) => (i === j ? !p : p)) as m.Pull['pull'] })}
            >
              Box full? {i ? tables[i - 1] : 'The shop'} waits
            </Toggle>
            <div className="br-box" role="img" aria-label={`${now.box[i]} bouquets in front of ${t}`}>
              {range(10).map((j) => (
                <i key={j} className={j < now.box[i] ? (now.box[i] === 10 ? 'bad' : 'good') : ''} />
              ))}
              {!!now.fell[i] && <em>{now.fell[i]} on the floor</em>}
            </div>
            <section>
              <b>{t}</b>
              <small>{now.rate[i + 1]} a minute</small>
            </section>
          </div>
        ))}
      </div>
      <Row>
        <Toggle on={b.second} set={(second) => set({ second })}>
          A second person for wrapping
        </Toggle>
      </Row>
      <Transport
        on={on}
        turn={turn}
        step={() => set({ at: b.at + 1 })}
        reset={() => (set({ at: 0 }), turn(false))}
        done={b.at >= 30}
        fresh={!b.at}
        play="Start the evening"
      />
      <Stats
        items={[
          ['Minute', b.at],
          ['Delivered', now.out],
          ['Fell on the floor', now.lost],
          ['Orders for later', now.held],
        ]}
      />
      <Say>
        {b.at < 5 ? (
          <>Each station gives its bouquets to the next. Start the evening and watch the boxes.</>
        ) : now.lost && b.pull.some(Boolean) && !b.pull[0] ? (
          <b>
            The brake works in the back, and now it piles up in the front. The shop keeps on taking
            orders, because nobody has told it anything.
          </b>
        ) : now.lost ? (
          <b>
            Wrapping is the slowest. {now.lost} finished bouquets are on the floor, and the shop proudly
            takes the next order.
          </b>
        ) : now.out / b.at < 7 ? (
          <>
            Nothing falls down anymore. The shop now says “from 3 pm” instead of “right away”. If you
            want to sell more, look at the slowest station.
          </>
        ) : (
          <b>
            Nothing on the floor, and half as much again delivered. Every station only takes what the
            next one has room for, all the way to the front door.
          </b>
        )}
      </Say>
    </>
  )
}

// ——— How many at once?
export function HowmanySim({ set: _ }: { set: Sims['howmany'] }) {
  const start: m.Limit = { how: 'fixed', limit: 40, spare: 0 },
    [f, change] = useState(start),
    now = m.feel(f),
    set = (x: Partial<m.Limit>) => change({ ...f, ...x })
  return (
    <>
      <Goal now={{ ms: now.ms, idle: now.idle }} />
      <Pick
        label="Who decides how many calls run at once?"
        options={[
          ['fixed', 'a number in a file'],
          ['feel', 'the program feels its way'],
        ]}
        value={f.how}
        set={(how) => set({ how })}
      />
      {f.how === 'fixed' ? (
        <Slide
          label="At most"
          value={f.limit}
          set={(limit) => set({ limit })}
          min={5}
          max={60}
          show={f.limit + ' calls'}
        />
      ) : (
        <Slide
          label="Try this many more each time"
          value={f.spare}
          set={(spare) => set({ spare })}
          min={0}
          max={20}
        />
      )}
      <Plot
        label="Calls at once, and how many the bank has room for"
        rows={[
          { name: 'room at the bank', at: m.room, hue: 'good', fill: true },
          { name: 'calls at once', at: now.limits, hue: 'cool' },
        ]}
        top={66}
        from="0 s"
        to="60 s"
        h={140}
      />

      <Plot
        label="How long an answer takes"
        rows={[{ name: 'time', at: now.times, hue: now.ms > 65 ? 'bad' : 'warm' }]}
        limit={{ at: 50, say: 'at best' }}
        top={220}
        from="0 s"
        to="60 s"
        unit=" ms"
        h={120}
      />
      <Stats
        items={[
          ['An answer takes', Math.round(now.ms) + ' ms'],
          ['Room that stays empty', now.idle + '%'],
        ]}
      />
      <Say>
        {f.how === 'fixed' && now.ms > 65 ? (
          <>
            After 20 seconds, the bank only has room for 14. {f.limit} calls keep pushing in, and all of
            them get slower. The file doesn’t know.
          </>
        ) : f.how === 'fixed' ? (
          <>
            Always polite, and most of the time, half the room stays empty. No single number fits all
            day.
          </>
        ) : !f.spare ? (
          <>It never tries more than ten, so it never finds out that there’s room for forty.</>
        ) : now.ms > 65 ? (
          <>
            It finds the room, and then always pushes {f.spare} more in. Everybody waits a little for
            that.
          </>
        ) : now.idle > 12 ? (
          <>It feels its way up, but slowly. A bit more courage?</>
        ) : (
          <b>
            Nobody told it about 40, 14 or 30. It noticed that answers got slower, and let go. When they
            got faster again, it took more.
          </b>
        )}
      </Say>
    </>
  )
}

// ——— The jam that stays
export function StaysjamSim({ set: _ }: { set: Sims['staysjam'] }) {
  const start: m.Jam = { load: 280, tries: 3, door: 100, opens: 3 },
    [j, change] = useState(start),
    now = m.jam(j),
    set = (x: Partial<m.Jam>) => change({ ...j, ...x })
  return (
    <>
      <Goal
        now={{ load: j.load, tries: j.tries, well: now.well, turned: Math.round(now.turned / 1000) }}
      />
      <Slide
        label="Orders per second"
        value={j.load}
        set={(load) => set({ load })}
        min={100}
        max={290}
        step={10}
      />
      <Pick
        label="If there’s no answer, people try it"
        options={[
          [1, 'once'],
          [2, 'twice'],
          [3, 'three times'],
        ]}
        value={j.tries}
        set={(tries) => set({ tries })}
      />
      <Slide
        label="From minute 12, let in"
        value={j.door}
        set={(door) => set({ door })}
        min={10}
        max={100}
        step={10}
        show={j.door === 100 ? 'everybody' : j.door + '%'}
      />
      <Slide
        label="For how long?"
        value={j.opens}
        set={(opens) => set({ opens })}
        min={1}
        max={12}
        show={j.opens + ' min'}
        off={j.door === 100}
      />
      <Plot
        label="Requests that come in, and orders that work, over forty minutes"
        rows={[
          { name: 'requests', at: now.asked, hue: 'warm' },
          { name: 'orders that work', at: now.good, hue: now.well ? 'good' : 'bad', fill: true },
        ]}
        zones={[
          { from: 5 / 40, to: 7 / 40, hue: 'bad' },
          ...(j.door < 100 ? [{ from: 12 / 40, to: (12 + j.opens) / 40, hue: 'cool' as const }] : []),
        ]}
        limit={{ at: m.can, say: 'the shop can do 300' }}
        top={900}
        from="9:00"
        to="9:40"
        h={190}
      />

      <Stats
        items={[
          ['Orders per second at the end', Math.round(now.end)],
          [
            'Two minutes of trouble cost',
            now.well ? (j.door < 100 ? 'some patience' : 'two minutes') : 'the whole evening',
          ],
          ['Sent away at the door', Math.round(now.turned).toLocaleString('en-US')],
        ]}
      />
      <Say>
        {now.well && j.door === 100 ? (
          <>
            It heals by itself.{' '}
            {j.tries === 1
              ? 'Without second tries, the jam has nothing to feed on.'
              : 'At this load, there’s enough air for the extra tries.'}{' '}
            Now make it harder.
          </>
        ) : now.well ? (
          <b>
            For {plural(j.opens, 'minute')}, only {j.door}% got in. That was enough to break the circle,
            and then everybody could come back.
          </b>
        ) : j.door < 100 ? (
          <>
            For a moment, it looks better, and then it tips over again. Let in fewer, or wait a bit
            longer.
          </>
        ) : (
          <b>
            The trouble was over at minute 7. But everyone who got no answer comes back two more times,
            and so the shop stays too full to give answers.
          </b>
        )}
      </Say>
    </>
  )
}

// ——— Dealt like cards
export function DealtcardsSim({ set: _ }: { set: Sims['dealtcards'] }) {
  const start: m.Deal = { how: 'all', cards: 2, other: false, bad: null },
    [d, change] = useState(start),
    now = m.deal(d),
    set = (x: Partial<m.Deal>) => change({ ...d, ...x }),
    looks = { fine: 'good', half: 'warm', dead: 'bad', bad: 'violet' } as const,
    load = d.how === 'all' ? 56 : d.how === 'fixed' ? 14 : (56 * d.cards) / 8
  return (
    <>
      <Goal now={{ bad: +(d.bad !== null), dead: now.dead, half: now.half, load }} />
      <Pick
        label="Which copies does a customer get?"
        options={[
          ['all', 'any of the eight'],
          ['fixed', 'one of four fixed pairs'],
          ['cards', 'a hand of cards'],
        ]}
        value={d.how}
        set={(how) => set({ how })}
      />
      {d.how === 'cards' && (
        <Slide label="Cards in a hand" value={d.cards} set={(cards) => set({ cards })} min={1} max={4} />
      )}
      <Row>
        <Toggle on={d.other} set={(other) => set({ other })}>
          If one copy doesn’t answer, try the next
        </Toggle>
      </Row>
      <div className="br-copies" role="img" aria-label="Eight copies of the shop">
        {range(8).map((i) => (
          <span key={i} className={now.broken.includes(i) ? 'bad' : ''}>
            {i + 1}
          </span>
        ))}
      </div>
      <div
        className="br-crowd"
        role="group"
        aria-label="Fifty-six customers. Tap one to give them a broken app"
      >
        {now.state.map((s, i) => (
          <button
            key={i}
            type="button"
            className={looks[s]}
            aria-label={`Customer ${i + 1}, copies ${now.hands[i].map((c) => c + 1).join(' and ')}`}
            aria-pressed={d.bad === i}
            onClick={() => set({ bad: d.bad === i ? null : i })}
          >
            {d.how === 'all' ? '1–8' : now.hands[i].map((c) => c + 1).join('·')}
          </button>
        ))}
      </div>
      <Key
        items={[
          ['fine', 'good'],
          ['every now and then an error', 'warm'],
          ['nothing works', 'bad'],
          ['the broken app', 'violet'],
        ]}
      />
      <Stats
        items={[
          ['Others with nothing left', now.dead],
          ['Others with some errors', now.half],
          ['Different hands', now.kinds],
          ['Customers per copy', load],
        ]}
      />
      <Say>
        {d.bad === null ? (
          <>
            Fifty-six florists use Posy’s service. Tap one of them, and their app sends something that
            crashes every copy it touches.
          </>
        ) : now.dead > 20 ? (
          <b>
            One broken app, and all 56 are without a shop. It went through all eight copies, one after
            the other.
          </b>
        ) : now.dead > 5 ? (
          <>Better: {now.dead} others are unlucky, because they have exactly the same copies.</>
        ) : now.half ? (
          <>
            Only {now.dead === 1 ? 'one other has' : now.dead + ' others have'} the same hand. {now.half}{' '}
            share a single card with it, and see errors as long as they don’t try their other copy.
          </>
        ) : load > 14 ? (
          <>Hardly anybody has the same hand now. But every copy has to know {load} customers.</>
        ) : (
          <b>
            {now.kinds} different hands from only eight copies. One customer is in trouble, one other has
            bad luck, and 54 are having a normal day.
          </b>
        )}
      </Say>
    </>
  )
}

// ——— Put it together: the night before Valentine’s Day
export function NightbeforeSim({ set: _ }: { set: Sims['nightbefore'] }) {
  const start: m.Night = { room: 6000, first: false, gentle: false, more: false },
    [n, change] = useState(start),
    now = m.night(n),
    set = (x: Partial<m.Night>) => change({ ...n, ...x })
  return (
    <>
      <Goal now={{ wait: now.wait, lost: now.lost, falls: now.falls, away: now.away }} />
      <Slide
        label="Room in the line"
        value={n.room}
        set={(room) => set({ room })}
        min={200}
        max={6000}
        step={200}
        show={n.room.toLocaleString('en-US')}
      />
      <Picks
        label="And when it gets tight?"
        items={[
          {
            key: 'first',
            name: 'Orders first',
            say: 'if the line is full, previews and statistics have to go',
          },
          {
            key: 'gentle',
            name: 'Be gentle with the fourth copy',
            say: 'a few requests first, and then more and more',
          },
          {
            key: 'more',
            name: 'Call more copies when the line grows',
            say: 'they’re there after 90 seconds',
          },
        ]}
        on={(['first', 'gentle', 'more'] as const).filter((k) => n[k])}
        flip={(k) => set({ [k]: !n[k] })}
      />
      <Plot
        label="Requests in the line over ten minutes"
        rows={[{ name: 'line', at: now.lines, hue: now.wait > 2 ? 'bad' : 'good', fill: true }]}
        zones={[{ from: 6 / 39, to: 18 / 39, hue: 'warm' }]}
        top={6300}
        from="23:50"
        to="midnight"
        h={130}
      />
      <Plot
        label="Requests per second that the copies can do"
        rows={[{ name: 'copies', at: now.powers, hue: 'cool' }]}
        limit={{ at: 520, say: 'needed during the burst' }}
        top={640}
        from="23:50"
        to="midnight"
        h={130}
      />
      <Stats
        items={[
          ['The longest wait', now.wait.toFixed(1) + ' s'],
          ['Orders lost', now.lost.toLocaleString('en-US')],
          ['Other requests sent away', now.away.toLocaleString('en-US')],
          ['The fourth copy fell over', plural(now.falls, 'time')],
        ]}
      />
      <Row>
        <Reset run={() => change(start)} off={JSON.stringify(n) === JSON.stringify(start)} />
      </Row>
      <Say>
        {now.wait > 5 ? (
          <b>
            A long line helps nobody. After {Math.round(now.wait)} seconds, people have long since closed
            the page, and the copies are still working for them.
          </b>
        ) : now.falls ? (
          <>
            The fourth copy comes back with an empty memory, gets everything at once, and falls over.
            Again and again.
          </>
        ) : now.lost ? (
          <>Whoever comes last is sent away, and a third of them wanted to buy something.</>
        ) : now.away > 13000 ? (
          <>
            No order is lost. But 520 requests a second are more than four copies can do, however kind
            you are.
          </>
        ) : now.wait > 2 ? (
          <>All orders get through. The line may still be a little shorter.</>
        ) : (
          <b>
            A short line, orders first, a gentle start, and help on the way. Four small rules, and
            midnight can come.
          </b>
        )}
      </Say>
    </>
  )
}
