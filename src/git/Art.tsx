import {
  CloudDownload,
  Combine,
  Copy,
  FileStack,
  Fingerprint,
  FolderSearch,
  GitMerge,
  Guitar,
  Headphones,
  Inbox,
  KeyRound,
  LifeBuoy,
  MicVocal,
  PenLine,
  Repeat2,
  ShieldAlert,
  Sparkles,
  Split,
  StickyNote,
  Tag,
  Tags,
  Trophy,
  Undo2,
  Users,
  type LucideIcon,
} from 'lucide-react'

// One symbol per lesson, and a trophy for the last one of each unit
const icons: LucideIcon[][] = [
  [FileStack, Inbox, Fingerprint, PenLine, Undo2, LifeBuoy],
  [StickyNote, GitMerge, MicVocal, Repeat2, Sparkles, Tag],
  [CloudDownload, Headphones, Combine, Guitar, KeyRound, Users],
]
// The six interviews, two per unit
const lead: LucideIcon[] = [FolderSearch, LifeBuoy, Split, Tags, ShieldAlert, Copy]
const tones = ['#ffcf4a', '#9fc3ff', '#ffa593', '#7fe5b4', '#cbb5ff', '#8fe3ee']
export function GitIcon({ unit, step = 0, job }: { unit: number; step?: number; job?: boolean }) {
  const Icon = (job ? lead[unit] : icons[unit]?.[step]) ?? Trophy,
    tone = tones[(unit * 2 + (job ? 1 : step)) % tones.length]
  // A demo tape with the symbol on its label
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
      <path d="M14 9H94Q102 9 102.5 17L105 67Q105 76 96 76H12Q3 76 3 67L5.5 17Q6 9 14 9Z" fill={tone} />
      <rect x={13} y={18} width={82} height={41} rx={8} fill="#fff" />
      {[25, 83].map((x) => (
        <g key={x}>
          <circle cx={x} cy={39} r={7.5} fill="#fff" />
          <path d={`M${x} 36V42M${x - 3} 39H${x + 3}`} strokeWidth={2.6} />
        </g>
      ))}
      <Icon x={40} y={25} width={28} height={28} color="#151520" strokeWidth={2.2} />
      <path d="M33 76L37 67H71L75 76" fill="#fff" />
    </svg>
  )
}
