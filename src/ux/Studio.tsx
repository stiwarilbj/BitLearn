import { Room } from '../interview/Room'
import { UxIcon } from './Art'
import { cases } from './cases'
import { uxLessons, uxUnits } from './course'

export default function Studio({ unit }: { unit: number }) {
  return (
    <Room
      title="Design interview guide"
      path="ux"
      Icon={UxIcon}
      units={uxUnits}
      lessons={uxLessons}
      {...{ unit, cases }}
    />
  )
}
