import { useState } from 'react'
import {
  BookOpen,
  Check,
  Globe,
  House,
  Laptop,
  Mail,
  Search,
  Server,
  ShieldAlert,
  Store,
  X,
} from 'lucide-react'
import {
  Do,
  Goal,
  Hit,
  Pick,
  range,
  Reset,
  Row,
  Say,
  Slide,
  Stage,
  Stats,
  Toggle,
  useClock,
} from './kit'
import { Browser, curve, place, Trouble, World } from './Nets'
import { Lines, Paper, Prompt } from './Terminal'
import { session } from './shells'
import {
  answers,
  broken,
  centers,
  cures,
  faults,
  find,
  ground,
  lives,
  long,
  move,
  oldShare,
  owner,
  perHour,
  pieces,
  read,
  rows,
  sites,
  switchAt,
  testers,
  watchers,
  type Ask,
  type Cure,
  type Fault,
  type Memo,
  type Guide,
  type RowName,
  type Zone,
} from './names'
import type { Sims } from './model'
import type { City } from '../read/world'

const partSay: Record<string, [string, string]> = {
  scheme: ['How to talk', 'https means: speak HTTP, and lock it.'],
  host: ['Which machine', 'The only part that name servers get to see.'],
  port: ['Which door', 'Usually left out. For https, it’s 443.'],
  path: ['Which page', 'Sent to the machine, inside the lock.'],
  query: ['With which wishes', 'Pairs of names and values, sent along with the path.'],
  hash: ['Where on the page', 'It never leaves the browser.'],
}
const paintHex = { blue: '#9fc3ff', red: '#ffa593', green: '#7fe5b4' } as Record<string, string>
export function UrlSim({ set }: { set: Sims['url'] }) {
  const first = set.start ?? 'https://shop.example/lamps?color=red#prices'
  const [text, type] = useState(first),
    [at, look] = useState('host')
  const all = pieces(text),
    r = read(text),
    part = all.find(([k]) => k === at) ?? all.find(([k]) => k === 'host')
  return (
    <>
      <Goal
        now={{
          blue: +(r?.color === 'blue'),
          reviews: +(r?.jump === 'reviews'),
          shop: +!!r?.known,
          found: r?.page ? r.list.length : 0,
        }}
      />
      <Prompt label="Address" value={text} set={type} sign="→" />
      <div className="nt-pieces" role="group" aria-label="Parts of the address">
        {all.map(([k, t], i) =>
          k ? (
            <button key={i} className={k} aria-pressed={part?.[0] === k} onClick={() => look(k)}>
              <code>{t}</code>
            </button>
          ) : (
            <code key={i}>{t}</code>
          ),
        )}
      </div>
      <Say>
        {part ? (
          <>
            <b>{partSay[part[0]][0]}.</b> {partSay[part[0]][1]}
          </>
        ) : (
          'A full address starts with https:// and a name.'
        )}
      </Say>
      <div className="nt-hears">
        <p>
          <BookOpen aria-hidden />
          <b>A name server hears</b>
          <code>{r?.host || '…'}</code>
        </p>
        <p>
          <Server aria-hidden />
          <b>The shop hears</b>
          <code>{r ? 'GET ' + r.sent : '…'}</code>
        </p>
        <p>
          <House aria-hidden />
          <b>Stays in the browser</b>
          <code>{r?.hash || 'nothing'}</code>
        </p>
      </div>
      <Browser address={r ? r.host + r.sent : text} lock={r?.scheme === 'https:' ? 'shut' : 'open'}>
        {!r ? (
          <Trouble>That’s not a full address</Trouble>
        ) : !r.known ? (
          <Trouble more={r.host}>Can’t find the server</Trouble>
        ) : !r.page ? (
          <Trouble more={'The shop has no page called ' + r.path}>404 Not found</Trouble>
        ) : (
          <div className="nt-goods">
            <p>
              {['prices', 'reviews', 'shipping'].map((s) => (
                <span key={s} className={r.jump === s ? 'on' : undefined}>
                  {s}
                </span>
              ))}
            </p>
            {r.jump === 'reviews' ? (
              <small>★★★★☆ “Bright, and it doesn’t wobble.”</small>
            ) : r.jump === 'shipping' ? (
              <small>Two days, free from $40 on</small>
            ) : null}
            <div>
              {r.list.map((g) => (
                <i key={g.name} style={{ background: paintHex[g.color] }}>
                  {g.name}
                  <b>${g.price}</b>
                </i>
              ))}
              {!r.list.length && <small>Nothing fits these wishes.</small>}
            </div>
          </div>
        )}
      </Browser>
      <Row>
        <Reset run={() => type(first)} off={text === first} />
      </Row>
    </>
  )
}

