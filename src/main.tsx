import { labIndex } from './design/cases'
import { conceptLabs } from './concepts/course'
import { archLabs } from './arch/course'
import { osLabs } from './os/course'
import { labMenu } from './llm/course'
import { Suspense, lazy, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BookOpen, Box, FlaskConical, Layers, Pencil } from 'lucide-react'
import '@fontsource-variable/figtree'
import './style.css'
import {
  allLessons as lessons,
  courseOf,
  isLast,
  machine,
  systems,
  courses,
  dsa,
  language,
  operating,
  architecture,
  design,
  agents,
  intelligence,
  interfaces,
  commands,
  people,
  internet,
  networks,
  scale,
  webapps,
  clouds,
  harbor,
  native,
  compiler,
  concurrency,
  gpu,
  pipelines,
  versions,
  blueprints,
  software,
  neural,
  vision,
  picks,
  vectors,
  retrieval,
  nlp,
  rl,
  qa,
  unix,
  robot,
  structures,
  algorithms,
  security,
  databases,
  concepts,
} from './courses'
import { systemLabs } from './SystemLabs'
import { ThemeSwitch } from './Theme'
import { Account, ProfileMenu } from './Account'
import { Learn, Courses, Practice } from './Library'
import { Labs, ConceptMap } from './Labs'
import { Studio } from './Studio'
import { isSim } from './sims/Gallery'
import { sims, type SimName } from './sims/model'
import { shelf } from './read/library'
import { type Progress, type Attempt, merge, storageKey, read } from './progress'
// Explanation text loads with the first lesson, not with the home page.
const Player = lazy(() => import('./Player').then((m) => ({ default: m.Player })))
const navigation = [
  ['Courses', Layers],
  ['Learn', BookOpen],
  ['Practice', Pencil],
  ['Labs', FlaskConical],
] as const
function route() {
  const path = location.hash.slice(1)
  return !path || path === 'home' ? 'courses' : path
}
function App() {
  const [url, navigate] = useState(route)
  const [page, slug, mode] = url.split('/')
  const [p, update] = useState<Progress>(read)
  const [failed, warn] = useState(false)
  const lesson = page === 'lesson' ? lessons[Number(slug) - 1] : undefined
  const [opened, remember] = useState<number | undefined>(lesson?.id)
  const direct = courses.find((c) => c.path === page)
  const course =
    direct ??
    (lesson
      ? courseOf(lesson.id)
      : page === 'map' || page === 'practice'
        ? (courses.find((c) => c.path === slug) ?? machine)
        : page === 'labs' && /^db-[0-9]$/.test(slug)
          ? databases
          : page === 'labs' && /^agent-(\d|1[01])$/.test(slug)
            ? agents
            : page === 'labs' && /^ai-(\d|1[01])$/.test(slug)
              ? intelligence
              : page === 'labs' && /^ux-[0-4]$/.test(slug)
                ? interfaces
                : page === 'labs' && /^blueprint-(\d|1[0-3])$/.test(slug)
                  ? blueprints
                  : page === 'labs' && /^software-(\d|1[0-6])$/.test(slug)
                    ? software
                    : page === 'labs' && /^neural-(\d|1[0-4])$/.test(slug)
                      ? neural
                      : page === 'labs' && /^vision-\d$/.test(slug)
                        ? vision
                        : page === 'labs' && /^systems-(\d|1[0-3])$/.test(slug)
                          ? systems
                          : page === 'labs' && /^git-[0-5]$/.test(slug)
                            ? versions
                            : page === 'labs' && /^cicd-[0-5]$/.test(slug)
                              ? pipelines
                              : page === 'labs' && /^gpu-[0-8]$/.test(slug)
                                ? gpu
                                : page === 'labs' && /^concurrency-[0-7]$/.test(slug)
                                  ? concurrency
                                  : page === 'labs' && /^compiler-(\d|1[0-3])$/.test(slug)
                                    ? compiler
                                    : page === 'labs' && /^native-[0-6]$/.test(slug)
                                      ? native
                                      : page === 'labs' && /^docker-[0-5]$/.test(slug)
                                        ? harbor
                                        : page === 'labs' && /^cloud-[0-9]$/.test(slug)
                                          ? clouds
                                          : page === 'labs' && /^web-[0-5]$/.test(slug)
                                            ? webapps
                                            : page === 'labs' && /^scale-(\d|1[0-4])$/.test(slug)
                                              ? scale
                                              : page === 'labs' && /^networking-[0-8]$/.test(slug)
                                                ? networks
                                                : page === 'labs' && /^net-[0-6]$/.test(slug)
                                                  ? internet
                                                  : page === 'labs' && /^hci-[0-6]$/.test(slug)
                                                    ? people
                                                    : page === 'labs' && /^terminal-[0-3]$/.test(slug)
                                                      ? commands
                                                      : page === 'labs' && labIndex(slug) >= 0
                                                        ? design
                                                        : page === 'labs' && isSim(slug)
                                                          ? courses.find(
                                                              (c) =>
                                                                c.title ===
                                                                sims[slug.slice(4) as SimName].course,
                                                            )!
                                                          : page === 'labs' &&
                                                              conceptLabs.some((l) => l[0] === slug)
                                                            ? concepts
                                                            : page === 'labs' &&
                                                                archLabs.some((l) => l[0] === slug)
                                                              ? architecture
                                                              : page === 'labs' &&
                                                                  osLabs.some((l) => l[0] === slug)
                                                                ? operating
                                                                : page === 'labs' &&
                                                                    labMenu.some((l) => l[0] === slug)
                                                                  ? language
                                                                  : page === 'labs' &&
                                                                      slug === 'interviews'
                                                                    ? dsa
                                                                    : page === 'labs' &&
                                                                        systemLabs.some(
                                                                          (lab) => lab.slug === slug,
                                                                        )
                                                                      ? systems
                                                                      : page === 'labs' &&
                                                                          /^picks-[0-7]$/.test(slug)
                                                                        ? picks
                                                                        : page === 'labs' &&
                                                                            /^vectors-[0-4]$/.test(slug)
                                                                          ? vectors
                                                                          : page === 'labs' &&
                                                                              /^retrieval-[0-4]$/.test(
                                                                                slug,
                                                                              )
                                                                            ? retrieval
                                                                            : page === 'labs' &&
                                                                                /^nlp-[0-9]$/.test(slug)
                                                                              ? nlp
                                                                              : page === 'labs' &&
                                                                                  /^rl-[0-9]$/.test(slug)
                                                                                ? rl
                                                                                : page === 'labs' &&
                                                                                    /^qa-[0-7]$/.test(
                                                                                      slug,
                                                                                    )
                                                                                  ? qa
                                                                                  : page === 'labs' &&
                                                                                      /^unix-[0-9]$/.test(
                                                                                        slug,
                                                                                      )
                                                                                    ? unix
                                                                                    : page === 'labs' &&
                                                                                        /^robot-(?:[0-9]|10)$/.test(
                                                                                          slug,
                                                                                        )
                                                                                      ? robot
                                                                                      : page ===
                                                                                            'labs' &&
                                                                                          /^structures-(\d|1[0-4])$/.test(
                                                                                            slug,
                                                                                          )
                                                                                        ? structures
                                                                                        : page ===
                                                                                              'labs' &&
                                                                                            /^algorithms-(\d|1[0-3])$/.test(
                                                                                              slug,
                                                                                            )
                                                                                          ? algorithms
                                                                                          : page ===
                                                                                                'labs' &&
                                                                                              /^security-[0-8]$/.test(
                                                                                                slug,
                                                                                              )
                                                                                            ? security
                                                                                            : courseOf(
                                                                                                p.last
                                                                                                  ?.id,
                                                                                              ))
  // Fetch the pages of the course together with the player.
  if (lesson) shelf(course.path)
  const practicePath = course === machine ? 'practice' : 'practice/' + course.path
  const onCourse = !!direct
  useEffect(() => {
    const onHash = () => {
      navigate(route())
      window.scrollTo(0, 0)
    }
    const onStorage = (event: StorageEvent) => {
      if (event.key === storageKey)
        update((old) => {
          const joined = merge(old, read())
          return JSON.stringify(old) === JSON.stringify(joined) ? old : joined
        })
    }
    window.addEventListener('hashchange', onHash)
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener('hashchange', onHash)
      window.removeEventListener('storage', onStorage)
    }
  }, [])
  useEffect(() => {
    document.title =
      (lesson?.title ?? (onCourse ? course.title : page[0].toUpperCase() + page.slice(1))) +
      ' · BitLearn'
  }, [page, lesson, course, onCourse])
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(p))
      warn(false)
    } catch {
      warn(true)
    }
  }, [p])
  function save(id: number, patch: Partial<Attempt>) {
    const at = Date.now()
    update((old) => ({
      ...old,
      last: { id, at },
      work: { ...old.work, [id]: { ...(old.work[id] ?? { step: 0 }), ...patch, at } },
    }))
  }
  function begin(id: number, practice = false) {
    const work = p.work[id]
    if ((work?.passed && work.step === 1 && work.page === undefined) || practice)
      save(id, {
        answer: undefined,
        draft: undefined,
        page: undefined,
        passed: false,
        step: 0,
        help: false,
      })
    else save(id, {})
    remember(id)
    location.hash = 'lesson/' + id + (practice ? '/practice' : '')
  }
  function exit() {
    if (lesson) remember(lesson.id)
    location.hash = course.path
  }
  return (
    <>
      {failed && (
        <div className="warning">
          This browser could not save your work, so <a href="#settings">export a backup in Settings</a>
        </div>
      )}
      <header hidden={!!lesson}>
        <div className="bar">
          <a className="brand" href="#courses">
            <Box />
            BitLearn
          </a>
          <nav>
            {navigation.map(([label, Icon]) => (
              <a
                href={
                  '#' +
                  (label === 'Learn'
                    ? course.path
                    : label === 'Practice'
                      ? practicePath
                      : label.toLowerCase())
                }
                aria-current={
                  (label === 'Learn' && onCourse) ||
                  page === label.toLowerCase() ||
                  (label === 'Labs' && ['map', 'studio'].includes(page))
                    ? 'page'
                    : undefined
                }
                key={label}
              >
                <Icon />
                {label}
              </a>
            ))}
          </nav>
          <div className="tools">
            <ThemeSwitch />
            <ProfileMenu page={page} />
          </div>
        </div>
      </header>
      <Account page={page} p={p} add={(incoming) => update((old) => merge(old, incoming))} />
      {lesson ? (
        <Suspense fallback={<main className="player" aria-busy="true" />}>
          <Player
            key={lesson.id}
            lesson={lesson}
            w={p.work[lesson.id] || { step: 0, at: 0 }}
            save={(patch) => save(lesson.id, patch)}
            exit={exit}
            advance={() => {
              if (mode === 'practice') {
                location.hash = practicePath
              } else if (isLast(lesson.id)) exit()
              else {
                const list = course.lessons
                begin(list[list.findIndex((l) => l.id === lesson.id) + 1].id)
              }
            }}
            practice={mode === 'practice'}
            starred={p.stars[lesson.id] > 0}
            star={() =>
              update((old) => ({
                ...old,
                stars: { ...old.stars, [lesson.id]: Date.now() * (old.stars[lesson.id] > 0 ? -1 : 1) },
              }))
            }
          />
        </Suspense>
      ) : page === 'profile' || page === 'settings' ? null : (
        <main>
          {page === 'courses' ? (
            <Courses p={p} begin={begin} />
          ) : page === 'practice' ? (
            <Practice course={course} p={p} begin={begin} />
          ) : page === 'labs' ? (
            <Labs slug={slug} />
          ) : page === 'map' ? (
            <ConceptMap key={course.path} course={course} begin={begin} />
          ) : page === 'studio' ? (
            <Studio />
          ) : (
            <Learn
              key={course.path}
              course={course}
              p={p}
              begin={begin}
              openUnit={opened && courseOf(opened) === course ? lessons[opened - 1].unit : undefined}
            />
          )}
        </main>
      )}
    </>
  )
}
try {
  document.documentElement.classList.toggle('dark', localStorage.getItem('bitlearn.theme') === 'dark')
} catch {}
createRoot(document.getElementById('root')!).render(<App />)
if (import.meta.env.PROD && 'serviceWorker' in navigator)
  navigator.serviceWorker.register('./sw.js').catch(() => console.warn('Offline cache unavailable'))
