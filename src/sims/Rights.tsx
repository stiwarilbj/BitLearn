import { useState } from 'react'
import { PencilLine, Scissors, Undo2 } from 'lucide-react'
import { Count, Do, Goal, Pick, plural, Reset, Row, Say, Stage, Stats, Toggle } from './kit'
import { n0 } from './Gear'
import { Bars, flip, Grid, Head, Log, Matrix, Picks } from './Rig'
import type { Sims } from './model'
import * as m from './rights'

const swap = (cells: boolean[][], i: number, j: number) =>
  cells.map((r, a) => (a === i ? r.map((x, b) => (b === j ? !x : x)) : r))

// ——— Rooms and keycards
export function RolesSim({ set: _ }: { set: Sims['roles'] }) {
  const all = m.jobs.map(() => m.tasks.map(() => true)),
    [cards, set] = useState(all),
    [hand, by] = useState(true),
    now = m.rooms(cards, hand)
  return (
    <>
      <Goal now={{ missing: now.missing, extra: now.extra, work: now.work }} />
      <Pick
        label="Who gets the rights?"
        options={[
          ['person', 'Each person'],
          ['job', 'Each job'],
        ]}
        value={hand ? 'person' : 'job'}
        set={(v) => by(v === 'person')}
      />
      <Matrix
        label="Tap to give or take away a right"
        rows={m.jobs.map((j) => j.name)}
        cols={[...m.tasks]}
        cell={(i, j) => {
          const need = (m.jobs[i].needs as readonly number[]).includes(j),
            on = cards[i][j]
          return {
            on,
            hue: need ? (on ? 'good' : 'bad') : 'warm',
            say: need ? (on ? 'needed' : 'missing') : on ? 'not needed' : '',
          }
        }}
        tap={(i, j) => set(swap(cards, i, j))}
      />
      <Row>
        <Reset run={() => set(all)} off={cards === all} />
      </Row>
      <Stats
        items={[
          ['Rights nobody needs', n0(now.extra)],
          ['People who can’t work', n0(now.missing)],
          ['Entries to look after', n0(now.work)],
        ]}
      />
      <Say>
        <b>
          {hand
            ? '32 people times five rights. Every new hire is a form with five boxes.'
            : 'Four jobs and five rights, and each person just gets a job.'}
        </b>{' '}
        {now.danger
          ? 'Whoever can change a price and also refund it can pay themselves. Those two shouldn’t be in one hand.'
          : now.extra
            ? ''
            : 'Everyone can do their work, and not a bit more.'}
      </Say>
    </>
  )
}

// ——— It depends
export function DependsSim({ set: _ }: { set: Sims['depends'] }) {
  const [need, choose] = useState<m.Fact[]>(['role']),
    [nurse, add] = useState(false),
    [glass, break_] = useState(false),
    now = m.ward({ need, nurse, glass })
  return (
    <>
      <Goal now={{ wrong: now.wrong, stuck: now.stuck }} />
      <Picks
        label="Who may open the file? Everyone who…"
        items={m.facts}
        on={need}
        flip={(k) => choose(flip(need, k))}
      />
      <Row>
        <Toggle on={nurse} set={add}>
          Nurses count, too
        </Toggle>
        <Toggle on={glass} set={break_}>
          In an emergency, break the glass
        </Toggle>
      </Row>
      <Grid
        label="Six people ask for the file"
        head={['Who', 'When', 'Door', '']}
        rows={now.list.map((a) => ({
          key: a.who + a.when,
          cells: [
            a.who,
            a.when,
            a.open ? (a.broken ? 'open, with an alarm' : 'open') : 'shut',
            a.open === !!a.good ? '✓' : a.good ? 'needs it' : 'none of their business',
          ],
          hue: a.open === !!a.good ? undefined : a.good ? 'warm' : 'bad',
        }))}
      />
      <Say>
        <b>
          {now.wrong || now.stuck
            ? `${now.wrong ? plural(now.wrong, 'person') + ' too many' : ''}${now.wrong && now.stuck ? ', and ' : ''}${now.stuck ? plural(now.stuck, 'person') + ' too few' : ''}.`.replace(
                'persons',
                'people',
              )
            : 'Exactly the right three get in.'}
        </b>{' '}
        {glass
          ? 'Breaking the glass always works, if you write down a reason. Tomorrow, somebody will read it.'
          : ''}
      </Say>
    </>
  )
}

