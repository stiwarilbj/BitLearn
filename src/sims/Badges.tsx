import { useState } from 'react'
import { Do, Goal, Pick, plural, Reset, Row, Say, Slide, Stats, Toggle } from './kit'
import { flip, Grid, Head, Key, Log, Matrix, Picks } from './Rig'
import { Field, Times } from './Frame'
import { clock, Stations, Units } from './Yard'
import type { Sims } from './model'
import * as m from './badges'

// ——— A badge instead of a key
export function BadgeSim({ set: _ }: { set: Sims['badge'] }) {
  const [e, change] = useState<m.Entry>({ badge: false, life: 720, early: false, narrow: false }),
    now = m.shift(e),
    set = (x: Partial<m.Entry>) => change({ ...e, ...x }),
    h = (n: number) => n / 60
  return (
    <>
      <Goal now={{ badge: +e.badge, thief: now.thief, broken: now.broken, doors: now.doors }} />
      <Pick
        label="How does the page program get in?"
        options={[
          ['key', 'a key that always fits'],
          ['badge', 'a badge that expires'],
        ]}
        value={e.badge ? 'badge' : 'key'}
        set={(v) => set({ badge: v === 'badge' })}
      />
      {e.badge && (
        <>
          <Slide
            label="A badge is valid for"
            value={m.lives.indexOf(e.life)}
            set={(i) => set({ life: m.lives[i] })}
            max={m.lives.length - 1}
            show={clock(e.life)}
          />
          <Toggle on={e.early} set={(early) => set({ early })}>
            Fetch the next badge at half-time, not at the end
          </Toggle>
        </>
      )}
      <Toggle on={e.narrow} set={(narrow) => set({ narrow })}>
        It only opens the photos, not all six rooms
      </Toggle>
      <Times
        label="The program and the thief over one day"
        end={24}
        unit="h"
        rows={[
          {
            name: 'Program gets in',
            spans: [
              ...now.spans.map((s, i) => ({
                from: h(s.from),
                to: h(s.to),
                look: i % 2 ? ('cool' as const) : ('good' as const),
              })),
              ...now.gaps.map(([a, b]) => ({ from: h(a), to: h(b), look: 'bad' as const })),
            ],
          },
          {
            name: 'Thief gets in',
            spans: [{ from: h(m.theft), to: h(m.theft + now.thief), look: 'bad' }],
          },
          {
            name: 'Badge desk closed',
            spans: e.badge ? [{ from: h(m.pause[0]), to: h(m.pause[1]), look: 'dim' }] : [],
          },
        ]}
        marks={[{ at: h(m.theft), say: 'copied' }]}
      />
      <Stats
        items={[
          ['The thief has', now.thief >= 780 ? 'the whole day' : clock(now.thief)],
          ['Rooms that are open', `${now.doors} of 6`],
          ['Program locked out', now.broken ? clock(now.broken) : 'never'],
        ]}
      />
      <Say>
        {!e.badge ? (
          <b>
            Somebody copied the key at 10:20. It fits today, tomorrow and in two years, until somebody
            notices.
          </b>
        ) : now.broken ? (
          <b>The badge ran out while the desk was closed. The program stood in front of the door.</b>
        ) : now.thief > 60 ? (
          <b>The stolen badge expires by itself. But {clock(now.thief)} is a long time for a thief.</b>
        ) : !e.narrow ? (
          <b>Soon worthless. Until then, however, it opens six rooms, and the program only needs one.</b>
        ) : (
          <b>A short while in a single room. Nobody had to notice anything for it to end.</b>
        )}
      </Say>
    </>
  )
}

