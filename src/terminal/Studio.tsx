import { Room } from '../interview/Room'
import { TerminalIcon } from './Art'
import { cases } from './cases'
import { terminalLessons, terminalUnits } from './course'

// Two interviews for each unit, and the lesson that prepares for each one
const homes = [1200, 1199, 1208, 1207]
export default function Studio({ unit }: { unit: number }) {
  return (
    <Room
      title="Terminal interview guide"
      path="terminal"
      Icon={({ unit }) => <TerminalIcon unit={0} job={unit} />}
      units={cases.map((_, i) => terminalUnits[i >> 1])}
      lessons={homes.map((id, i) => ({ ...terminalLessons[id - 1193], unit: i }))}
      {...{ unit, cases }}
    />
  )
}
