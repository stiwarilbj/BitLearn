import {
  Asterisk,
  Binary,
  Columns3,
  CopyPlus,
  FileSearch,
  FileTerminal,
  FileText,
  FolderTree,
  HardDrive,
  KeyRound,
  ListFilter,
  Bookmark,
  Moon,
  Route,
  Split,
  Terminal,
  Trophy,
  Cog,
  type LucideIcon,
} from 'lucide-react'

// One symbol per lesson, and a trophy for the last one of each unit
const icons: LucideIcon[][] = [
  [Terminal, FolderTree, CopyPlus, FileText, FileSearch, Asterisk, KeyRound],
  [Split, ListFilter, Columns3, Bookmark, Cog, Binary, FileTerminal],
  [Terminal, CopyPlus, FolderTree, FileSearch, ListFilter, Columns3, Split],
]
// The four interviews: a full disk, a page nobody may see, a slow shop and a nightly backup
const lead: LucideIcon[] = [HardDrive, KeyRound, Route, Moon]
const tones = ['#7fe5b4', '#ffcf4a', '#9fc3ff', '#ffa593', '#cbb5ff', '#8fe3ee']
export function TerminalIcon({ unit, step, job }: { unit: number; step?: number; job?: number }) {
  const Icon = (job === undefined ? icons[unit]?.[step ?? 0] : lead[job]) ?? Trophy
  const tone = tones[(job === undefined ? unit * 7 + (step ?? 0) : job + 1) % tones.length]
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
      <rect x="26" y="19" width="70" height="55" rx="9" fill={tone} />
      <rect x="13" y="10" width="72" height="56" rx="9" fill="#262b38" />
      <path d="M13 24H85" strokeWidth={3} />
      <path d="M16.5 22V19a6 6 0 0 1 6-6h53a6 6 0 0 1 6 6v3Z" fill="#e8ebf2" stroke="none" />
      <path d="M23 17.6h.1M31 17.6h.1" strokeWidth={4.4} />
      <Icon x={33} y={28.5} width={32} height={32} color={tone} strokeWidth={2.3} />
    </svg>
  )
}
