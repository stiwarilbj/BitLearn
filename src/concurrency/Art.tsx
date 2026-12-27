import {
  Armchair,
  ArrowRightLeft,
  Asterisk,
  Bell,
  BellOff,
  BellRing,
  Cable,
  Camera,
  ClipboardList,
  Crown,
  DoorClosed,
  DoorOpen,
  Dices,
  Eye,
  Fence,
  Flag,
  Footprints,
  Gavel,
  GitFork,
  Grab,
  Hand,
  HandHelping,
  Handshake,
  Hourglass,
  House,
  Key,
  Keyboard,
  LampCeiling,
  Layers,
  LibraryBig,
  ListOrdered,
  Mail,
  Megaphone,
  Mic,
  Milestone,
  Moon,
  NotebookPen,
  Paintbrush,
  PartyPopper,
  Pause,
  Repeat2,
  Rocket,
  Route,
  Scissors,
  Send,
  Shirt,
  Shuffle,
  Spline,
  Sword,
  Theater,
  Ticket,
  Timer,
  TrainFront,
  Trophy,
  Users,
  VenetianMask,
  Waypoints,
  Workflow,
  type LucideIcon,
} from 'lucide-react'

// One symbol per lesson, and a trophy for the last one of each unit
const icons: LucideIcon[][] = [
  [Hand, DoorOpen, Route, Dices, Grab, House],
  [Crown, Handshake, Asterisk, Moon, Key, Paintbrush],
  [Sword, Layers, ListOrdered, Waypoints, Footprints, Rocket],
  [Bell, Eye, BellOff, LampCeiling, LibraryBig, Fence],
  [Hourglass, ClipboardList, Pause, Mic, Keyboard, Timer],
  [Send, ArrowRightLeft, BellRing, Mail, TrainFront, Camera],
  [NotebookPen, Shuffle, Flag, Repeat2, VenetianMask, Armchair],
  [Shirt, Spline, HandHelping, GitFork, Users, Scissors],
]
// The eight interviews, one per unit
const lead: LucideIcon[] = [Ticket, Key, Cable, Workflow, Megaphone, Gavel, PartyPopper, Milestone]
const tones = ['#ffa593', '#9fc3ff', '#ffcf4a', '#7fe5b4', '#cbb5ff', '#8fe3ee']
export function ConcurrencyIcon({
  unit,
  step = 0,
  job,
}: {
  unit: number
  step?: number
  job?: boolean
}) {
  const Icon = (job ? (lead[unit] ?? Theater) : icons[unit]?.[step]) ?? Trophy
  const curtain = tones[(job ? unit + 2 : unit * 2 + step) % tones.length],
    floor = tones[(job ? unit + 4 : unit * 2 + step + 3) % tones.length]
  // A small stage with an open curtain
  return (
    <svg
      className="art lm-art"
      viewBox="0 0 108 84"
      aria-hidden
      stroke="#151520"
      strokeWidth={3.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x={14} y={14} width={80} height={56} rx={3} fill="#fff" />
      <path d="M14 14H36C35 30 30 44 14 54Z" fill={curtain} />
      <path d="M94 14H72C73 30 78 44 94 54Z" fill={curtain} />
      <path
        d="M8 5H100V17C94 24 87 24 82 17C76 24 69 24 63 17C57 24 51 24 45 17C39 24 32 24 26 17C21 24 14 24 8 17Z"
        fill={curtain}
      />
      <path d="M6 68H102V80H6Z" fill={floor} />
      <Icon x={40} y={30} width={28} height={28} color="#151520" strokeWidth={2.2} />
    </svg>
  )
}
