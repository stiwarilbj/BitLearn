import { Room } from '../interview/Room'
import { CompilerIcon } from './Art'
import { cases } from './cases'
import { compilerLessons, compilerUnits } from './course'

const Icon = ({ unit }: { unit: number }) => <CompilerIcon unit={unit} job />
export default function Studio({ unit }: { unit: number }) {
  return (
    <Room
      title="Compiler interview guide"
      path="compiler"
      Icon={Icon}
      units={compilerUnits}
      lessons={compilerLessons}
      {...{ unit, cases }}
    />
  )
}
