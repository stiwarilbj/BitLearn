import { useState } from 'react'
import { Check, KeyRound, LockKeyhole, X } from 'lucide-react'
import { Goal, Pick, plural, Row, Say, Slide, Stats, Toggle } from './kit'
import { flip, Key, Picks } from './Rig'
import { Paper } from './Lift'
import * as m from './cargo'
import type { Sims } from './model'

// One Cabin, All the Way Up
const stationNames = ['Tests', 'Practice ride', 'Summit']
export function ThreestationsSim({ set: _ }: { set: Sims['threestations'] }) {
  const [how, choose] = useState<m.Making>('each'),
    [gap, wait] = useState(7),
    [fixed, fix] = useState<m.Thing[]>([]),
    s = m.stations(how, gap, fixed)
  return (
    <>
      <Goal now={{ same: s.same, days: gap * 2, once: how === 'once' ? 1 : 0, fixed: fixed.length }} />
      <Pick
        label="The cabin is built"
        options={
          [
            ['each', 'at every station again'],
            ['once', 'once, in the valley'],
          ] as const
        }
        value={how}
        set={choose}
      />
      <Slide
        label="Days from station to station"
        value={gap}
        set={wait}
        max={14}
        show={plural(gap, 'day')}
      />
      <div className="lf-stamps" role="group" aria-label="What each cabin is made of">
        <div className="head">
          <span>Nail it down</span>
          {s.built.map((b, i) => (
            <b key={i}>
              {stationNames[i]}
              <small>day {b.day + 1}</small>
            </b>
          ))}
        </div>
        {m.things.map((t, k) => (
          <div key={t.key} className={s.differs[k] ? 'off' : ''}>
            {t.key === 'code' ? (
              <span>{t.name}</span>
            ) : (
              <button
                aria-pressed={fixed.includes(t.key)}
                aria-label={`Nail down: ${t.name}`}
                onClick={() => fix(flip(fixed, t.key))}
              >
                <i />
                {t.name}
              </button>
            )}
            {s.built.map((b, i) => (
              <code key={i} className={b.parts[k] !== s.built[0].parts[k] ? 'new' : ''}>
                {b.parts[k]}
              </code>
            ))}
          </div>
        ))}
        <div className="sum">
          <span>Fingerprint</span>
          {s.built.map((b, i) => (
            <code key={i} className={b.print === s.built[0].print ? 'ok' : 'bad'}>
              {b.print}
            </code>
          ))}
        </div>
      </div>
      <Say>
        {how === 'once'
          ? 'One package goes from station to station. However long that takes, the fingerprint is the one that was tested.'
          : s.same === 3
            ? 'It works. You had to nail down everything that could ever change, and hope that you’ve thought of it all.'
            : s.differs.slice(1, 4).some(Boolean)
              ? 'The code is the same, and the cabin isn’t. What rides to the summit has never been tested.'
              : 'Only the clock is different. That’s enough: you can’t prove anymore that it’s the same thing.'}
      </Say>
    </>
  )
}

const kindNames = { zip: 'envelope', name: 'name', owner: 'owner', time: 'time', text: 'content' }
export function SamebytesSim({ set: _ }: { set: Sims['samebytes'] }) {
  const [care, put] = useState<m.Care[]>([]),
    t = m.twice(care)
  return (
    <>
      <Goal now={{ differ: t.differ }} />
      <Picks
        label="Before you pack"
        items={[
          { key: 'order', name: 'Sort the files by name', say: '--sort=name' },
          { key: 'time', name: 'Write the same time on all of them', say: "--mtime='2026-01-01'" },
          { key: 'owner', name: 'Leave out who packed it', say: '--owner=0 --group=0' },
          { key: 'zip', name: 'No clock on the envelope', say: 'gzip -n' },
        ]}
        on={care}
        flip={(k) => put(flip(care, k))}
      />
      {[t.a, t.b].map((cells, r) => (
        <div key={r} className="lf-bytes">
          <b>
            {r ? 'The robot, 9:41' : 'Jonna, 9:12'} <code>{t.prints[r]}</code>
          </b>
          <p role="img" aria-label={`${cells.length} bytes, ${t.differ} of them different`}>
            {cells.map((c, i) => (
              <i
                key={i}
                className={c.kind + (c.byte !== t.a[i].byte || c.byte !== t.b[i].byte ? ' off' : '')}
              >
                {c.byte.toString(16).padStart(2, '0')}
              </i>
            ))}
          </p>
        </div>
      ))}
      <ul className="lf-kinds">
        {Object.entries(kindNames).map(([k, name]) => (
          <li key={k} className={k}>
            {name}
          </li>
        ))}
      </ul>
      <Stats
        items={[
          ['Different bytes', `${t.differ} of ${t.a.length}`],
          ['Fingerprints', t.differ ? 'don’t match' : 'match'],
        ]}
      />
      <Say>
        {t.differ > 12
          ? 'The same three files, with the same content. Whoever only compares the packages would think that something’s wrong.'
          : t.differ
            ? 'Closer. Look at the colors of the framed cells: what kind of information is still slipping in?'
            : 'Byte for byte the same. Now anybody can build it again and check that nobody has added anything.'}
      </Say>
    </>
  )
}