// ——— Change the number in the address
export function ReceiptsSim({ set: _ }: { set: Sims['receipts'] }) {
  const [id, go] = useState(1042),
    [ask, choose] = useState<m.Ask>('none'),
    [random, mix] = useState(false),
    [signed, sign] = useState(true),
    now = m.receipt(id, signed, ask, random),
    seen = m.owners.filter(
      (o, i) => o !== 'Ana' && m.receipt(m.start + i, signed, ask, random).code === 200,
    ).length,
    mine = m.owners.filter(
      (o, i) => o === 'Ana' && m.receipt(m.start + i, true, ask, random).code === 200,
    ).length,
    // With random names, only Ana’s own four are known
    known = random
      ? ['f81d…', 'a07c…', '5be2…', 'e913…'][
          m.owners.slice(0, id - m.start).filter((o) => o === 'Ana').length
        ]
      : null
  return (
    <>
      <Goal now={{ seen, mine, asks: ask === 'owner' ? 2 : ask === 'signed' ? 1 : 0 }} />
      <Pick
        label="What does the server check?"
        options={[
          ['none', 'Nothing'],
          ['signed', 'Signed in?'],
          ['owner', 'Is it your order?'],
        ]}
        value={ask}
        set={choose}
      />
      <Row>
        <Toggle on={signed} set={sign}>
          Signed in as Ana
        </Toggle>
        <Toggle on={random} set={mix}>
          Random names, not numbers
        </Toggle>
      </Row>
      <Stage h={138} label={now.who ? `The order of ${now.who}` : `Answer ${now.code}`}>
        <rect
          x={50}
          y={6}
          width={300}
          height={126}
          rx={10}
          fill="#fff"
          stroke="#15171b"
          strokeWidth={2.2}
        />
        <path d="M50 36h300" stroke="#15171b" strokeWidth={1.6} />
        <rect x={64} y={13} width={272} height={17} rx={8} fill="#eef1f6" />
        <text
          className="rg-ink dark"
          x={200}
          y={26}
          style={{ fontFamily: 'ui-monospace, monospace', fontSize: 12 }}
        >
          curtain.example/order/
          <tspan fontWeight={900}>{random ? (now.who ? known : 'guess' + id) : id}</tspan>
        </text>
        {now.who ? (
          <>
            <text className="rg-ink dark" x={200} y={64} style={{ fontSize: 17, fontWeight: 760 }}>
              {now.who}’s order
            </text>
            <text className="rg-ink dark" x={200} y={86} style={{ fontWeight: 500 }}>
              2 tickets, Hamlet, row {(id % 7) + 3}
            </text>
            <text className="rg-ink dark" x={200} y={106} style={{ fontWeight: 500 }}>
              {12 + (id % 9) * 7} Elm Street, card ending in {1000 + ((id * 373) % 8999)}
            </text>
          </>
        ) : (
          <>
            <text className="rg-ink dark" x={200} y={78} style={{ fontSize: 26, fontWeight: 800 }}>
              {now.code}
            </text>
            <text className="rg-ink dark" x={200} y={102} style={{ fontWeight: 500 }}>
              {now.code === 401 ? 'Please sign in.' : 'There’s no such order.'}
            </text>
          </>
        )}
      </Stage>
      <Count label="Order number" value={id} set={go} min={m.start} max={m.start + 9} />
      <Bars
        label="Of ten orders"
        rows={[
          { name: 'Ana can see of Ana’s', part: mine / 4, say: `${mine} of 4`, hue: 'good' },
          { name: 'And of strangers’', part: seen / 6, say: `${seen} of 6`, hue: seen ? 'bad' : 'good' },
        ]}
      />
      <Say>
        <b>
          {now.who && now.who !== 'Ana'
            ? `That’s the address of ${now.who}. One click, no tools.`
            : ask === 'owner'
              ? 'The server asks one more question, and the numbers may be as simple as they like.'
              : random
                ? 'Hard to guess. But anyone who gets hold of a link still gets in.'
                : 'Now change the number.'}
        </b>{' '}
        {ask === 'owner' && id !== 1042 && !now.who
          ? 'It says “no such order”, and not “not yours”. That would already tell too much.'
          : ''}
      </Say>
    </>
  )
}

