import { useState } from 'react'
import { ArrowDown, ArrowUp, GitMerge, Printer } from 'lucide-react'
import { crew } from '../read/tape'
import { Face, PastView } from '../read/Tape.tsx'
import { Do, Goal, Pick, plural, Reset, Row, Say, Stats } from './kit'
import * as m from './strands'
import { Places } from './Takes.tsx'
import type { Sims } from './model'
import './tapes.css'

// Many Versions at Once
export function StickiesSim({ set: _ }: { set: Sims['stickies'] }) {
  const [steps, act] = useState<m.Sticker[]>([]),
    w = m.wander(steps),
    full = steps.length >= m.most
  return (
    <>
      <Goal now={{ ahead: w.ahead, behind: w.behind, left: w.ghosts, loose: +w.detached }} />
      <div className="tk-commands" role="group" aria-label="Commands">
        {(Object.keys(m.stickers) as m.Sticker[]).map((k) => (
          <button key={k} disabled={full} onClick={() => act([...steps, k])}>
            {m.stickers[k]}
          </button>
        ))}
      </div>
      <Places list={[{ ...w.place, name: 'The songs', note: undefined }]} />
      <Say>{full ? 'That’s enough for one evening. Take a step back, or start over.' : w.say}</Say>
      <Stats
        items={[
          ['Only in main', w.has ? plural(w.behind, 'commit') : '–'],
          ['Only in loud', w.has ? plural(w.ahead, 'commit') : 'no such branch'],
        ]}
      />
      <Row>
        <Do run={() => act(steps.slice(0, -1))} off={!steps.length}>
          One step back
        </Do>
        <Reset run={() => act([])} />
      </Row>
    </>
  )
}

const ends: Record<m.Outcome, [name: string, say: string]> = {
  done: ['Already up to date', 'Main has everything that loud has. There’s nothing to do.'],
  forward: [
    'Fast-forward',
    'Main hasn’t gone on since the meeting point. Git only moves the note forward, and no new commit is needed.',
  ],
  both: [
    'A merge commit',
    'Both sides have gone on. Git compares each of them with the meeting point, puts both changes together, and makes a commit with two parents.',
  ],
}
export function MeetingpointSim({ set: _ }: { set: Sims['meetingpoint'] }) {
  const [two, move] = useState<m.Two>({ into: 8, from: 6 }),
    [note, hold] = useState<keyof m.Two>('into'),
    [seen, see] = useState<m.Outcome[]>(['both']),
    x = m.meet(two)
  const put = (at: number) => {
    const next = { ...two, [note]: at },
      o = m.meet(next).outcome
    move(next)
    if (!seen.includes(o)) see([...seen, o])
  }
  return (
    <>
      <Goal now={{ kinds: seen.length }} />
      <Pick
        label="Which note are you moving?"
        options={[
          ['into', 'main'],
          ['from', 'loud'],
        ]}
        value={note}
        set={hold}
      />
      <PastView p={x.picture} pick={put} on={x.at} />
      <p className="tk-verdict">
        <GitMerge />
        <span>
          <code>git merge loud</code>
          <b>{ends[x.outcome][0]}</b>
        </span>
      </p>
      <Say>{ends[x.outcome][1]}</Say>
      <Stats
        items={[
          ['Meeting point', x.base],
          ['New in main since then', x.ours.length ? x.ours.toReversed().join(', ') : 'nothing'],
          ['New in loud since then', x.theirs.length ? x.theirs.toReversed().join(', ') : 'nothing'],
        ]}
      />
    </>
  )
}

