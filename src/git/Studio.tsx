import { Room } from '../interview/Room'
import { GitIcon } from './Art'
import { cases } from './cases'
import { gitLessons, gitUnits } from './course'

const Icon = ({ unit }: { unit: number }) => <GitIcon unit={unit} job />
export default function Studio({ unit }: { unit: number }) {
  return (
    <Room
      title="Version control interview guide"
      path="git"
      Icon={Icon}
      units={gitUnits}
      lessons={gitLessons}
      {...{ unit, cases }}
    />
  )
}