// ——— When a name becomes a command
export function InjectSim({ set: _ }: { set: Sims['inject'] }) {
  const [text, type] = useState<string>('Hamlet'),
    [how, choose] = useState<m.Glue>('paste'),
    now = m.search(text, how),
    neill = m.search("O'Neill", how).right,
    evil = m.search("' OR 1=1 --", how).leaked
  return (
    <>
      <Goal now={{ neill: +neill, evil, leaked: now.leaked }} />
      <label className="rg-field">
        <span>Search for a show</span>
        <input
          value={text}
          maxLength={30}
          spellCheck={false}
          autoComplete="off"
          autoCapitalize="off"
          onChange={(e) => type(e.target.value.replace('’', "'"))}
        />
      </label>
      <Row>
        {m.names.map((n) => (
          <Do key={n} run={() => type(n)} off={n === text}>
            {n}
          </Do>
        ))}
      </Row>
      <Pick
        label="How does the text get into the command?"
        options={[
          ['paste', 'Pasted in'],
          ['strip', 'Quotes removed'],
          ['slot', 'Handed over separately'],
        ]}
        value={how}
        set={choose}
      />
      <pre className="rg-sql" aria-label="What the database reads">
        {how === 'slot' ? (
          <>
            {'SELECT name FROM shows\nWHERE open = 1 AND name LIKE '}
            <b className="slot">?</b>
            {'\n\n? is the text: '}
            <mark className="data">{text || ' '}</mark>
          </>
        ) : (
          <>
            {"SELECT name FROM shows\nWHERE open = 1 AND name LIKE '"}
            {m.read(text, how).map((p, i) => (
              <mark key={i} className={p.kind}>
                {p.say}
              </mark>
            ))}
            {"%'"}
          </>
        )}
      </pre>
      <p className="rg-keys">
        <mark className="data">text</mark> <mark className="command">read as a command</mark>{' '}
        <mark className="note">ignored</mark>
      </p>
      <Log
        label="What the visitor sees"
        items={
          now.error
            ? [{ at: 'Error', say: 'Something went wrong near Neill', hue: 'warm' }]
            : now.hits.length
              ? now.hits.map((h) => ({
                  at: 'Show',
                  say: h,
                  hue:
                    h === 'Secret concert' || h === 'Staff party' ? ('bad' as const) : ('good' as const),
                }))
              : [{ at: 'Nothing', say: 'No show with this name' }]
        }
      />
      <Say>
        <b>
          {now.leaked
            ? 'The quote ended the text, and the rest became part of the command. Now the secret shows are on the list.'
            : now.error
              ? 'An honest name breaks the page. That’s often how a gap like this is noticed.'
              : how === 'slot'
                ? 'The command was finished before the text arrived. Whatever is in it, it’s only text.'
                : how === 'strip'
                  ? 'The attack is gone, and so are all the O’Neills.'
                  : 'A harmless name. Everything works.'}
        </b>
      </Say>
    </>
  )
}

