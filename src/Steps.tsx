import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Play, Pause } from 'lucide-react'
export function Steps({
  value,
  max,
  change,
}: {
  value: number
  max: number
  change: (x: number) => void
}) {
  const [play, run] = useState(false)
  useEffect(() => {
    if (!play) return
    if (value === max) {
      run(false)
      return
    }
    const id = setTimeout(() => change(value + 1), 850)
    return () => clearTimeout(id)
  }, [value, play, max, change])
  return (
    <div className="lm-lab-actions">
      <button
        disabled={value === 0}
        onClick={() => {
          run(false)
          change(value - 1)
        }}
      >
        <ArrowLeft />
        Back
      </button>
      <button
        className="primary"
        onClick={() => {
          if (value === max) change(0)
          run(!play)
        }}
      >
        {play ? (
          <>
            <Pause />
            Pause
          </>
        ) : (
          <>
            <Play />
            Play
          </>
        )}
      </button>
      <button
        disabled={value === max}
        onClick={() => {
          run(false)
          change(value + 1)
        }}
      >
        Step
        <ArrowRight />
      </button>
    </div>
  )
}
