import { useState } from 'react'
import { Count, Do, Goal, Pick, plural, range, Reset, Row, Say, Slide, Stats, Toggle } from './kit'
import { Bars, Crowd, flip, Grid, Head, Key, Log, Plot } from './Rig'
import { Field, Tags } from './Frame'
import { clock, dollars, Houses, Stations } from './Yard'
import type { Sims } from './model'
import * as m from './bytes'

const mb = (n: number) =>
  n >= 1e6
    ? +(n / 1e6).toFixed(1) + ' TB'
    : n >= 1000
      ? +(n / 1000).toFixed(1) + ' GB'
      : n >= 1
        ? Math.round(n) + ' MB'
        : Math.round(n * 1000) + ' kB'
const jobs = {
  orders: { name: 'Database', size: 20000, bite: 8, times: 3000, users: 1 },
  covers: { name: 'Templates for 6 machines', size: 4, bite: 40, times: 10, users: 6 },
  photos: { name: 'Finished photos', size: 5, bite: 5000, times: 0, users: 6 },
} as const
// ——— Three kinds of shelves
export function ShelvesSim({ set: _ }: { set: Sims['shelves'] }) {
  const [job, change] = useState<m.Job>({ size: 5, bite: 5000, times: 10, users: 6 }),
    rows = m.store(job),
    object = rows[2],
    top = Math.max(...rows.map((r) => r.moved), 0.001)
  return (
    <>
      <Goal now={{ amp: object.amp, moved: object.moved, size: job.size }} />
      <Row>
        {(Object.keys(jobs) as (keyof typeof jobs)[]).map((k) => (
          <Do
            key={k}
            run={() => {
              const { name: _n, ...x } = jobs[k]
              change(x)
            }}
          >
            {jobs[k].name}
          </Do>
        ))}
      </Row>
      <Slide
        label="One file is this big"
        value={Math.round(Math.log10(job.size) * 10)}
        set={(n) => change({ ...job, size: Math.round(10 ** (n / 10) * 10) / 10 })}
        max={43}
        show={mb(job.size)}
      />
      <Slide
        label="Each change touches"
        value={Math.round(Math.log2(job.bite))}
        set={(n) => change({ ...job, bite: 2 ** n })}
        min={2}
        max={12}
        show={mb(Math.min(job.bite / 1000, job.size))}
      />
      <Slide
        label="Changes in an hour"
        value={job.times}
        set={(times) => change({ ...job, times })}
        max={3000}
        step={10}
      />
      <Count
        label="Machines that need it"
        value={job.users}
        set={(users) => change({ ...job, users })}
        max={9}
      />
      <Bars
        label="Data that has to be moved in an hour"
        rows={rows.map((r) => ({
          name: r.name,
          part: r.moved / top,
          say: r.fails ? 'no' : mb(r.moved),
          hue: r.fails ? 'dim' : r.amp > 100 ? 'bad' : 'good',
        }))}
      />
      <Grid
        label="The three kinds side by side"
        head={['', 'A TB a month', 'Answer in', '']}
        rows={rows.map((r) => ({
          key: r.key,
          hue: r.fails ? 'dim' : r.amp > 100 ? 'bad' : 'good',
          cells: [
            r.name,
            dollars(r.price),
            r.ms + ' ms',
            r.fails || (r.amp > 100 ? 'far too much work' : 'fine'),
          ],
        }))}
      />
      <Say>
        {!job.times ? (
          <b>Nothing changes anymore. So take the cheapest shelf.</b>
        ) : object.amp > 100 ? (
          <b>
            To change {mb(Math.min(job.bite / 1000, job.size))}, object storage replaces all{' '}
            {mb(job.size)}. That’s {Math.round(object.amp).toLocaleString('en-US')} times as much as
            necessary.
          </b>
        ) : (
          <b>The files are so small that replacing them completely hardly matters.</b>
        )}
      </Say>
    </>
  )
}

