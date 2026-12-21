import { useState } from 'react'
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Check,
  Layers,
  BookOpen,
  Search,
  Bookmark,
  Network,
} from 'lucide-react'
import { catalog, short } from './catalog'
import { lessons, units, type Lesson } from './course'
import { reviewAfter, type Progress } from './progress'
type Open = (id: number, practice?: boolean) => void
type Props = { p: Progress; begin: Open }
const go = (to: string) => {
  location.hash = to
}
export function Art({ i }: { i: number }) {
  return <img alt="" className="art" src={'./icon-' + i + '.webp'} />
}
export function Row({
  l,
  p,
  run,
  active = false,
}: {
  l: Lesson
  p: Progress
  run: () => void
  active?: boolean
}) {
  const done = !!p.work[l.id]?.finished
  return (
    <button className={'row ' + (active ? 'current ' : '') + (done ? 'done' : '')} onClick={run}>
      <span className="track">
        <i>{done && <Check size={14} strokeWidth={3} />}</i>
      </span>
      <Art
        i={
          l.id % 8 === 0
            ? 7
            : l.unit === 0
              ? l.id - 1
              : (l.id + l.unit * 2) % 8 === 7
                ? 8
                : (l.id + l.unit * 2) % 8
        }
      />
      <span className="rowtext">
        <b>{l.title}</b>
        <small>
          {l.minutes} min{p.stars[l.id] > 0 && <Bookmark size={15} fill="#ffcf21" />}
        </small>
      </span>
      <ChevronRight />
    </button>
  )
}
export function Learn({ p, begin, openUnit }: Props & { openUnit?: number }) {
  const next = lessons.find((l) => !p.work[l.id]?.finished)
  const last = p.last?.id
  const target = last && p.work[last] && !p.work[last].finished ? last : (next?.id ?? 1)
  const [expanded, toggle] = useState<number[]>(
    Array.from(new Set([openUnit ?? Math.floor((target - 1) / 8), Math.floor((target - 1) / 8)])),
  )
  return (
    <div className="overview">
      <section className="summary">
        <img
          className="machine"
          src="./machine.webp"
          alt="A machine sorting blue spheres, golden cubes and coral pyramids"
        />
        <h1>Machine Learning</h1>
        <p>
          {next
            ? 'Learn how machines find patterns in data and make predictions.'
            : 'Course complete! You finished all 88 lessons. Revisit a favorite or choose a new challenge in Practice.'}
        </p>
        <div className="meta">
          <span>
            <Layers />
            {units.length} units
          </span>
          <span>
            <BookOpen />
            {lessons.length} lessons
          </span>
        </div>
        <button className="pill" onClick={() => begin(target)}>
          {!next ? 'Review course' : p.last ? 'Continue course' : 'Start course'} <ArrowRight />
        </button>
      </section>
      <section className="units">
        {units.map((name, i) => {
          const group = lessons.slice(8 * i, 8 * i + 8),
            show = expanded.includes(i)
          return (
            <section className="unit" key={name}>
              <button
                className="disclose"
                aria-expanded={show}
                onClick={() => toggle(show ? expanded.filter((x) => x !== i) : [...expanded, i])}
              >
                <span>
                  <small>Unit {i + 1}</small>
                  <b>{name}</b>
                </span>
                <span className="count">{group.filter((l) => p.work[l.id]?.finished).length} / 8</span>
                <ChevronDown />
              </button>
              {show && (
                <div className="path">
                  {group.map((l) => (
                    <Row key={l.id} l={l} p={p} active={target === l.id} run={() => begin(l.id)} />
                  ))}
                </div>
              )}
            </section>
          )
        })}
        <button className="maplink" onClick={() => go('map')}>
          <Network /> Explore the concept map <ArrowRight />
        </button>
      </section>
    </div>
  )
}
export function Courses({ p, begin }: Props) {
  const [q, search] = useState('')
  const text = q.trim().toLowerCase()
  const hits = lessons.filter(
    (l) =>
      text && (l.title + ' ' + units[l.unit] + ' ' + l.prompt + ' ' + l.why).toLowerCase().includes(text),
  )
  const groups = Object.entries(catalog)
    .map(([category, names]) => ({
      category,
      names: names.filter((name) => (category + ' ' + name).toLowerCase().includes(text)),
    }))
    .filter((x) => x.names.length)
  return (
    <section className="page">
      <h1>Courses</h1>
      <p>Machine Learning is ready. The remaining subjects are planned for later parts.</p>
      <label className="search">
        <Search />
        <input
          type="search"
          aria-label="Search courses and lessons"
          placeholder="Search courses and lessons"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
      </label>
      {hits.length > 0 && (
        <>
          <h2>Machine Learning lessons</h2>
          {hits.map((l) => (
            <Row key={l.id} l={l} p={p} run={() => begin(l.id)} />
          ))}
        </>
      )}
      {groups.map(({ category, names }) => (
        <div key={category}>
          <h2>{category}</h2>
          {names.map((name) =>
            name === 'Machine Learning' ? (
              <button key={name} className="listitem" onClick={() => go('learn')}>
                <Art i={0} />
                {name}
                <ArrowRight />
              </button>
            ) : (
              <div key={name} className="listitem">
                {name}
                <small>{short.has(name) ? 'Short · ' : ''}Planned</small>
              </div>
            ),
          )}
        </div>
      ))}
      {!hits.length && !groups.length && <p>No matches. Try “trees” or “gradient”.</p>}
    </section>
  )
}
export function Practice({ p, begin }: Props) {
  const [tab, setTab] = useState('Review')
  const due = lessons.filter((l) => p.work[l.id]?.finished && reviewAfter(p.work[l.id]) <= Date.now())
  const saved = lessons.filter((l) => p.stars[l.id] > 0)
  const completed = lessons.filter((l) => p.work[l.id]?.finished)
  const list = tab === 'Review' ? due : tab === 'Bookmarks' ? saved : completed
  return (
    <section className="page">
      <h1>Practice</h1>
      <p>{completed.length} of 88 lessons complete. Revisit a difficult idea or try a challenge.</p>
      <div className="tabs">
        {['Review', 'Bookmarks', 'Completed'].map((t) => (
          <button key={t} aria-pressed={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>
      {list.length === 0 ? (
        <p>
          {tab === 'Bookmarks'
            ? 'Use the bookmark in a lesson to save it here.'
            : tab === 'Review'
              ? 'You’re up to date. Completed lessons return for review after a delay.'
              : 'Your completed lessons will appear here.'}
        </p>
      ) : (
        list.map((l) => <Row key={l.id} l={l} p={p} run={() => begin(l.id, true)} />)
      )}
      <h2>Unit challenges</h2>
      {units.map((u, i) => (
        <button key={u} className="listitem" onClick={() => begin((i + 1) * 8, true)}>
          <Art i={7} />
          {u}
          <ChevronRight />
        </button>
      ))}
    </section>
  )
}
