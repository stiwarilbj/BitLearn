import { useState } from 'react'
import { Check, Copy, Flame, Mail, Minus, Plus, TriangleAlert, Zap } from 'lucide-react'
import { Do, Goal, Hit, Pick, plural, Reset, Row, Say, Slide, Stage, Stats, Toggle } from './kit'
import { Movers } from './Cast'
import { shade, Shifts } from '../read/Strings'
import type { Sims } from './model'
import * as m from './posts'

// ——— Pass it on and let go
const verdict: Record<m.Result, (d: m.Desk) => string> = {
  fine: () => 'Works, and nobody gets in anybody’s way.',
  mixed: (d) =>
    `The ${d.from.toLowerCase()} changes it at the same moment. The photo shows half a nose.`,
  gone: (d) => `The ${d.from.toLowerCase()} still needs it, but it’s gone.`,
  waste: () => 'Works, but nobody would have noticed the difference without a copy.',
}
export function PassitonSim({ set: _ }: { set: Sims['passiton'] }) {
  const [how, set] = useState<m.Hand[]>(['share', 'share', 'copy'])
  const out = m.desks.map((d, i) => m.pass(d, how[i])),
    bad = out.filter((r) => r === 'mixed' || r === 'gone').length,
    copies = how.filter((h) => h === 'copy').length
  return (
    <>
      <Goal now={{ bad, copies }} />
      {m.desks.map((d, i) => (
        <section key={d.from} className={'ct-desk ' + out[i]}>
          <h4>
            <i style={{ background: shade(d.from, i) }}>{d.from}</i> →{' '}
            <i style={{ background: shade(d.to, i + 1) }}>{d.to}</i>
            <span>{d.what}</span>
          </h4>
          <p>
            Afterward, the {d.from.toLowerCase()} {d.keeps}.
          </p>
          <Pick
            label={`How does it get from the ${d.from.toLowerCase()} to the ${d.to.toLowerCase()}?`}
            value={how[i]}
            set={(v) => set(how.map((h, k) => (k === i ? v : h)))}
            options={[
              ['share', 'Both use it'],
              ['move', 'Give it away'],
              ['copy', 'Give a copy'],
            ]}
          />
          <p className="say">
            {out[i] === 'fine' ? <Check /> : out[i] === 'waste' ? <Copy /> : <TriangleAlert />}{' '}
            {verdict[out[i]](d)}
          </p>
        </section>
      ))}
      <Stats
        items={[
          ['Mistakes', bad],
          ['Copies', copies],
        ]}
      />
      <Say>
        {!bad && copies <= 1 ? (
          <b>
            No lock anywhere. One is given away, one is copied, and one is shared because nobody changes
            it.
          </b>
        ) : bad ? (
          <>
            Ask two things about each hand-over: is it still needed? And does somebody still change it?
          </>
        ) : (
          <>Copying everything is safe. But two of these copies aren’t necessary.</>
        )}
      </Say>
    </>
  )
}