// ——— Folders that don’t exist
export function PrefixSim({ set: _ }: { set: Sims['prefix'] }) {
  const [plan, name] = useState<m.Plan>('year'),
    [prefix, type] = useState(''),
    [folders, cut] = useState(true),
    [renamed, rename] = useState(''),
    now = m.list(plan, prefix, folders)
  return (
    <>
      <Goal now={{ vienna: now.vienna, extra: now.extra }} />
      <Pick
        label="The names are built like this"
        options={(Object.keys(m.plans) as m.Plan[]).map((p) => [p, m.plans[p]] as const)}
        value={plan}
        set={(p) => {
          name(p)
          type('')
          rename('')
        }}
      />
      <Field
        label="Show me all names that begin with"
        value={prefix}
        set={(t) => {
          type(t)
          rename('')
        }}
      />
      <Toggle on={folders} set={cut}>
        Stop at the next slash, as if there were folders
      </Toggle>
      <div className="by-keys" role="group" aria-label="What the storage answers">
        {!now.hits.length && <em>No name begins like this.</em>}
        {now.groups.map(([g, n]) => (
          <button key={g} onClick={() => type(g)}>
            <b>
              {prefix}
              <u>{g.slice(prefix.length)}</u>
            </b>
            <small>{plural(n, 'name')}</small>
          </button>
        ))}
        {now.files.map((k) => (
          <code key={k} className={k.includes('vienna') ? 'hit' : ''}>
            <u>{prefix}</u>
            {k.slice(prefix.length)}
          </code>
        ))}
      </div>
      <Row>
        <Do run={() => rename(prefix)} off={!prefix || !now.hits.length}>
          Rename “{prefix || '…'}” to “old/”
        </Do>
        <Reset run={() => type('')} off={!prefix} />
      </Row>
      <Stats
        items={[
          ['Names found', now.hits.length],
          ['Of these, from Vienna', now.vienna],
          ['Steps to rename them', now.steps],
        ]}
      />
      <Say>
        {renamed && renamed === prefix ? (
          <b>
            There’s no folder to rename. {plural(now.hits.length, 'photo')} had to be copied and then
            deleted, one by one. With two million photos, that’s four million steps.
          </b>
        ) : now.vienna === 5 && !now.extra ? (
          <b>All photos of Vienna, one question, nothing else in it.</b>
        ) : now.vienna && !now.extra ? (
          <b>Only Vienna, but not all of it. The other year needs a second question.</b>
        ) : (
          'The storage can only do one thing: list names that begin alike.'
        )}
      </Say>
    </>
  )
}

// ——— Eleven nines
export function SparesSim({ set: _ }: { set: Sims['spares'] }) {
  const [need, cut] = useState(1),
    [spare, add] = useState(2),
    [broken, hit] = useState<readonly number[]>([]),
    [dark, dim] = useState<readonly number[]>([]),
    now = m.shards(need, spare, broken, dark),
    clean = () => {
      hit([])
      dim([])
    }
  return (
    <>
      <Goal
        now={{
          alive: +now.alive,
          dark: dark.length,
          broken: now.pieces.filter((p) => broken.includes(p.i) && !dark.includes(p.house)).length,
          space: now.space,
        }}
      />
      <Slide
        label="Cut the photo into"
        value={need}
        set={(n) => {
          cut(n)
          clean()
        }}
        min={1}
        max={8}
        show={need === 1 ? '1 piece' : need + ' pieces'}
      />
      <Slide
        label={need === 1 ? 'Further copies' : 'Computed spare pieces'}
        value={spare}
        set={(n) => {
          add(n)
          clean()
        }}
        max={5}
      />
      <Houses
        label="Three houses with disks. Press a disk to break it, or turn off a house."
        list={range(3).map((h) => ({
          name: 'House ' + 'ABC'[h],
          dark: dark.includes(h),
          flip: () => dim(flip(dark, h)),
          inside: (
            <div className="by-disks">
              {now.pieces
                .filter((p) => p.house === h)
                .map((p) => (
                  <button
                    key={p.i}
                    className={p.gone ? 'gone' : p.kind}
                    aria-label={`Disk ${p.i + 1}, ${p.gone ? 'broken' : 'fine'}`}
                    onClick={() => hit(flip(broken, p.i))}
                  >
                    {p.gone ? '✕' : p.kind === 'part' ? p.i + 1 : need === 1 ? '1' : '+'}
                  </button>
                ))}
            </div>
          ),
        }))}
      />
      <Key
        items={
          need === 1
            ? [
                ['The photo', 'warm'],
                ['A copy', 'violet'],
              ]
            : [
                ['A piece of the photo', 'warm'],
                ['Spare, computed from the others', 'violet'],
              ]
        }
      />
      <Bars
        label="Space and safety"
        rows={[
          {
            name: 'Space',
            part: now.space / 4,
            say: +now.space.toFixed(2) + ' × the photo',
            hue: now.space > 2 ? 'warm' : 'good',
          },
          {
            name: 'Pieces left',
            part: now.left / (need + spare),
            limit: need / (need + spare),
            say: `${now.left}, needs ${need}`,
            hue: now.alive ? 'good' : 'bad',
          },
        ]}
      />
      <Row>
        <Reset name="Repair everything" run={clean} off={!broken.length && !dark.length} />
      </Row>
      <Say>
        {!now.alive ? (
          <b>{plural(need - now.left, 'piece')} too few. The photo is gone for good.</b>
        ) : now.left < need + spare ? (
          <b>
            The photo is still complete. Any {need === 1 ? 'copy' : plural(need, 'piece')} will do, no
            matter which.
          </b>
        ) : (
          `Any ${now.more ? plural(now.more, 'disk') : 'number of disks above zero'} may break${now.more ? '' : ' and it’s over'}. Try it.`
        )}
      </Say>
    </>
  )
}