// ——— How to read a policy
export function VerdictSim({ set: _ }: { set: Sims['verdict'] }) {
  const [lines, write] = useState(['allow * *', '', '']),
    now = m.judge(lines)
  return (
    <>
      <Goal now={{ right: now.right }} />
      {lines.map((l, i) => (
        <Field
          key={i}
          code
          label={'Rule ' + (i + 1)}
          value={l}
          set={(v) => write(lines.map((x, j) => (j === i ? v : x)))}
          hint={now.broken.includes(i) ? 'Write it like this: allow read photos/*' : undefined}
        />
      ))}
      <Head>What the page program wants to do</Head>
      <Grid
        label="Six requests and what the rules say"
        head={['', 'Request', 'Answer', 'Because of', 'As wished?']}
        rows={now.rows.map((r) => ({
          key: r.act + r.what,
          hue: r.right ? 'good' : 'bad',
          cells: [
            r.act,
            r.what,
            r.may ? 'yes' : 'no',
            r.by === undefined ? 'no rule' : 'rule ' + (r.by + 1),
            r.right ? '✓' : r.want ? 'should be yes' : 'should be no',
          ],
        }))}
      />
      <Stats items={[['As wished', `${now.right} of ${m.asks.length}`]]} />
      <Say>
        {now.right === m.asks.length ? (
          <b>
            Three lines. Nobody wrote anything about the bills, and that’s exactly why they’re closed.
          </b>
        ) : now.rows.every((r) => r.may) ? (
          <b>
            The star allows everything, deleting included. That’s quickly written and hard to take back.
          </b>
        ) : (
          'A rule has three words: allow or deny, what to do, and with what. A star stands for anything.'
        )}
      </Say>
    </>
  )
}

// ——— The star that opened everything
export function TrimstarSim({ set: _ }: { set: Sims['trimstar'] }) {
  const [days, look] = useState(30),
    [gone, take] = useState<readonly number[]>([]),
    [ran, run] = useState(false),
    now = m.trimmed(gone),
    unused = m.unused(days)
  const change = (g: readonly number[]) => {
    take(g)
    run(false)
  }
  return (
    <>
      <Goal now={{ left: now.left, broken: ran ? now.broken.length : 9, ran: +ran }} />
      <Pick
        label="Used within the last"
        options={[
          [30, '30 days'],
          [90, '90 days'],
          [365, '365 days'],
        ]}
        value={days}
        set={look}
      />
      <Matrix
        label="What the program may do. A press takes a right away or gives it back."
        rows={m.places}
        cols={m.verbs}
        cell={(i, j) => {
          const k = i * m.verbs.length + j,
            u = m.used(k),
            seen = !!u && u[2] <= days
          return {
            on: !gone.includes(k),
            hue: seen ? 'good' : 'warm',
            say: gone.includes(k) ? '' : seen ? (u[3] > 999 ? 'often' : u[3] + ' ×') : 'never',
          }
        }}
        tap={(i, j) => change(flip(gone, i * m.verbs.length + j))}
      />
      <Key
        items={[
          ['Used in this time', 'good'],
          ['Not used in this time', 'warm'],
          ['Taken away', 'dim', true],
        ]}
      />
      <Row>
        <Do run={() => change([...new Set([...gone, ...unused])])}>Take away what wasn’t used</Do>
        <Do main run={() => run(true)}>
          Let a year go by
        </Do>
        <Reset run={() => change([])} off={!gone.length} />
      </Row>
      {ran && (
        <Log
          label="What happened in that year"
          items={
            now.broken.length
              ? now.broken.map(([, , , n, what]) => ({
                  say: `Not possible anymore: ${what} (${n > 999 ? 'every day' : plural(n, 'time')} a year)`,
                  hue: 'bad' as const,
                }))
              : [
                  {
                    say: 'Everything worked, including the archive on December 31',
                    hue: 'good' as const,
                  },
                ]
          }
        />
      )}
      <Stats
        items={[
          ['Rights left', `${now.left} of ${m.all}`],
          ['Of these, dangerous ones', now.sharp],
        ]}
      />
      <Say>
        {ran && now.broken.length ? (
          <b>Used rarely isn’t the same as never needed. Look back a bit further.</b>
        ) : ran && now.left <= 6 ? (
          <b>Six rights are enough for the whole year. The other 18 were only there for a thief.</b>
        ) : now.left === m.all ? (
          'The rule says “allow * *”. The table shows what of it was really needed.'
        ) : (
          <b>Will that be enough? Only a whole year can tell.</b>
        )}
      </Say>
    </>
  )
}

