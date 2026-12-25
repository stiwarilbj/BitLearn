import { Room } from '../interview/Room'
import { ScaleIcon } from './Art'
import { cases } from './cases'
import { scaleLessons, scaleUnits } from './course'

const Icon = ({ unit }: { unit: number }) => <ScaleIcon unit={unit} job />
export default function Studio({ unit }: { unit: number }) {
  return (
    <Room
      title="Scalability interview guide"
      path="scale"
      Icon={Icon}
      units={scaleUnits}
      lessons={scaleLessons}
      {...{ unit, cases }}
    />
  )
}
