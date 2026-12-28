import { useMemo, useState } from 'react'
import { Do, Goal, Pick, plural, Reset, Row, Say, Slide, Stats, Toggle } from './kit'
import { Bars, Grid, Picks, Plot } from './Rig'
import { n0 } from './Plans.tsx'
import * as m from './proofs'
import type { Sims } from './model'
import './night.css'

const percent = (p: number) => {
  const v = p * 100
  return v > 99.99 && v < 100
    ? 'almost 100%'
    : v < 0.001 && v > 0
      ? 'under 0.001%'
      : `${+v.toFixed(v < 1 ? 3 : 1)}%`
}
export function TwohillsSim({ set: _ }: { set: Sims['twohills'] }) {
  const [letters, send] = useState(1),
    [riders, ride] = useState(1),
    [caught, risk] = useState(3),
    g = m.letters({ letters, riders, caught: caught / 10 })
  return (
    <>
      <Goal now={{ alone: g.alone * 100, all: g.all * 100, caught }} />
      <Slide label="Letters back and forth" value={letters} set={send} min={1} max={10} />
      <Slide label="Riders for each letter" value={riders} set={ride} min={1} max={10} />
      <Slide
        label="Riders that get caught"
        value={caught}
        set={risk}
        min={1}
        max={8}
        show={`${caught} of 10`}
      />
      <div className="nw-post" role="img" aria-label={`${letters} letters between two hills`}>
        <b>Hill A</b>
        <div>
          {Array.from({ length: letters }, (_, i) => (
            <i key={i} data-back={i % 2 || undefined}>
              {i ? `${i + 1}. ${i % 2 ? '← I know' : 'I know that you know →'}` : '1. Tomorrow at six →'}
            </i>
          ))}
        </div>
        <b>Hill B</b>
      </div>
      <Bars
        label="What happens tomorrow, if both of them wait for the last letter they’re owed"
        rows={[
          { name: 'Both attack', part: g.all, say: percent(g.all), hue: 'good' },
          { name: 'One alone', part: g.alone, say: percent(g.alone), hue: 'bad' },
          { name: 'Nobody', part: g.none, say: percent(g.none), hue: 'dim' },
        ]}
      />
      <Say>
        {riders === 1
          ? letters === 1
            ? 'A writes and doesn’t know if it’s arrived. Would you go?'
            : `Whoever sent letter ${letters} doesn’t know if it’s arrived. It’s the same problem, just with more dead riders.`
          : g.alone > 0.001
            ? 'More riders help, because one of them is enough. But look at the red line: it gets shorter, and it never disappears.'
            : 'So small that you’d take the risk. That’s all there is in the real world: not certainty, but a very small number.'}
      </Say>
    </>
  )
}

export function StubbornroomSim({ set: _ }: { set: Sims['stubbornroom'] }) {
  const [mean, tease] = useState(true),
    [coin, flip] = useState(false),
    [seed, again] = useState(1),
    [r, go] = useState(m.room),
    start = () => {
      again(seed + 1)
      go(m.room())
    },
    run = (n: number) => {
      let x = r
      for (let i = 0; i < n && !x.done; i++) x = m.vote(x, { mean, coin, seed })
      go(x)
    }
  return (
    <>
      <Goal now={{ done: +r.done, mean: +mean }} />
      <Toggle
        on={mean}
        set={(v) => {
          tease(v)
          start()
        }}
      >
        The network is as mean as it can be
      </Toggle>
      <Toggle
        on={coin}
        set={(v) => {
          flip(v)
          start()
        }}
      >
        If it’s two against two, flip a coin
      </Toggle>
      <div
        className="nw-seats"
        role="img"
        aria-label={`${r.want.filter(Boolean).length} of 5 want to attack`}
      >
        {r.want.map((w, i) => (
          <i key={i} data-new={w ? true : undefined}>
            {w ? 'yes' : 'no'}
            <small>{r.heard[i] ? `heard ${r.heard[i][0]} : ${r.heard[i][1]}` : 'thinks so'}</small>
          </i>
        ))}
      </div>
      <Row>
        <Do main off={r.done} run={() => run(1)}>
          Next round
        </Do>
        <Do off={r.done} run={() => run(10)}>
          Ten rounds
        </Do>
        <Reset run={start} />
      </Row>
      {r.path.length > 1 && (
        <Plot
          label="How many of the five want “yes”, round by round"
          rows={[{ name: 'yes', at: r.path, hue: r.done ? 'good' : 'warm' }]}
          top={5}
          unit=""
          from="start"
          to={`round ${r.round}`}
        />
      )}
      <Stats
        items={[
          ['Round', r.round],
          ['Coins flipped', r.coins],
          ['Agreed', r.done ? (r.want[0] ? 'yes, on “yes”' : 'yes, on “no”') : 'not yet'],
        ]}
      />
      <Say>
        {r.done
          ? mean
            ? 'The mean network can plan ahead, but it can’t know how the coins will land. At some point, chance tips the scale.'
            : 'With a friendly network, it takes one round. That’s what it’s like nearly all the time.'
          : r.round > 8 && !coin
            ? `${r.round} rounds, and nobody’s moved. Each time, one vote comes late, just the right one. This could go on forever.`
            : r.round
              ? 'Everybody heard two against two. They can’t wait for the fifth vote, because that server might be dead.'
              : 'Three want “yes”, two want “no”. Each one goes along with the majority of the votes it hears.'}
      </Say>
    </>
  )
}