export function ThreenumbersSim({ set: _ }: { set: Sims['threenumbers'] }) {
  const [wish, ask] = useState<m.Wish>('any'),
    [locked, lock] = useState(false),
    [robot, hire] = useState(false),
    h = m.halfYear(wish, locked, robot)
  return (
    <>
      <Goal now={{ broken: h.broken, open: h.open, updates: h.updates }} />
      <Pick
        label="maps, the library that draws the slopes"
        options={
          [
            ['any', '>=1.4.2'],
            ['minor', '~=1.4'],
            ['patch', '~=1.4.2'],
            ['exact', '==1.4.2'],
          ] as const
        }
        value={wish}
        set={ask}
      />
      <Row>
        <Toggle on={locked} set={lock}>
          Write down the exact versions (lock file)
        </Toggle>
        <Toggle on={robot} set={hire}>
          A robot tries out new ones
        </Toggle>
      </Row>
      <ol className="lf-weeks" aria-label="Twenty-six weeks">
        {h.weeks.map((w, i) => (
          <li
            key={i}
            className={w.broken ? 'bad' : w.open ? 'warm' : 'ok'}
            title={`Week ${i + 1}: ${w.v}`}
          >
            {(i === 0 || w.v !== h.weeks[i - 1].v) && <span>{w.v}</span>}
          </li>
        ))}
      </ol>
      <Key
        items={[
          ['fine', 'good'],
          ['has a known hole', 'warm'],
          ['broken for the guests', 'bad'],
        ]}
      />
      <ul className="lf-news" aria-label="What happens to the library">
        {m.releases.slice(1).map((r) => (
          <li key={r.v} className={m.allowed(wish, r.v) ? '' : 'out'}>
            <time>week {r.week + 1}</time>
            <b>{r.v}</b> {r.say}
          </li>
        ))}
      </ul>
      <Stats
        items={[
          ['Weeks broken', h.broken],
          ['Weeks with the hole', h.open],
          ['Updates by the robot', h.updates],
        ]}
      />
      <Say>
        {!locked
          ? h.broken
            ? 'Each build takes the newest one that fits. Some Monday, something is broken, and nobody in your team has changed a line.'
            : 'Nothing breaks, because nothing new gets in. The repair of week 9 doesn’t either.'
          : !robot
            ? 'Now nothing moves behind your back. It doesn’t move at all, though, and the hole stays open.'
            : h.open > 5
              ? 'The robot may only choose from what you allow, and the repair has the number 1.5.1.'
              : 'Every new version comes as a small change of its own, and the tests decide. The broken one of week 16 never got in.'}
      </Say>
    </>
  )
}

