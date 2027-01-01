import { Room } from '../interview/Room'
import { RobotIcon } from './Art'
import { cases, homes } from './cases'
import { robotUnits } from './course'

const Icon = ({ unit }: { unit: number }) => <RobotIcon unit={unit} job />
export default function Studio({ unit }: { unit: number }) {
  return (
    <Room
      title="Robot interview guide"
      path="robot"
      Icon={Icon}
      units={robotUnits}
      lessons={homes}
      {...{ unit, cases }}
    />
  )
}
