import { Room } from '../interview/Room'
import { GitIcon } from './Art'
import { cases } from './cases'
import { gitLessons, gitUnits } from './course'

// Two interviews for each unit, and the lesson that prepares for each one
const homes = [1983, 1986, 1989, 1992, 1996, 1997]
const Icon = ({ unit }: { unit: number }) => <GitIcon unit={unit} job />
export default function Studio({ unit }: { unit: number }) {
  return (
    <Room
      title="Version control interview guide"
      path="git"
      Icon={Icon}
      units={cases.map((_, i) => gitUnits[i >> 1])}
      lessons={homes.map((id, i) => ({ ...gitLessons[id - 1981], unit: i }))}
      {...{ unit, cases }}
    />
  )
}
