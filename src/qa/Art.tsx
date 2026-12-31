import {
  Ticket,
  ListChecks,
  Clock,
  Bug,
  Dices,
  Cable,
  Timer,
  TrainFront,
  Gauge,
  ScanEye,
  ChartSpline,
  Goal,
} from 'lucide-react'
const units = [Ticket, ListChecks, Clock, Bug, Dices, Cable, Timer, TrainFront]
const detail = [Gauge, ScanEye, ChartSpline, Goal]
export function QaIcon({ unit, step = 0, job }: { unit: number; step?: number; job?: boolean }) {
  const Icon = job || !step ? units[unit] : detail[step - 1]
  const color = ['#ffce56', '#79bbff', '#42ceac', '#ad9aff', '#ff8d7e'][(unit + step) % 5]
  return (
    <svg
      viewBox="0 0 108 84"
      aria-hidden
      className="art lm-art"
      stroke="#18223a"
      strokeWidth={3}
      strokeLinejoin="round"
    >
      <path fill={color} d="M7 15h94v19a8 8 0 0 0 0 16v19H7V50a8 8 0 0 0 0-16Z" />
      <rect x="21" y="22" width="45" height="40" rx="8" fill="white" />
      <Icon x={28} y={26} width={32} height={32} />
      <path d="M74 16v51" strokeDasharray="5 4" />
      <path d="M81 27h10M81 34h6M81 41h6M81 48h6M81 55h10" />
    </svg>
  )
}