// ——— Hand to hand, or leave it on the shelf?
const Envelope = (p: { x: number; y: number; n: number; hue?: string }) => (
  <g transform={`translate(${p.x} ${p.y})`}>
    <rect
      x={-17}
      y={-12}
      width={34}
      height={24}
      rx={4}
      fill={p.hue ?? '#fff4d1'}
      stroke="#15171b"
      strokeWidth={2.2}
    />
    <path d="M-15 -10L0 2L15 -10" stroke="#15171b" strokeWidth={1.6} fill="none" opacity={0.45} />
    <text y={8} textAnchor="middle" fontSize={11} fontWeight={800} style={{ fill: '#15171b' }}>
      {p.n}
    </text>
  </g>
)
export function HandoverSim({ set: _ }: { set: Sims['handover'] }) {
  const [p, set] = useState(() => m.post(3)),
    [gone, note] = useState(0)
  const face = (x: number, name: string, busy: boolean) => (
    <g transform={`translate(${x} 78)`}>
      <circle r={25} fill={shade(name)} stroke="#15171b" strokeWidth={2.6} opacity={busy ? 0.6 : 1} />
      <text y={5} textAnchor="middle" fontSize={13} fontWeight={700} style={{ fill: '#15171b' }}>
        {name}
      </text>
      <text y={44} textAnchor="middle" fontSize={12} style={{ fill: 'var(--soft)' }}>
        {busy ? 'waits' : 'busy'}
      </text>
    </g>
  )
  return (
    <>
      <Goal now={{ lost: gone, size: p.size, got: p.got }} />
      <Stage
        h={136}
        label={`${p.size ? `The shelf has ${plural(p.size, 'place')}, and ${p.shelf.length} are taken` : 'There’s no shelf'}. Mara has sent ${p.sent}, Ivo has ${p.got}.`}
      >
        {face(44, 'Mara', p.held !== null)}
        {face(356, 'Ivo', p.waiting)}
        {Array.from({ length: p.size }, (_, i) => (
          <rect
            key={i}
            x={200 - p.size * 23 + i * 46 + 2}
            y={62}
            width={42}
            height={32}
            rx={5}
            fill="none"
            stroke="var(--ink)"
            strokeWidth={2}
            strokeDasharray={i < p.shelf.length ? undefined : '4 4'}
          />
        ))}
        {!p.size && (
          <text x={200} y={82} textAnchor="middle" fontSize={13} style={{ fill: 'var(--soft)' }}>
            no shelf, only hands
          </text>
        )}
        {p.shelf.map((n, i) => (
          <Envelope key={n} n={n} x={200 + p.size * 23 - i * 46 - 23} y={78} />
        ))}
        {p.held !== null && <Envelope n={p.held} x={86} y={52} hue="#ffcf4a" />}
      </Stage>
      <Movers
        go={(i) => set(i ? m.take(p) : m.send(p))}
        list={[
          {
            name: 'Mara',
            off: p.held !== null,
            next: p.held !== null ? `Holds letter ${p.held} and waits` : `Send letter ${p.sent + 1}`,
          },
          { name: 'Ivo', off: p.waiting, next: p.waiting ? 'Waits for a letter' : 'Take a letter' },
        ]}
      />
      <Slide
        label="Places on the shelf"
        value={p.size}
        max={4}
        set={(v) => set(m.post(v))}
        show={p.size ? String(p.size) : 'none'}
      />
      <Stats
        items={[
          ['Mara thinks: arrived', p.sent],
          ['Ivo really has', p.got],
          ['Gone', p.lost],
        ]}
      />
      <Row>
        <Do
          run={() => {
            const next = m.dark(p)
            set(next)
            note(Math.max(gone, next.lost))
          }}
        >
          <Zap /> The shelf falls over
        </Do>
        <Reset run={() => set(m.post(p.size))} />
      </Row>
      <Say>
        {!p.size && p.got >= 2 ? (
          <b>
            Hand to hand, both numbers are always the same. When Mara goes on, the letter has arrived for
            sure. The price: Mara has to wait for Ivo every time.
          </b>
        ) : (
          p.log ||
          (p.size ? (
            <>With a shelf, Mara can put something down and go on right away.</>
          ) : (
            <>Without a shelf, one of them always waits for the other.</>
          ))
        )}
      </Say>
    </>
  )
}

// ——— Whoever knocks first
export function FirstcomeSim({ set: _ }: { set: Sims['firstcome'] }) {
  const [at, move] = useState(1),
    [ear, pick] = useState<m.Ear>('turns'),
    [bell, hear] = useState(false)
  const rate = m.rates[at],
    d = m.doors(rate, ear, bell)
  return (
    <>
      <Goal now={{ rate, worst: d.worst, home: bell ? 1 : 0 }} />
      <Shifts
        label={`Ivo has opened ${d.done} letters in an hour. At the back door, somebody waited for ${d.worst} minutes.`}
        rows={d.rows}
        unit="min"
        end={m.evening}
        small
      />
      <Slide
        label="Letters at the front door"
        value={at}
        max={m.rates.length - 1}
        set={move}
        show={`${rate} in 10 min`}
      />
      <Pick
        label="How does Ivo wait?"
        value={ear}
        set={pick}
        options={[
          ['turns', 'Front, back, front, back'],
          ['front', 'Either one, front first'],
          ['coin', 'Either one, or toss a coin'],
        ]}
      />
      <Row>
        <Toggle on={bell} set={hear}>
          Also listen for the closing bell
        </Toggle>
      </Row>
      <Stats
        items={[
          ['Longest wait in front', d.worstFront + ' min'],
          ['Longest wait at the back', d.worst + ' min'],
          ['Ivo goes home', bell ? 'at closing time' : 'never'],
        ]}
      />
      <Say>
        {ear === 'turns' ? (
          <>
            Ivo stands at one door and can’t hear the other. {plural(d.left, 'letter')} at the front door{' '}
            {d.left === 1 ? 'is' : 'are'} still lying there at the end of the hour.
          </>
        ) : ear === 'front' && d.worst > 5 ? (
          <>
            There’s always somebody at the front door, so the back door never gets its turn. Somebody has
            been standing there for {Math.round(d.worst)} minutes.
          </>
        ) : !bell ? (
          <>
            Nobody at the back door waits for long. But when no more letters come, Ivo sits there
            forever.
          </>
        ) : ear === 'coin' && rate >= 10 ? (
          <b>
            Even with this many letters in front, the back door gets its turn, and at closing time, Ivo
            goes home. One wait, three things that can end it.
          </b>
        ) : (
          <>One wait for all doors. Now try a lot more letters at the front door.</>
        )}
      </Say>
    </>
  )
}

