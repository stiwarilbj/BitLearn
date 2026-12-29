import { Room } from '../interview/Room'
import { VisionIcon } from './Art'
import { cases, homes } from './cases'
import { visionUnits } from './course'

const Icon = ({ unit }: { unit: number }) => <VisionIcon unit={unit} job />
export default function Studio({ unit }: { unit: number }) {
  return (
    <Room
      title="Computer vision interview guide"
      path="vision"
      Icon={Icon}
      units={visionUnits}
      lessons={homes}
      {...{ unit, cases }}
    />
  )
}