export function PromisekeepersSim({ set: _ }: { set: Sims['promisekeepers'] }) {
  const [o, go] = useState(m.office),
    [listen, heed] = useState(true),
    [went, through] = useState<number[]>([]),
    act = (who: number) => {
      const next = m.propose(o, who)
      go(next)
      if (next.note.includes('chosen') && !went.includes(who)) through([...went, who])
    },
    reset = () => {
      go(m.office())
      through([])
    }
  return (
    <>
      <Goal now={{ chosen: o.chosen.length, both: went.length, listen: +listen }} />
      <Toggle
        on={listen}
        set={(v) => {
          heed(v)
          reset()
        }}
      >
        Whoever finds a value has to propose that one
      </Toggle>
      <div
        className="nw-notes"
        role="img"
        aria-label="Three servers, what they’ve promised and what they’ve taken"
      >
        {o.keepers.map((k, i) => (
          <div key={i} style={{ opacity: k.up ? 1 : 0.4 }}>
            <b>Server {'ABC'[i]}</b>
            <span>
              <small>promised</small>
              {k.promised ? `nothing below ${k.promised}` : 'nothing'}
            </span>
            <span data-how={k.took?.value === 'red' ? 'bad' : undefined}>
              <small>has taken</small>
              {k.took ? `${k.took.value} (${k.took.no})` : '–'}
            </span>
          </div>
        ))}
      </div>
      <Picks
        label="Who can be reached right now?"
        items={[0, 1, 2].map((i) => ({
          key: String(i),
          name: `Server ${'ABC'[i]}`,
          say: o.keepers[i].up ? 'answers' : 'silent',
        }))}
        on={o.keepers.flatMap((k, i) => (k.up ? [String(i)] : []))}
        flip={(k) =>
          go({ ...o, keepers: o.keepers.map((x, i) => (i === +k ? { ...x, up: !x.up } : x)) })
        }
      />
      <Row>
        {o.asks.map((a, i) => (
          <Do key={a.mine} main={!a.ready} run={() => go(m.promise(o, i, listen))}>
            {i ? 'Red' : 'Blue'} asks for promises
          </Do>
        ))}
      </Row>
      <Row>
        {o.asks.map((a, i) => (
          <Do key={a.mine} main={a.ready} off={!a.ready} run={() => act(i)}>
            {i ? 'Red' : 'Blue'} proposes{a.ready ? ` “${a.value}”` : ''}
          </Do>
        ))}
        <Reset run={reset} />
      </Row>
      <Stats
        items={[
          ['Chosen', o.chosen.length ? o.chosen.join(' and ') : 'nothing yet'],
          ['Next number', o.next],
        ]}
      />
      <Say>
        {o.chosen.length > 1
          ? 'Two values have been chosen. One half of the world is acting on blue, and the other half on red.'
          : o.note ||
            'Two servers want to propose something, blue and red. Only one may ever be chosen.'}
      </Say>
    </>
  )
}

