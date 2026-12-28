import { Room } from '../interview/Room'
import { SystemIcon } from '../Systems'
import { systemsLessons, systemsUnits } from '../distributed'
import { cases } from './cases'

// One symbol per interview
const picks = [2, 6, 9, 14, 17, 7, 10, 5, 0, 12, 96, 107, 15, 13]
const Icon = ({ unit }: { unit: number }) => <SystemIcon index={picks[unit]} />
export default function Studio({ unit }: { unit: number }) {
  return (
    <Room
      title="Distributed systems interview guide"
      path="systems"
      Icon={Icon}
      units={systemsUnits}
      lessons={systemsLessons}
      {...{ unit, cases }}
    />
  )
}
