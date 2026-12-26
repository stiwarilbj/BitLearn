import {
  Anchor,
  Archive,
  Armchair,
  BadgeCheck,
  Bike,
  Bird,
  Boxes,
  Building2,
  Cake,
  CalendarCheck,
  Camera,
  ChefHat,
  CookingPot,
  Croissant,
  Drama,
  Droplets,
  Egg,
  Eye,
  EyeOff,
  Fence,
  Film,
  FolderTree,
  Gamepad2,
  Gauge,
  GraduationCap,
  Handshake,
  HeartPulse,
  House,
  Landmark,
  Layers3,
  Lightbulb,
  Link2,
  ListOrdered,
  LockKeyhole,
  MailX,
  MapPin,
  Maximize,
  Megaphone,
  MessagesSquare,
  Moon,
  MousePointerClick,
  Notebook,
  PackageOpen,
  PiggyBank,
  Radar,
  Radio,
  Receipt,
  RefreshCw,
  Refrigerator,
  Replace,
  Scissors,
  ScrollText,
  Server,
  ShieldCheck,
  Ship,
  Shirt,
  ShoppingCart,
  Signpost,
  SlidersHorizontal,
  Snail,
  Snowflake,
  Split,
  Star,
  Stethoscope,
  Tag,
  Tags,
  Theater,
  Timer,
  Trophy,
  Truck,
  Users,
  UtensilsCrossed,
  Vote,
  Warehouse,
  Wind,
  Workflow,
  Zap,
  type LucideIcon,
} from 'lucide-react'

// One symbol per lesson, and a trophy for the last one of each unit
const icons: LucideIcon[][] = [
  [Server, Building2, UtensilsCrossed, PiggyBank, Shirt, Moon, Droplets],
  [Warehouse, MapPin, Radar, ChefHat, Signpost, House, MessagesSquare],
  [Archive, FolderTree, ShieldCheck, Film, Link2, Layers3, Snowflake],
  [Cake, Fence, SlidersHorizontal, Maximize, HeartPulse, RefreshCw, Tag],
  [Zap, Timer, Users, EyeOff, MailX, Megaphone, ListOrdered],
  [BadgeCheck, ScrollText, Star, Handshake, PackageOpen, Egg, LockKeyhole],
  [Receipt, Ship, CalendarCheck, Armchair, Lightbulb, ShoppingCart],
  [MousePointerClick, Eye, Workflow, Notebook, CookingPot, Replace],
  [Drama, Refrigerator, Scissors, Tags, Gauge, Radio],
  [Boxes, Truck, Split, Anchor, Camera, Wind],
]
const lead: LucideIcon[] = [
  Theater,
  Stethoscope,
  Landmark,
  Croissant,
  Bird,
  GraduationCap,
  Gamepad2,
  Vote,
  Bike,
  Snail,
]
const tones = ['#ffc6a8', '#9fc3ff', '#c7e87e', '#cdb5ff', '#ffdc77', '#9fe3d6']
export function CloudIcon({ unit, step = 0, job }: { unit: number; step?: number; job?: boolean }) {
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
