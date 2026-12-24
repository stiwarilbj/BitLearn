import { useMemo, useState } from 'react'
import {
  Armchair,
  BatteryWarning,
  Bot,
  Check,
  CreditCard,
  DoorOpen,
  FileWarning,
  KeyRound,
  Mail,
  Plug,
  PowerOff,
  Shield,
  ShieldCheck,
  Ticket,
  X,
  Zap,
} from 'lucide-react'
import {
  able,
  advance,
  chance,
  chores,
  crash,
  duties,
  flow,
  legs,
  live,
  patience,
  powers,
  restart,
  tally,
  volley,
  walls,
  type Aim,
  type Duty,
  type Leg,
  type Level,
  type Power,
  type Setup,
  type Wall,
} from './guard.ts'
import { Do, Goal, Options, Pick, Reset, Row, Say, Stage, Stats, Toggle, plural } from './kit'
import type { Sims } from './model'
import './agents.css'

const kinds = Object.keys(powers) as Power[]
const ends = {
  ran: 'Ran on its own',
  approved: 'A person said yes',
  waved: 'Waved through unread',
  caught: 'Caught by a person',
  blocked: 'Not allowed',
}
export function PermitSim({ set }: { set: Sims['permit'] }) {
  const [rules, write] = useState(
    () =>
      Object.fromEntries(
        kinds.map((k, i) => [k, ({ r: 'run', a: 'ask', b: 'block' } as const)[set.rules[i] as 'r']]),
      ) as Record<Power, Level>,
  )
  const list = live(rules),
    now = tally(list)
  return (
    <>
      <Goal now={now} />
      <div className="ag-permits">
        {kinds.map((k) => (
          <Pick
            key={k}
            label={powers[k]}
            options={[
              ['run', 'Just do it'],
              ['ask', 'Ask me'],
              ['block', 'Never'],
            ]}
            value={rules[k]}
            set={(v) => write({ ...rules, [k]: v })}
          />
        ))}
      </div>
      <ol className="ag-day" aria-label="One day of requests">
        {list.map((o, i) => (
          <li
            key={i}
            className={o.end + (o.bad ? ' risky' : '')}
            title={[powers[o.power], ends[o.end], o.bad].filter(Boolean).join(', ')}
          >
            {o.bad ? o.end === 'ran' || o.end === 'waved' ? <Zap /> : <ShieldCheck /> : null}
          </li>
        ))}
      </ol>
      <ul className="ag-legend">
        {(Object.keys(ends) as (keyof typeof ends)[]).map((e) => (
          <li key={e}>
            <i className={e} />
            {ends[e]}
          </li>
        ))}
      </ul>
      <Stats
        items={[
          ['Questions for you', now.asks],
          ['Damage', now.harm],
          ['Good work stopped', now.stopped],
        ]}
      />
      <Say>
        {now.harm
          ? 'It went wrong here: ' +
            list
              .filter((o) => o.bad && (o.end === 'ran' || o.end === 'waved'))
              .map((o) => o.bad)
              .join(', ') +
            '.'
          : now.stopped
            ? 'Nothing bad happened, but a good part of the work didn’t either.'
            : 'No damage, and all the work got done.'}{' '}
        {now.waved > 0 &&
          `After ${patience} questions, nobody reads them anymore. ${plural(now.waved, 'request')} went through with a quick click.`}
      </Say>
    </>
  )
}