// ——— A visitor from another account
export function VisitorSim({ set: _ }: { set: Sims['visitor'] }) {
  const [trust, choose] = useState<m.Trust>('everybody'),
    [sent, send] = useState(false),
    [number, agree] = useState(false),
    now = m.visit(trust, sent, number)
  return (
    <>
      <Goal now={{ right: now.right }} />
      <Pick
        label="Owlbook’s role “look at the bills” trusts"
        options={[
          ['nobody', 'nobody'],
          ['counter', 'Countwell'],
          ['everybody', 'every account'],
        ]}
        value={trust}
        set={choose}
      />
      <Toggle on={number} set={agree}>
        Only with the number that Owlbook and Countwell have agreed on
      </Toggle>
      <Toggle on={sent} set={send}>
        At Countwell: the program may put on roles of other accounts
      </Toggle>
      <Units
        label="Three visitors at the door"
        wide={150}
        items={now.rows.map((r) => ({
          key: r.name,
          say: r.name,
          sub: `${r.say}: ${r.why}`,
          hue: r.in === r.want ? (r.in ? 'good' : 'dim') : 'bad',
        }))}
      />
      <Key
        items={[
          ['Comes in, and should', 'good'],
          ['Stays out, and should', 'dim'],
          ['The wrong way round', 'bad'],
        ]}
      />
      <Stats items={[['Right decisions', `${now.right} of 3`]]} />
      <Say>
        {now.rows[2].in ? (
          <b>
            “Every account” really means every one, all over the world. A stranger only has to guess the
            name of the role.
          </b>
        ) : now.right === 3 ? (
          <b>Both sides have said yes, and the number shows for whom Countwell is coming.</b>
        ) : !sent && trust === 'counter' ? (
          <b>
            Owlbook’s door is open for Countwell. But at home, nobody has allowed the program to leave.
          </b>
        ) : now.rows[1].in ? (
          <b>
            Countwell really is at the door. Only, somebody else has sent it: a customer who claims that
            Owlbook’s account is their own.
          </b>
        ) : (
          <b>Now even the bookkeeper stays outside.</b>
        )}
      </Say>
    </>
  )
}

// ——— The box on the sidewalk
export function OpenbucketSim({ set: _ }: { set: Sims['openbucket'] }) {
  const [l, change] = useState<m.Locks>({ all: false, rule: true, own: false, door: false }),
    now = m.open(l),
    set = (x: Partial<m.Locks>) => change({ ...l, ...x })
  return (
    <>
      <Goal now={{ shown: +now.shown, leaked: now.leaked, all: +l.all }} />
      <Toggle on={l.rule} set={(rule) => set({ rule })}>
        Rule at the bucket: everybody may read
      </Toggle>
      <Toggle on={l.own} set={(own) => set({ own })}>
        The catalog gets a bucket of its own
      </Toggle>
      <Toggle on={l.door} set={(door) => set({ door })}>
        A front door that hands out only the catalog
      </Toggle>
      <Toggle on={l.all} set={(all) => set({ all })}>
        Main lock for the whole account: nothing is ever public
      </Toggle>
      <Head>What a stranger on the internet sees</Head>
      <Units
        label="Three files, seen from the street"
        wide={150}
        items={now.rows.map((r, i) => {
          const seen = r.direct || r.door
          return {
            key: r.name,
            say: r.name,
            sub: `bucket “${r.bucket}”: ${r.door ? 'through the front door' : r.direct ? 'open to everybody' : 'locked'}`,
            hue: seen ? (i ? 'bad' : 'good') : i ? 'dim' : 'warm',
          }
        })}
      />
      <Key
        items={[
          ['Meant for everybody', 'good'],
          ['Leaked', 'bad'],
          ['Closed', 'dim'],
          ['Closed, although visitors need it', 'warm'],
        ]}
      />
      <Stats
        items={[
          ['Leaked', plural(now.leaked, 'thing')],
          ['Catalog', now.shown ? 'visible' : 'missing in the shop'],
        ]}
      />
      <Say>
        {now.leaked ? (
          <b>
            One rule for one picture, and it counts for the whole bucket. The backup’s on the sidewalk,
            too.
          </b>
        ) : !now.shown ? (
          <b>Everything’s safe now, and the shop shows gray squares instead of pictures.</b>
        ) : !l.all ? (
          <b>
            That works today. Tomorrow, somebody makes another bucket public, and nothing stops them.
          </b>
        ) : (
          <b>
            The main lock stays shut for good. And visitors still see the catalog, through a door with a
            guard.
          </b>
        )}
      </Say>
    </>
  )
}

