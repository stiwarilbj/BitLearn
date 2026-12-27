import { Room } from '../interview/Room'
import { CicdIcon } from './Art'
import { cases } from './cases'
import { cicdLessons, cicdUnits } from './course'

const Icon = ({ unit }: { unit: number }) => <CicdIcon unit={unit} job />
export default function Studio({ unit }: { unit: number }) {
  return (
    <Room
      title="CI/CD interview guide"
      path="cicd"
      Icon={Icon}
      units={cicdUnits}
      lessons={cicdLessons}
      {...{ unit, cases }}
    />
  )
}
