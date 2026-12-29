import {
  Ship,
  CakeSlice,
  Drama,
  Bike,
  Sprout,
  Mountain,
  Package,
  BookOpen,
  Flower2,
  Radio,
  Store,
  Printer,
  Music,
  Wrench,
  TrainFront,
  Newspaper,
  Sailboat,
  ArrowRight,
  ArrowDown,
  Boxes,
  Cable,
  Gauge,
  Split,
  ShieldCheck,
  Workflow,
  Layers,
  ScanLine,
  Flag,
  GitBranch,
  Clock,
  ChartNoAxesColumn,
  CircleAlert,
  Lightbulb,
  Check,
  FileCheck,
  Database,
  Users,
} from 'lucide-react'
const projects = [
  Ship,
  CakeSlice,
  Drama,
  Bike,
  Sprout,
  Mountain,
  Package,
  BookOpen,
  Flower2,
  Radio,
  Store,
  Printer,
  Music,
  Wrench,
  TrainFront,
  Newspaper,
  Sailboat,
]
const tools = [Boxes, Cable, Gauge, Split, ShieldCheck, Workflow, Layers, ScanLine]
const colors = ['#ffcb4d', '#8fbeff', '#83e2bd', '#bea5ff', '#ffa894']
export function SoftwareIcon({ unit, step = 0, job }: { unit: number; step?: number; job?: boolean }) {
  const Icon = (job || step === 0 ? projects[unit] : tools[step]) ?? Flag
  return (
    <svg
      className="art lm-art"
      viewBox="0 0 108 84"
      aria-hidden
      stroke="#171820"
      strokeWidth="3.2"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <rect x="3" y="3" width="102" height="78" rx="14" fill={colors[(unit + step) % 5]} />
      <path d="M3 43h16v16h70V27h16" fill="none" />
      <path d="M22 23l8-8h54v45l-8 8H22Z" fill="#28263d" />
      <rect x="22" y="23" width="54" height="45" rx="6" fill="#fffdf6" />
      <path d="M29 16h54l-7 7H22Z" fill={colors[(unit + step + 2) % 5]} />
      <Icon x={36} y={32} width={27} height={27} />
      <circle cx={16} cy={43} r={4} fill="white" />
      <circle cx={91} cy={27} r={4} fill="white" />
    </svg>
  )
}
const symbols = [
  Clock,
  ChartNoAxesColumn,
  GitBranch,
  Boxes,
  Workflow,
  Database,
  ShieldCheck,
  ScanLine,
  Users,
  FileCheck,
]
export function Journey({ unit, flow, kind }: { unit: number; flow: string[]; kind: number }) {
  const panels = [
    projects[unit],
    symbols[kind],
    /fail|reject|delay|halt|lost|stop|defer|expire|stale|miss|unknown/i.test(flow[2])
      ? CircleAlert
      : kind % 3 === 0
        ? Lightbulb
        : Check,
  ]
  return (
    <div className="sa-scene">
      {panels.map((Icon, i) => (
        <div key={i}>
          <div className="sa-glyph">
            <svg
              viewBox="0 0 116 105"
              aria-hidden
              stroke="#15172a"
              strokeWidth={3}
              strokeLinejoin="round"
              strokeLinecap="round"
            >
              <ellipse cx="58" cy="91" rx="40" ry="7" fill="currentColor" opacity=".13" stroke="none" />
              <path
                d="M20 30l13-13h60a6 6 0 0 1 6 6v49L86 85H24a6 6 0 0 1-6-6V35Z"
                fill={colors[(unit + 2 * i) % 5]}
              />
              <path d="M86 32l12-12v51L86 84Z" fill="#222640" opacity=".22" />
              <rect x="18" y="30" rx="7" width="68" height="55" fill={colors[(unit + 2 * i) % 5]} />
              <rect x="25" y="37" rx="6" width="54" height="41" fill="#fffdf5" strokeWidth="2" />
              <Icon x={37} y={42} width={30} height={30} color="#19192d" />
              <path d="M9 17h10m-5-5v10M98 88h8m-4-4v8" stroke="currentColor" />
            </svg>
          </div>
          <strong>{flow[i]}</strong>
          {i < 2 && (
            <>
              <ArrowRight />
              <ArrowDown />
            </>
          )}
        </div>
      ))}
    </div>
  )
}