// ——— A movie in a hundred pieces
export function MultipartSim({ set: _ }: { set: Sims['multipart'] }) {
  const sizes = [5000, 1000, 500, 250, 100, 50, 25, 10, 5],
    [size, cut] = useState(0),
    [lanes, open] = useState(1),
    [tunnel, travel] = useState(90),
    [at, move] = useState(120),
    now = m.upload(sizes[size], lanes, tunnel, at),
    part = now.now.done / now.pieces
  return (
    <>
      <Goal now={{ finished: now.finished, pieces: now.pieces, tunnel: +(tunnel <= 90) }} />
      <Slide label="One piece" value={size} set={cut} max={8} show={mb(sizes[size])} />
      <Count label="Pieces at the same time" value={lanes} set={open} min={1} max={10} />
      <Pick
        label="The train reaches a tunnel every"
        options={[
          [45, '45 s'],
          [90, '90 s'],
          [600, '10 min'],
        ]}
        value={tunnel}
        set={travel}
      />
      <Slide label="Look at second" value={at} set={move} max={1200} step={20} show={at + ' s'} />
      <Crowd
        label={`${Math.round(part * 100)} percent have arrived.`}
        groups={[
          ['good', part * 100, 'Arrived for good'],
          ['dim', 100 - Math.round(part * 100), 'Still at home'],
        ]}
      />
      <Plot
        label="Share of the movie that has arrived"
        rows={[{ name: 'Arrived', at: now.curve, hue: 'good', fill: true }]}
        top={100}
        now={at / 1200}
        unit="% of 5 GB"
        from="0"
        to="20 min"
        h={130}
      />
      <Stats
        items={[
          ['Pieces', now.pieces],
          ['Finished after', Number.isFinite(now.finished) ? clock(now.finished / 60) : 'never'],
          ['Sent for nothing so far', mb(now.now.lost)],
        ]}
      />
      <Say>
        {!Number.isFinite(now.finished) ? (
          <b>
            One piece takes {Math.round(now.each)} seconds, and the tunnel comes sooner. So it starts
            over, again and again.
          </b>
        ) : lanes === 1 ? (
          <b>Every tunnel costs only one piece now. But a single connection doesn’t fill the line.</b>
        ) : now.pieces > 400 ? (
          <b>Works. But with so many tiny pieces, asking takes longer than sending.</b>
        ) : (
          <b>What has arrived stays there. After a tunnel, only the last few pieces are sent again.</b>
        )}
      </Say>
    </>
  )
}