export function BothwroteSim({ set: _ }: { set: Sims['bothwrote'] }) {
  const [tilda, hers] = useState(m.hers),
    [kofi, his] = useState(m.his),
    u = m.united(tilda, kofi)
  return (
    <>
      <Goal now={{ clash: u.clashes, tilda: u.tilda, kofi: u.kofi }} />
      <div className="tk-texts">
        <section>
          <b>Where both began</b>
          <pre>{m.chorus}</pre>
        </section>
        {(
          [
            ['T', tilda, hers],
            ['K', kofi, his],
          ] as const
        ).map(([who, text, set]) => (
          <label key={who}>
            <b>
              <Face who={who} /> {crew[who]}’s version
            </b>
            <textarea
              aria-label={crew[who] + '’s version'}
              rows={7}
              value={text}
              maxLength={300}
              spellCheck={false}
              onChange={(e) => set(e.target.value)}
            />
          </label>
        ))}
      </div>
      <div className="tk-result">
        <b>
          <GitMerge /> What Git makes of it
        </b>
        <ol>
          {u.rows.map((r, i) => (
            <li key={i} data-kind={r.kind}>
              <i>
                {
                  { ours: 'T', left: 'T', theirs: 'K', right: 'K', twin: 'T K', calm: '', mark: '' }[
                    r.kind
                  ]
                }
              </i>
              <span>{r.text || ' '}</span>
            </li>
          ))}
        </ol>
      </div>
      <Say>
        {u.clashes
          ? `${plural(u.clashes, 'conflict')}. Both have changed the same spot, in different ways. Lines right next to each other count as the same spot.`
          : u.tilda && u.kofi
            ? 'No conflict. Both changes are in, and nobody had to do anything.'
            : 'No conflict, because only one of them has changed something.'}
      </Say>
      <Reset run={() => (hers(m.hers), his(m.his))} />
    </>
  )
}

export function ReplaySim({ set: _ }: { set: Sims['replay'] }) {
  const [way, go] = useState<'merge' | 'rebase'>('merge'),
    [how, act] = useState<m.Catch>(),
    r = m.replay(way, how)
  return (
    <>
      <Goal now={{ rebased: +(way === 'rebase'), twins: how ? r.twins : 9, bass: +r.bass }} />
      <Pick
        label="Tilda brings in the news from main"
        options={[
          ['merge', 'git merge'],
          ['rebase', 'git rebase'],
        ]}
        value={way}
        set={(w) => (go(w), act(undefined))}
      />
      <Pick<m.Catch | 'fetch'>
        label="Then Kofi, who has the branch, too"
        options={[
          ['fetch', 'only looks'],
          ['pull', 'git pull'],
          ['rebase', 'git pull --rebase'],
          ['reset', 'git reset --hard origin/loud'],
        ]}
        value={how ?? 'fetch'}
        set={(k) => act(k === 'fetch' ? undefined : k)}
      />
      <Places list={r.places} />
      <Stats
        items={[
          ['Changes that Kofi has twice', r.twins],
          ['Merge commits', r.knots],
          ['Kofi’s bass', r.bass ? 'still there' : 'gone'],
        ]}
      />
      <Say>
        {!how
          ? way === 'rebase'
            ? 'Tilda’s two commits are copies now, with new names. Kofi still has the old ones, with the bass on top.'
            : 'A new commit ties both lines together. All the old names are still valid.'
          : r.twins
            ? 'For Git, the copies are four different commits. So Kofi now has the loud verse and the loud ending twice.'
            : !r.bass
              ? 'Clean, but Kofi’s own commit went over the edge. The reflog still has it.'
              : way === 'rebase'
                ? 'Git noticed which commits were only old copies, and has put nothing but the bass on top of the new ones.'
                : how === 'rebase'
                  ? 'The bass moved to the top. Nothing is there twice, and only one merge commit is left.'
                  : 'Everything fits, since nobody has swapped anything out. The picture gets a little busier each time.'}
      </Say>
    </>
  )
}

