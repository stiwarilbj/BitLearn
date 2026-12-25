import {
  BedDouble,
  Bike,
  Bone,
  CircleDot,
  HeartPulse,
  IdCard,
  TrainFront,
  Ambulance,
  AlarmClock,
  Rotate3d,
  BellRing,
  Blocks,
  Brain,
  CarFront,
  ChartSpline,
  ClipboardList,
  Dices,
  Ear,
  Eye,
  EyeOff,
  Film,
  Fingerprint,
  FlaskConical,
  Footprints,
  Glasses,
  Hand,
  HandHelping,
  Handshake,
  Hourglass,
  KeyRound,
  Keyboard,
  Layers3,
  ListChecks,
  MessagesSquare,
  Mic,
  MousePointer2,
  Move,
  Pill,
  RefreshCw,
  Repeat2,
  Route,
  Scale,
  ScanEye,
  ShieldCheck,
  ShoppingBasket,
  Shuffle,
  Signature,
  Sparkles,
  Split,
  Syringe,
  Tag,
  Target,
  ToggleLeft,
  Trophy,
  TrendingDown,
  Type,
  Undo2,
  UsersRound,
  Waves,
  Workflow,
  Zap,
  type LucideIcon,
} from 'lucide-react'

// One symbol per lesson, and a trophy for the last one of each unit
const icons: LucideIcon[][] = [
  [RefreshCw, ScanEye, Sparkles, Glasses, Scale, Film, Ear],
  [Eye, EyeOff, Split, Shuffle, Zap, Repeat2, BellRing],
  [Blocks, Tag, TrendingDown, ChartSpline, KeyRound, Brain, HandHelping],
  [Target, Route, Hourglass, Workflow, Type, Keyboard, Waves],
  [Undo2, ToggleLeft, Layers3, Syringe, CarFront, ListChecks, ShieldCheck],
  [Move, Signature, Mic, MousePointer2, Rotate3d, Handshake, MessagesSquare],
  [FlaskConical, Shuffle, UsersRound, Dices, Footprints, AlarmClock, Fingerprint],
]
const lead: LucideIcon[] = [TrainFront, Bike, HeartPulse, CircleDot, IdCard, Bone, BedDouble]
const tones = ['#9fe3d6', '#ffc6a8', '#cdb5ff', '#ffdc77', '#9fc3ff', '#f7b6dc']
export function HciIcon({ unit, step = 0, job }: { unit: number; step?: number; job?: boolean }) {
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
