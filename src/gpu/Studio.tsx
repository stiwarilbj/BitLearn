import { Room } from '../interview/Room'
import { GpuIcon } from './Art'
import { cases } from './cases'
import { gpuLessons, gpuUnits } from './course'

const Icon = ({ unit }: { unit: number }) => <GpuIcon unit={unit} job />
export default function Studio({ unit }: { unit: number }) {
  return (
    <Room
      title="GPU interview guide"
      path="gpu"
      Icon={Icon}
      units={gpuUnits}
      lessons={gpuLessons}
      {...{ unit, cases }}
    />
  )
}
