import type { Lesson } from '../course.ts'

type Unit = {
  name: string
  // Units that build on this one, for the concept map
  next: number[]
  lessons: [title: string, brief: string][]
}
const first = 1209
const outline: Unit[] = [
  {
    name: 'How People See and Hear',
    next: [1, 4],
    lessons: [
      ['A loop with two gaps', 'You act, the machine answers. Two gaps decide how well that goes.'],
      [
        'The sharp spot in the middle',
        'Only a thumbnail’s width of the world is in focus at any moment.',
      ],
      [
        'Found before you look',
        'A red dot among gray ones takes no searching. A red T among red Ls does.',
      ],
      ['The brain fills in', 'What you see is a guess, and a very good one. Watch it go wrong.'],
      [
        'The smallest difference',
        'How much brighter, longer or heavier must it be before anyone notices?',
      ],
      ['One picture or two events', 'Below a tenth of a second, the brain joins things together.'],
      ['Sounds and buzzes', 'The ear works in the dark, behind your back and while you look elsewhere.'],
      [
        'Put it together · A wall of ambulances',
        'Design a screen that three people watch all night, so that the one bad case stands out.',
      ],
    ],
  },
  {
    name: 'Attention',
    next: [2, 4],
    lessons: [
      ['The spotlight', 'People look straight at something and still don’t see it.'],
      ['Gone in a blink', 'A big change can hide behind a flicker as short as an eye blink.'],
      ['Two things at once', 'Some tasks share a person peacefully. Others fight over the same eyes.'],
      ['The price of switching', 'Every change of task costs time that nobody writes down.'],
      ['From light to finger', 'Follow a reaction through the eye, the mind and the hand.'],
      ['On autopilot', 'Practice makes things effortless, and then hard to stop.'],
      ['Alarms nobody hears', 'If most alarms mean nothing, people stop coming.'],
      ['Put it together · A phone that waits', 'Plan which messages may interrupt, and which can wait.'],
    ],
  },
  {
    name: 'Memory and Learning',
    next: [3, 4],
    lessons: [
      ['Four things at a time', 'Working memory is tiny. Good design never fills it.'],
      ['Knowing it when you see it', 'Picking from a list is easy. Producing the word is hard.'],
      ['Forgetting has a shape', 'Memories fade fast at first. A review at the right time saves them.'],
      ['The curve of practice', 'The tenth try is much faster than the first. The hundredth, hardly.'],
      ['Passwords and people', 'Rules that ask too much of memory get worked around.'],
      ['Memories that move', 'One word in a question can change what a witness remembers.'],
      ['Thinking outside the head', 'A list, a finger or a good picture can do part of the thinking.'],
      ['Put it together · The evening pill', 'Build a reminder that works on day 3 and on day 300.'],
    ],
  },
  {
    name: 'Models of Movement and Time',
    next: [5, 6],
    lessons: [
      ['Bits per second', 'Turn a pointing device into a number you can compare.'],
      ['Through the tunnel', 'Moving along a narrow path has a law of its own.'],
      ['Count the keystrokes', 'Predict how long a task takes before anything is built.'],
      ['The longest chain', 'When hands, eyes and voices overlap, only one chain decides.'],
      ['Measuring typing', 'Words per minute, and what to do about the mistakes.'],
      ['Keyboards for everyone', 'From QWERTY to a keyboard that needs a single switch.'],
      ['Steady hands, shaky sensors', 'Smooth away the trembling without adding delay.'],
      [
        'Put it together · Ten seconds at the till',
        'Cut the time per customer, and prove it on paper first.',
      ],
    ],
  },
  {
    name: 'Error and Safety',
    next: [6],
    lessons: [
      ['Slips, lapses and mistakes', 'Three kinds of error, and each one needs another cure.'],
      ['Which mode am I in?', 'The same button does two things. Draw the machine to see why.'],
      ['Holes that line up', 'Big accidents need several small failures on the same day.'],
      ['Ten times too much', 'A forgotten point turns a dose into poison. Design against it.'],
      ['When the machine takes over', 'The better the automation, the less ready the person.'],
      ['Steps you can’t skip', 'Checklists, locks and the order that stops people from forgetting.'],
      ['Safe and usable', 'People click warnings away for good reasons. Give them better ones.'],
      [
        'Put it together · The infusion pump',
        'Find every way a pump can be set wrong, and close the worst.',
      ],
    ],
  },
  {
    name: 'New Ways to Interact',
    next: [6],
    lessons: [
      ['Hands on the picture', 'Two fingers move, turn and stretch a photo. Here’s the trick.'],
      ['Reading a gesture', 'Teach a computer to tell a circle from a check mark in 100 lines.'],
      ['Talking to machines', 'Speech is fast and invisible. Both of those cause trouble.'],
      ['Looking as pointing', 'If a look is a click, nobody can just look anymore.'],
      ['A world that lags', 'Why a delay of a few hundredths of a second makes people sick.'],
      ['A partner that isn’t sure', 'When should an assistant act, ask, or keep quiet?'],
      ['Working in the same file', 'Two people, one text, and a network in between.'],
      [
        'Put it together · Hands full of dough',
        'Design a kitchen helper for sticky fingers and a loud fan.',
      ],
    ],
  },
  {
    name: 'Studies You Can Trust',
    next: [],
    lessons: [
      ['A question you can test', 'Turn “it feels faster” into something that can be wrong.'],
      ['Who goes first?', 'People get better as they go. Don’t give the prize to the second design.'],
      ['How many people?', 'Small studies jump around. See by how much.'],
      ['Real or just luck?', 'Shuffle the results a thousand times and look.'],
      ['Footprints', 'Clicks and pauses tell a story that people never would.'],
      ['Fast, careful or happy', 'Time, errors and effort pull in different directions.'],
      ['The people in your data', 'Ask first, take little, and know how easily a name comes back.'],
      [
        'Put it together · Two ticket machines',
        'Compare two designs, then choose the test that tells you most.',
      ],
    ],
  },
]
export const hciUnits = outline.map((u) => u.name)
export const hciLinks = outline.map((u) => u.next)
export type HciLesson = Lesson & { hci: true }
export const hciLessons: HciLesson[] = outline.flatMap((u, unit) =>
  u.lessons.map(([title, brief], i) => ({
    id: first + unit * 8 + i,
    unit,
    hci: true as const,
    title,
    prompt: brief,
    why: brief,
    display: '',
    minutes: i === 7 ? 12 : 8,
    task: undefined,
  })),
)
