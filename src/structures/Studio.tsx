import { Room } from '../interview/Room'
import { StructureIcon } from './Art'
import { cases } from './cases'
import { structuresLessons, structuresUnits } from './course'

const Icon = ({ unit }: { unit: number }) => <StructureIcon unit={unit} job />
export default function Studio({ unit }: { unit: number }) {
  return (
    <Room
      title="Data structures interview guide"
      path="structures"
      Icon={Icon}
      units={structuresUnits}
      lessons={structuresLessons}
      {...{ unit, cases }}
    />
  )
}