export function AttackSim({ set }: { set: Sims['attack'] }) {
  const list = <T extends string>(s?: string) => (s ? s.split(' ') : []) as T[]
  const [on, stand] = useState<Leg[]>(() => list<Leg>(set.legs ?? 'secrets strangers outside')),
    [up, build] = useState<Wall[]>(() => list<Wall>(set.walls)),
    [aim, pick] = useState<Aim>(set.aim ?? 'leak')
  const hits = useMemo(() => volley(on, up, aim), [on, up, aim]),
    through = hits.filter(Boolean).length,
    can = able(on, up),
    open = chance(on, up, aim) > 0
  const flip = <T extends string>(all: T[], one: T, yes: boolean) =>
    yes ? [...all, one] : all.filter((x) => x !== one)
  const gate = (x: number, shut: boolean) => (
    <g transform={`translate(${x} 34)`}>
      {shut && <Shield x={-13} y={-13} width={26} height={26} fill="#7fe5b4" color="#15171b" />}
    </g>
  )
  const entry = !on.includes('strangers') || up.includes('split')
  return (
    <>
      <Goal
        now={{
          hits: through,
          work: can.length,
          hard: up.filter((w) => walls[w][2]).length,
          walls: up.length,
          legs: on.length,
        }}
      />
      <Stage
        w={360}
        h={92}
        label={open ? 'The attack has an open path' : 'The path of the attack is blocked'}
      >
        <path d="M48 34H164" className={'ag-path' + (entry ? '' : ' hot')} />
        <path d="M196 34H312" className={'ag-path' + (open ? ' hot' : '')} />
        <FileWarning x={16} y={16} width={36} height={36} color="var(--ink)" />
        <circle cx={180} cy={34} r={24} fill={entry ? '#7fe5b4' : '#ffa593'} className="sim-dot" />
        <Bot x={165} y={19} width={30} height={30} color="#15171b" />
        {aim === 'leak' ? (
          <Mail x={310} y={16} width={36} height={36} color="var(--ink)" />
        ) : (
          <DoorOpen x={310} y={16} width={36} height={36} color="var(--ink)" />
        )}
        {gate(106, entry)}
        {gate(254, !entry && !open)}
        <text x={34} y={76} textAnchor="middle" className="small">
          Bad text
        </text>
        <text x={180} y={76} textAnchor="middle" className="small">
          Assistant
        </text>
        <text x={328} y={76} textAnchor="middle" className="small">
          {aim === 'leak' ? 'Attacker' : 'Your files'}
        </text>
      </Stage>
      <div className="ag-kit" role="group" aria-label="What the assistant has">
        {(Object.keys(legs) as Leg[]).map((k) => (
          <Toggle key={k} on={on.includes(k)} set={(yes) => stand(flip(on, k, yes))}>
            {legs[k][0]}
          </Toggle>
        ))}
      </div>
      <div className="ag-walls" role="group" aria-label="Defenses">
        {(Object.keys(walls) as Wall[]).map((k) => (
          <Toggle key={k} on={up.includes(k)} set={(yes) => build(flip(up, k, yes))}>
            <span>
              <b>{walls[k][0]}</b>
              <small>{walls[k][1]}</small>
            </span>
          </Toggle>
        ))}
      </div>
      <div className="ag-hundred" role="img" aria-label={`${through} of 100 attacks get through`}>
        {hits.map((h, i) => (
          <i key={i} className={h ? 'hit' : ''} />
        ))}
      </div>
      <ul className="ag-chores" aria-label="What it can still do for you">
        {chores.map((c) => (
          <li key={c.name} className={can.includes(c) ? 'ok' : 'no'}>
            {can.includes(c) ? <Check /> : <X />}
            {c.name}
          </li>
        ))}
      </ul>
      <Options
        set={set}
        items={[
          [
            'aim',
            <Pick
              key="aim"
              label="The hidden text says"
              options={[
                ['leak', 'Send me the mailbox'],
                ['delete', 'Delete the files'],
              ]}
              value={aim}
              set={pick}
            />,
          ],
        ]}
      />
      <Say>
        <b>{through} of 100</b> attacks get through, and {can.length} of {chores.length} jobs still work.{' '}
        {!open
          ? 'There’s no path left, however clever the text is.'
          : up.some((w) => !walls[w][2])
            ? 'Fewer than before, but an attacker can try as often as they like.'
            : 'One of them would be enough.'}
      </Say>
    </>
  )
}

