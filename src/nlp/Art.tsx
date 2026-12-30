import {
  WholeWord,
  ChartColumn,
  Inbox,
  Tags,
  GitFork,
  MessagesSquare,
  Brain,
  Languages,
  TextSearch,
  Gauge,
  Type,
  Workflow,
  Code,
  BookOpen,
  ScanText,
} from 'lucide-react'
const units = [
  WholeWord,
  ChartColumn,
  Inbox,
  Tags,
  GitFork,
  MessagesSquare,
  Brain,
  Languages,
  TextSearch,
  Gauge,
]
const detail = [Type, Workflow, Code, BookOpen, ScanText]
export function NlpIcon({ unit, step = 0, job }: { unit: number; step?: number; job?: boolean }) {
  const Icon = job || !step ? units[unit] : detail[(step - 1) % 5]
  const color = ['#ffcd56', '#85d6ff', '#67deb9', '#b7a3f8', '#ff9386'][(unit + step) % 5]
  return (
    <svg
      viewBox="0 0 108 84"
      className="art lm-art"
      aria-hidden
      stroke="#18223a"
      strokeWidth={3}
      strokeLinejoin="round"
    >
      <path
        d="M9 37Q9 16 30 16H79Q100 16 100 37V47Q100 66 82 66L89 79L62 66H30Q9 66 9 47Z"
        fill={color}
      />
      <path d="M6 23Q6 5 26 5H67Q87 5 87 23V40Q87 58 67 58H41L17 73L21 57Q6 54 6 40Z" fill="#fff" />
      <Icon x={26} y={12} width={40} height={40} />
      <path d="M87 5Q88 20 102 21Q87 22 87 37Q85 21 71 21Q86 20 87 5Z" fill="#ffcd56" />
    </svg>
  )
}