export function MovinglabelSim({ set: _ }: { set: Sims['movinglabel'] }) {
  const [name, call] = useState<m.Name>('latest'),
    [robot, hire] = useState(false),
    [patience, wait] = useState(0),
    [day, go] = useState(0),
    r = m.month(name, robot, patience),
    box = m.boxes[r.days[day]],
    label = {
      latest: '@v4',
      minor: '@v4.2',
      exact: '@v4.2.1',
      print: `@${box.print}`,
    }[name]
  return (
    <>
      <Goal now={{ bad: r.bad, late: r.late }} />
      <Pick
        label="In the recipe, you write"
        options={
          [
            ['latest', '@v4'],
            ['exact', '@v4.2.1'],
            ['print', 'the fingerprint'],
          ] as const
        }
        value={name}
        set={call}
      />
      <Row>
        <Toggle on={robot && name === 'print'} set={(v) => (hire(v), v && call('print'))}>
          A robot suggests newer fingerprints
        </Toggle>
      </Row>
      <Slide
        label="How long must a box have been there?"
        value={patience}
        set={wait}
        max={10}
        show={plural(patience, 'day')}
        off={!robot || name !== 'print'}
      />
      <ol className="lf-month" aria-label="Which box your recipe fetches on each of thirty days">
        {r.days.map((b, d) => (
          <li key={d}>
            <button
              className={m.boxes[b].tone}
              aria-pressed={d === day}
              aria-label={`Day ${d + 1}: ${m.boxes[b].print}`}
              onClick={() => go(d)}
            >
              {d + 1}
            </button>
          </li>
        ))}
      </ol>
      <Key
        items={[
          ['tested by you', 'cool'],
          ['newer, fine', 'good'],
          ['somebody’s box', 'bad'],
        ]}
      />
      <Paper
        name={`Day ${day + 1}`}
        lines={[
          `uses: arven-tools/changed-files${label}`,
          `# today: ${box.print}, “${box.v.replace('?', '')}”`,
        ]}
        hot={['uses']}
      />
      <Stats
        items={[
          ['Runs with the bad box', plural(r.bad, 'day')],
          ['Without the repair of day 21', plural(r.late, 'day')],
        ]}
      />
      <Say>
        {r.bad
          ? 'On day 11, somebody steals the maker’s account and sticks the old labels onto another box. Your recipe hasn’t changed by a single letter.'
          : !robot
            ? 'A fingerprint can’t be moved. But it doesn’t move for repairs either, so somebody has to look after it.'
            : r.late > 5
              ? 'Safe, and a bit too careful. The repair has been waiting for you for a while.'
              : 'You get what you’ve seen, and you get the repair. The bad box was discovered before your waiting time was over.'}
      </Say>
    </>
  )
}

export function StationsignsSim({ set: _ }: { set: Sims['stationsigns'] }) {
  const [where, put] = useState<m.Where>('code'),
    [missing, on] = useState<'default' | 'stop'>('default'),
    [set, hang] = useState([true, true, false]),
    r = m.signs(where, missing, set)
  return (
    <>
      <Goal
        now={{ right: r.right, builds: r.builds, silent: r.silent, careful: missing === 'stop' ? 1 : 0 }}
      />
      <Pick
        label="Where does it say which database to use?"
        options={
          [
            ['code', 'in the code'],
            ['built', 'put in while building'],
            ['start', 'on a sign at the station'],
          ] as const
        }
        value={where}
        set={put}
      />
      <Pick
        label="If there’s no sign, the app"
        options={
          [
            ['default', 'takes practice.db'],
            ['stop', 'refuses to start'],
          ] as const
        }
        value={missing}
        set={on}
      />
      <ol className="lf-signs">
        {m.stops.map((name, i) => {
          const x = r.runs[i],
            good = x.up && x.db === ['laptop.db', 'practice.db', 'guests.db'][i]
          return (
            <li key={name} data-state={!x.up ? 'stop' : good ? 'ok' : 'bad'}>
              <b>{name}</b>
              <button
                aria-pressed={set[i]}
                aria-label={`Sign: ${name}`}
                disabled={where !== 'start'}
                onClick={() => hang(set.map((s, k) => (k === i ? !s : s)))}
              >
                {where === 'start' && set[i] ? (
                  <code>DATABASE={['laptop', 'practice', 'guests'][i]}.db</code>
                ) : (
                  <span>{where === 'start' ? 'no sign' : '–'}</span>
                )}
              </button>
              <p>
                <i>{where === 'built' ? `cabin ${i + 1}` : 'the same cabin'}</i>
                {x.up ? (
                  <>
                    writes into <code>{x.db}</code>
                  </>
                ) : (
                  <>says “DATABASE is missing” and stops</>
                )}
              </p>
            </li>
          )
        })}
      </ol>
      <Stats
        items={[
          ['Right book', `${r.right} of 3`],
          ['Different cabins', r.builds],
          ['Wrong, and nobody notices', r.silent],
        ]}
      />
      <Say>
        {where === 'code'
          ? 'It worked everywhere, and the real guests’ tickets are in the practice book. On Monday, somebody will clean that one up.'
          : where === 'built'
            ? 'Each station has the right address. But now there are three different cabins, and the one for the summit was never tested.'
            : r.silent
              ? 'A friendly default is the most dangerous kind. The app looks healthy, and writes into the wrong book.'
              : r.right === 3
                ? 'One cabin, three signs. And if somebody forgets one, you hear about it before the first guest does.'
                : 'It’s down, and that’s good news: you find out during the release and not on Monday.'}
      </Say>
    </>
  )
}

