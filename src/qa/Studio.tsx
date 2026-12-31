import { Room } from '../interview/Room'
import { QaIcon } from './Art'
import { cases, homes } from './cases'
import { qaUnits } from './course'

const Icon = ({ unit }: { unit: number }) => <QaIcon unit={unit} job />
export default function Studio({ unit }: { unit: number }) {
  return (
    <Room
      title="Testing interview guide"
      path="qa"
      Icon={Icon}
      units={qaUnits}
      lessons={homes}
      {...{ unit, cases }}
    />
  )
}
