import { useState } from 'react'
import { languages } from './model'
import { Runner } from './Runner'
import { samples } from './samples'
import '../read/read.css'

export default function Playground() {
  const [at, go] = useState(0)
  return (
    <div className="run-play">
      <div className="run-picks" role="group" aria-label="Example">
        {samples.map(([title, r], i) => (
          <button key={title} aria-pressed={at === i} onClick={() => go(i)}>
            <small>{languages[r.lang]}</small>
            {title}
          </button>
        ))}
      </div>
      <Runner key={at} r={samples[at][1]} />
    </div>
  )
}
