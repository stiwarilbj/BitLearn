import { Room } from '../interview/Room'
import { PicksIcon } from './Art'
import { cases, homes } from './cases'
import { picksUnits } from './course'

const Icon = ({ unit }: { unit: number }) => <PicksIcon unit={unit} job />
export default function Studio({ unit }: { unit: number }) {
  return (
    <Room
      title="Recommendation systems interview guide"
      path="picks"
      Icon={Icon}
      units={picksUnits}
      lessons={homes}
      {...{ unit, cases }}
    />
  )
}
