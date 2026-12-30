import { Room } from '../interview/Room'
import { RetrievalIcon } from './Art'
import { cases, homes } from './cases'
import { retrievalUnits } from './course'

const Icon = ({ unit }: { unit: number }) => <RetrievalIcon unit={unit} job />
export default function Studio({ unit }: { unit: number }) {
  return (
    <Room
      title="Information retrieval interview guide"
      path="retrieval"
      Icon={Icon}
      units={retrievalUnits}
      lessons={homes}
      {...{ unit, cases }}
    />
  )
}
