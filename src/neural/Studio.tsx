import { Room } from '../interview/Room'
import { NeuralIcon } from './Art'
import { cases, homes } from './cases'
import { neuralUnits } from './course'

const Icon = ({ unit }: { unit: number }) => <NeuralIcon unit={unit} job />
export default function Studio({ unit }: { unit: number }) {
  return (
    <Room
      title="Neural networks interview guide"
      path="neural"
      Icon={Icon}
      units={neuralUnits}
      lessons={homes}
      {...{ unit, cases }}
    />
  )
}