// ——— A messenger with too many keys
export function FetcherSim({ set: _ }: { set: Sims['fetcher'] }) {
  const [on, set] = useState<m.Fence[]>([]),
    [i, look] = useState(0),
    t = m.targets[i],
    now = m.fetch_(i, on),
    good = +m.fetch_(0, on).got,
    leaks = m.targets.filter((x, k) => k && m.fetch_(k, on).got).length,
    in_ = t.inside || t.hops
  return (
    <>
      <Goal now={{ good, leaks, used: on.length }} />
      <Pick
        label="The address of your poster"
        options={m.targets.map((x, k) => [k, x.url.replace(/^https?:\/\//, '')] as const)}
        value={i}
        set={look}
      />
      <Stage h={150} label={now.got ? `The server fetches ${t.say}.` : `Stopped: ${t.say}`}>
        <rect
          x={150}
          y={6}
          width={240}
          height={138}
          rx={14}
          fill="none"
          stroke="#8a93a3"
          strokeWidth={2}
          strokeDasharray="6 6"
        />
        <text className="rg-ink soft" x={270} y={22}>
          inside
        </text>
        <rect className="rg-shape cool" x={164} y={52} width={84} height={44} rx={9} />
        <text className="rg-ink dark" x={206} y={78}>
          Server
        </text>
        <rect className="rg-shape warm" x={296} y={30} width={84} height={34} rx={8} />
        <text className="rg-ink dark" x={338} y={51}>
          Admin
        </text>
        <rect className="rg-shape warm" x={296} y={96} width={84} height={34} rx={8} />
        <text className="rg-ink dark" x={338} y={117}>
          Keys
        </text>
        <rect className="rg-shape good" x={8} y={30} width={96} height={34} rx={8} />
        <text className="rg-ink dark" x={56} y={51}>
          Posters
        </text>
        <rect className="rg-shape dim" x={8} y={96} width={96} height={34} rx={8} />
        <text className="rg-ink dark" x={56} y={117}>
          nice.example
        </text>
        {(() => {
          const c = now.got ? (in_ ? '#e2532f' : '#1f9d63') : '#8a93a3',
            to =
              i === 0
                ? 'M162 68L108 52'
                : i === 1
                  ? 'M250 68L292 50'
                  : i === 3
                    ? 'M162 82L108 108'
                    : 'M250 82L292 108'
          return (
            <>
              <path
                d={to}
                stroke={c}
                strokeWidth={4}
                strokeDasharray={now.got || i === 3 ? undefined : '3 6'}
                strokeLinecap="round"
                fill="none"
              />
              {i === 3 && now.got && (
                <path
                  d="M206 100V136H338V132"
                  stroke={c}
                  strokeWidth={4}
                  fill="none"
                  strokeLinecap="round"
                />
              )}
              {!now.got && (
                <path
                  d={
                    i === 1
                      ? 'M264 50l14 18M278 50l-14 18'
                      : i === 3
                        ? 'M200 106l12 14M212 106l-12 14'
                        : 'M264 86l14 18M278 86l-14 18'
                  }
                  stroke="#e2532f"
                  strokeWidth={4}
                  strokeLinecap="round"
                />
              )}
            </>
          )
        })()}
      </Stage>
      <Picks
        label="What does the shop do?"
        items={m.fences.map((f) => ({ key: f.key, name: f.name, say: f.say, cost: f.cost }))}
        on={on}
        flip={(k) => set(flip(on, k))}
      />
      <Say>
        <b>
          {now.got
            ? in_
              ? `Your server has fetched ${i === 3 ? 'the keys, by way of a harmless page' : t.say}, and shows it to a stranger.`
              : 'The server fetches the poster, as it should.'
            : 'Stopped.'}
        </b>{' '}
        {leaks
          ? `${plural(leaks, 'address', 'addresses')} of four still get inside.`
          : good
            ? 'All four tricks fail, and posters still arrive.'
            : ''}
      </Say>
    </>
  )
}

// ——— Files from strangers
export function UploadsSim({ set: _ }: { set: Sims['uploads'] }) {
  const [on, set] = useState<m.Check[]>([]),
    now = m.intake(on)
  return (
    <>
      <Goal now={{ harm: now.harm, refused: now.refused, used: on.length }} />
      <Picks
        label="What does the shop do with a file?"
        items={m.checks}
        on={on}
        flip={(k) => set(flip(on, k))}
      />
      <Grid
        label="Seven files arrive"
        head={['The name it brings', 'Size', 'What happens']}
        rows={now.list.map((f, i) => ({
          key: String(i),
          cells: [
            <code key="c">{f.name}</code>,
            f.mb > 999 ? '9 GB' : f.mb + ' MB',
            f.harm ||
              (f.stop
                ? 'refused: ' + f.stop
                : 'kept' +
                  (on.includes('name')
                    ? ' as ' + ['7f3a', 'b21c', '90de', '4ac8', 'e0f1', '66b9', 'd3a7'][i]
                    : '')),
          ],
          hue: f.harm ? 'bad' : f.stop ? 'cool' : 'good',
        }))}
      />
      <Say>
        <b>
          {now.harm
            ? `${plural(now.harm, 'file')} did damage.`
            : 'All harmless pictures are kept, and nothing else gets anywhere.'}
        </b>{' '}
        {now.harm
          ? ''
          : on.length === 3
            ? 'Three rules, and none of them believes what the sender says.'
            : 'It works with fewer rules, too. But one more wall doesn’t hurt.'}
      </Say>
    </>
  )
}

// ——— A diary nobody can rewrite
export function DiarySim({ set: _ }: { set: Sims['diary'] }) {
  const [lines, write] = useState<(string | null)[]>([...m.entries]),
    [chained, link] = useState(false),
    [copied, copy] = useState(false),
    [redone, redo] = useState(false),
    first = m.chain(m.entries),
    seals = redone ? m.chain(lines) : first,
    found = chained ? m.inspect(lines, seals, copied ? first.at(-1)! : null) : null,
    changed = lines.some((l, i) => l !== m.entries[i])
  const back = () => {
    write([...m.entries])
    redo(false)
  }
  return (
    <>
      <Goal now={{ changed: +changed, redone: +redone, found: +!!found }} />
      <Row>
        <Toggle on={chained} set={link}>
          Seal each line together with the one before
        </Toggle>
        <Toggle on={copied} set={copy}>
          Send the last seal to someone else, daily
        </Toggle>
      </Row>
      <Grid
        label="The diary"
        head={chained ? ['Line', 'What happened', 'Seal'] : ['Line', 'What happened']}
        rows={lines.map((l, i) => ({
          key: String(i),
          cells: [
            String(i + 1),
            l ?? '',
            ...(chained ? [<code key="s">{l === null ? '' : seals[i]}</code>] : []),
          ],
          hue: found?.at === i ? 'bad' : undefined,
        }))}
      />
      <Head>You’re Lou, and you’d like line 3 to look different</Head>
      <Row>
        <Do
          run={() => write(lines.map((l, i) => (i === 2 ? 'Lou refunds $9 to a customer' : l)))}
          off={lines[2] !== m.entries[2]}
        >
          <PencilLine /> Change line 3
        </Do>
        <Do run={() => write(lines.map((l, i) => (i === 2 ? null : l)))} off={lines[2] !== m.entries[2]}>
          <Scissors /> Cut it out
        </Do>
        <Do run={() => redo(true)} off={!chained || !changed || redone}>
          Seal everything again
        </Do>
        <Do run={back} off={!changed}>
          <Undo2 /> Start over
        </Do>
      </Row>
      <Say>
        <b>
          {!changed
            ? 'Line 3 says that Lou took $900.'
            : !chained
              ? 'Nobody will ever know. The diary looks perfect.'
              : found?.by === 'seal'
                ? `The inspector stops at line ${found.at + 1}. This seal doesn’t fit the text before it.`
                : found
                  ? 'All seals fit together. But the last one isn’t the one that was sent away yesterday.'
                  : 'All seals fit again, because whoever owns the diary can seal it again.'}
        </b>
      </Say>
    </>
  )
}

// ——— The school portal
export function PortalSim({ set: _ }: { set: Sims['portal'] }) {
  const all = m.folks.map(() => m.things.map(() => true)),
    [cells, set] = useState(all),
    [own, only] = useState(false),
    [log, keep] = useState(false),
    now = m.portal(cells, own, log)
  return (
    <>
      <Goal now={{ missing: now.missing, leaks: now.leaks, danger: now.danger, log: +log }} />
      <Matrix
        label="Tap to give or take away a right"
        rows={m.folks.map((f) => f.name)}
        cols={[...m.things]}
        cell={(i, j) => {
          const need = m.folks[i].needs[j],
            on = cells[i][j]
          return {
            on,
            hue: need ? (on ? 'good' : 'bad') : i === 4 && j >= 2 ? 'bad' : 'warm',
            say: need
              ? on
                ? 'needed'
                : 'missing'
              : on
                ? i === 4 && j >= 2
                  ? 'dangerous'
                  : 'not needed'
                : '',
          }
        }}
        tap={(i, j) => set(swap(cells, i, j))}
      />
      <Row>
        <Toggle on={own} set={only}>
          Only for their own child or class
        </Toggle>
        <Toggle on={log} set={keep}>
          Write down who looked at what
        </Toggle>
        <Reset run={() => (set(all), only(false), keep(false))} />
      </Row>
      <Stats
        items={[
          ['Can’t do their work', n0(now.missing)],
          ['See too much', n0(now.leaks)],
          ['Dangerous', n0(now.danger)],
        ]}
      />
      <Say>
        <b>
          {now.danger
            ? 'The relative without contact can find out where the child lives, or when it leaves school.'
            : !own
              ? 'The table looks right. But each parent can still see everybody’s child, because nobody asks whose it is.'
              : now.missing
                ? 'Somebody can’t get what they need.'
                : now.leaks
                  ? 'Nobody’s in danger. Somebody still sees too much.'
                  : 'Everyone sees what’s theirs.'}
        </b>{' '}
        {log && !now.danger && !now.leaks ? 'And if somebody is curious anyway, it’ll show.' : ''}
      </Say>
    </>
  )
}