// ——— Everyone has a mailbox
export function MailboxesSim({ set: _ }: { set: Sims['mailboxes'] }) {
  const [h, set] = useState(m.house),
    [n, count] = useState(0)
  const words = ['Hello!', 'Who has the fox?', 'I’m late', 'See you at eight', 'Break a leg']
  const write = (from: string) => {
    set({
      ...m.drop(h, 3, { from, text: words[n % words.length] }),
      log: `${from} writes to the group.`,
    })
    count(n + 1)
  }
  return (
    <>
      <Goal now={{ read: h.read, fell: h.fell, left: m.waiting(h) }} />
      <div className="ct-houses">
        {m.actors.map((name, i) => (
          <button
            key={name}
            style={{ background: shade(name, i) }}
            disabled={!h.boxes[i].length}
            aria-label={`${name} opens a letter`}
            onClick={() => set(m.open(h, i))}
          >
            <b>{name}</b>
            <small>{i === 3 ? 'passes everything on' : `has read ${h.seen[i]}`}</small>
            <span>
              {h.boxes[i].length ? (
                h.boxes[i].map((l, k) => (
                  <i key={k} className={l.bad ? 'bad' : ''}>
                    <Mail aria-hidden />
                  </i>
                ))
              ) : (
                <em>no letters</em>
              )}
            </span>
          </button>
        ))}
      </div>
      <Row>
        <Do run={() => write('Ivo')}>Ivo writes to the group</Do>
        <Do run={() => write('Mara')}>Mara writes to the group</Do>
        <Do
          run={() =>
            set({
              ...m.drop(h, 2, { from: 'a stranger', text: '%&$', bad: true }),
              log: 'A letter that nobody can read is on its way to Pim.',
            })
          }
        >
          <Flame /> Broken letter for Pim
        </Do>
      </Row>
      <Row>
        <Do main run={() => set(m.all(h))} off={!m.waiting(h)}>
          Everyone opens one
        </Do>
        <Reset run={() => (set(m.house()), count(0))} />
      </Row>
      <Say>
        {h.fell && h.read >= 4 && !m.waiting(h) ? (
          <b>
            Pim fell over, and nobody else even noticed. The letters were still in the mailbox, so the
            new Pim could just go on.
          </b>
        ) : (
          h.log || <>Nobody can look into anybody else’s room. The only way in is the mailbox.</>
        )}
      </Say>
    </>
  )
}

