import { Room } from '../interview/Room'
import { BlueprintIcon } from './Art'
import { cases } from './cases'
import { blueprintLessons, blueprintUnits } from './course'

const Icon = ({ unit }: { unit: number }) => <BlueprintIcon unit={unit} job />
export default function Studio({ unit }: { unit: number }) {
  return (
    <Room
      title="System architecture interview guide"
      path="blueprint"
      Icon={Icon}
      units={blueprintUnits}
      lessons={blueprintLessons}
      {...{ unit, cases }}
    />
  )
}
