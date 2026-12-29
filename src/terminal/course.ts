import type { Lesson } from '../course.ts'

type Unit = {
  name: string
  // Units that build on this one, for the concept map
  next: number[]
  lessons: [title: string, brief: string][]
}
const first = 1193
const outline: Unit[] = [
  {
    name: 'Files and Folders',
    next: [1],
    lessons: [
      ['Talk to your computer', 'A terminal takes one line, does it, and waits for the next.'],
      ['Every folder has a path', 'Folders form a tree. A path says how to walk through it.'],
      ['Make, copy, move, delete', 'Four commands do most of the work. One of them has no way back.'],
      ['Look inside a file', 'From a three-line note to a log with two million lines.'],
      ['Find anything', 'Search by name, by size, by age, or by a word inside.'],
      ['One pattern, many files', 'The shell rewrites your line before any program gets to see it.'],
      ['Who may do what', 'Nine small switches decide who can read, change and run a file.'],
      [
        'Put it together · The disk is full',
        'A website can’t save anything. Find out what took the space.',
      ],
    ],
  },
  {
    name: 'Pipes, Programs and Scripts',
    next: [2],
    lessons: [
      ['Send output somewhere', 'Results and errors leave a program through two different doors.'],
      ['Small tools in a row', 'What one program prints is what the next one reads.'],
      ['Reshape text', 'Swap words, cut out columns and add them up, line by line.'],
      ['What the shell remembers', 'Variables, shortcuts, and the places where programs live.'],
      ['Programs that keep running', 'See what’s running, stop it politely, and know when to insist.'],
      ['Zero means success', 'Every command leaves a number behind, and the next one can use it.'],
      ['Write a script', 'Put your commands in a file, and tomorrow’s work does itself.'],
      ['Put it together · Errors at 8:54', 'A shop starts failing. Read the log and find out why.'],
    ],
  },
  {
    name: 'Everyday Commands in Depth',
    next: [],
    lessons: [
      [
        'What did Bash actually run?',
        'Use type, command and printf to see how Bash resolves names and passes arguments.',
      ],
      [
        'One name, two kinds of link',
        'Trace cp, ln, ln -s and mv through a release that replaces a file.',
      ],
      ['Find the right files', 'Combine find tests, control depth and handle names with spaces safely.'],
      [
        'Read a log with grep',
        'Separate literal text from patterns, count occurrences and interpret exit codes.',
      ],
      [
        'Get a trustworthy ranking',
        'Use sort keys, uniq and head to distinguish repeat visits from unique visitors.',
      ],
      [
        'Choose cut, awk or sed',
        'Follow a stock report from uneven columns to totals and a corrected label.',
      ],
      ['Where did the error go?', 'Follow file descriptors through tee, redirection and Bash pipefail.'],
      [
        'Put it together · Prove the backup works',
        'List, restore and compare a tar archive in isolation before trusting it.',
      ],
    ],
  },
]
export const terminalUnits = outline.map((u) => u.name)
export const terminalLinks = outline.map((u) => u.next)
export type TerminalLesson = Lesson & { terminal: true }
export const terminalLessons: TerminalLesson[] = outline.flatMap((u, unit) =>
  u.lessons.map(([title, brief], i) => ({
    // IDs 1209 onward already belong to other courses. Keep existing bookmarks intact.
    id: unit === 2 ? 2257 + i : first + unit * 8 + i,
    unit,
    terminal: true as const,
    title,
    prompt: brief,
    why: brief,
    display: '',
    minutes: i === 7 ? 12 : 8,
    task: undefined,
  })),
)
