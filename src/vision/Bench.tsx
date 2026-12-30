import { Boxes, Rig } from './Studios'
import { useState } from 'react'
import { Surface } from '../sims/Surface'
import { examples, frame } from './experiments'
import { Photo } from './Photo'
import { Frame } from './Frame'
import './bench.css'

export default function Bench({ set }: { set: { index?: number } }) {
  const index = set.index ?? 0
  const names = ['Response map', 'Image lab', 'Stereo rig', 'Box lab']
  const [tab, choose] = useState(set.index == null ? 1 : 0)
  return (
    <div className="nn-bench">
      <div className="nn-bar">
        {names.map((label, n) => (
          <button className="sim-do" key={label} aria-pressed={tab === n} onClick={() => choose(n)}>
            {label}
          </button>
        ))}
      </div>
      <div hidden={tab !== 0}>
        <Surface sample={examples[index]} render={(j, i) => <Frame {...frame(index, j, i)} />} />
      </div>
      {tab === 1 && <Photo />}
      {tab === 2 && <Rig />}
      {tab === 3 && <Boxes />}
    </div>
  )
}