const servers = { root: 'Root', zone: '.example', shop: 'ns1' }
const slots = { root: 34, zone: 104, shop: 174 }
export function ResolveSim({ set }: { set: Sims['resolve'] }) {
  const [name, choose] = useState(set.name ?? 'shop.example'),
    [now, wait] = useState(0),
    [memos, keep] = useState<Memo[]>([]),
    [asks, ask] = useState<Ask[]>(),
    [at, go] = useState(-1),
    [ms, spend] = useState(0),
    [lookups, count] = useState(0)
  const live = memos.filter((m) => m.until > now)
  const [on, turn] = useClock(() => {
    go(at + 1)
    if (!asks || at + 1 >= asks.length) return false
  }, 900)
  const done = !!asks && at >= asks.length
  const start = () => {
    const r = find(name, memos, now)
    ask(r.asks)
    keep(r.memos)
    spend(r.ms)
    count(lookups + 1)
    go(0)
    turn(r.asks.length > 0)
  }
  const later = (s: number) => {
    wait(now + s)
    ask(undefined)
    go(-1)
  }
  const step = asks?.[at],
    end = name.split('.').at(-1)!
  return (
    <>
      <Goal
        now={{
          out: done ? asks!.length : 99,
          lookups,
          ms: done ? ms : 999,
          name: Object.keys(sites).indexOf(name),
        }}
      />
      <Stage
        h={210}
        label="You ask a resolver, which asks the root, the servers of the ending, and the shop’s own"
      >
        <path className="nt-line" d="M42 104H152M152 104L330 34M152 104H330M152 104L330 174" />
        {step && (
          <path key={at} className="nt-run" pathLength="1" d={`M152 104L330 ${slots[step.to]}`} />
        )}
        <circle className="nt-node" cx="42" cy="104" r="24" />
        <Laptop x="29" y="91" width="26" height="26" color="#15171b" />
        <text x="42" y="146" textAnchor="middle" children="You" />
        <circle className={'nt-node' + (asks && !step ? ' lit' : '')} cx="152" cy="104" r="28" />
        <Search x="138" y="90" width="28" height="28" color="#15171b" />
        <text x="152" y="150" textAnchor="middle" children="Resolver" />
        {(['root', 'zone', 'shop'] as const).map((k) => {
          const Face = k === 'root' ? Globe : k === 'zone' ? BookOpen : Store
          return (
            <g key={k} transform={`translate(330 ${slots[k]})`}>
              <circle className={'nt-node' + (step?.to === k ? ' lit' : '')} r="22" />
              <Face x="-12" y="-12" width="24" height="24" color="#15171b" />
              <text className="small" x="30" y="4" children={k === 'zone' ? '.' + end : servers[k]} />
            </g>
          )
        })}
        {asks && !step && (
          <text className="halo" x="98" y="82" textAnchor="middle">
            {sites[name]}
          </text>
        )}
      </Stage>
      <Say>
        {step ? (
          <>
            “Where is {step.name}?” <b>“{step.answer}.”</b>
          </>
        ) : asks ? (
          asks.length ? (
            <>
              <b>{sites[name]}</b>, after{' '}
              {asks.length === 1 ? 'one question' : asks.length + ' questions'} and {ms} ms. The resolver
              keeps every answer for a while.
            </>
          ) : (
            <>
              <b>{sites[name]}</b>, straight from memory. No question had to leave the resolver.
            </>
          )
        ) : (
          'Pick a name and ask for its number.'
        )}
      </Say>
      <Pick
        label="Where is"
        options={Object.keys(sites).map((s) => [s, s] as const)}
        value={name}
        set={(n) => {
          choose(n)
          ask(undefined)
          go(-1)
          turn(false)
        }}
      />
      <Row>
        <Do main run={start} off={on}>
          Ask
        </Do>
        <Do run={() => later(600)} off={on}>
          Ten minutes later
        </Do>
        <Do run={() => later(90000)} off={on}>
          A day later
        </Do>
        <Reset
          run={() => {
            keep([])
            wait(0)
            ask(undefined)
            go(-1)
            count(0)
          }}
          off={!memos.length || on}
        />
      </Row>
      <div className="nt-notebook">
        <b>What the resolver remembers</b>
        {live.map((m) => (
          <p key={m.key}>
            <span>{m.key}</span>
            <em>{long((m.until - now) / 60)} left</em>
          </p>
        ))}
        {!live.length && <small>Nothing yet. It has to start at the very top.</small>}
      </div>
    </>
  )
}

