import type { Lesson } from '../course.ts'

type Unit = {
  name: string
  // Units that build on this one, for the concept map
  next: number[]
  lessons: [title: string, brief: string][]
}
const first = 1510
const outline: Unit[] = [
  {
    name: 'From Text to Picture',
    next: [1, 5],
    lessons: [
      ['A tree grows', 'You write a line of text, and the browser grows a tree. Even from bad text.'],
      [
        'Who wins the argument?',
        'Three rules want three colors. There’s an order, and shouting isn’t part of it.',
      ],
      [
        'Everything is a box',
        'Two halves that don’t fit side by side: the most famous puzzle on the web.',
      ],
      [
        'Who gets the leftover space?',
        'Every row has too much room or too little. Decide who takes it.',
      ],
      ['As many as fit', 'One line of CSS that works on a phone and on a wall.'],
      ['Move it without moving house', 'Some changes cost a glance, others rebuild the whole street.'],
      [
        'Ask first, then change',
        'Measure, change, measure, change: the most expensive habit in the browser.',
      ],
      [
        'Put it together · The invitation looks wrong',
        'Four complaints about one page. Find each cause before you fix anything.',
      ],
    ],
  },
  {
    name: 'The Page Listens',
    next: [2, 3],
    lessons: [
      ['One thing at a time', 'The browser has a single pair of hands. Learn what it picks up next.'],
      ['A click travels', 'You press a small icon, and four boxes around it hear about it.'],
      ['The frozen page', 'A long job isn’t the problem. A long job in one piece is.'],
      ['Wait for the pause', 'Nobody has finished thinking after the first letter.'],
      ['What you get for free', 'A real button can do nine things that a painted box can’t.'],
      [
        'Two people check the ticket',
        'The check in the browser is friendly. The one on the server counts.',
      ],
      ['The draft that survived', 'Twenty minutes of writing, and then the battery is empty.'],
      [
        'Put it together · Sign up for Saturday',
        'Six people fill in one form, and each has a different kind of bad luck.',
      ],
    ],
  },
  {
    name: 'One Truth',
    next: [3, 5],
    lessons: [
      ['Write it down once', 'Two notes about the same thing will disagree sooner or later.'],
      [
        'The page is a picture of the data',
        'Change the data and draw again, and don’t go looking for things to fix.',
      ],
      [
        'Spot the difference',
        'A list moves up by one, and suddenly the notes belong to the wrong people.',
      ],
      [
        'Where does it live?',
        'In the address, on the device or on the server? Reload the page and find out.',
      ],
      ['The back button', 'People press it without thinking. So you have to think about it.'],
      ['Back in time', 'Don’t scribble on the old page. Take a new one, and undoing is easy.'],
      ['Screens that can’t exist', 'Loading, done and broken, all at once. Make that impossible.'],
      [
        'Put it together · The list that lies',
        'Five guests see five different lists. Only one of them is right.',
      ],
    ],
  },
  {
    name: 'Talking to the Server',
    next: [4, 5],
    lessons: [
      ['Old apps never die', 'You’ve changed the answer. Somebody out there still has last year’s app.'],
      ['One tray, not ten trips', 'Fetch what a screen needs: not less, and not the whole kitchen.'],
      ['Page by page', 'While you turn the page, somebody adds a line at the top.'],
      ['The slow answer comes last', 'You search for soup and get the results for “so”.'],
      ['As if it had worked', 'Show the heart now and ask later. And know how to take it back.'],
      ['Yesterday’s milk', 'Show what you have, look for something newer, and know when it’s gone off.'],
      ['Two people, one dish', 'Both press Save. One of them loses an hour of work, unless you ask.'],
      [
        'Put it together · The potluck goes live',
        'Five phones, one list and a tunnel. In the end, all five have to agree.',
      ],
    ],
  },
  {
    name: 'Strangers at the Table',
    next: [5],
    lessons: [
      ['Signed out mid-sentence', 'The sign-in expires after 30 minutes. The letter took 40.'],
      ['Somebody else’s form', 'A page about kittens sends an order in your name.'],
      ['One comment, four places', 'The same text is harmless here and a program there.'],
      ['Guests with a script tag', 'You wanted a small map. You’ve handed out the keys to the house.'],
      [
        'Nothing is secret in the browser',
        'Everything you send to people belongs to them, the hidden parts too.',
      ],
      ['“I’ve paid,” says the browser', 'Anyone can say that. Wait for a word from the bank.'],
      ['Put it together · A stranger at dinner', 'Go through the app before somebody else does.'],
    ],
  },
  {
    name: 'Quick, Even on a Bus',
    next: [],
    lessons: [
      ['Cooked where?', 'Ahead of time, on order, or at the guest’s table: each kitchen has its price.'],
      ['Three numbers for a feeling', 'When can I see it, when does it react, and does it hold still?'],
      ['Pack a smaller suitcase', 'Why carry the ski boots if you’re only going to the beach?'],
      ['Don’t move the button', 'You were about to press Cancel. Then a picture loaded.'],
      ['Ten thousand rows', 'Twelve of them are on the screen. Build only those.'],
      [
        'The tab that stayed open all week',
        'You’ve released a new version four times. They’re still using Monday’s.',
      ],
      ['Where did the focus go?', 'A window opens, and for some people nothing happens at all.'],
      [
        'Put it together · Dinner at eight',
        'A stale list, a double entry and a slow first screen, an hour before the guests arrive.',
      ],
    ],
  },
]
export const webUnits = outline.map((u) => u.name)
export const webLinks = outline.map((u) => u.next)
// `step` counts within a unit, because one of them is shorter.
export type WebLesson = Lesson & { webapp: true; step: number; last: boolean }
export const webLessons: WebLesson[] = outline
  .flatMap((u, unit) =>
    u.lessons.map(([title, brief], step) => ({
      unit,
      step,
      last: step === u.lessons.length - 1,
      webapp: true as const,
      title,
      prompt: brief,
      why: brief,
      display: '',
      minutes: step === u.lessons.length - 1 ? 12 : 8,
      task: undefined,
    })),
  )
  .map((l, i) => ({ id: first + i, ...l }))
