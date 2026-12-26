import type { Lesson } from '../course.ts'

type Unit = {
  name: string
  // Units that build on this one, for the concept map
  next: number[]
  lessons: [title: string, brief: string][]
}
const first = 1651
const outline: Unit[] = [
  {
    name: 'Where to Cut',
    next: [1, 3],
    lessons: [
      [
        'Built for bad days',
        'Machines die, crowds arrive, versions change. A program can be ready for all three.',
      ],
      [
        'The train waits for everyone',
        'Three teams, one release. The slowest fix decides when all of them go home.',
      ],
      [
        'What is a rose?',
        'Ask the shop, the florist and the courier, and you’ll get three good answers.',
      ],
      [
        'Cut where it’s thin',
        'Look at what changes together. The best line is the one that few things cross.',
      ],
      [
        'It used to be free',
        'Calling a function takes no time at all. Calling another building does, every single time.',
      ],
      [
        'Walls before houses',
        'You can have the order without the network: one program, with real rooms inside.',
      ],
      [
        'A vine around the old tree',
        'Replace a big program piece by piece, while people keep buying flowers.',
      ],
      [
        'Put it together · Cut the flower shop',
        'Eleven jobs, four teams, one map. Decide what lives with what.',
      ],
    ],
  },
  {
    name: 'How the Parts Talk',
    next: [2, 4],
    lessons: [
      [
        'A promise in writing',
        'Add whatever you like. Take nothing away as long as somebody still reads it.',
      ],
      [
        'Numbers instead of names',
        'The same order in 95 bytes or in 11. The price is a number you can never use again.',
      ],
      ['One call that never ends', 'Three copies are running, and one of them does all the work.'],
      [
        'Who’s where right now?',
        'Addresses change every few minutes. Somebody has to keep the list, and it’s always a little old.',
      ],
      ['How are you, really?', 'A question that’s too strict can switch off your whole shop.'],
      [
        'An assistant for every program',
        'Retries, locks and numbers, without a line of code in the program itself.',
      ],
      ['The clock travels along', 'If the customer has left, nobody needs to finish the bouquet.'],
      [
        'Put it together · One screen, six kitchens',
        'The app opens with one request. Behind it, six services have to agree on dinner.',
      ],
    ],
  },
  {
    name: 'News Instead of Orders',
    next: [3],
    lessons: [
      [
        'Somebody ordered roses',
        'Say what happened, and let the others decide what that means for them.',
      ],
      [
        'What goes into the envelope?',
        'Send a note with a number on it, or send the whole story. Both have their price.',
      ],
      [
        'A diary you can read twice',
        'Nothing is torn out. Everybody has a bookmark of their own, and can move it back.',
      ],
      [
        'Lanes for what belongs together',
        'Order is expensive. Keep it only where somebody would notice.',
      ],
      [
        'With or without a conductor',
        'Five steps, and the fourth one fails. Who knows what has to be undone?',
      ],
      [
        'A recipe that survives a power cut',
        'The program dies in the middle, starts again, and doesn’t charge the card twice.',
      ],
      [
        'Put it together · The bouquet that never came',
        'Everything is green, and one customer is still waiting. Find the letter that got stuck.',
      ],
    ],
  },
  {
    name: 'Whose Data Is It?',
    next: [4, 6],
    lessons: [
      ['One pantry, five cooks', 'Everybody reads the same table, so nobody dares to touch it.'],
      [
        'Ask, or keep a copy?',
        'A copy is quick and works when others are down. It’s also a little out of date.',
      ],
      [
        'A notebook for questions',
        'One book is good for writing, another one for looking things up. You may keep both.',
      ],
      ['Everything that ever happened', 'Don’t write down how many roses there are. Write down why.'],
      ['Reading over the shoulder', 'Copy a table while people are changing it, and miss nothing.'],
      ['Forget me, everywhere', 'One person wants to be deleted. Their address is in eleven places.'],
      [
        'Put it together · The last forty roses',
        'Three hundred people want them at the same time. Sell each rose exactly once.',
      ],
    ],
  },
  {
    name: 'Breathe In, Breathe Out',
    next: [5],
    lessons: [
      ['Nothing in the pockets', 'If a copy can vanish at any moment, it had better not own anything.'],
      [
        'Count the line, not the sweat',
        'The workers look relaxed, and the line outside goes around the block.',
      ],
      [
        'Keep a chair warm',
        'A new machine needs a minute or two. Have a few seats ready that nobody minds giving up.',
      ],
      ['Slower, please', 'If the last station can’t keep up, the first one has to hear about it.'],
      [
        'How many at once?',
        'Too few, and people wait for nothing. Too many, and everything crawls. Let the program find out.',
      ],
      ['The jam that stays', 'The accident was cleared an hour ago. The cars are still standing there.'],
      [
        'Dealt like cards',
        'One customer breaks everything they touch. Make sure that they touch very little.',
      ],
      [
        'Put it together · The night before Valentine’s Day',
        'A burst arrives while one of four copies is still recovering. Keep the line steady.',
      ],
    ],
  },
  {
    name: 'A Paved Road',
    next: [6],
    lessons: [
      ['Look, compare, repair', 'Don’t listen for news. Look at how things are, and do what’s missing.'],
      [
        'One form instead of nine files',
        'Five answers from the team, and everything else is already taken care of.',
      ],
      ['Guardrails, not gates', 'A rule that explains itself in a second beats a meeting on Thursday.'],
      [
        'One house or ten?',
        'Share one cluster, or give everybody their own. Count what breaks together.',
      ],
      ['A passport for an hour', 'Programs show each other an ID, and it’s worthless by tomorrow.'],
      [
        'A shop of your own for the afternoon',
        'Try your change among forty services, and start only one of them.',
      ],
      [
        'Put it together · Thirty teams, one road',
        'Three people look after the platform. Decide what they build, and what they leave alone.',
      ],
    ],
  },
  {
    name: 'Watch It, Change It, Pay for It',
    next: [],
    lessons: [
      ['Follow the bouquet', 'Eleven services were busy. Only four of them made the customer wait.'],
      ['Keep the strange ones', 'You can’t store every trace. So don’t keep them at random.'],
      [
        'Rehearse in the dark',
        'The new program gets every real order, and nobody ever sees its answers.',
      ],
      [
        'May I go now?',
        'Forty services, each at its own pace. Ask one table if your version fits the others.',
      ],
      [
        'What does one bouquet cost?',
        'The bill says 21,000 dollars. The question is what you got for it.',
      ],
      ['Do you need any of this?', 'Sometimes the best architecture is one program and a free weekend.'],
      [
        'Put it together · Mother’s Day',
        'One day, everything you’ve built, and a few surprises. Keep the flowers moving.',
      ],
    ],
  },
]
export const nativeUnits = outline.map((u) => u.name)
export const nativeLinks = outline.map((u) => u.next)
// `step` counts within a unit, because four of them have seven lessons and three have eight.
export type NativeLesson = Lesson & { native: true; step: number; last: boolean }
export const nativeLessons: NativeLesson[] = outline
  .flatMap((u, unit) =>
    u.lessons.map(([title, brief], step) => ({
      unit,
      step,
      last: step === u.lessons.length - 1,
      native: true as const,
      title,
      prompt: brief,
      why: brief,
      display: '',
      minutes: step === u.lessons.length - 1 ? 13 : 10,
      task: undefined,
    })),
  )
  .map((l, i) => ({ id: first + i, ...l }))
