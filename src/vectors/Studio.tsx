import { Room } from '../interview/Room'
import { VectorsIcon } from './Art'
import { cases, homes } from './cases'
import { vectorsUnits } from './course'

const Icon = ({ unit }: { unit: number }) => <VectorsIcon unit={unit} job />
export default function Studio({ unit }: { unit: number }) {
  return (
    <Room
      title="Vector databases interview guide"
      path="vectors"
      Icon={Icon}
      units={vectorsUnits}
      lessons={homes}
      {...{ unit, cases }}
    />
  )
}
