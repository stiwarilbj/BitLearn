import { Room } from '../interview/Room'
import { HciIcon } from './Art'
import { cases } from './cases'
import { hciLessons, hciUnits } from './course'

const Icon = ({ unit }: { unit: number }) => <HciIcon unit={unit} job />
export default function Studio({ unit }: { unit: number }) {
  return (
    <Room
      title="HCI interview guide"
      path="hci"
      Icon={Icon}
      units={hciUnits}
      lessons={hciLessons}
      {...{ unit, cases }}
    />
  )
}