export function StaleSim({ set }: { set: Sims['stale'] }) {
  const [life, choose] = useState(lives.indexOf(set.ttl ?? 1440)),
    [t, go] = useState(0)
  const ttl = lives[life],
    turns = switchAt(ttl),
    last = Math.max(...turns),
    end = Math.ceil(last * 1.1)
  const [on, turn] = useClock(() => {
    const next = Math.min(end, t + end / 40)
    go(next)
    if (next >= end) return false
  }, 90)
  const right = turns.filter((x) => x <= t).length,
    asks = (watchers.length * 60) / ttl
  return (
    <>
      <Goal now={{ last, asks: perHour(ttl), ttl, right }} />
      <div className="nt-watch">
        {watchers.map((w, i) => {
          const fresh = turns[i] <= t
          return (
            <div key={w} className={fresh ? 'new' : 'old'}>
              <b>{w}</b>
              <code>{fresh ? '198.51.100.7' : '203.0.113.10'}</code>
              <i>
                <u style={{ width: fresh ? 0 : `${100 * (1 - t / turns[i])}%` }} />
              </i>
              <small>{fresh ? 'new number' : `old, for ${long(turns[i] - t)}`}</small>
            </div>
          )
        })}
      </div>
      <Say>
        {long(t)} after the change, <b>{right} of 8</b> name servers give out the new number.
        {right === 8 && ' Everybody has found the way.'}
      </Say>
      <Slide
        label="Since the change"
        value={Math.min(t, end)}
        max={end}
        step={end / 200}
        set={go}
        show={long(Math.min(t, end))}
      />
      <Slide
        label="Keep an answer for"
        value={life}
        max={lives.length - 1}
        set={(v) => {
          choose(v)
          go(0)
          turn(false)
        }}
        show={long(ttl)}
      />
      <Row>
        <Do
          main
          run={() => {
            if (t >= end) go(0)
            turn(!on)
          }}
        >
          {on ? 'Pause' : 'Change the number and wait'}
        </Do>
      </Row>
      <Stats
        items={[
          ['The last one follows after', long(last)],
          ['Questions an hour from these eight', asks < 1 ? 'fewer than 1' : Math.round(asks)],
        ]}
      />
    </>
  )
}

const rowNames: Record<RowName, [string, string]> = {
  root: ['shop.example', 'A'],
  www: ['www.shop.example', 'CNAME'],
  mail: ['shop.example', 'MX'],
  post: ['mail.shop.example', 'A'],
  proof: ['shop.example', 'TXT'],
}
export function RecordsSim({ set }: { set: Sims['records'] }) {
  const first: Zone = { ...broken, ...set.zone }
  const [zone, write] = useState<Zone>(first)
  const all = testers(zone),
    works = all.filter((x) => x.ok).length
  return (
    <>
      <Goal now={{ works }} />
      <div className="nt-zone">
        {(Object.keys(rows) as RowName[]).map((k) => {
          const [name, type] = rowNames[k]
          return (
            <label key={k}>
              <span>{name}</span>
              <b data-type={type}>{type}</b>
              <select
                aria-label={`${type} record of ${name}`}
                value={zone[k]}
                onChange={(e) => write({ ...zone, [k]: e.target.value })}
              >
                {rows[k].options.map((o) => (
                  <option key={o} value={o}>
                    {o || '(no record)'}
                  </option>
                ))}
              </select>
            </label>
          )
        })}
      </div>
      <div className="nt-tests">
        {all.map((x) => (
          <p key={x.who} className={x.ok ? 'ok' : 'bad'}>
            {x.ok ? <Check aria-hidden /> : <X aria-hidden />}
            <span>
              <b>{x.who}</b>
              {x.say}
            </span>
          </p>
        ))}
      </div>
      <Say>
        <b>{works} of 4</b> things work.
      </Say>
      <Row>
        <Reset
          run={() => write(first)}
          off={Object.keys(zone).every((k) => zone[k as RowName] === first[k as RowName])}
        />
      </Row>
    </>
  )
}

