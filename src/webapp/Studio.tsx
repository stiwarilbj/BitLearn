import { Room } from '../interview/Room'
import { WebIcon } from './Art'
import { cases } from './cases'
import { webLessons, webUnits } from './course'

const Icon = ({ unit }: { unit: number }) => <WebIcon unit={unit} job />
export default function Studio({ unit }: { unit: number }) {
  return (
    <Room
      title="Web interview guide"
      path="web"
      Icon={Icon}
      units={webUnits}
      lessons={webLessons}
      {...{ unit, cases }}
    />
  )
}
