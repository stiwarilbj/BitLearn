import { Moon, Sun } from 'lucide-react'
import { useSyncExternalStore } from 'react'
function subscribe(fn: () => void) {
  window.addEventListener('theme', fn)
  return () => window.removeEventListener('theme', fn)
}
export function ThemeSwitch() {
  const root = document.documentElement
  const dark = useSyncExternalStore(subscribe, () => root.classList.contains('dark'))
  return (
    <button
      className="theme"
      aria-label={dark ? 'Use light mode' : 'Use dark mode'}
      onClick={() => {
        root.classList.toggle('dark')
        window.dispatchEvent(new Event('theme'))
        try {
          localStorage.setItem('bitlearn.theme', dark ? 'light' : 'dark')
        } catch {
          /* this tab only */
        }
      }}
    >
      {dark ? <Sun /> : <Moon />}
    </button>
  )
}
