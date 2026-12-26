import {
  Armchair,
  Cable,
  ClipboardPen,
  DoorClosedLocked,
  GitCommitHorizontal,
  Hammer,
  Hospital,
  Luggage,
  Moon,
  NotebookPen,
  PackageOpen,
  Database,
  RefreshCw,
  ScanBarcode,
  Signpost,
  SlidersHorizontal,
  Ticket,
  Trophy,
  Users,
  Warehouse,
  Wrench,
  type LucideIcon,
} from 'lucide-react'

// One symbol per lesson, and a trophy for the last one of each unit
const icons: LucideIcon[][] = [
  [PackageOpen, NotebookPen, Luggage, Database, Cable],
  [ClipboardPen, Signpost, SlidersHorizontal, Armchair, RefreshCw],
  [Warehouse, Moon, Users, DoorClosedLocked, GitCommitHorizontal],
]
// The six interviews: slow builds, scanners in shops, tickets, twelve teams, night work and a clinic
const lead: LucideIcon[] = [Hammer, ScanBarcode, Ticket, Wrench, Moon, Hospital]
const tones = ['#ffcf4a', '#9fc3ff', '#ffa593', '#7fe5b4', '#cbb5ff', '#8fe3ee']
export function HarborIcon({ unit, step = 0, job }: { unit: number; step?: number; job?: boolean }) {
  const Icon = (job ? lead[unit] : icons[unit]?.[step]) ?? Trophy
  const tone = tones[(job ? unit + 1 : unit * 2 + step) % tones.length],
    under = tones[(job ? unit + 3 : unit * 2 + step + 2) % tones.length]
  return (
    <svg
      className="art lm-art"
      viewBox="0 0 108 84"
      aria-hidden
      stroke="#151520"
      strokeWidth={3.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="22" y="53" width="76" height="23" rx="4" fill={under} />
      <path d="M36 57v15M48 57v15M60 57v15M72 57v15M84 57v15" strokeWidth={2.4} />
      <rect x="10" y="9" width="76" height="45" rx="5" fill={tone} />
      <path d="M19 15v33M77 15v33" strokeWidth={2.6} />
      <rect x="28" y="14" width="40" height="35" rx="6" fill="#fff" stroke="none" />
      <Icon x={34} y={17.5} width={28} height={28} color="#151520" strokeWidth={2.2} />
    </svg>
  )
}