const hour = (h: number) => (h === 0 ? 'at the same moment' : h + (h === 1 ? ' hour' : ' hours'))
export function MovingSim({ set }: { set: Sims['moving'] }) {
  const [lead, plan] = useState(set.lead ?? 0),
    [keep, hold] = useState(set.keep ?? 0),
    [t, go] = useState(2)
  const m = { lead, keep },
    lost = move(m),
    share = oldShare(m, t)
  const x = (h: number) => 34 + ((h + 48) / 72) * 356,
    y = (s: number) => 118 - s * 86
  const line = range(145).map((i) => -48 + i * 0.5)
  const path = line.map((h) => `${x(h).toFixed(1)} ${y(oldShare(m, h)).toFixed(1)}`).join('L')
  const dead = line.filter((h) => h >= keep)
  return (
    <>
      <Goal now={{ lost, keep, lead }} />
      <Stage
        h={184}
        label={`Visitors who still go to the old server, from two days before the move to a day after it. ${lost} find a closed door.`}
      >
        <path className="nt-area" d={`M${x(-48)} ${y(0)}L${path}L${x(24)} ${y(0)}Z`} />
        {dead.length > 1 && (
          <path
            className="nt-area bad"
            d={`M${x(dead[0])} ${y(0)}L${dead.map((h) => `${x(h).toFixed(1)} ${y(oldShare(m, h)).toFixed(1)}`).join('L')}L${x(24)} ${y(0)}Z`}
          />
        )}
        <path className="nt-curve" d={'M' + path} />
        <path className="sim-axis" d={`M34 ${y(0)}H390M34 ${y(1)}V${y(0)}`} />
        <text className="small" x="30" y={y(1) + 4} textAnchor="end">
          all
        </text>
        <text className="small" x={x(-46)} y="22">
          still go to the old server
        </text>
        <path className="nt-now dashed" d={`M${x(0)} 14V166`} />
        <text className="small halo" x={x(0)} y="180" textAnchor="middle">
          the move
        </text>
        {lead > 0 && (
          <>
            <path className="nt-flag" d={`M${x(-lead)} ${y(1) - 8}V166`} />
            <text className="small halo" x={x(-lead)} y="180" textAnchor="middle">
              5 min
            </text>
          </>
        )}
        <rect className="nt-open" x={x(-48)} y="128" width={x(keep) - x(-48)} height="15" rx="5" />
        <text className="small nt-ink" x={x(-46)} y="139.5">
          old server is on
        </text>
        <rect className="nt-open new" x={x(-6)} y="148" width={x(24) - x(-6)} height="15" rx="5" />
        <text className="small nt-ink" x={x(3)} y="159.5">
          new server is on
        </text>
        <path className="nt-now" d={`M${x(t)} ${y(1) - 4}V${y(0)}`} />
      </Stage>
      <Say>
        {t < 0 ? (
          <>{-t} hours before the move, everybody goes to the old server. That’s how it should be.</>
        ) : (
          <>
            {t === 0 ? 'At the move' : hour(t) + ' after it'}, <b>{Math.round(share * 100)}%</b> still
            knock at the old door{t >= keep && share > 0.004 ? ', and nobody opens' : ''}.
          </>
        )}
      </Say>
      <Slide
        label="Cut the keeping time to 5 minutes"
        value={lead}
        max={48}
        step={1}
        set={plan}
        show={lead ? lead + ' h before' : 'never'}
      />
      <Slide
        label="Leave the old server on for"
        value={keep}
        max={24}
        step={1}
        set={hold}
        show={keep + ' h'}
      />
      <Slide
        label="Look at"
        value={t}
        min={-48}
        max={24}
        step={1}
        set={go}
        show={(t > 0 ? '+' : '') + t + ' h'}
      />
      <Stats
        items={[
          ['Visitors who found it closed', lost.toLocaleString('en-US')],
          ['The old server costs', keep ? hour(keep) + ' more' : 'nothing more'],
        ]}
      />
    </>
  )
}

