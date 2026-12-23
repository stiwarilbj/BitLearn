import { lazy, Suspense, createContext, use, useState, type ReactNode } from 'react'
import { Example } from '../Example'
import { ModelView } from '../Plot'
import type { Lesson } from '../course'
import { BoardView } from '../dsa/Board'
import { Figure, VisualDemo } from '../llm/Visual'
import { Illustration } from './Art'
import { Live } from './Live'
import type { Show } from './model'

import { Route } from '../design/Art'
const Incident = lazy(() => import('../design/Studio').then((m) => ({ default: m.Incident })))
const Trace = lazy(() => import('../design/Trace').then((m) => ({ default: m.Trace })))
const Program = lazy(() => import('../Python').then((m) => ({ default: m.Python })))

// The diagram that belongs to the open lesson, for pages that ask for it.
export const Own = createContext<ReactNode>(null)
function Fit({ code }: { code: string }) {
  const [v, set] = useState<number>()
  return <ModelView code={code} value={v} onChange={set} />
}
export function Picture({ show }: { show: Show }) {
  const own = use(Own)
  if ('design' in show) {
    if (show.design === 'incident')
      return (
        <Suspense fallback={<p>Opening incident…</p>}>
          <Incident unit={show.unit} />
        </Suspense>
      )
    if (show.design === 'trace')
      return (
        <details className="sd-more">
          <summary>Trace the system step by step</summary>
          <Suspense fallback={<p>Opening diagram…</p>}>
            <Trace unit={show.unit} />
          </Suspense>
        </details>
      )
    return show.design === 'path' ? (
      <Route {...show} />
    ) : (
      <Suspense fallback={<p>Loading Python…</p>}>
        <Program snippet={show.program} />
      </Suspense>
    )
  }
  if ('art' in show)
    return (
      <div className={'rd-art rd-' + show.art + '-wrap'}>
        <Illustration a={show} />
      </div>
    )
  if ('widget' in show) return <Live w={show} />
  if ('own' in show) return own
  if ('fit' in show) return <Fit code={show.fit} />
  if ('table' in show) return <Example lesson={{ id: 0, display: show.table } as Lesson} />
  if ('board' in show)
    return (
      <div className="rd-board">
        <BoardView board={show.board} marked={show.lit} order={show.order} />
      </div>
    )
  if ('mode' in show) return <VisualDemo d={show} />
  return (
    <div className="lm-demo">
      <Figure frame={show} />
    </div>
  )
}
