import { Room } from '../interview/Room'
import { SecurityIcon } from './Art'
import { cases } from './cases'
import { securityLessons, securityUnits } from './course'

const Icon = ({ unit }: { unit: number }) => <SecurityIcon unit={unit} job />
export default function Studio({ unit }: { unit: number }) {
  return (
    <Room
      title="Security and privacy interview guide"
      path="security"
      Icon={Icon}
      units={securityUnits}
      lessons={securityLessons}
      {...{ unit, cases }}
    />
  )
}
