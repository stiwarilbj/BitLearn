import {
  Archive,
  ArrowUpDown,
  Backpack,
  Binoculars,
  Bird,
  Boxes,
  Brain,
  Building2,
  Bus,
  Calculator,
  Car,
  ChartPie,
  Cog,
  Columns3,
  Construction,
  Factory,
  Filter,
  Fish,
  FlipHorizontal2,
  Footprints,
  Forklift,
  Gamepad2,
  Gauge,
  Grid2x2,
  Grid3x3,
  Hammer,
  Handshake,
  Highlighter,
  Hourglass,
  House,
  IdCard,
  KeyRound,
  Languages,
  Megaphone,
  MemoryStick,
  Merge,
  MessageCircle,
  MessagesSquare,
  Moon,
  Paintbrush,
  Palette,
  Puzzle,
  Receipt,
  RefreshCcw,
  RefreshCw,
  Repeat,
  Route,
  Ruler,
  Scissors,
  Search,
  Share2,
  Shirt,
  ShoppingCart,
  Sigma,
  Slice,
  Snowflake,
  Soup,
  Split,
  SquareSplitHorizontal,
  Sun,
  Table2,
  Tag,
  Timer,
  TrainFront,
  Trophy,
  Truck,
  Turtle,
  Users,
  UtensilsCrossed,
  Warehouse,
  Waypoints,
  Weight,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react'

// One symbol per lesson, and a trophy for the last one of each unit
const icons: LucideIcon[][] = [
  [Grid3x3, Car, Gamepad2, Palette, Share2, Turtle, Truck],
  [IdCard, Users, Ruler, Warehouse, Receipt, Table2, Languages],
  [Megaphone, Split, Repeat, Merge, Columns3, Hourglass, Backpack],
  [Shirt, ShoppingCart, Boxes, Highlighter, Archive, Route, RefreshCcw],
  [UtensilsCrossed, Soup, ChartPie, MessageCircle, KeyRound, Moon, Calculator],
  [Trophy, Sigma, Filter, Binoculars, ArrowUpDown, Puzzle, Waypoints],
  [House, Tag, Timer, Weight, Footprints, Gauge, Zap],
  [Table2, Grid2x2, Cog, Brain, MemoryStick, Scissors, Bus],
  [Forklift, Handshake, SquareSplitHorizontal, RefreshCw, Slice, MessagesSquare, Construction],
]
// The nine interviews, one per unit
const lead: LucideIcon[] = [
  Building2,
  Paintbrush,
  Bird,
  TrainFront,
  Sun,
  Snowflake,
  Search,
  Fish,
  Factory,
]
const tones = ['#9fc3ff', '#ffcf4a', '#ffa593', '#7fe5b4', '#cbb5ff', '#8fe3ee', '#fff1c9']
export function GpuIcon({ unit, step = 0, job }: { unit: number; step?: number; job?: boolean }) {
  const Icon = (job ? (lead[unit] ?? Hammer) : icons[unit]?.[step]) ?? Wrench
  const seed = job ? unit * 5 + 3 : unit * 8 + step
  // A piece of a mosaic with the symbol in the middle. The last stone is still in the air.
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
      {Array.from({ length: 20 }, (_, i) => {
        const x = i % 5,
          y = Math.floor(i / 5)
        if (x > 0 && x < 4 && y > 0 && y < 3) return null
        const loose = x === 4 && !y
        return (
          <rect
            key={i}
            x={10 + x * 18}
            y={7 + y * 18}
            width={15}
            height={15}
            rx={2.5}
            fill={tones[(i * 3 + seed * 5 + y) % tones.length]}
            transform={loose ? 'translate(5 -3) rotate(14 90 14)' : undefined}
          />
        )
      })}
      <rect x={28} y={25} width={51} height={33} rx={3} fill="#fff" />
      <Icon x={41} y={29} width={25} height={25} color="#151520" strokeWidth={2.2} />
    </svg>
  )
}