export function AnswersSim({ set }: { set: Sims['answers'] }) {
  const [policy, choose] = useState<Guide>(set.policy ?? 'one'),
    [down, fail] = useState<City[]>((set.down as City[]) ?? []),
    [checks, watch] = useState(set.checks ?? false)
  const r = answers(policy, down, checks)
  const tone = ['#ffcf4a', '#7fe5b4', '#cbb5ff']
  return (
    <>
      <Goal now={{ failed: r.failed, ping: r.ping, down: down.length, checks: +checks }} />
      <World label="Nine cities, each with a line to the data center that it was sent to" live>
        {r.goes.map(({ from, to, ok }) => (
          <path
            key={from}
            className={'nt-sea' + (ok ? '' : ' gone')}
            style={ok ? { stroke: tone[centers.indexOf(to)] } : undefined}
            d={curve(place(from), place(to), 0.16)}
          />
        ))}
        {r.goes.map(({ from, ok }) => {
          const [x, y] = place(from)
          return (
            <circle key={from} className="nt-city" cx={x} cy={y} r="7" fill={ok ? '#fff' : '#e4572e'} />
          )
        })}
        {centers.map((c, i) => {
          const [x, y] = place(c),
            off = down.includes(c)
          return (
            <Hit
              key={c}
              label={`${off ? 'Start' : 'Stop'} the data center in ${c}`}
              on={off}
              at={`translate(${x} ${y})`}
              run={() => fail(off ? down.filter((d) => d !== c) : [...down, c])}
            >
              <rect
                className="nt-city"
                x="-14"
                y="-14"
                width="28"
                height="28"
                rx="7"
                fill={off ? '#aeb6c6' : tone[i]}
              />
              {off ? (
                <path className="nt-x" d="M-9-9L9 9M9-9L-9 9" />
              ) : (
                <Server x="-9" y="-9" width="18" height="18" color="#15171b" />
              )}
              <text className="nt-place" x={0} y={i === 1 ? -20 : 36} textAnchor="middle">
                {c}
              </text>
            </Hit>
          )
        })}
      </World>
      <Say>
        {r.failed ? (
          <>
            <b>{r.failed} of 9 cities</b> were sent to a data center that’s switched off.
          </>
        ) : (
          <>
            Everybody gets an answer, after <b>{r.ping} ms</b> on average.
          </>
        )}
      </Say>
      <Pick
        label="The name server answers with"
        options={[
          ['one', 'always the same one'],
          ['turns', 'each in turn'],
          ['near', 'the nearest one'],
        ]}
        value={policy}
        set={choose}
      />
      <Row>
        <Toggle on={checks} set={watch}>
          Check every 10 seconds who’s alive
        </Toggle>
        <Do run={() => fail(down.length ? [] : ['Frankfurt'])}>
          {down.length ? 'Start all of them' : 'Stop Frankfurt'}
        </Do>
      </Row>
    </>
  )
}

const tries = [
  ['mybank.example', 'The real one'],
  ['login.mybank.example', 'With a word in front'],
  ['mybank.example.help-desk.example', 'With a tail'],
  ['mybаnk.example', 'With a foreign letter'],
] as const
export function LookalikeSim({ set }: { set: Sims['lookalike'] }) {
  const [text, type] = useState(set.start ?? 'mybank.example')
  const o = owner(text),
    real = o?.owner === 'mybank.example'
  const cut = o && o.looks.length > 24 ? '…' + o.looks.slice(-23) : o?.looks
  const head = o && o.looks.length > 24 ? o.looks.slice(0, 23) + '…' : o?.looks
  return (
    <>
      <Goal
        now={{
          front: +!!o?.looks.startsWith('mybank.example'),
          foreign: +(!!o && !real),
          odd: o?.odd.length ?? 0,
          real: +!!real,
        }}
      />
      <Prompt label="Name" value={text} set={type} sign="https://" />
      <div className="nt-tries">
        {tries.map(([n, say]) => (
          <button key={n} aria-pressed={text === n} onClick={() => type(n)}>
            {say}
          </button>
        ))}
      </div>
      {o ? (
        <>
          <div className="nt-owner">
            <small>Somebody bought this part, and only this part</small>
            <p>
              {o.front && <span>{o.front}.</span>}
              <b className={real ? 'real' : 'other'}>{o.back}</b>
            </p>
            <em>
              {real
                ? 'It belongs to the bank. Whatever stands in front of it, the bank has set up.'
                : `It belongs to whoever registered ${o.owner}. The rest is decoration.`}
            </em>
          </div>
          <div className="nt-bars3">
            <p>
              <span>A list that cuts off the end</span>
              <code>{head}</code>
            </p>
            <p>
              <span>A phone that shows the end</span>
              <code>{cut}</code>
            </p>
            <p>
              <span>What the machine sees</span>
              <code>{o.host}</code>
            </p>
          </div>
          <Say>
            {o.odd.length ? (
              <>
                The letter <b>“{o.odd[0]}”</b> isn’t the one on your keyboard. Machines write such names
                with <code>xn--</code> in front.
              </>
            ) : real ? (
              'This one is fine. Now change something and watch the marked part.'
            ) : (
              <>
                Read from the right: <b>{o.owner}</b> comes first.
              </>
            )}
          </Say>
        </>
      ) : (
        <Say>A name has at least two parts with a dot in between.</Say>
      )}
    </>
  )
}

