import type { Lesson } from '../course.ts'

type Unit = {
  name: string
  // Units that build on this one, for the concept map
  next: number[]
  lessons: [title: string, brief: string][]
}
const first = 1633
const outline: Unit[] = [
  {
    name: 'One Box at a Time',
    next: [1],
    lessons: [
      [
        'Run what you never installed',
        'One command fetches a program, starts it, and leaves your computer as it was.',
      ],
      ['Write down how it’s built', 'Six lines turn a folder into something that runs anywhere.'],
      [
        'Travel light',
        'The same program weighs 1.65 gigabytes or 244 megabytes. You decide what comes along.',
      ],
      [
        'What’s left when the box is gone',
        'Everything written inside disappears with it, unless you gave it another place.',
      ],
      ['Boxes that call each other', 'Names, ports, and why localhost isn’t who you think it is.'],
      [
        'Put it together · One file for everything',
        'A page, an API and a database, all started with one command.',
      ],
    ],
  },
  {
    name: 'A Crew of Machines',
    next: [2],
    lessons: [
      ['A wish in twenty lines', 'Hand in a file, and four programs quietly get to work.'],
      ['One address for all of them', 'Pods come and go. The name in front of them stays.'],
      [
        'Keep the settings outside',
        'The same image for practice and for real. Only the settings are different.',
      ],
      ['Who runs where', 'A machine is chosen in two rounds: who could, and who should.'],
      ['Swap it while people are watching', 'A new version, a new machine, and nobody notices.'],
      [
        'Put it together · Nothing is running',
        'Four things are broken. Events and logs tell you which ones.',
      ],
    ],
  },
  {
    name: 'Keep It Running',
    next: [],
    lessons: [
      ['Pods that remember', 'A database needs its own name and its own disk, even after a restart.'],
      ['Once a night', 'Work that ends: single jobs, schedules, and what happens when one runs late.'],
      [
        'More hands when it’s busy',
        'How a cluster counts and adds pods, and why it takes its time to remove them.',
      ],
      ['Doors that stay shut', 'Who may change what, and which pod may talk to which.'],
      [
        'From a commit to the cluster',
        'Nobody types commands on a Friday anymore. A robot compares, and applies.',
      ],
      [
        'Put it together · The first warm Saturday',
        'Ten times the visitors, and at eleven o’clock a machine dies.',
      ],
    ],
  },
]
export const harborUnits = outline.map((u) => u.name)
export const harborLinks = outline.map((u) => u.next)
// Units have six lessons each. `step` is the place inside the unit.
export type HarborLesson = Lesson & { harbor: true; step: number; last: boolean }
export const harborLessons: HarborLesson[] = outline.flatMap((u, unit) =>
  u.lessons.map(([title, brief], step) => ({
    id: first + unit * 6 + step,
    unit,
    step,
    last: step === 5,
    harbor: true as const,
    title,
    prompt: brief,
    why: brief,
    display: '',
    minutes: step === 5 ? 14 : 11,
    task: undefined,
  })),
)
