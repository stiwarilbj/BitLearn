import { useState } from 'react'
import { Do, Goal, Pick, Reset, Row, Say, Slide, Stats, Toggle } from './kit'
import { flip, Log, Matrix, Picks } from './Rig'
import { Field, Tags, Times, Win } from './Frame'
import type { Sims } from './model'
import * as m from './strangers'

// ——— Signed out mid-sentence
const spell = (min: number) =>
  min < 60 ? min + ' minutes' : min / 60 + (min === 60 ? ' hour' : ' hours')
export function MidletterSim({ set: _ }: { set: Sims['midletter'] }) {
  const [step, last] = useState(3),
    [renew, prolong] = useState(false),
    [ask, stay] = useState(false),
    limit = m.limits[step],
    now = m.letter(limit, renew, ask)
  return (
    <>
      <Goal now={{ lost: now.lost, prompts: now.prompts, stranger: now.stranger }} />
      <Slide
        label="A sign-in lasts"
        value={step}
        set={last}
        max={m.limits.length - 1}
        show={spell(limit)}
      />
      <Row>
        <Toggle on={renew} set={prolong}>
          Every key counts as a sign of life
        </Toggle>
        <Toggle on={ask} set={stay}>
          If it has run out: ask in a small window, keep the letter
        </Toggle>
      </Row>
      <Times
        label="An hour at the library computer"
        end={60}
        unit="min"
        rows={[
          {
            name: 'Ada',
            spans: m.evening.writes.map(([from, to]) => ({ from, to, look: 'warm', say: 'writes' })),
          },
          {
            name: 'Signed in',
            spans: now.spans.map((s) => ({
              from: s.from,
              to: Math.min(60, s.to),
              look: 'good',
              say: 'yes',
            })),
          },
          {
            name: 'Next guest',
            spans: [{ from: m.evening.guest, to: 60, look: now.stranger ? 'bad' : 'dim' }],
          },
        ]}
        marks={[
          { at: m.evening.send, say: 'Ada presses Send' },
          { at: m.evening.leaves, say: 'Ada leaves and forgets to sign out' },
        ]}
      />
      <Win address="table.example/letters/new" label="What Ada sees after pressing Send">
        {now.lost ? (
          <>
            <h4>Please sign in</h4>
            <p>Your session has expired.</p>
            <p>
              <i>(No letter anywhere)</i>
            </p>
          </>
        ) : now.prompts ? (
          <>
            <h4>Is it still you?</h4>
            <p>Your password, please. Your letter is still here.</p>
          </>
        ) : (
          <>
            <h4>Sent</h4>
            <p>1,200 words are on their way to Saturday.</p>
          </>
        )}
      </Win>
      <Stats
        items={[
          ['Words lost', now.lost.toLocaleString('en-US')],
          ['Asked again', now.prompts],
          ['The next guest is Ada', now.stranger ? 'yes' : 'no'],
        ]}
      />
      <Say>
        <b>
          {now.lost
            ? 'For the server, Ada had been gone for a long time. It never saw anybody typing.'
            : now.stranger
              ? 'The letter is safe. And whoever sits down next can write letters in Ada’s name.'
              : now.prompts
                ? 'A little annoying, and nothing’s lost.'
                : 'Short enough for a forgotten computer, and Ada hasn’t noticed a thing.'}
        </b>
      </Say>
    </>
  )
}

// ——— Somebody else's form
export function KittenSim({ set: _ }: { set: Sims['kitten'] }) {
  const [cookie, bake] = useState<m.Cookie>('none'),
    [token, number] = useState(false),
    [links, order] = useState(true),
    [at, look] = useState(2),
    now = m.callers(cookie, token, links),
    c = now.list[at]
  return (
    <>
      <Goal now={{ orders: now.orders, works: now.works }} />
      <Pick
        label="The browser sends the sign-in cookie along"
        options={m.cookies}
        value={cookie}
        set={bake}
      />
      <Row>
        <Toggle on={token} set={number}>
          Our forms carry a secret number
        </Toggle>
        <Toggle on={links} set={order}>
          A plain link can place an order
        </Toggle>
      </Row>
      <div className="wb-calls" role="group" aria-label="Five ways to reach the server">
        {now.list.map((x, i) => (
          <button
            key={x.key}
            aria-pressed={i === at}
            className={x.fine ? 'good' : 'bad'}
            onClick={() => look(i)}
          >
            <small>{x.from}</small>
            {x.name}
          </button>
        ))}
      </div>
      <Tags
        label="What arrives at the server"
        items={[
          [c.post ? 'POST /order' : c.key === 'mail' ? 'GET /saturday' : 'GET /order', 'dim'],
          [c.sent ? 'with your cookie' : 'no cookie', c.sent ? 'warm' : 'cool'],
          ...(c.post && token
            ? [
                [
                  c.key === 'own' ? 'secret number: right' : 'secret number: missing',
                  c.key === 'own' ? 'good' : 'bad',
                ] as const,
              ]
            : []),
        ]}
      />
      <Say>
        <b>
          {c.key === 'mail'
            ? c.through
              ? 'You arrive, and you’re signed in as always.'
              : 'You arrive as a stranger and have to sign in again. Too strict for a link from a friend.'
            : c.key === 'own'
              ? 'That was you. The order goes through.'
              : c.through
                ? 'The server sees your cookie and thinks it’s you. A pie is on its way, and you were looking at kittens.'
                : c.sent
                  ? 'The cookie comes along, and it isn’t enough. Nothing’s ordered.'
                  : 'Without the cookie, it’s a stranger asking. Nothing’s ordered.'}
        </b>
      </Say>
      <Stats
        items={[
          ['Orders you didn’t place', now.orders],
          ['Your own ways that work', now.works + ' of 2'],
        ]}
      />
    </>
  )
}