// ——— Down the line
export function AssemblySim({ set: _ }: { set: Sims['assembly'] }) {
  const [crew, set] = useState([1, 1, 1])
  const l = m.line(crew),
    even = m.stations.every((s, i) => s.min / crew[i] === l.pace)
  return (
    <>
      <Goal now={{ pace: l.pace, people: l.people }} />
      <div className="ct-crew">
        {m.stations.map((s, i) => (
          <div key={s.name} className={i === l.slow && !even ? 'slow' : ''}>
            <b>{s.name}</b>
            <small>{s.min} min</small>
            <p>
              <button
                aria-label={`One fewer for ${s.name}`}
                disabled={crew[i] < 2}
                onClick={() => set(crew.map((n, k) => (k === i ? n - 1 : n)))}
              >
                <Minus aria-hidden />
              </button>
              <strong>{crew[i]}</strong>
              <button
                aria-label={`One more for ${s.name}`}
                disabled={crew[i] > 3}
                onClick={() => set(crew.map((n, k) => (k === i ? n + 1 : n)))}
              >
                <Plus aria-hidden />
              </button>
            </p>
          </div>
        ))}
      </div>
      <Shifts
        label={`The first puppet is ready after ${l.first} minutes, the eighth after ${l.time}.`}
        rows={l.rows}
        unit="min"
        end={56}
        mark={{ at: l.time, say: 'All 8' }}
        small
      />
      <Stats
        items={[
          ['First one ready after', l.first + ' min'],
          ['Then one every', `${+l.pace.toFixed(1)} min`],
          ['People', l.people],
        ]}
      />
      <Say>
        {even ? (
          <b>
            Every station needs two minutes per puppet, so nobody waits for anybody. The first one still
            takes twelve minutes.
          </b>
        ) : (
          <>
            {m.stations[l.slow].name} sets the pace: one every {+l.pace.toFixed(1)} minutes. More people
            anywhere else only make the pile in front of it bigger.
          </>
        )}
      </Say>
    </>
  )
}

// ——— A photo of the table
const hues = ['#8db8ff', '#ffcf4a', '#7fe5b4', '#ffa593', '#c9b6ff', '#8fe3ee', '#f3a8d0']
export function SnapshotsSim({ set: _ }: { set: Sims['snapshots'] }) {
  const [a, set] = useState(m.album),
    [style, pick] = useState<m.Style>('inside'),
    [seen, look] = useState(0)
  const at = Math.min(seen, a.versions.length - 1),
    v = a.versions[at]
  // Which version was the first to have this piece?
  const born = (i: number) => a.versions.findIndex((x) => x.nodes[i] === v.nodes[i])
  const spot = (i: number) => {
    const row = Math.floor(Math.log2(i)),
      n = 2 ** row
    return [200 + ((i - n + 0.5) / n - 0.5) * 372, 24 + row * 48]
  }
  return (
    <>
      <Goal now={{ versions: a.versions.length, made: a.made, torn: a.torn ? 1 : 0 }} />
      <Pick
        label="How do you change a seat?"
        value={style}
        set={(s) => (pick(s), set(m.album()), look(0))}
        options={[
          ['inside', 'Right in the plan'],
          ['whole', 'Copy the whole plan'],
          ['path', 'Copy only the way to it'],
        ]}
      />
      <Stage h={196} label={`Version ${at + 1} of the seating plan with eight seats.`} columns={8}>
        {Array.from({ length: 14 }, (_, k) => k + 2).map((i) => {
          const [x, y] = spot(i),
            [X, Y] = spot(i >> 1)
          return <path key={i} d={`M${X} ${Y}L${x} ${y}`} stroke="var(--ink)" strokeWidth={2} />
        })}
        {Array.from({ length: 15 }, (_, k) => k + 1).map((i) => {
          const [x, y] = spot(i),
            leaf = i >= 8,
            piece = (
              <>
                <rect
                  x={leaf ? -19 : -14}
                  y={-14}
                  width={leaf ? 38 : 28}
                  height={28}
                  rx={8}
                  fill={hues[born(i) % hues.length]}
                  stroke="#15171b"
                  strokeWidth={2.2}
                />
                {leaf && (
                  <text
                    y={5}
                    textAnchor="middle"
                    fontSize={13}
                    fontWeight={700}
                    style={{ fill: '#15171b' }}
                  >
                    {v.seats[i - 8]}
                  </text>
                )}
              </>
            )
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              {leaf ? (
                <Hit
                  label={`Change seat ${'ABCDEFGH'[i - 8]}`}
                  cell={i - 8}
                  run={() => {
                    if (a.versions.length > 6) return
                    const next = m.change(a, i - 8, style)
                    set(next)
                    look(next.versions.length - 1)
                  }}
                >
                  {piece}
                </Hit>
              ) : (
                piece
              )}
            </g>
          )
        })}
      </Stage>
      <Slide
        label="Look at version"
        value={at + 1}
        min={1}
        max={Math.max(2, a.versions.length)}
        set={(n) => look(n - 1)}
        off={a.versions.length < 2}
        show={`${at + 1} of ${a.versions.length}`}
      />
      <Stats
        items={[
          ['New pieces', a.made],
          ['Pieces in all', m.kept(a)],
          ['Photo from before', a.torn ? 'changed under your eyes' : 'still the same'],
        ]}
      />
      <Say>
        {a.torn ? (
          <>
            Quick and cheap. But whoever was just reading the plan now sees half of the old one and half
            of the new one.
          </>
        ) : a.versions.length < 2 ? (
          <>Tap a seat at the bottom to change it. The colors show in which version a piece was made.</>
        ) : style === 'path' ? (
          <b>
            Four new pieces for each change: the seat and the way up. Everything else is shared by all
            versions, and that’s fine, because nobody ever changes it.
          </b>
        ) : (
          <>Every version is a plan of its own: 15 new pieces for a single seat.</>
        )}
      </Say>
    </>
  )
}