export function TidyupSim({ set: _ }: { set: Sims['tidyup'] }) {
  const [tasks, plan] = useState<m.Task[]>(m.plan),
    t = m.tidied(tasks)
  const move = (i: number, by: number) => {
      const next = [...tasks]
      ;[next[i], next[i + by]] = [next[i + by], next[i]]
      plan(next)
    },
    turn = (i: number, act: m.Act) => plan(tasks.map((x, k) => (k === i ? { ...x, act } : x)))
  return (
    <>
      <Goal now={{ commits: t.stopped ? 9 : t.now.length, same: t.same, mixed: t.mixed }} />
      <ol className="tk-todo" aria-label="The to-do list, the oldest commit first">
        {tasks.map(({ key, act }, i) => {
          const say = m.messy[key].say
          return (
            <li key={key} data-act={act}>
              <span>
                <b>{say}</b>
                <code>{m.messy[key].file}</code>
              </span>
              <div role="group" aria-label={say}>
                {(['pick', 'fixup', 'drop'] as const).map((a) => (
                  <button key={a} aria-pressed={act === a} onClick={() => turn(i, a)}>
                    {a}
                  </button>
                ))}
              </div>
              <button aria-label={'Up: ' + say} disabled={!i} onClick={() => move(i, -1)}>
                <ArrowUp />
              </button>
              <button
                aria-label={'Down: ' + say}
                disabled={i === tasks.length - 1}
                onClick={() => move(i, 1)}
              >
                <ArrowDown />
              </button>
            </li>
          )
        })}
      </ol>
      <div className="tk-after" aria-live="polite">
        <b>What the others will see</b>
        {t.stopped ? (
          <p>
            {t.first
              ? 'Git stops. There’s no commit before the first one that it could go into.'
              : 'Git stops with a conflict. A change comes before the lines that it changes, or those lines were dropped.'}
          </p>
        ) : (
          <ol>
            {t.now.map((c, i) => (
              <li key={i} data-mixed={c.files.length > 1 || undefined}>
                <strong>{c.say}</strong>
                <small>{c.files.length ? c.files.join(', ') : 'changes nothing'}</small>
              </li>
            ))}
          </ol>
        )}
      </div>
      <Say>
        {t.stopped
          ? 'In real life, you’d fix the spot or call the whole thing off with git rebase --abort.'
          : t.same
            ? 'The songs at the end are the same as before, down to the last letter.'
            : `Careful, ${t.missing.join(' and ')} ${t.missing.length > 1 ? 'aren’t' : 'isn’t'} the way ${t.missing.length > 1 ? 'they were' : 'it was'} before.`}
      </Say>
      <Reset run={() => plan(m.plan())} />
    </>
  )
}

export function ConcertSim({ set: _ }: { set: Sims['concert'] }) {
  const [start, from] = useState<'tag' | 'main'>('main'),
    [picks, choose] = useState<number[]>([]),
    p = m.printed(start, picks)
  return (
    <>
      <Goal now={{ fixed: p.fixed, strange: p.strange, clash: p.clash }} />
      <Pick
        label="The branch for the printer starts at"
        options={[
          ['main', 'main'],
          ['tag', 'the tag v1.0'],
        ]}
        value={start}
        set={from}
      />
      <div className="tk-files tk-wishes" role="group" aria-label="git cherry-pick">
        {m.wishes.map((w, i) => (
          <button
            key={i}
            aria-pressed={start === 'main' || picks.includes(i)}
            disabled={start === 'main'}
            onClick={() =>
              choose(
                (picks.includes(i) ? picks.filter((x) => x !== i) : [...picks, i]).sort((a, b) => a - b),
              )
            }
          >
            <Face who={w.who[0]} />
            <span>
              <b>{w.say}</b>
            </span>
          </button>
        ))}
      </div>
      <div className="tk-print">
        <b>
          <Printer /> What the printer gets
        </b>
        {p.pages.map((x) => (
          <section key={x.name} aria-label={x.name}>
            {x.lines.map((l, i) => (
              <span key={i} data-kind={l.kind}>
                {l.text}
              </span>
            ))}
          </section>
        ))}
      </div>
      <Say>
        {p.strange
          ? `${plural(p.strange, 'line')} on these pages ${p.strange > 1 ? 'aren’t' : 'isn’t'} ready for anybody to see.`
          : p.fixed === 2
            ? 'The version from last week, with the right time in both places. Nothing else has changed.'
            : p.fixed
              ? 'One page says seven, the other one eight. The correction consists of two commits.'
              : 'That’s last week’s version. It still says seven o’clock.'}
      </Say>
      <Places list={[{ ...p.place, name: 'The songs', note: undefined }]} />
    </>
  )
}