// ——— A link for ten minutes
export function SignedlinkSim({ set: _ }: { set: Sims['signedlink'] }) {
  const [path, name] = useState('eva/81.jpg'),
    [last, lend] = useState(10),
    [now, wait] = useState(0),
    [url, type] = useState(m.link('eva/81.jpg', 10)),
    [seen, see] = useState<readonly string[]>([]),
    [log, tell] = useState<{ at?: string; say: string; hue?: 'good' | 'bad' }[]>([]),
    open = m.door(url, now)
  const knock = () => {
    see(seen.includes(open.why) ? seen : [...seen, open.why])
    tell(
      [
        {
          at: 'min ' + now,
          say: {
            open: 'The door opens. Nobody asked for a name.',
            late: 'Closed. The time is up.',
            sign: 'Closed. The signature doesn’t match the rest.',
            shape: 'Closed. That’s not a complete link.',
          }[open.why],
          hue: open.ok ? ('good' as const) : ('bad' as const),
        },
        ...log,
      ].slice(0, 4),
    )
  }
  return (
    <>
      <Goal
        now={{
          open: +seen.includes('open'),
          late: +seen.includes('late'),
          sign: +seen.includes('sign'),
        }}
      />
      <Head>In the shop, where the secret key is</Head>
      <Pick
        label="A link for"
        options={[
          ['eva/81.jpg', 'Eva’s photo'],
          ['ben/12.jpg', 'Ben’s photo'],
        ]}
        value={path}
        set={name}
      />
      <Slide label="It’s good for" value={last} set={lend} min={1} max={60} show={last + ' min'} />
      <Row>
        <Do main run={() => type(m.link(path, now + last))}>
          Sign a link
        </Do>
      </Row>
      <Head>Outside, where anybody can change it</Head>
      <Field label="The link" value={url} set={type} />
      <Slide label="Time now" value={now} set={wait} max={60} show={'minute ' + now} />
      <Row>
        <Do main run={knock}>
          Open the link
        </Do>
      </Row>
      <Tags
        label="What you’ve seen so far"
        items={[
          [seen.includes('open') ? '✓ let in' : 'let in', seen.includes('open') ? 'good' : 'dim'],
          [seen.includes('late') ? '✓ too late' : 'too late', seen.includes('late') ? 'warm' : 'dim'],
          [
            seen.includes('sign') ? '✓ caught cheating' : 'caught cheating',
            seen.includes('sign') ? 'bad' : 'dim',
          ],
        ]}
      />
      {!!log.length && <Log label="What the door said" items={log} />}
      <Say>
        {open.why === 'sign' ? (
          <b>
            The door computes the signature again, from the text you’ve typed. It gets a different one.
          </b>
        ) : open.why === 'late' ? (
          <b>The time is part of the signed text. If you change it, the signature breaks.</b>
        ) : open.ok ? (
          'Whoever holds this link gets in. Change a letter in it, or let time pass.'
        ) : (
          'Something’s missing in the link.'
        )}
      </Say>
    </>
  )
}

// ——— Nothing is ever gone
export function RevisionsSim({ set: _ }: { set: Sims['revisions'] }) {
  const [keep, hold] = useState(false),
    [files, put] = useState(m.fresh),
    [wild, went] = useState(false),
    now = m.look(files)
  return (
    <>
      <Goal now={{ wild: +wild, fine: now.fine }} />
      <Toggle
        on={keep}
        set={(on) => {
          hold(on)
          put(m.fresh())
          went(false)
        }}
      >
        Keep old versions
      </Toggle>
      <div
        className="by-piles"
        role="group"
        aria-label="Four files with their versions, the newest on top"
      >
        {files.map((f, i) => (
          <section key={f.name}>
            <h4>{f.name}</h4>
            {!f.list.length && <em>gone</em>}
            {[...f.list].reverse().map((v, k) => (
              <p key={v.id} className={(v.gone ? 'gone' : v.bad ? 'bad' : 'good') + (k ? ' old' : '')}>
                <b>v{v.id}</b> {v.say}
              </p>
            ))}
            <div>
              <button
                aria-label={'Save a new ' + f.name}
                onClick={() => put(m.write(files, i, { say: 'changed' }, keep))}
              >
                save
              </button>
              <button
                aria-label={'Delete ' + f.name}
                disabled={!f.list.length || f.list.at(-1)!.gone}
                onClick={() => put(m.write(files, i, { say: 'deleted', gone: true }, keep))}
              >
                delete
              </button>
              <button
                aria-label={'Take the top off ' + f.name}
                disabled={f.list.length < 2}
                onClick={() => put(m.drop(files, i))}
              >
                take top off
              </button>
            </div>
          </section>
        ))}
      </div>
      <Row>
        <Do
          main
          run={() => {
            put(m.wild(files, keep))
            went(true)
          }}
          off={wild}
        >
          A program runs wild
        </Do>
        <Reset
          run={() => {
            put(m.fresh())
            went(false)
          }}
        />
      </Row>
      <Stats
        items={[
          ['Files in order', `${now.fine} of 4`],
          ['Space you pay for', now.space + ' MB'],
        ]}
      />
      <Say>
        {wild && now.fine === 4 ? (
          <b>All four are back. Nothing had been erased, only covered.</b>
        ) : wild && !keep ? (
          <b>Two are scrambled and two are gone, and three houses have faithfully copied the damage.</b>
        ) : wild ? (
          <b>It looks just as bad. But look below the top card.</b>
        ) : keep ? (
          'Deleting puts a card on top that says “deleted”. The rest stays, and it’s on the bill.'
        ) : (
          'Every new version replaces the old one.'
        )}
      </Say>
    </>
  )
}