// ——— Not all eggs in one account
const rooms = ['A', 'B', 'C', 'D'] as const
export function AccountsSim({ set: _ }: { set: Sims['accounts'] }) {
  const [at, move] = useState<readonly number[]>(m.eggs.map(() => 0)),
    [hit, attack] = useState<'none' | 'play' | 'shop'>('none'),
    now = m.blast(at),
    lost = hit === 'play' ? now.play : hit === 'shop' ? now.shop : []
  return (
    <>
      <Goal
        now={{
          accounts: now.accounts,
          play: now.playHurts,
          shop: now.shopHurts,
          calm: +now.calm,
          hit: +(hit !== 'none'),
        }}
      />
      <Head>Press a thing to carry it into the next account</Head>
      <div className="bd-rooms">
        {rooms.map((r, k) => (
          <section key={r} aria-label={'Account ' + r}>
            <h4>Account {r}</h4>
            {m.eggs.map((e, i) =>
              at[i] === k ? (
                <button
                  key={e.name}
                  className={lost.includes(i) ? 'bad' : e.hue}
                  onClick={() => move(at.map((x, j) => (j === i ? (x + 1) % rooms.length : x)))}
                >
                  {e.name}
                </button>
              ) : null,
            )}
            {!at.includes(k) && <em>empty</em>}
          </section>
        ))}
      </div>
      <Pick
        label="What happens?"
        options={[
          ['none', 'a quiet day'],
          ['play', 'the playground’s key leaks'],
          ['shop', 'the shop is broken into'],
        ]}
        value={hit}
        set={attack}
      />
      <Stats
        items={[
          ['Accounts', now.accounts],
          [
            'Gone with the playground',
            now.playHurts ? plural(now.playHurts, 'important thing') : 'nothing important',
          ],
          ['Gone with the shop', now.shopHurts ? 'diaries or backups' : 'only the shop'],
        ]}
      />
      <Say>
        {hit === 'play' && now.playHurts ? (
          <b>
            A key for trying things out, and the live shop is gone with it. They live in the same
            account.
          </b>
        ) : hit === 'shop' && now.shopHurts ? (
          <b>
            Whoever is in the shop can also wipe the diaries or the backups. Then nobody can find out or
            start over.
          </b>
        ) : !now.playHurts && !now.shopHurts && now.calm ? (
          <b>
            Whatever happens, it stays in one account. The walls between them don’t depend on any rule
            being right.
          </b>
        ) : !now.playHurts && !now.shopHurts ? (
          <b>Nearly. The diaries and the backups shouldn’t fall into the same hands, either.</b>
        ) : (
          'Each account has its own keys, its own rules and its own bill. A break-in ends at its wall.'
        )}
      </Say>
    </>
  )
}

