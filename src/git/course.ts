import type { Lesson } from '../course.ts'

type Unit = {
  name: string
  // Units that build on this one, for the concept map
  next: number[]
  lessons: [title: string, brief: string][]
}
const first = 1981
const outline: Unit[] = [
  {
    name: 'Every Version, Kept',
    next: [1],
    lessons: [
      ['final_final_v3', 'Eight copies of one song, and nobody knows which one is the newest.'],
      ['Three places for one file', 'Your desk, a box for what goes in next, and the history.'],
      [
        'What a commit really is',
        'A name made from its content, a whole folder, and a line to the one before.',
      ],
      ['Who wrote this line?', 'Ask the history when a line changed, who changed it, and why.'],
      ['Take it back', 'Four ways to undo. Which one is right depends on who has seen it.'],
      [
        'Put it together · Nothing is lost',
        'Three days of work are gone after one command. Or are they?',
      ],
    ],
  },
  {
    name: 'Many Versions at Once',
    next: [2],
    lessons: [
      ['A branch is a sticky note', 'Forty-one characters that say where a line of work has gotten to.'],
      ['Two lines become one', 'Git looks for the spot where both began, and compares from there.'],
      [
        'Both rewrote the chorus',
        'A conflict isn’t an accident. It’s a question only people can answer.',
      ],
      ['Play it again, on top of the new one', 'Rebase moves your work, and makes copies on the way.'],
      ['Clean up before anybody listens', 'Nine messy steps turn into two that others can follow.'],
      [
        'Put it together · Two days before the concert',
        'An old version needs one fix, and nothing else.',
      ],
    ],
  },
  {
    name: 'Together on GitHub',
    next: [],
    lessons: [
      ['Everybody has all of it', 'Clone, fetch, pull and push, and a photo of somebody else’s branch.'],
      ['Would you have a listen?', 'A pull request is a conversation with a button at the end.'],
      ['Three ways to say yes', 'Merge, squash or rebase: the same songs, three different histories.'],
      ['House rules, and a cover version', 'Who may change what, and how strangers can join in.'],
      ['What must never go in', 'Keys, huge files, and why deleting them tomorrow doesn’t help.'],
      [
        'Put it together · A week with three people',
        'Two good ideas for one line, and both authors keep theirs.',
      ],
    ],
  },
]
export const gitUnits = outline.map((u) => u.name)
export const gitLinks = outline.map((u) => u.next)
// Units have six lessons each. `step` is the place inside the unit.
export type GitLesson = Lesson & { git: true; step: number; last: boolean }
export const gitLessons: GitLesson[] = outline.flatMap((u, unit) =>
  u.lessons.map(([title, brief], step) => ({
    id: first + unit * 6 + step,
    unit,
    step,
    last: step === 5,
    git: true as const,
    title,
    prompt: brief,
    why: brief,
    display: '',
    minutes: step === 5 ? 14 : 12,
    task: undefined,
  })),
)
