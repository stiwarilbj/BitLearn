import {
  BookOpen,
  Tags,
  Users,
  Grid2X2,
  ListOrdered,
  Library,
  ChartColumn,
  FlaskConical,
  Heart,
  ScanSearch,
  Lightbulb,
  Waypoints,
  ChartSpline,
  Sparkles,
} from 'lucide-react'
const units = [BookOpen, Tags, Users, Grid2X2, ListOrdered, Library, ChartColumn, FlaskConical]
const steps = [Heart, ScanSearch, Lightbulb, Waypoints, ChartSpline, Sparkles]
export function PicksIcon({ unit, step = 0, job }: { unit: number; step?: number; job?: boolean }) {
  const Icon = job || !step ? units[unit] : steps[step - 1]
  const fill = ['#a898fa', '#ffd05b', '#77d9bf', '#ff9d87', '#88c9ff'][(unit + step) % 5]
  return (
    <svg className="art lm-art" viewBox="0 0 108 84" stroke="#191829" strokeWidth="3" aria-hidden>
      <rect x="7" y="6" width="94" height="72" rx="14" fill={fill} />
      <path d="M22 20V65M78 7V34L86 28L94 34V9" fill="#fff3bc" />
      <rect x="32" y="19" width="45" height="46" rx="10" fill="white" />
      <Icon x={40} y={28} width={29} height={29} />
    </svg>
  )
}
