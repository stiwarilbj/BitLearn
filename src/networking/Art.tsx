import {
  Activity,
  AudioLines,
  BellRing,
  Bomb,
  Brain,
  Building2,
  Cable,
  ChartSpline,
  Clock4,
  Cloud,
  Coins,
  Combine,
  Container,
  Copy,
  CopyCheck,
  Divide,
  DoorOpen,
  Droplets,
  EarOff,
  Egg,
  Eraser,
  FileTerminal,
  Gamepad2,
  Gauge,
  Gauge as Speed,
  Grip,
  Hand,
  HandCoins,
  Headset,
  HeartPulse,
  Hospital,
  Infinity as Forever,
  Keyboard,
  Layers2,
  LayoutGrid,
  ListChecks,
  ListOrdered,
  LockKeyhole,
  MapPinned,
  Medal,
  Megaphone,
  MessagesSquare,
  Metronome,
  Network,
  PaintBucket,
  Printer,
  Puzzle,
  ReceiptText,
  RefreshCcwDot,
  Repeat,
  Ruler,
  Scale,
  ScanSearch,
  School,
  Scissors,
  ServerCog,
  Signpost,
  Siren,
  Split,
  SquareSplitHorizontal,
  Timer,
  Tractor,
  TrendingUpDown,
  Trophy,
  Undo2,
  Users,
  Utensils,
  Volume2,
  Warehouse,
  Waves,
  Weight,
  Workflow,
  Wrench,
  type LucideIcon,
} from 'lucide-react'

// One symbol per lesson, and a trophy for the last one of each unit
const icons: LucideIcon[][] = [
  [Activity, Metronome, Grip, SquareSplitHorizontal, ListChecks, Wrench, Ruler],
  [Cable, ReceiptText, Brain, Megaphone, RefreshCcwDot, Layers2, EarOff],
  [Eraser, Scissors, DoorOpen, Combine, Weight, Bomb, Waves],
  [Signpost, MessagesSquare, Forever, MapPinned, Coins, Split, HandCoins],
  [Clock4, Gauge, Container, Medal, PaintBucket, BellRing, AudioLines],
  [Puzzle, Timer, Hand, TrendingUpDown, Scale, Keyboard, HeartPulse],
  [FileTerminal, Droplets, Utensils, Repeat, Egg, Printer, Network],
  [LayoutGrid, Copy, LockKeyhole, Cloud, ListOrdered, Workflow, Volume2],
  [ScanSearch, Divide, Speed, ChartSpline, Undo2, CopyCheck, Users],
]
const lead: LucideIcon[] = [
  Tractor,
  School,
  Building2,
  Hospital,
  Headset,
  Warehouse,
  Gamepad2,
  ServerCog,
  Siren,
]
const tones = ['#9fc3ff', '#ffdc77', '#9fe3d6', '#ffc6a8', '#cdb5ff', '#c7e87e']
export function NetworkIcon({ unit, step = 0, job }: { unit: number; step?: number; job?: boolean }) {
  const Icon = (job ? lead[unit] : icons[unit]?.[step]) ?? Trophy
  const [front, back] = [tones[(unit + step) % 6], tones[(unit + step + 2 + (step % 3)) % 6]]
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
      <circle cx="69" cy="47" r="29" fill={back} />
      <circle cx="46" cy="38" r="31" fill={front} />
      <path d="M22 30a25 25 0 0 1 12-13" stroke="#fff" strokeWidth={3} />
      <Icon x={30.5} y={23} width={31} height={31} color="#151520" strokeWidth={2.2} />
    </svg>
  )
}
