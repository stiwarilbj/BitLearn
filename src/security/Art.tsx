import {
  AppWindow,
  Archive,
  ArchiveRestore,
  BellRing,
  Bird,
  Bomb,
  BookOpenText,
  Box,
  Bug,
  Cake,
  CalendarClock,
  Cat,
  ChartNoAxesColumn,
  CircleDot,
  ClipboardList,
  Clock,
  Cloud,
  Coins,
  ConciergeBell,
  Copy,
  Crosshair,
  Dices,
  DoorClosed,
  DoorOpen,
  Ear,
  Eraser,
  FileSignature,
  FileText,
  Fingerprint,
  Footprints,
  Gem,
  House,
  Key,
  Lamp,
  Layers2,
  Lock,
  Mail,
  MailWarning,
  Map,
  MapPin,
  Megaphone,
  MessageSquareLock,
  Moon,
  NotebookPen,
  PackageOpen,
  PhoneCall,
  Puzzle,
  Route,
  Scale,
  ScanFace,
  ScrollText,
  ShieldCheck,
  Shuffle,
  Signpost,
  Siren,
  Sofa,
  Store,
  TreePine,
  UserRoundSearch,
  UsersRound,
  VenetianMask,
  Watch,
  WavesLadder,
  type LucideIcon,
} from 'lucide-react'

// A key from the board behind the reception: a tag in the color of the unit, with what the lesson is about.
const icons: LucideIcon[][] = [
  [ShieldCheck, DoorClosed, Coins, Map, TreePine, Sofa, Moon],
  [ChartNoAxesColumn, Gem, Copy, Dices, Shuffle, Bird, Mail],
  [Fingerprint, Cake, UsersRound, PackageOpen, FileSignature, VenetianMask, Lock],
  [AppWindow, NotebookPen, Megaphone, Cat, Layers2, Watch, BookOpenText],
  [Box, Signpost, Lamp, Bomb, Bug, DoorOpen, ArchiveRestore],
  [Ear, MapPin, ClipboardList, WavesLadder, MailWarning, PhoneCall, CalendarClock],
  [ScrollText, BellRing, Scale, Crosshair, Footprints, Clock, Siren],
  [Route, Mail, Store, ScanFace, FileText, UserRoundSearch, House],
  [Eraser, Coins, Cloud, Puzzle, Key, MessageSquareLock, Archive],
]
const colors = [
  '#e96a5f',
  '#9fc3ff',
  '#ffcf4a',
  '#7fe5b4',
  '#cbb5ff',
  '#ffa76b',
  '#8fe3ee',
  '#f7b6dc',
  '#d3dc6b',
]
export function SecurityIcon({ unit, step = 0, job }: { unit: number; step?: number; job?: boolean }) {
  const Icon = job ? ConciergeBell : (icons[unit]?.[step] ?? CircleDot)
  return (
    <svg
      viewBox="0 0 108 84"
      aria-hidden="true"
      className="art lm-art"
      stroke="#15171b"
      strokeWidth={3}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d="M77 36a10 10 0 1 1 .1 0M77 36v34M77 58h9M77 68h7" fill="none" strokeWidth={9} />
      <path
        d="M77 36a10 10 0 1 1 .1 0M77 36v34M77 58h9M77 68h7"
        fill="none"
        stroke="#ffcf4a"
        strokeWidth={4}
      />
      <path d="M70 21C60 8 48 6 41 12" fill="none" />
      <path
        d="M29 10h22l10 10v46a7 7 0 0 1-7 7H26a7 7 0 0 1-7-7V20z"
        fill={colors[unit % colors.length]}
      />
      <circle cx="40" cy="20" r="3.5" fill="#fff" strokeWidth={2.5} />
      <rect x="24" y="31" width="32" height="34" rx="5" fill="#fff" strokeWidth={2} />
      <Icon x={28} y={36} width={24} height={24} fill="none" strokeWidth={2} />
    </svg>
  )
}
