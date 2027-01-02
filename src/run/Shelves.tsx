import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { Shapes } from '../structures/Shapes'
import type { Scene } from '../structures/scene'

// The pictures that a program has drawn, one after the other. They start to play on their own.
export function ShelvesView({ list, busy }: { list: Scene[]; busy: boolean }) {
  const pictures = list.filter((s) => !s.more)
  const last = pictures.length - 1
  const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const [at, go] = useState(0),
    [on, play] = useState(!calm)
  useEffect(() => {
    if (calm && !busy) go(last)
  }, [busy])
  useEffect(() => {
    if (!on || at >= last) return
    const id = setTimeout(() => go(at + 1), last > 24 ? 420 : 800)
    return () => clearTimeout(id)
  }, [on, at, last])
  const scene = pictures[Math.min(at, last)]
  if (!scene) return null
  const running = on && at < last
  const step = (to: number) => {
    play(false)
    go(Math.min(last, Math.max(0, to)))
  }
  return (
    <figure className="shape-play">
      <Shapes scene={scene} />
      <p aria-live="polite">{scene.note}</p>
      {last > 0 && (
        <div className="shape-steps">
          <button aria-label="One picture back" disabled={at === 0} onClick={() => step(at - 1)}>
            <ChevronLeft />
          </button>
          <button
            aria-label={running ? 'Pause' : 'Play the pictures'}
            onClick={() => {
              if (!running && at >= last) go(0)
              play(!running)
            }}
          >
            {running ? <Pause /> : <Play />}
          </button>
          <button aria-label="One picture on" disabled={at >= last} onClick={() => step(at + 1)}>
            <ChevronRight />
          </button>
          <input
            type="range"
            aria-label="Picture"
            min={1}
            max={last + 1}
            value={at + 1}
            onChange={(e) => step(+e.target.value - 1)}
          />
          <small>
            {at + 1} of {last + 1}
          </small>
        </div>
      )}
      {list.some((s) => s.more) && <p>There would be more pictures, but 80 are enough.</p>}
    </figure>
  )
}