// ——— The ticket office
export function TicketofficeSim({ set: _ }: { set: Sims['ticketoffice'] }) {
  const [o, set] = useState<m.Office>({ pays: 'plan', reply: false, number: false, windows: 4 })
  const r = m.office(o)
  const good = !r.twice && !r.lost && r.worst <= 2 && r.time <= 15
  return (
    <>
      <Goal now={{ twice: r.twice, lost: r.lost, worst: r.worst, time: r.time }} />
      <div className="ct-letter">
        <Mail aria-hidden />
        <p>
          “One seat in row 7, please.”
          {o.reply && <i>Answer to: my window</i>}
          {o.number && <i>Wish number 4711</i>}
        </p>
      </div>
      <Row>
        <Toggle on={o.reply} set={(reply) => set({ ...o, reply })}>
          Say where the answer goes
        </Toggle>
        <Toggle on={o.number} set={(number) => set({ ...o, number })}>
          Give every wish a number
        </Toggle>
      </Row>
      <Pick
        label="Who waits for the payment?"
        value={o.pays}
        set={(pays) => set({ ...o, pays })}
        options={[
          ['plan', 'Whoever has the plan'],
          ['window', 'The window'],
        ]}
      />
      <Slide
        label="Windows"
        value={o.windows}
        min={1}
        max={8}
        set={(windows) => set({ ...o, windows })}
        show={String(o.windows)}
      />
      <Stage
        h={104}
        label={`${r.served} of ${m.seats} seats are sold to somebody. ${r.twice} went out twice for one wish.`}
      >
        {Array.from({ length: m.seats }, (_, i) => (
          <rect
            key={i}
            x={8 + (i % 25) * 15.5}
            y={4 + Math.floor(i / 25) * 12.4}
            width={12}
            height={9.4}
            rx={2.5}
            fill={i < r.twice ? '#e2583c' : r.lost ? '#ffcf4a' : '#7fe5b4'}
            stroke="#15171b"
            strokeWidth={1}
          />
        ))}
      </Stage>
      <Stats
        items={[
          ['Reserved twice', r.twice],
          ['Never got an answer', r.lost],
          ['Longest wait', r.worst + ' s'],
          ['Sold out after', r.time + ' min'],
        ]}
      />
      <Say>
        {r.lost ? (
          <>
            The one with the plan has written every wish down. But nobody at the windows knows whether it
            worked, because the letter doesn’t say where the answer should go.
          </>
        ) : r.twice ? (
          <>
            Sometimes, an answer takes too long and the window asks again. Without a number, that’s a new
            wish, and {plural(r.twice, 'seat')} {r.twice === 1 ? 'stays' : 'stay'} empty although{' '}
            {r.twice === 1 ? 'it’s' : 'they’re'} sold.
          </>
        ) : o.pays === 'plan' ? (
          <>
            Every payment takes twelve seconds, and while the one with the plan waits for it, everybody
            waits. More windows only make the line longer.
          </>
        ) : good ? (
          <b>
            200 seats, no lock, and no mistake. Only one person touches the plan, and that takes a
            twentieth of a second.
          </b>
        ) : (
          <>Everything’s right now. With more windows, it would also be quick.</>
        )}
      </Say>
    </>
  )
}
