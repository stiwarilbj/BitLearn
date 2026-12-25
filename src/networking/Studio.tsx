import { Room } from '../interview/Room'
import { NetworkIcon } from './Art'
import { cases } from './cases'
import { networkLessons, networkUnits } from './course'

const Icon = ({ unit }: { unit: number }) => <NetworkIcon unit={unit} job />
export default function Studio({ unit }: { unit: number }) {
  return (
    <Room
      title="Networking interview guide"
      path="networking"
      Icon={Icon}
      units={networkUnits}
      lessons={networkLessons}
      {...{ unit, cases }}
    />
  )
}
