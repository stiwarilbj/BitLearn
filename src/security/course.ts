import type { Lesson } from '../course.ts'

type Unit = {
  name: string
  // Units that build on this one, for the concept map
  next: number[]
  lessons: [title: string, brief: string][]
}
const first = 3094
const outline: Unit[] = [
  {
    name: 'Who Would Want That?',
    next: [1, 3, 5],
    lessons: [
      [
        'Secret, correct, and there',
        'Three promises that a hotel makes, and a different way to break each of them.',
      ],
      [
        'Who’s at the door?',
        'A bored teenager, a rival, and somebody who used to work here. They don’t bring the same tools.',
      ],
      [
        'Make it not worth it',
        'Nobody breaks into a safe for six spoons. Compare the price with the prize.',
      ],
      ['The plan may be public', 'A good lock stays shut even when everybody knows how it works.'],
      ['A tree of ways in', 'Draw all the ways to one goal, and look for the cheapest branch.'],
      ['Locks that annoy people', 'If the safe way takes too long, somebody puts a chair in the door.'],
      [
        'Put it together · The night before the summit',
        'Three ministers, one night, and a budget that’s enough for half of your list.',
      ],
    ],
  },
  {
    name: 'Letters Nobody Can Read',
    next: [2, 8],
    lessons: [
      [
        'Shift the alphabet',
        'The oldest secret writing, and why counting letters is enough to read it.',
      ],
      ['The perfect secret', 'One cipher can’t be broken, not even by a computer as large as the moon.'],
      ['Never use it twice', 'Lay two letters on top of each other, and the key disappears.'],
      ['Where does chance come from?', 'A key is only as good as the dice that made it.'],
      [
        'Stir it ten times',
        'Swap, shift, mix, and add the key. After ten rounds, one changed bit has changed everything.',
      ],
      [
        'You can still see the picture',
        'A perfect cipher, used the wrong way, and the bird is still on the page.',
      ],
      [
        'Put it together · Nobody touched it, either',
        'A message that nobody can read can still be changed. So it needs a seal.',
      ],
    ],
  },
  {
    name: 'Strangers Who Share a Secret',
    next: [5, 8],
    lessons: [
      [
        'A fingerprint for any file',
        'Short, always the same, and completely different after one changed letter.',
      ],
      ['Two with the same birthday', 'How many guests does it take until two fingerprints are alike?'],
      [
        'A secret agreed in public',
        'Two people talk, everybody listens, and only the two of them know the result.',
      ],
      [
        'A box that anyone can close',
        'One key to lock it, another one to open it, and the first one hangs in the hallway.',
      ],
      ['Only you could have signed that', 'Turn the two keys around, and you get a signature.'],
      ['Somebody in the middle', 'You share a secret, but with whom? That’s what certificates are for.'],
      [
        'Put it together · The little lock in the address bar',
        'Everything from this unit happens in a tenth of a second, each time you open a page.',
      ],
    ],
  },
  {
    name: 'The Page That Obeys Strangers',
    next: [4, 7],
    lessons: [
      [
        'Tabs that can’t read each other',
        'Your bank is open in one tab, and a game in the other. Who keeps them apart?',
      ],
      [
        'The guest book that gave orders',
        'A kind guest writes a few lines, and everybody’s browser does what they say.',
      ],
      [
        'A list of who may speak',
        'The page tells the browser whose scripts to run. All others stay silent.',
      ],
      ['A button on somebody else’s page', 'You click on a kitten, and your own account does the rest.'],
      ['A window over the window', 'The button you see isn’t the button you press.'],
      ['The wristband', 'Whoever wears it is the guest. So don’t let anybody copy it.'],
      [
        'Put it together · A guest book for the whole world',
        'Bold text, links and pictures from strangers, and nobody gets hurt.',
      ],
    ],
  },
  {
    name: 'When a Program Forgets Its Borders',
    next: [6],
    lessons: [
      [
        'One letter too many',
        'Eight letters fit into the box. The ninth one lands in the box next to it.',
      ],
      [
        'The way back home',
        'A note in memory says where the program goes next. Somebody else would like to write it.',
      ],
      [
        'Move the furniture',
        'Burglars like to know where things are. So everything is somewhere else every night.',
      ],
      [
        'A thousand odd letters',
        'Throw nonsense at a program until it falls over, before somebody else does.',
      ],
      ['It copies itself', 'One computer infects two, two infect four. What stops it?'],
      ['A room without a window', 'Something will go wrong in there. Make sure it can’t get out.'],
      [
        'Put it together · Everything’s locked, and there’s a note',
        'On Monday morning, no file opens anymore. What you did in spring decides what happens now.',
      ],
    ],
  },
  {
    name: 'Someone on the Line',
    next: [6],
    lessons: [
      [
        'Everyone in the hallway can hear',
        'Radio goes in all directions. What does the guest in room 12 get to hear?',
      ],
      [
        'Who told you that address?',
        'You ask for the way, and the first answer wins. It doesn’t have to be the right one.',
      ],
      ['A doorman with a list', 'Rules are read from the top, and the first one that fits decides.'],
      [
        'A tunnel, and who’s at its other end',
        'Nobody on the way can look inside. But somebody lets you out.',
      ],
      ['A message from the director', 'It’s urgent, it’s secret, and it isn’t from the director.'],
      ['Say it twice, in two ways', 'A call back to a number that you already had is hard to fake.'],
      [
        'Put it together · Friday, ten past five',
        'A new bank account, 48,000 euros, and a weekend ahead.',
      ],
    ],
  },
  {
    name: 'Somebody Was Here',
    next: [7],
    lessons: [
      ['The night book', 'Write down the right things, and the night can tell you what happened.'],
      [
        'Ninety-nine percent right',
        'A very good alarm, and nearly every alarm is false. Both are true.',
      ],
      ['What’s normal here?', 'Learn what an ordinary night looks like, and the odd ones stand out.'],
      [
        'A room nobody should enter',
        'There’s nothing in it. So whoever opens the door has given themselves away.',
      ],
      [
        'From the kitchen to the safe',
        'They came in through the smallest device in the house. Then they went for a walk.',
      ],
      [
        'Who was in the room at 2:14?',
        'Put five diaries next to each other, and mind that one of the clocks is wrong.',
      ],
      [
        'Put it together · The first hour',
        'It’s 2:40 at night, somebody’s in the system, and you have a phone and a list.',
      ],
    ],
  },
  {
    name: 'What They Know About You',
    next: [8],
    lessons: [
      ['The trail you leave', 'You’ve told nobody where you were. Eleven machines wrote it down.'],
      [
        'The envelope tells enough',
        'They never opened a letter. They only looked at who writes to whom.',
      ],
      [
        'Followed from shop to shop',
        'A tiny picture on forty pages, and all of them know the same thing about you.',
      ],
      ['Your browser has a face', 'No cookies, no name, and still the only one of its kind.'],
      [
        'The list without names',
        'The names are gone. Your birthday, your street and your dog are still in there.',
      ],
      [
        'One more question',
        'Each answer is harmless. Take one away from the other, and it’s about a single person.',
      ],
      [
        'Put it together · Who was at the clinic?',
        'Dots on a map, without any names. Until you look at where each dot sleeps.',
      ],
    ],
  },
  {
    name: 'Useful Without Knowing',
    next: [],
    lessons: [
      ['Ask for less', 'What you’ve never written down can’t be stolen, sold or lost.'],
      [
        'An honest lie',
        'Everybody tosses a coin before they answer. Nobody’s answer counts, and the sum is right.',
      ],
      ['A little noise', 'How much do you have to blur a number before nobody is in it anymore?'],
      [
        'Split it among three',
        'Three people each hold a piece that means nothing. Together, they know the answer.',
      ],
      [
        'Prove it without saying it',
        'I know the code to this door. I won’t tell you, and you’ll still believe me.',
      ],
      [
        'From one phone to the other',
        'The company in the middle carries every message, and can’t read a single one.',
      ],
      [
        'Put it together · The hotel that forgets',
        'It runs smoothly, it knows you’re a good guest, and it knows nothing else.',
      ],
    ],
  },
]
export const securityUnits = outline.map((u) => u.name)
export const securityLinks = outline.map((u) => u.next)
// Seven lessons in each unit. `step` is the place inside the unit.
export type SecurityLesson = Lesson & { security: true; step: number; last: boolean }
export const securityLessons: SecurityLesson[] = outline
  .flatMap((u, unit) =>
    u.lessons.map(([title, brief], step) => ({
      id: 0,
      unit,
      step,
      last: step === u.lessons.length - 1,
      security: true as const,
      title,
      prompt: brief,
      why: brief,
      display: '',
      minutes: step === u.lessons.length - 1 ? 13 : 11,
      task: undefined,
    })),
  )
  .map((l, i) => ({ ...l, id: first + i }))
// The first lesson of each unit
export const securityFirst = outline.map((_, k) => securityLessons.find((l) => l.unit === k)!.id)