type Said = Parameters<typeof Paper>[0]['rows'][number]
const icons = { gone: Store, typo: BookOpen, stale: Mail, lock: ShieldAlert }
const help: Record<Fault, string[]> = {
  gone: ['dig +short lamp.example', 'whois lamp.example', 'curl https://lamp.example'],
  typo: ['dig +short www.book.example', 'dig +short book.example', 'whois book.example'],
  stale: ['dig tea.example', 'dig +short @ns1.names.example tea.example', 'curl https://tea.example'],
  lock: ['dig +short bike.example', 'curl https://bike.example', 'whois bike.example'],
}
const cureSay: Record<Cure, string> = {
  renew: 'Pay for another year',
  letter: 'Correct the www record',
  wait: 'Let the old answer expire',
  paper: 'Get a new certificate',
}
export function VanishedSim({ set }: { set: Sims['vanished'] }) {
  const [fixed, fix] = useState<Fault[]>([]),
    [who, look] = useState<Fault>(set.shop ?? 'gone'),
    [out, print] = useState<Said[]>([]),
    [text, type] = useState(''),
    [say, tell] = useState(''),
    [runs, count] = useState(0)
  const f = faults[who],
    ok = fixed.includes(who)
  const run = (line = text) => {
    if (!line.trim()) return
    const got: Said[] = [{ kind: 'ask', text: line }]
    for (const e of session(ground(fixed)).run(line))
      if ('out' in e && e.out) got.push({ kind: e.tone === 'bad' ? 'bad' : 'out', text: e.out })
    print([...out, ...got])
    type('')
    count(runs + 1)
  }
  return (
    <>
      <Goal now={{ open: fixed.length, runs }} />
      <div className="nt-shops" role="group" aria-label="Four shops">
        {(Object.keys(faults) as Fault[]).map((k) => {
          const Face = icons[k]
          return (
            <button
              key={k}
              aria-pressed={k === who}
              className={fixed.includes(k) ? 'ok' : undefined}
              onClick={() => {
                look(k)
                tell('')
              }}
            >
              <Face aria-hidden />
              {faults[k].shop}
              {fixed.includes(k) ? <Check aria-label="open" /> : <X aria-label="closed" />}
            </button>
          )
        })}
      </div>
      <Browser
        address={(who === 'typo' ? 'www.' : '') + f.shop}
        lock={ok ? 'shut' : who === 'lock' ? 'broken' : undefined}
      >
        {ok ? (
          <p className="nt-open-sign">{f.shop.split('.')[0]}s for everybody. We’re open!</p>
        ) : (
          <Trouble>{f.seen}</Trouble>
        )}
      </Browser>
      <div className="tm-desk nt-wide">
        <div className="tm-window">
          <header>
            <i />
            <i />
            <i />
            <span>your laptop</span>
          </header>
          <Paper
            rows={
              out.length
                ? out
                : [{ kind: 'out', text: 'Ask some questions before you repair anything.' }]
            }
          />
          <Prompt label="Command" value={text} set={type} run={() => run()} />
        </div>
      </div>
      <Lines list={help[who]} pick={run} />
      <Row>
        {(Object.keys(cures) as Cure[]).map((c) => (
          <Do
            key={c}
            off={ok}
            run={() => {
              if (cures[c] === who) {
                fix([...fixed, who])
                tell(f.why)
              } else tell(`Nothing changed for ${f.shop}. The trouble is somewhere else.`)
            }}
          >
            {cureSay[c]}
          </Do>
        ))}
      </Row>
      <Say>{say || `${fixed.length} of 4 shops are open.`}</Say>
    </>
  )
}