// ——— One comment, four places
export function FourplacesSim({ set: _ }: { set: Sims['fourplaces'] }) {
  const [plan, choose] = useState<Record<m.SpotKey, m.Packing>>({
      text: 'raw',
      attribute: 'raw',
      link: 'raw',
      script: 'raw',
    }),
    [comment, write] = useState(m.comments[1]),
    now = m.harvest(plan),
    says = { good: 'text', odd: 'odd', bad: 'breaks out' },
    hue = { good: 'good', odd: 'warm', bad: 'bad' } as const
  return (
    <>
      <Goal now={{ bad: now.bad, odd: now.odd }} />
      <Field label="A comment" value={comment} set={(s) => write(s.slice(0, 80))} />
      <Pick
        label="Or one of these"
        options={['pie', '<3 and quotes', 'headline', 'address', 'program'].map(
          (n, i) => [i, n] as const,
        )}
        value={m.comments.indexOf(comment)}
        set={(i) => write(m.comments[i])}
      />
      <ul className="wb-places" aria-label="The comment in four places">
        {m.spots.map((s) => {
          const land = m.lands(s.key, plan[s.key], comment)
          return (
            <li key={s.key} className={land}>
              <label>
                <b>{s.name}</b>
                <select
                  aria-label={s.name}
                  value={plan[s.key]}
                  onChange={(e) => choose({ ...plan, [s.key]: e.target.value as m.Packing })}
                >
                  {m.packings.map((p) => (
                    <option key={p.key} value={p.key}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>
              <pre>{m.written(s.key, plan[s.key], comment)}</pre>
              <small>
                {land === 'good'
                  ? 'It stays a text'
                  : land === 'odd'
                    ? 'Harmless, but people see gibberish or nothing'
                    : 'A part of it isn’t text anymore'}
              </small>
            </li>
          )
        })}
      </ul>
      <Matrix
        label="All five comments in all four places"
        rows={m.spots.map((s) => s.name)}
        cols={['pie', '<3', 'head', 'addr', 'prog']}
        cell={(i, j) => ({
          on: true,
          hue: hue[now.cells[i][j]],
          say: now.cells[i][j] === 'good' ? '✓' : now.cells[i][j] === 'odd' ? '~' : '✗',
        })}
      />
      <Say>
        <b>
          {now.bad
            ? `In ${now.bad} of 20 cases, the comment ${says.bad}: it becomes a piece of the page.`
            : now.odd
              ? 'Nothing breaks out. But some of it was packed for a different place, and it reads oddly.'
              : 'Four places, four ways of packing. The comment can say what it likes.'}
        </b>
      </Say>
    </>
  )
}

// ——— Guests with a script tag
export function HouseguestSim({ set: _ }: { set: Sims['houseguest'] }) {
  const [way, invite] = useState<m.Way>('script'),
    [on, set] = useState<m.Shield[]>([]),
    now = m.guest(way, on)
  return (
    <>
      <Goal now={{ map: now.map, reach: now.reach }} />
      <Pick label="The map sits" options={m.ways} value={way} set={invite} />
      <Picks label="House rules" items={m.shields} on={on} flip={(k) => set(flip(on, k))} />
      <Win address="table.example/saturday" label="Your page, with a guest in it">
        <h4>Saturday at eight</h4>
        <Tags
          label="Things in your page"
          items={[
            ['Password: ••••', now.can[1] ? 'bad' : ''],
            ['session cookie', now.can[2] ? 'bad' : ''],
            ['guest list', now.can[1] ? 'bad' : ''],
          ]}
        />
        <div className={'wb-guest ' + way}>
          <b>Map</b>
          {now.can[0] ? (
            <svg viewBox="0 0 220 60" width="100%" height="60" role="img" aria-label="A small map">
              <path
                d="M0 40L70 28L130 44L220 22M60 0L84 60M150 0L138 60"
                stroke="#8b93a3"
                strokeWidth={5}
                fill="none"
              />
              <circle cx={136} cy={40} r={8} fill="#e4572e" stroke="#15171b" strokeWidth={2} />
            </svg>
          ) : (
            <p>(An empty frame. The map isn’t allowed to run.)</p>
          )}
        </div>
      </Win>
      <Log
        label="Last night, somebody took over the maker of the map. What can it do now?"
        items={m.deeds.map((d, i) => ({
          at: now.can[i] ? 'can' : 'can’t',
          say: d,
          hue: i
            ? now.can[i]
              ? ('bad' as const)
              : ('good' as const)
            : now.can[0]
              ? ('good' as const)
              : ('bad' as const),
        }))}
      />
      <Say>
        <b>
          {!now.map
            ? 'Perfectly safe, and there’s no map.'
            : way === 'script'
              ? now.reach > 3
                ? 'It’s your page and its script, and the browser sees no difference. It may do everything you may.'
                : 'Better. But it can still read along and rewrite the page. The rules only close some of the doors.'
              : now.reach
                ? 'It has a room of its own now. Only the front door is still open: it can lead people away.'
                : 'It shows its map, and that’s all it gets to do.'}
        </b>
      </Say>
    </>
  )
}

// ——— Nothing is secret in the browser
export function DevtoolsSim({ set: _ }: { set: Sims['devtools'] }) {
  const [server, move] = useState<number[]>([]),
    [drawer, open] = useState(0),
    now = m.xray(server),
    here = now.here.filter((g) => g.drawer === drawer)
  return (
    <>
      <Goal now={{ leaks: now.leaks, missing: now.missing }} />
      <Win address="table.example/saturday" label="The page, as people see it">
        <h4>Saturday at eight</h4>
        <p>
          {server.includes(0) ? '(The dishes are missing)' : 'Pumpkin soup · Flatbread · Lentil salad'}
        </p>
        <p>{server.includes(5) ? 'Bright, although you prefer it dark' : 'You’re a guest'}</p>
      </Win>
      <Pick
        label="Press F12"
        options={m.drawers.map(
          (d, i) => [i, `${d} (${now.here.filter((g) => g.drawer === i).length})`] as const,
        )}
        value={drawer}
        set={open}
      />
      <ul className="wb-finds" aria-label={'In the drawer ' + m.drawers[drawer]}>
        {here.map((g) => (
          <li key={g.i} className={g.leak ? 'bad' : ''}>
            <pre>{g.shows}</pre>
            {g.leak && <small>{g.why}</small>}
            <Do run={() => move([...server, g.i])}>Leave it on the server: {g.name}</Do>
          </li>
        ))}
        {!here.length && <li>Nothing in here</li>}
      </ul>
      {server.length > 0 && (
        <>
          <p className="sim-note">Only on the server. Tap to send it to the browser again.</p>
          <Row>
            {server.map((i) => (
              <Do key={i} run={() => move(server.filter((x) => x !== i))}>
                {m.goods[i].name}
              </Do>
            ))}
          </Row>
        </>
      )}
      <Stats
        items={[
          ['Open to everybody', now.leaks],
          ['Missing on the page', now.missing],
        ]}
      />
      <Say>
        <b>
          {now.missing
            ? 'Not everything is a secret. The page needs what it’s supposed to show.'
            : now.leaks
              ? 'None of it is on the screen. Two keystrokes, and it’s all there.'
              : 'Whoever looks now finds what they can see anyway.'}
        </b>
      </Say>
    </>
  )
}

// ——— "I've paid," says the browser
export function PaidSim({ set: _ }: { set: Sims['paid'] }) {
  const [trust, believe] = useState<m.Trust>('browser'),
    [signed, seal] = useState(false),
    [once, count] = useState(false),
    [seen, serve] = useState(0),
    now = m.till(trust, signed, once),
    again =
      <T,>(set: (v: T) => void) =>
      (v: T) => {
        set(v)
        serve(0)
      }
  return (
    <>
      <Goal now={{ seen, wrong: seen < 5 ? 9 : now.wrong }} />
      <Pick
        label="There’s a ticket when"
        options={[
          ['browser', 'the browser comes back'],
          ['bank', 'the bank sends a message'],
        ]}
        value={trust}
        set={again(believe)}
      />
      <Row>
        <Toggle on={signed} set={again(seal)}>
          Check the seal of the bank
        </Toggle>
        <Toggle on={once} set={again(count)}>
          One ticket per payment number
        </Toggle>
      </Row>
      <Row>
        <Do main run={() => serve(seen + 1)} off={seen > 4}>
          Next customer
        </Do>
        <Reset run={() => serve(0)} />
      </Row>
      <ul className="wb-till" aria-label="Five customers">
        {now.list.slice(0, seen).map((o) => (
          <li key={o.name} className={o.ok ? 'good' : 'bad'}>
            <span>
              <b>{o.name}</b>
              <small>{o.say}</small>
            </span>
            <span aria-hidden>
              <i className={o.pays ? 'coin' : 'coin none'}>$</i>
              {Array.from({ length: o.tickets }, (_, i) => (
                <i key={i} className="ticket">
                  ✓
                </i>
              ))}
            </span>
          </li>
        ))}
      </ul>
      <Stats
        items={[
          ['Served', seen + ' of 5'],
          ['Wrong', now.list.slice(0, seen).filter((o) => !o.ok).length],
        ]}
      />
      <Say>
        <b>
          {seen < 5
            ? seen
              ? now.list[seen - 1].name + ': ' + now.list[seen - 1].say + '.'
              : 'Dinner costs 12 dollars this time. Five people are coming to the till.'
            : now.wrong
              ? trust === 'browser'
                ? 'The browser tells you what its owner wants to tell you. And sometimes it can’t tell you anything.'
                : 'The right source. Now make sure it’s really the bank, and count each payment once.'
              : 'Whoever has paid gets one ticket. All the others get none.'}
        </b>
      </Say>
    </>
  )
}

// ——— A stranger at dinner
const knocks = [
  { spot: 'Address', does: 'Change /dinners/7 to /dinners/8', finds: ['other'] },
  { spot: 'Comments', does: 'Write a comment with a headline tag', finds: ['comment'] },
  { spot: 'Order', does: 'Turn the total from 12 into 1 and send', finds: ['total'] },
  { spot: 'Map', does: 'See what the map can reach', finds: ['map'] },
  { spot: 'Menu', does: 'Come back after three months', finds: ['session'] },
] as const
const before: Record<string, string> = {
  other: 'There’s a birthday party of people you don’t know, with their address',
  comment: 'Your comment is the new headline of the page, for everybody',
  total: 'Dinner for one dollar. “Thank you!”',
  map: 'It could read the password field, if it wanted to',
  session: 'Still signed in, on a phone you’ve sold since',
}
const after: Record<string, string> = {
  other: '404. As if it didn’t exist',
  comment: 'It says <h1>, in plain letters. A bit odd, and harmless',
  total: '“That’s 12 dollars.” The server has done its own sums',
  map: 'It sits in its frame and shows the way',
  session: '“Is it still you?”',
}
export function WalkthroughSim({ set: _ }: { set: Sims['walkthrough'] }) {
  const [tried, knock] = useState<string[]>([]),
    [at, look] = useState(''),
    [on, fix] = useState<m.Finding[]>([]),
    now = m.review(on),
    list = m.findings.filter((f) => f.harm === 0 || f.key === 'rebuild' || tried.includes(f.key))
  return (
    <>
      <Goal now={{ risk: now.risk, minutes: now.minutes }} />
      <Win address="table.example/dinners/7" label="The finished app">
        <h4>Saturday at eight</h4>
        <div className="wb-knocks">
          {knocks.map((k) => {
            const key = k.finds[0],
              done = on.includes(key) || on.includes('rebuild')
            return (
              <button
                key={k.spot}
                aria-pressed={at === key}
                className={tried.includes(key) ? (done ? 'good' : 'bad') : ''}
                onClick={() => {
                  if (!tried.includes(key)) knock([...tried, key])
                  look(key)
                }}
              >
                <b>{k.spot}</b>
                <small>{k.does}</small>
              </button>
            )
          })}
        </div>
        <p aria-live="polite">
          {at
            ? on.includes(at as m.Finding) || on.includes('rebuild')
              ? after[at]
              : before[at]
            : 'Knock somewhere, and see what happens.'}
        </p>
      </Win>
      <Picks
        label={`What to do before dinner (${tried.length} of 5 places looked at)`}
        items={list.map((f) => ({
          key: f.key,
          name: f.name,
          cost: f.minutes > 60 ? '100 h' : f.minutes + ' min',
        }))}
        on={on}
        flip={(k) => fix(flip(on, k))}
      />
      <Stats
        items={[
          ['Time needed', now.minutes > 60 ? Math.round(now.minutes / 60) + ' h' : now.minutes + ' min'],
          ['Risk that’s left', now.risk + ' %'],
        ]}
      />
      <Say>
        <b>
          {now.minutes > 50
            ? 'That won’t be finished before the guests arrive.'
            : on.includes('click') || on.includes('mess')
              ? 'It looks like protection. Try the same knocks again: nothing has changed.'
              : tried.length < 5
                ? 'You can only repair what you’ve found.'
                : now.risk > 5
                  ? 'You’ve got 50 minutes. Where do they help the most?'
                  : 'The big holes are closed, and the small one that’s left is written down for tomorrow.'}
        </b>
      </Say>
    </>
  )
}
