import { Room } from '../interview/Room'
import { AgentIcon } from './Art'
import { cases } from './cases'
import { agentLessons, agentUnits } from './course'

export default function Studio({ unit }: { unit: number }) {
  return (
    <Room
      title="Agent interview guide"
      path="agent"
      Icon={AgentIcon}
      units={agentUnits}
      lessons={agentLessons}
      {...{ unit, cases }}
    />
  )
}
