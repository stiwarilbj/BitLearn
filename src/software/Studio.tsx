import { Room } from '../interview/Room'
import { SoftwareIcon } from './Art'
import { cases } from './cases'
import { softwareLessons, softwareUnits } from './course'

const Icon = ({ unit }: { unit: number }) => <SoftwareIcon unit={unit} job />
export default function Studio({ unit }: { unit: number }) {
  return (
    <Room
      title="Software architecture interview guide"
      path="software"
      Icon={Icon}
      units={softwareUnits}
      lessons={softwareLessons}
      {...{ unit, cases }}
    />
  )
}