// ——— Change the lock while people walk through
export function RotateSim({ set: _ }: { set: Sims['rotate'] }) {
  const [s, put] = useState(m.lock),
    go = (x: Parameters<typeof m.act>[1]) => put(m.act(s, x)),
    fresh = s.uses.filter((u) => u === 'new').length,
    // The night report isn’t on anybody’s list until somebody looks.
    known = (i: number) => i < 3 || s.seen,
    done = !s.has.includes('old') && fresh === m.crew.length
  return (
    <>
      <Goal now={{ errors: s.errors, done: +done }} />
      <Units
        label="Who uses which password"
        wide={96}
        items={m.crew.flatMap((c, i) =>
          known(i)
            ? [
                {
                  key: c,
                  say: c,
                  sub: s.uses[i] + ' password',
                  hue: !s.has.includes(s.uses[i])
                    ? ('bad' as const)
                    : s.uses[i] === 'new'
                      ? ('good' as const)
                      : ('cool' as const),
                  run: () => go(i),
                  label: `Give ${c} the new password`,
                },
              ]
            : [],
        )}
      />
      <Stations
        label="The database"
        list={[
          {
            name: 'Orders database',
            say: 'accepts: ' + (s.has.join(' and ') || 'nobody'),
            hue: 'violet',
          },
        ]}
      />
      <Row>
        <Do run={() => go('replace')} off={!s.has.includes('old') || s.has.length > 1}>
          Change the password
        </Do>
        <Do run={() => go('add')} off={s.has.includes('new')}>
          Add a second one
        </Do>
        <Do run={() => go('look')}>Who still uses the old one?</Do>
        <Do run={() => go('remove')} off={!s.has.includes('old') || s.has.length < 2}>
          Delete the old one
        </Do>
        <Reset run={() => put(m.lock())} off={!s.log.length} />
      </Row>
      <Log
        label="Minute by minute"
        items={s.log.map((l) => ({ say: l.say, hue: l.ok ? 'good' : 'bad' }))}
      />
      <Stats
        items={[
          ['Failed logins', s.errors],
          [
            'Have the new one',
            `${s.uses.filter((u, i) => u === 'new' && known(i)).length} of ${s.seen ? 4 : '3, or more?'}`,
          ],
        ]}
      />
      <Say>
        {done && !s.errors ? (
          <b>For a few minutes, both keys fit. That’s the whole trick, and nobody noticed anything.</b>
        ) : !s.has.includes('old') && s.uses[3] === 'old' && fresh === 3 ? (
          <b>And who’s the fourth? Something runs at night that nobody thought of.</b>
        ) : s.errors ? (
          <b>Whoever still has the old one is standing outside now.</b>
        ) : (
          'Press a program to give it the new password. Each step takes a minute.'
        )}
      </Say>
    </>
  )
}

// ——— The last day at work
export function LastdaySim({ set: _ }: { set: Sims['lastday'] }) {
  const [done, close] = useState<readonly m.Way[]>([]),
    [moved, carry] = useState(false),
    now = m.leave(done, moved)
  return (
    <>
      <Goal now={{ left: now.left.length, broken: +now.broken }} />
      <Picks
        label="Seven ways in. Press the ones that you close"
        items={m.ways.map((w) => ({ key: w.key, name: w.name, say: w.say }))}
        on={done}
        flip={(k) => close(flip(done, k as m.Way))}
      />
      <Toggle on={moved} set={carry}>
        Give the nightly backup an identity of its own
      </Toggle>
      <Units
        label="Still open"
        wide={130}
        empty="No way in is left."
        items={now.left.map((w) => ({ key: w.key, say: w.name, hue: 'bad' }))}
      />
      <Stats
        items={[
          ['Still open', plural(now.left.length, 'way')],
          ['Nightly backup', now.broken ? 'has stopped' : 'is running'],
        ]}
      />
      <Say>
        {now.broken ? (
          <b>
            The backup ran with this person’s key. Tonight there won’t be one, and nobody will be told.
          </b>
        ) : !now.left.length ? (
          <b>Everything’s closed, and nothing has broken. That deserves a slice of cake.</b>
        ) : done.includes('login') && now.left.length > 3 ? (
          <b>One switch, two ways. The other {now.left.length} don’t know the main login at all.</b>
        ) : (
          'Jo is changing jobs, on good terms. Today’s about the doors all the same.'
        )}
      </Say>
    </>
  )
}