export function LiarcouncilSim({ set: _ }: { set: Sims['liarcouncil'] }) {
  const [people, seat] = useState(3),
    [bad, plant] = useState(1),
    [talk, share] = useState(false),
    traitors = Math.min(bad, people - 2),
    c = useMemo(
      () => m.council({ people, traitors, rounds: talk ? Math.max(1, traitors) : 0 }),
      [people, traitors, talk],
    ),
    s = c.sample
  return (
    <>
      <Goal now={{ traitors, broken: c.broken, people }} />
      <Slide label="People at the table" value={people} set={seat} min={3} max={8} />
      <Slide label="Liars among them" value={traitors} set={plant} min={0} max={2} />
      <Toggle on={talk} set={share}>
        They also tell each other what they were told
      </Toggle>
      {s && (
        <div className="nw-seats four" role="img" aria-label="One evening on which it went wrong">
          {Array.from({ length: people }, (_, i) => (
            <i
              key={i}
              data-bad={s.bad[i] || undefined}
              data-new={!s.bad[i] && i && s.out.get(i) ? true : undefined}
            >
              {i
                ? s.bad[i]
                  ? 'lies'
                  : s.out.get(i)
                    ? 'attacks'
                    : 'stays'
                : s.bad[0]
                  ? 'lies'
                  : s.order
                    ? '“attack”'
                    : '“stay”'}
              <small>{i ? `number ${i + 1}` : 'the chief'}</small>
            </i>
          ))}
        </div>
      )}
      <Stats
        items={[
          ['Ways to lie that were tried', c.tried],
          ['The honest ones disagreed', `${c.broken} times`],
          ['Messages', c.messages],
        ]}
      />
      <Say>
        {!traitors
          ? 'Nobody’s lying, so one round is enough.'
          : !talk
            ? 'The chief tells one of them “attack” and the other “stay”. And they never find out, because they don’t talk to each other.'
            : c.broken
              ? people === 3
                ? '“The chief told me to attack.” “It told me to stay!” One of the two is lying, or it’s the chief. From the outside, it all looks the same.'
                : 'Too many liars for this table. Together, they can still tip the majority for some of the honest ones.'
              : `${people} people and ${plural(traitors, 'liar')}: the honest ones always agree. It takes more than three times as many people as liars.`}
      </Say>
    </>
  )
}

export function OverlapgroupsSim({ set: _ }: { set: Sims['overlapgroups'] }) {
  const [servers, more] = useState(4),
    [liars, plant] = useState(1),
    [needed, need] = useState(2),
    want = Math.min(needed, servers),
    o = m.overlap({ servers, liars, needed: want }),
    first = servers - want
  return (
    <>
      <Goal now={{ liars, safe: +o.safe, live: +o.live, servers }} />
      <Slide label="Servers" value={servers} set={more} min={3} max={10} />
      <Slide label="Liars among them" value={liars} set={plant} min={0} max={3} />
      <Slide label="Votes needed" value={want} set={need} min={1} max={servers} />
      <div
        className="nw-over"
        role="img"
        aria-label={`Two groups of ${want} share ${o.common} servers`}
        style={{ gridTemplateColumns: `repeat(${servers}, 1fr)` }}
      >
        <b style={{ gridColumn: `1 / span ${want}` }}>these say “blue”</b>
        {Array.from({ length: servers }, (_, i) => {
          const both = i >= first && i < want
          return (
            <i key={i} data-how={both ? (i - first < liars ? 'liar' : 'both') : undefined}>
              {both ? (i - first < liars ? 'liar' : 'honest') : ''}
            </i>
          )
        })}
        <b data-low style={{ gridColumn: `${first + 1} / span ${want}` }}>
          these say “red”
        </b>
      </div>
      <Stats
        items={[
          ['In both groups', o.common],
          ['Two different results', o.safe ? 'impossible' : 'possible'],
          ['If the liars stay silent', o.live ? 'it still works' : 'it’s stuck'],
        ]}
      />
      <Say>
        {o.safe && o.live
          ? 'At least one honest server is in both groups, and it would never vote for two different things. And even without the liars, there are enough votes.'
          : o.safe
            ? 'Safe, but the liars only need to say nothing, and you’ll be waiting for their votes forever.'
            : o.common
              ? 'Only liars are in both groups. They tell the one group “blue” and the other one “red”.'
              : 'The two groups don’t even share a single server. They can decide whatever they like.'}
      </Say>
    </>
  )
}

