import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BookOpen, Box, FlaskConical, Layers, Pencil } from 'lucide-react'
import '@fontsource-variable/figtree'
import './style.css'
import { lessons } from './course'
import { ThemeSwitch } from './Theme'
import { Account } from './Account'
import { Learn, Courses, Practice } from './Library'
import { Player } from './Player'
import { Labs, ConceptMap } from './Labs'
import { Studio } from './Studio'
import { type Progress, type Attempt, merge, storageKey, read } from './progress'
const navigation = [
  ['Learn', BookOpen],
  ['Courses', Layers],
  ['Practice', Pencil],
  ['Labs', FlaskConical],
] as const
function route() {
  return location.hash.slice(1) || 'learn'
}
function App() {
  const [url, navigate] = useState(route)
  const [page, slug, mode] = url.split('/')
  const [p, update] = useState<Progress>(read)
  const [failed, warn] = useState(false)
  const lesson = page === 'lesson' ? lessons[Number(slug) - 1] : undefined
  const [openUnit, unit] = useState<number | undefined>(lesson?.unit)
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
      (lesson?.title ?? (page === 'learn' ? 'Machine Learning' : page[0].toUpperCase() + page.slice(1))) +
      ' · BitLearn'
  }, [page, lesson])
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
    if ((p.work[id]?.passed && p.work[id].step === 1) || practice)
      save(id, { answer: undefined, passed: false, step: 0, help: false })
    else save(id, {})
    unit(lessons[id - 1].unit)
    location.hash = 'lesson/' + id + (practice ? '/practice' : '')
  }
  function exit() {
    if (lesson) unit(lesson.unit)
    location.hash = 'learn'
  }
  return (
    <>
      {failed && (
        <div className="warning">
          This browser could not save your work. Export a backup from the sign-in menu.
        </div>
      )}
      <header hidden={!!lesson}>
        <div className="bar">
          <a className="brand" href="#learn">
            <Box />
            BitLearn
          </a>
          <nav>
            {navigation.map(([label, Icon]) => (
              <a
                href={'#' + label.toLowerCase()}
                aria-current={
                  page === label.toLowerCase() || (label === 'Labs' && ['map', 'studio'].includes(page))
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
            <Account p={p} add={(incoming) => update((old) => merge(old, incoming))} />
          </div>
        </div>
      </header>
      {lesson ? (
        <Player
          key={lesson.id}
          lesson={lesson}
          w={p.work[lesson.id] || { step: 0, at: 0 }}
          save={(patch) => save(lesson.id, patch)}
          exit={exit}
          advance={() => {
            if (mode === 'practice') {
              location.hash = 'practice'
            } else if (lesson.id === lessons.length) exit()
            else begin(lesson.id + 1)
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
      ) : (
        <main>
          {page === 'courses' ? (
            <Courses p={p} begin={begin} />
          ) : page === 'practice' ? (
            <Practice p={p} begin={begin} />
          ) : page === 'labs' ? (
            <Labs slug={slug} />
          ) : page === 'map' ? (
            <ConceptMap begin={begin} />
          ) : page === 'studio' ? (
            <Studio />
          ) : (
            <Learn p={p} begin={begin} openUnit={openUnit} />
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
