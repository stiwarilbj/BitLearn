import { Room } from '../interview/Room'
import { HarborIcon } from './Art'
import { cases } from './cases'
import { harborLessons, harborUnits } from './course'

// Two interviews for each unit, and the lesson that prepares for each one
const homes = [1635, 1638, 1643, 1642, 1646, 1645]
export default function Studio({ unit }: { unit: number }) {
  return (
    <Room
      title="Docker and Kubernetes interview guide"
      path="docker"
      Icon={({ unit }) => <HarborIcon unit={unit} job />}
      units={cases.map((_, i) => harborUnits[i >> 1])}
      lessons={homes.map((id, i) => ({ ...harborLessons[id - 1633], unit: i }))}
      {...{ unit, cases }}
    />
  )
}