const entries = ['Ana pays Ben 50', 'Ben pays Cleo 20', 'Cleo pays Dan 7', 'Dan pays Ana 3']
const made = (texts: readonly string[], zeros: number) => {
  let before = '00000000'
  return texts.map((text) => {
    const b = { text, nonce: m.dig({ text, nonce: 0 }, before, zeros).nonce }
    before = m.nameOf(b, before)
    return b
  })
}
export function BlockdiggerSim({ set: _ }: { set: Sims['blockdigger'] }) {
  const [zeros, hard] = useState(2),
    [blocks, put] = useState(() => made(entries, 2)),
    [tries, count] = useState(0),
    ids = m.names(blocks),
    good = ids.map((n) => n.startsWith('0'.repeat(zeros))),
    // A block only counts if all the ones before it do
    until = good.includes(false) ? good.indexOf(false) : blocks.length
  return (
    <>
      <Goal
        now={{ changed: blocks.filter((b, i) => b.text !== entries[i]).length, valid: until, zeros }}
      />
      <Slide
        label="A name has to begin with"
        value={zeros}
        set={(z) => {
          hard(z)
          put(made(entries, z))
          count(0)
        }}
        min={1}
        max={4}
        show={plural(zeros, 'zero', 'zeros')}
      />
      <ol className="nw-chain">
        {blocks.map((b, i) => (
          <li key={i} data-how={i < until ? 'good' : 'bad'}>
            <input
              aria-label={`Block ${i + 1}`}
              value={b.text}
              maxLength={30}
              onChange={(e) => put(blocks.map((x, j) => (i === j ? { ...x, text: e.target.value } : x)))}
            />
            <small>
              after {i ? ids[i - 1] : 'nothing'}, number {n0(b.nonce)}
            </small>
            <b>{ids[i]}</b>
          </li>
        ))}
      </ol>
      <Row>
        <Do
          main
          off={until === blocks.length}
          run={() => {
            const d = m.dig(blocks[until], until ? ids[until - 1] : '00000000', zeros)
            put(blocks.map((b, i) => (i === until ? { ...b, nonce: d.nonce } : b)))
            count(tries + d.tries)
          }}
        >
          Dig for a new number
        </Do>
        <Reset
          run={() => {
            put(made(entries, zeros))
            count(0)
          }}
        />
      </Row>
      <Stats
        items={[
          ['Blocks that count', `${until} of ${blocks.length}`],
          ['Numbers tried', n0(tries)],
        ]}
      />
      <Say>
        {until < blocks.length
          ? `Block ${until + 1} has another name now, and the one after it still contains the old one. Everything from here on is broken.`
          : tries
            ? `Fixed, after ${n0(tries)} tries. And meanwhile, all the others have gone on building at the real end of the chain.`
            : 'Each name is made from the text, the number, and the name before it. Change a word in the middle.'}
      </Say>
    </>
  )
}

export function BankledgerSim({ set: _ }: { set: Sims['bankledger'] }) {
  const [scheme, take] = useState<m.Scheme>('one'),
    [banks, more] = useState(4),
    [down, stop] = useState(0),
    [liars, plant] = useState(1),
    l = m.ledger({ scheme, banks, down, liars }),
    wait =
      l.wait > 60
        ? 'about an hour'
        : l.wait < 1
          ? `${Math.round(l.wait * 1000)} ms`
          : `${l.wait.toFixed(1)} s`
  return (
    <>
      <Goal now={{ banks, liars, runs: +l.runs, honest: +l.honest, wait: l.wait, per: l.per }} />
      <Pick<m.Scheme>
        label="How do they keep the book?"
        options={(Object.keys(m.schemes) as m.Scheme[]).map((k) => [k, m.schemes[k]] as const)}
        value={scheme}
        set={take}
      />
      <Slide label="Banks" value={banks} set={more} min={3} max={13} />
      <Slide label="Of these, down" value={down} set={stop} min={0} max={2} />
      <Slide label="Of these, lying" value={liars} set={plant} min={0} max={3} />
      <Grid
        label="What comes of it"
        head={['', '']}
        rows={[
          {
            key: 'runs',
            hue: l.runs ? 'good' : 'bad',
            cells: ['Does it go on?', l.runs ? 'yes' : 'no, it’s stuck'],
          },
          {
            key: 'honest',
            hue: l.honest ? 'good' : 'bad',
            cells: ['Can a liar change the book?', l.honest ? 'no' : 'yes'],
          },
          {
            key: 'wait',
            hue: l.wait > 5 ? 'warm' : 'good',
            cells: ['Until a payment is certain', wait],
          },
          { key: 'per', hue: l.per < 100 ? 'warm' : 'good', cells: ['Payments per second', n0(l.per)] },
        ]}
      />
      <Say>
        {!l.runs
          ? 'Nobody can pay anymore. There aren’t enough of them left to decide.'
          : !l.honest
            ? scheme === 'leader'
              ? 'A majority protects you against a crash. But a leader that lies tells everyone something different, and they believe it.'
              : 'Whoever holds the pen can write whatever they like.'
            : scheme === 'work'
              ? 'It holds, even among complete strangers. But for four banks that know each other, it’s absurdly slow.'
              : liars
                ? 'One of them lies, and the book’s still right. And a payment is certain before the card’s back in your pocket.'
                : 'Everything’s fine, as long as everybody’s honest. Now let one of them lie.'}
      </Say>
    </>
  )
}
