import { Room } from '../interview/Room'
import { NetIcon } from './Art'
import { cases } from './cases'
import { netLessons, netUnits } from './course'

const Icon = ({ unit }: { unit: number }) => <NetIcon unit={unit} job />
export default function Studio({ unit }: { unit: number }) {
  return (
    <Room
      title="Internet interview guide"
      path="net"
      Icon={Icon}
      units={netUnits}
      lessons={netLessons}
      {...{ unit, cases }}
    />
  )
}
