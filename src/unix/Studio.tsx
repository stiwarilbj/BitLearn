import { Room } from '../interview/Room'
import { UnixIcon } from './Art'
import { cases, homes } from './cases'
import { unixUnits } from './course'

const Icon = ({ unit }: { unit: number }) => <UnixIcon unit={unit} job />
export default function Studio({ unit }: { unit: number }) {
  return (
    <Room
      title="Unix interview guide"
      path="unix"
      Icon={Icon}
      units={unixUnits}
      lessons={homes}
      {...{ unit, cases }}
    />
  )
}
