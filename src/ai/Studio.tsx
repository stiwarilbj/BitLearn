import { Room } from '../interview/Room'
import { AiIcon } from './Art'
import { cases } from './cases'
import { aiLessons, aiUnits } from './course'

export default function Studio({ unit }: { unit: number }) {
  return (
    <Room
      title="AI interview guide"
      path="ai"
      Icon={AiIcon}
      units={aiUnits}
      lessons={aiLessons}
      {...{ unit, cases }}
    />
  )
}
