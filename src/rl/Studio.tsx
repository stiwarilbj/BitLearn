import { Room } from '../interview/Room'
import { RlIcon } from './Art'
import { cases, homes } from './cases'
import { rlUnits } from './course'

const Icon = ({ unit }: { unit: number }) => <RlIcon unit={unit} job />
export default function Studio({ unit }: { unit: number }) {
  return (
    <Room
      title="RL interview guide"
      path="rl"
      Icon={Icon}
      units={rlUnits}
      lessons={homes}
      {...{ unit, cases }}
    />
  )
}