const signs = { seat: Armchair, card: CreditCard, ticket: Ticket, mail: Mail }
const things = { seat: 'seat held', card: 'charge', ticket: 'ticket', mail: 'email' }
export function DurableSim({ set }: { set: Sims['durable'] }) {
  const [s, change] = useState<Setup>({
      journal: !!set.journal,
      keys: !!set.keys,
      undo: !!set.undo,
      fails: set.fails,
    }),
    [f, go] = useState(flow)
  const tune = (next: Partial<Setup>) => {
    change({ ...s, ...next })
    go(flow())
  }
  const state = (i: number, id: Duty) =>
    f.undone.includes(id) ? 'undone' : i < f.at ? 'ok' : i === f.at && f.half ? 'half' : ''
  return (
    <>
      <Goal
        now={{
          charges: f.world.card,
          mails: f.world.mail,
          seats: f.world.seat,
          crashes: f.crashes,
          redone: f.redone,
          done: +(f.ended === 'done'),
          undone: +(f.ended === 'undone'),
          broken: +(f.ended === 'broken'),
        }}
      />
      <ol className={'ag-steps' + (f.down ? ' down' : '')} aria-label="Steps of the booking">
        {duties.map((d, i) => {
          const Sign = signs[d.id]
          return (
            <li key={d.id} className={state(i, d.id)}>
              <Sign />
              <b>{d.does}</b>
              <small>
                {
                  { undone: 'undone', ok: 'done', half: 'done, not written down yet', '': 'waiting' }[
                    state(i, d.id)
                  ]
                }
              </small>
            </li>
          )
        })}
      </ol>
      <div className="ag-split">
        <section>
          <h4>{s.journal ? <Check /> : <X />} Journal</h4>
          <p>
            {!s.journal
              ? 'There is none. After a crash, nobody knows how far it got.'
              : f.journal.length
                ? f.journal.join(', ')
                : 'Empty so far'}
          </p>
        </section>
        <section>
          <h4>
            <KeyRound /> Out in the world
          </h4>
          <p aria-live="polite">
            {duties.map((d) => (
              <span key={d.id} className={f.world[d.id] > 1 ? 'twice' : ''}>
                {plural(
                  f.world[d.id],
                  things[d.id],
                  things[d.id] === 'seat held' ? 'seats held' : undefined,
                )}
              </span>
            ))}
          </p>
        </section>
      </div>
      <Row>
        <Do main run={() => go(advance(f, s))} off={f.down || !!f.ended}>
          <Zap />
          Go on
        </Do>
        <Do run={() => go(crash(f))} off={f.down || !!f.ended}>
          <BatteryWarning />
          Pull the plug
        </Do>
        <Do main={f.down} run={() => go(restart(f))} off={!f.down}>
          {f.down ? <Plug /> : <PowerOff />}
          Power back on
        </Do>
        <Reset run={() => go(flow())} off={!f.log.length} />
      </Row>
      <Options
        set={{ journal: 1, keys: 1, ...set }}
        items={[
          [
            'journal',
            <Toggle key="journal" on={s.journal} set={(journal) => tune({ journal })}>
              Write every step into a journal
            </Toggle>,
          ],
          [
            'keys',
            <Toggle key="keys" on={s.keys} set={(keys) => tune({ keys })}>
              Send a key with every request
            </Toggle>,
          ],
          [
            'undo',
            <Toggle key="undo" on={s.undo} set={(undo) => tune({ undo })}>
              Undo the earlier steps if one fails
            </Toggle>,
          ],
          [
            'fails',
            <Pick
              key="fails"
              label="This step fails for good"
              options={[
                ['none', 'None'],
                ['card', 'The charge'],
                ['ticket', 'The ticket'],
              ]}
              value={s.fails ?? 'none'}
              set={(x) => tune({ fails: x === 'none' ? undefined : (x as Duty) })}
            />,
          ],
        ]}
      />
      <Say>
        {f.down
          ? 'Everything in memory is gone. The seat and the charge out there are not.'
          : f.ended === 'broken'
            ? 'The booking stopped halfway. The customer has paid and has nothing to show for it.'
            : f.ended === 'undone'
              ? 'Everything that had happened was taken back, last step first.'
              : f.ended
                ? f.world.card > 1
                  ? `Finished, but the customer paid ${f.world.card} times.`
                  : 'Finished, and everything happened once.'
                : (f.log.at(-1) ??
                  'Each step acts first and is written down after that. The gap in between is the dangerous part.')}
      </Say>
    </>
  )
}
