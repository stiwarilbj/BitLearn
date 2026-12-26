import { Room } from '../interview/Room'
import { CloudIcon } from './Art'
import { cases } from './cases'
import { cloudLessons, cloudUnits } from './course'

const Icon = ({ unit }: { unit: number }) => <CloudIcon unit={unit} job />
export default function Studio({ unit }: { unit: number }) {
  return (
    <Room
      title="Cloud interview guide"
      path="cloud"
      Icon={Icon}
      units={cloudUnits}
      lessons={cloudLessons}
      {...{ unit, cases }}
    />
  )
}
