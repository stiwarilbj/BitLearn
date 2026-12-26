import {
  Apple,
  ArrowLeftRight,
  Armchair,
  AlarmClock,
  Binary,
  Blinds,
  BookOpen,
  Building2,
  CalendarHeart,
  Clapperboard,
  ClipboardList,
  CloudRainWind,
  Coins,
  Construction,
  CookingPot,
  Eraser,
  Eye,
  Fence,
  Flower,
  Flower2,
  Footprints,
  Gauge,
  Glasses,
  Hand,
  HeartPulse,
  Hourglass,
  IdCard,
  Infinity as Endless,
  ListOrdered,
  Mailbox,
  MapPinned,
  Megaphone,
  Milestone,
  Music,
  Newspaper,
  NotebookPen,
  PhoneCall,
  Rows4,
  Scale,
  Scissors,
  Shirt,
  Signature,
  Sprout,
  Store,
  TrafficCone,
  TrainFront,
  Trophy,
  UserRoundCheck,
  WandSparkles,
  type LucideIcon,
} from 'lucide-react'

// One symbol per lesson, and a trophy for the last one of each unit
const icons: LucideIcon[][] = [
  [CloudRainWind, TrainFront, Flower2, Scissors, PhoneCall, Blinds, Sprout],
  [Signature, Binary, Endless, MapPinned, HeartPulse, UserRoundCheck, AlarmClock],
  [Megaphone, Mailbox, BookOpen, Rows4, Music, CookingPot],
  [Apple, ArrowLeftRight, NotebookPen, Newspaper, Eye, Eraser],
  [Shirt, ListOrdered, Armchair, Hand, Gauge, TrafficCone, WandSparkles],
  [Milestone, ClipboardList, Fence, Building2, IdCard, Store],
  [Footprints, Glasses, Clapperboard, Construction, Coins, Scale],
]
// The seven interviews, one per unit
const lead: LucideIcon[] = [Scissors, PhoneCall, Newspaper, Flower, CalendarHeart, Milestone, Hourglass]
const tones = ['#ffa593', '#7fe5b4', '#cbb5ff', '#ffcf4a', '#8fe3ee', '#9fc3ff']
export function NativeIcon({ unit, step = 0, job }: { unit: number; step?: number; job?: boolean }) {
  const Icon = (job ? lead[unit] : icons[unit]?.[step]) ?? Trophy
  const tone = tones[(job ? unit + 1 : unit * 2 + step) % tones.length],
    leaf = tones[(job ? unit + 3 : unit * 2 + step + 2) % tones.length]
  // Eight petals around a round middle, on a stem with two leaves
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
      <path d="M54 58V80" fill="none" strokeWidth={5} />
      <path d="M54 77C44 78 35 74 32 65C43 63 52 67 54 77Z" fill={leaf} />
      <path d="M54 77C64 78 73 74 76 65C65 63 56 67 54 77Z" fill={leaf} />
      {Array.from({ length: 8 }, (_, i) => (
        <ellipse
          key={i}
          cx={54}
          cy={11.5}
          rx={10.5}
          ry={9}
          fill={tone}
          transform={`rotate(${i * 45} 54 34)`}
        />
      ))}
      <circle cx={54} cy={34} r={21.5} fill="#fff" />
      <Icon x={41} y={21} width={26} height={26} color="#151520" strokeWidth={2.2} />
    </svg>
  )
}
