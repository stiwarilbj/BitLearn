import { Room } from '../interview/Room'
import { NativeIcon } from './Art'
import { cases } from './cases'
import { nativeLessons, nativeUnits } from './course'

const Icon = ({ unit }: { unit: number }) => <NativeIcon unit={unit} job />
export default function Studio({ unit }: { unit: number }) {
  return (
    <Room
      title="Cloud-native interview guide"
      path="native"
      Icon={Icon}
      units={nativeUnits}
      lessons={nativeLessons}
      {...{ unit, cases }}
    />
  )
}
