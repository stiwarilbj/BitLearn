import { Room } from '../interview/Room'
import { ConcurrencyIcon } from './Art'
import { cases } from './cases'
import { concurrencyLessons, concurrencyUnits } from './course'

const Icon = ({ unit }: { unit: number }) => <ConcurrencyIcon unit={unit} job />
export default function Studio({ unit }: { unit: number }) {
  return (
    <Room
      title="Concurrency interview guide"
      path="concurrency"
      Icon={Icon}
      units={concurrencyUnits}
      lessons={concurrencyLessons}
      {...{ unit, cases }}
    />
  )
}