export function MatkeySim({ set: _ }: { set: Sims['matkey'] }) {
  const [done, act] = useState<m.Fix[]>([]),
    [minutes, late] = useState(60),
    r = m.mat(done, minutes)
  return (
    <>
      <Goal
        now={{
          use: r.use === Infinity ? 999 : r.use,
          copies: r.copies,
          after: done.includes('rotate') ? 1 : 0,
          before: r.never ? 1 : 0,
        }}
      />
      <Picks
        label="Jonna has pushed a key by mistake. And now?"
        items={[
          { key: 'delete', name: 'Delete the line, and commit again' },
          { key: 'rewrite', name: 'Rewrite the history, and force it' },
          { key: 'rotate', name: 'Make a new key, and switch off the old one' },
          { key: 'block', name: 'Next time: a check that refuses the push' },
        ]}
        on={done}
        flip={(k) => act(flip(done, k))}
      />
      <Slide
        label="The old key is switched off after"
        value={minutes}
        set={late}
        max={120}
        step={2}
        show={`${minutes} min`}
        off={!done.includes('rotate') || r.never}
      />
      <ul className="lf-mat" aria-label="Where the key is">
        {r.places.map((p) => (
          <li key={p.name} data-there={p.there || undefined} data-dead={!r.works || undefined}>
            <i>{p.there ? <KeyRound /> : <Check />}</i>
            {p.name}
          </li>
        ))}
      </ul>
      <Stats
        items={[
          ['Copies of the key', r.copies],
          [
            'A stranger can use it',
            r.use === Infinity ? 'until you notice' : r.use ? `for ${r.use} min` : 'never',
          ],
        ]}
      />
      <Say>
        {r.never
          ? 'The cheapest leak is the one that never happens. The check looks for patterns that keys have, before anything leaves the laptop.'
          : !r.works
            ? r.use
              ? 'Now all the copies are worthless. Robots needed about four minutes to find it, so every minute counts.'
              : 'All the copies are worthless, and nobody had enough time to try one.'
            : done.includes('rewrite')
              ? 'The repository looks clean. But you can’t rewrite what others have already fetched.'
              : done.includes('delete')
                ? 'The newest version is clean, and the one before it isn’t. Git forgets nothing, that’s its job.'
                : 'Whoever finds it can use it, and the bill comes to Arven.'}
      </Say>
    </>
  )
}