// ——— The cold cellar
export function ColdshelfSim({ set: _ }: { set: Sims['coldshelf'] }) {
  const [back, one] = useState(24),
    [cellar, two] = useState(24),
    now = m.shelf(back, cellar),
    most = 32,
    never = (n: number) => (n > 23 ? 'never' : n ? 'after ' + plural(n, 'month') : 'at once')
  return (
    <>
      <Goal now={{ cost: now.cost, waits: now.waits }} />
      <Slide label="Into the back room" value={back} set={one} max={24} show={never(back)} />
      <Slide label="Into the cellar" value={cellar} set={two} max={24} show={never(cellar)} />
      <div className="by-ages" role="img" aria-label="What a terabyte costs in each month of its life">
        {now.months.map((x) => (
          <i key={x.age}>
            <u style={{ height: (100 * x.read) / most + '%' }} />
            <b className={m.colds[x.kind].hue} style={{ height: (100 * x.keep) / most + '%' }} />
            {x.age % 6 === 0 && <small>{x.age}</small>}
          </i>
        ))}
      </div>
      <Key items={[...m.colds.map((c) => [c.name, c.hue] as const), ['Fetching them back', 'bad']]} />
      <Grid
        label="The three places"
        head={['', 'A month', 'To read it', 'You wait']}
        rows={m.colds.map((c) => ({
          key: c.name,
          cells: [c.name, '$' + c.keep, c.read ? '$' + c.read : 'free', c.wait],
        }))}
      />
      <Stats
        items={[
          ['24 months, a TB from each', dollars(now.cost) + ' a month'],
          ['Months where people wait', now.waits],
        ]}
      />
      <Say>
        {now.waits ? (
          <b>
            Somebody opens a photo from month {Math.max(cellar, 0)} and reads “ready in 12 hours”. People
            expect to see the last year at once.
          </b>
        ) : back > 23 && cellar > 23 ? (
          <b>Everything lies by the door, even what nobody has looked at for two years.</b>
        ) : back === 0 ? (
          <b>New photos are opened all the time. In the back room, each look costs something.</b>
        ) : now.cost <= 210 ? (
          <b>The new ones by the door, the rest behind it, and what’s forgotten in the cellar.</b>
        ) : (
          <b>Better. Move the two lines, and watch where the bars get shorter.</b>
        )}
      </Say>
    </>
  )
}

// ——— Two million photos
export function PhotovaultSim({ set: _ }: { set: Sims['photovault'] }) {
  const [v, turn] = useState<m.Vault>({ way: 0, pieces: 0, homes: 0, past: 0, age: 0, show: 0 }),
    [played, play] = useState(false),
    now = m.vault(v),
    names: Record<m.Part, string> = {
      way: 'The way in',
      pieces: 'Big files',
      homes: 'The shelf',
      past: 'Old versions',
      age: 'Growing old',
      show: 'Showing them',
    },
    // The plan that is known to be bad, by the day on which it hurts
    bad = [!v.way, !v.pieces, !v.homes, !v.past, v.age > 1]
  return (
    <>
      <Goal now={{ ok: played ? now.ok : 0, cost: now.cost }} />
      <Head>Press a station to build it another way</Head>
      <Stations
        label="The way of a photo, from the phone to the page"
        list={(Object.keys(names) as m.Part[]).map((k, i) => ({
          name: names[k],
          say: m.choices[k][v[k]].name,
          note: m.choices[k][v[k]].cost ? dollars(m.choices[k][v[k]].cost) : 'free',
          hue: played ? (bad[i] ? 'bad' : 'good') : 'cool',
          run: () => {
            turn({ ...v, [k]: (v[k] + 1) % m.choices[k].length })
            play(false)
          },
        }))}
      />
      <Row>
        <Do main run={() => play(true)} off={played}>
          Play a year
        </Do>
      </Row>
      {played && (
        <Log
          label="Five days of the year"
          items={now.days.map((d) => ({
            say: (
              <>
                <b>{d.name}.</b> {d.say}
              </>
            ),
            hue: d.ok ? ('good' as const) : ('bad' as const),
          }))}
        />
      )}
      <Stats
        items={[
          ['Days survived', played ? `${now.ok} of 5` : '–'],
          ['A month', dollars(now.cost)],
        ]}
      />
      <Say>
        {!played ? (
          'Ten terabytes, two million photos. Build the path, then play the year.'
        ) : now.ok === 5 && now.cost <= 250 ? (
          <b>Five hard days, no lost photo, and a bill that’s a sixth of the first one.</b>
        ) : now.ok === 5 ? (
          <b>Safe. Now look for a station that costs more than it has to.</b>
        ) : (
          <b>Every red day belongs to one station. Which one?</b>
        )}
      </Say>
    </>
  )
}
