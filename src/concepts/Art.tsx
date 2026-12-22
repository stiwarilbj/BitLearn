import {
  ArrowRight,
  FlaskConical,
  Network,
  Cpu,
  Database,
  Boxes,
  Clock3,
  Layers,
  FileText,
  LockKeyhole,
  ArrowLeftRight,
  Globe,
  Server,
  User,
  MessagesSquare,
  CheckCheck,
  ListFilter,
} from 'lucide-react'
import { conceptLabByUnit, conceptLabs, type ConceptLesson } from './course'
import type { scene, grid } from './tools'
import './concepts.css'

const icons = [
  Boxes,
  Layers,
  Cpu,
  Network,
  Database,
  ArrowLeftRight,
  Clock3,
  Globe,
  FileText,
  Server,
  LockKeyhole,
  ListFilter,
  CheckCheck,
]
const colors = ['#ffcf34', '#56e8c4', '#9fc3ff', '#ff9d8e', '#c6b0ff']
export function ConceptArt({ index }: { index: number }) {
  const Icon = icons[index % icons.length]
  return (
    <svg
      className="art lm-art"
      aria-hidden
      viewBox="0 0 108 84"
      stroke="#151617"
      strokeWidth={4}
      strokeLinejoin="round"
    >
      <path
        d="M48 31h33q13 0 13 13v12q0 12-11 12v10L67 68H48q-12 0-12-12V44q0-13 12-13"
        fill={colors[(index + 1) % 5]}
      />
      <path
        d="M29 8h32q14 0 14 14v21q0 13-14 13H43L26 69V56Q14 55 14 43V22Q14 8 29 8Z"
        fill={colors[index % 5]}
      />
      <Icon color="#151617" x={29} y={16} width={32} height={32} strokeWidth={2.35} />
    </svg>
  )
}
function symbol(label: string) {
  if (/store|data|disk|table|ram|map|memory|cache|queue/i.test(label)) return Database
  if (/user|client|reader|worker|agent|caller|buyer/i.test(label)) return User
  if (/network|dns|web|browser/i.test(label)) return Globe
  if (/server|api|node|service|cpu|kernel/i.test(label)) return Server
  if (/file|order|report|message|result/i.test(label)) return FileText
  if (/time|wait|delay/i.test(label)) return Clock3
  if (/lock|auth|guard/i.test(label)) return LockKeyhole
  return Boxes
}
export function Evidence({ f }: { f: ReturnType<typeof scene | typeof grid> }) {
  if (f.kind === 'grid')
    return (
      <table className="cs-grid">
        <thead>
          <tr>
            {f.heads.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {f.rows.map((r, i) => (
            <tr key={i} className={f.lit.includes(i) ? 'lit' : ''}>
              {r.map((v, j) => (
                <td key={j}>{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    )
  return (
    <div className="cs-scene">
      {f.labels.map((s, i) => {
        const Icon = symbol(s)
        return (
          <div key={i} className={i === f.focus ? 'lit' : ''}>
            <Icon strokeWidth={2.3} style={{ background: colors[i % 5] }} />
            <b>{s}</b>
            <span>{f.states[i]}</span>
          </div>
        )
      })}
    </div>
  )
}
export function ConceptLink({ unit }: { unit: number }) {
  const [slug, title] = conceptLabs[conceptLabByUnit[unit]]
  return (
    <a className="lm-link" href={'#labs/' + slug}>
      <FlaskConical />
      {title}
      <ArrowRight />
    </a>
  )
}
export function Followup({ lesson }: { lesson: ConceptLesson }) {
  return (
    <section className="cs-follow">
      <strong>
        <MessagesSquare size={20} /> Interview follow-up
      </strong>
      <div>{lesson.followup}</div>
      <details>
        <summary>Show sample answer</summary>
        {lesson.sample}
      </details>
    </section>
  )
}
