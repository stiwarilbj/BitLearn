import { Room } from '../interview/Room'
import { NlpIcon } from './Art'
import { cases, homes } from './cases'
import { nlpUnits } from './course'

const Icon = ({ unit }: { unit: number }) => <NlpIcon unit={unit} job />
export default function Studio({ unit }: { unit: number }) {
  return (
    <Room
      title="NLP interview guide"
      path="nlp"
      Icon={Icon}
      units={nlpUnits}
      lessons={homes}
      {...{ unit, cases }}
    />
  )
}