export function MeltingkeySim({ set: _ }: { set: Sims['meltingkey'] }) {
  const [repo, only] = useState<m.Repo>('any'),
    [spot, from] = useState<m.Spot>('any'),
    [hours, last] = useState(8760),
    [may, let_] = useState<'all' | 'up'>('all'),
    r = m.melt(repo, spot, hours, may)
  return (
    <>
      <Goal now={{ wrong: r.wrong, harm: r.harm }} />
      <Pick
        label="Which project?"
        options={
          [
            ['any', 'any'],
            ['ours', 'arven/*'],
            ['lift', 'arven/lift'],
          ] as const
        }
        value={repo}
        set={only}
      />
      <Pick
        label="From where?"
        options={
          [
            ['any', 'anywhere'],
            ['main', 'the branch main'],
            ['production', 'the environment production'],
          ] as const
        }
        value={spot}
        set={from}
      />
      <Pick
        label="The key lasts"
        options={
          [
            [8760, 'a year'],
            [1, 'an hour'],
          ] as const
        }
        value={hours}
        set={last}
      />
      <Pick
        label="It opens"
        options={
          [
            ['all', 'every door'],
            ['up', 'only the release'],
          ] as const
        }
        value={may}
        set={let_}
      />
      <Paper name="The rule in the cloud" lines={[`sub: ${m.letterRule(repo, spot)}`]} hot={['sub']} />
      <ul className="lf-letters" aria-label="Five letters from robots">
        {r.list.map((l) => (
          <li key={l.key} data-right={l.right || undefined}>
            <i className={l.in ? 'in' : ''}>{l.in ? <KeyRound /> : <LockKeyhole />}</i>
            <span>
              {l.name}
              <code>
                repo:<mark className={l.repoFits ? 'fit' : ''}>{l.repo}</mark>:
                <mark className={l.spotFits ? 'fit' : ''}>{l.spot}</mark>
              </code>
            </span>
            <small>
              {l.in ? 'gets a key' : 'no key'}
              {!l.right && (l.in ? ', and shouldn’t' : ', but needs one')}
            </small>
          </li>
        ))}
      </ul>
      <Say>
        {repo === 'any'
          ? 'A star for the project means: any of the many millions on GitHub. Whoever has an account gets a key to your summit.'
          : spot === 'main'
            ? 'Nearly. But if a job uses an environment, its letter names the environment and not the branch. So even the release stays outside.'
            : r.wrong
              ? 'The strangers are out. Still, a pull request can start the robot, and it would get the same key as the release.'
              : r.harm > 1
                ? 'Only the release gets a key now. If somebody steals it, how long is it worth something, and what does it open?'
                : 'One project, one place, one hour, one door. Nobody has to keep this key secret for years, since it doesn’t live that long.'}
      </Say>
    </>
  )
}

export function PartslistSim({ set: _ }: { set: Sims['partslist'] }) {
  const [part, look] = useState<m.Part>('mail'),
    [list, write] = useState<'none' | 'own' | 'deep'>('none'),
    [seal, sign] = useState(false),
    [check, guard] = useState(false),
    h = m.hold(part, list, seal, check)
  return (
    <>
      <Goal now={{ missed: h.missed, hours: h.hours, fake: h.fake, knot: part === 'knot' ? 1 : 0 }} />
      <Pick
        label="Tonight, a hole was found in"
        options={m.partNames.map((p) => [p, p] as const)}
        value={part}
        set={look}
      />
      <Pick
        label="Each cabin has"
        options={
          [
            ['none', 'no list of parts'],
            ['own', 'a list of what you’ve ordered'],
            ['deep', 'a list of really all parts'],
          ] as const
        }
        value={list}
        set={write}
      />
      <Row>
        <Toggle on={seal} set={sign}>
          The robot seals what it has built
        </Toggle>
        <Toggle on={check} set={guard}>
          The summit checks the seal
        </Toggle>
      </Row>
      <ol className="lf-cabins" aria-label="Twenty-four cabins">
        {m.fleet24.map((c, i) => {
          const fake = c.no === m.FAKE,
            out = fake && !h.fake
          return (
            <li
              key={c.no}
              className={out ? 'out' : h.found[i] ? 'found' : h.has[i] ? 'hidden' : ''}
              title={[...c.own, ...c.deep].join(', ') || 'only its own code'}
            >
              <b>{c.no}</b>
              <small>{out ? 'no seal' : h.found[i] ? part : h.has[i] ? '?' : ''}</small>
              {seal && !fake && <Check aria-label="sealed" />}
              {fake && !out && check && <X aria-label="not from us" />}
            </li>
          )
        })}
      </ol>
      <Stats
        items={[
          ['Cabins with the hole', `${h.found.filter(Boolean).length} found`],
          ['Overlooked', h.missed],
          ['Until you know', h.hours > 1 ? `${h.hours} hours` : '5 minutes'],
          ['Foreign cabins on the cable', h.fake],
        ]}
      />
      <Say>
        {list === 'none'
          ? 'Somebody has to open 24 cabins and look inside, tonight. That’s an hour and a half for each.'
          : h.missed
            ? 'Nobody has ordered knot, so it’s not on the list. But maps and pay have brought it along, and there it is, ten times.'
            : h.fake
              ? 'You know what’s inside of yours. Number 14 looks the same, but it wasn’t built by your robot. Who would notice?'
              : 'You know what’s inside, and you know who built it. Number 14 has to stay in the valley.'}
      </Say>
    </>
  )
}
