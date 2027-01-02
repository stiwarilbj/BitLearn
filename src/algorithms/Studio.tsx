import { Room } from '../interview/Room'
import { AlgorithmIcon } from './Art'
import { cases } from './cases'
import { algorithmsLessons, algorithmsUnits } from './course'

const Icon = ({ unit }: { unit: number }) => <AlgorithmIcon unit={unit} job />
export default function Studio({ unit }: { unit: number }) {
  return (
    <Room
      title="Algorithms interview guide"
      path="algorithms"
      Icon={Icon}
      units={algorithmsUnits}
      lessons={algorithmsLessons}
      {...{ unit, cases }}
    />
  )
}
