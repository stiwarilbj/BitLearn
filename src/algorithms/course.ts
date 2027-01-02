import type { Lesson } from '../course.ts'

type Unit = {
  name: string
  // Units that build on this one, for the concept map
  next: number[]
  lessons: [title: string, brief: string][]
}
const first = 2983
const outline: Unit[] = [
  {
    name: 'A Trick That Always Works',
    next: [1, 2],
    lessons: [
      [
        'Vesna never gets lucky',
        'A list of moves that works with any deck, and for anyone who can count to ten.',
      ],
      [
        'Say what you promise',
        'What goes in, what comes out, and what happens when somebody hands you nothing.',
      ],
      ['Find the highest card', 'One hand, one look at each card, and one of them that you hold on to.'],
      [
        'What stays true the whole time',
        'One sentence that’s true before every move. That’s all the proof you need.',
      ],
      [
        'It has to end, too',
        'Something gets smaller with every round, and it can’t get smaller forever.',
      ],
      [
        'One deck is enough to break it',
        'A thousand successes prove little. One failure proves everything.',
      ],
      [
        'Try everything first',
        'The slow way is easy to believe. That makes it the best judge of all others.',
      ],
      [
        'Put it together · The missing card',
        'Three ways to find out which card is gone, and all three keep the same promise.',
      ],
    ],
  },
  {
    name: 'Count the Steps',
    next: [3, 4, 5],
    lessons: [
      ['A stopwatch tells lies', 'The same program, three times, three results. Counting gives one.'],
      [
        'What grows with the deck?',
        'Some work happens once. Some happens for every card. Only one of them matters.',
      ],
      [
        'A name for each curve',
        'Six families of growth, and a letter that tells you which one you’re in.',
      ],
      [
        'Double it and look',
        'You don’t need the formula. Twice the cards, and the program tells you itself.',
      ],
      ['A loop in a loop', 'Two small words, and a hundred cards turn into ten thousand steps.'],
      ['Half, and half again', 'A thousand cards are only ten cuts away from one.'],
      ['Lucky days and bad days', 'The same algorithm, the same size, and very different evenings.'],
      [
        'Put it together · Done before the curtain?',
        'Five algorithms, one laptop, and forty minutes until the show.',
      ],
    ],
  },
  {
    name: 'Think of a Card',
    next: [8],
    lessons: [
      ['One after the other', 'The plainest search there is, and the only one that works in a mess.'],
      ['Higher or lower?', 'One question throws away half of everything that’s left.'],
      ['Off by one', 'A tiny sign decides whether the search finds the last card, or never ends.'],
      ['The first of many', 'There are four sevens. Which one did you want?'],
      [
        'Guess the answer, then check it',
        'You can’t calculate it, but you can tell whether a guess is enough.',
      ],
      ['Uphill in the fog', 'Find a peak without having seen the mountain.'],
      ['Big steps first', 'When you don’t know how far it is, double your stride.'],
      [
        'Put it together · Nobody can do better',
        'Twenty questions, a million cards, and a proof that nineteen aren’t enough.',
      ],
    ],
  },
  {
    name: 'Put Them in Order',
    next: [6, 7],
    lessons: [
      ['What “in order” means', 'Before you can sort, somebody has to decide who goes before whom.'],
      ['Always the smallest one', 'Look at all of them, take the smallest, and start again.'],
      ['Into the right gap', 'The way you sort the cards in your own hand, one by one.'],
      ['Only neighbors may swap', 'The smallest move there is, and where it gets you.'],
      ['How mixed up is it?', 'A number for the mess, and it tells you how long the cleaning takes.'],
      ['Jump first, tidy up later', 'A few wide swaps in the beginning save hundreds of small ones.'],
      ['First come, still first', 'Two cards are equal. Does it matter which one was in front?'],
      ['Put it together · As few moves as possible', 'What if every single move costs you ten minutes?'],
    ],
  },
  {
    name: 'The Mirror in the Mirror',
    next: [5, 9, 12, 13],
    lessons: [
      ['A trick inside the trick', 'To open the box, open the box inside it. Until one is empty.'],
      [
        'A pile of half-finished tricks',
        'Each trick waits until the next one is done. They have to wait somewhere.',
      ],
      [
        'Trust the small one',
        'Don’t follow the mirrors. Believe that the smaller trick works, and do your part.',
      ],
      ['Three rods', 'Sixty-four rings, three lines of code, and a few hundred billion years.'],
      ['Two mirrors', 'Each call makes two more, and suddenly the whole theater is full of them.'],
      ['Ask only once', 'The same question comes back a thousand times. Keep the answer.'],
      ['Every order there is', 'All the ways to lay down five cards, and not one of them twice.'],
      ['Put it together · Without a mirror', 'The same trick with a loop and a pile of notes.'],
    ],
  },
  {
    name: 'Saw It in Half',
    next: [7, 8],
    lessons: [
      [
        'Two sorted piles into one',
        'You only ever have to look at two cards, however high the piles are.',
      ],
      [
        'Half, half, merge',
        'Sort the left half. Sort the right half. Who sorts the halves? The same trick.',
      ],
      [
        'The same work on every floor',
        'Draw the calls as a building, and the running time adds itself up.',
      ],
      [
        'From the bottom, without a saw',
        'Small sorted pieces are everywhere already. Just pick them up.',
      ],
      ['Count while you merge', 'How different are two rankings? The merge finds out on the side.'],
      [
        'Three small ones instead of four',
        'One multiplication less on each floor, and the whole building gets lower.',
      ],
      [
        'Which floor does the work?',
        'The roof, the basement, or all of them. Three cases, and you can tell at a glance.',
      ],
      [
        'Put it together · The two closest stars',
        'A thousand lights on the ceiling, and two of them almost touch.',
      ],
    ],
  },
  {
    name: 'One Card Decides',
    next: [7],
    lessons: [
      ['Smaller here, larger there', 'Pick one card, and send all others to its left or right.'],
      [
        'And both sides again',
        'After the split, one card is home for good. Then it’s the turn of the sides.',
      ],
      ['The unlucky deck', 'A deck that’s in order already is the worst thing that can happen.'],
      ['A shuffle nobody can predict', 'It’s easy to mix cards, and surprisingly hard to do it fairly.'],
      [
        'Let the dice decide',
        'If you don’t know your next move, nobody can prepare a bad deck for you.',
      ],
      [
        'Many cards of the same kind',
        'Smaller, larger, and a place in the middle for everything that’s equal.',
      ],
      ['Only the fifth card, please', 'If you need one place, why sort all the others?'],
      [
        'Put it together · Never an unlucky day',
        'Groups of five, a middle of middles, and a plan B that’s always on time.',
      ],
    ],
  },
  {
    name: 'Without Comparing',
    next: [8],
    lessons: [
      [
        'The wall at n log n',
        'Ask only “which one is smaller?”, and there’s a limit that nobody will ever break.',
      ],
      ['Just count them', 'Forty guests, five ticket colors. You don’t have to compare anything.'],
      [
        'Digit by digit, from the back',
        'It looks wrong all the way through, and it’s right at the end.',
      ],
      ['Letter by letter, from the front', 'The way a librarian does it, with a pile for each letter.'],
      ['Into boxes', 'If you know where things usually are, you can almost put them there directly.'],
      [
        'More cards than the table holds',
        'Sort a million with room for a thousand, and move as little as you can.',
      ],
      [
        'Put it together · What sorted() really does',
        'The sort that you call every day is four of these tricks in one.',
      ],
    ],
  },
  {
    name: 'Once It’s in Order',
    next: [11],
    lessons: [
      ['One finger at each end', 'Two cards that add up to twenty. Two fingers are all you need.'],
      ['Neighbors know it all', 'Doubles, gaps, and close calls are all side by side now.'],
      ['Who’s on stage right now?', 'Walk through the evening once, and count who comes and who goes.'],
      ['Make one out of two', 'Times that touch each other melt together.'],
      ['A window that slides', 'One comes in, one goes out, and you never add it all up again.'],
      [
        'A rubber band around the lamps',
        'Let go, and it snaps to the outside. But how does a program let go?',
      ],
      [
        'Where to put the table',
        'The best place for everybody is right in the middle. Which middle, though?',
      ],
      [
        'Put it together · One evening, forty bookings',
        'As few rooms as possible, a plan for each, and a proof on top.',
      ],
    ],
  },
  {
    name: 'Room by Room',
    next: [10],
    lessons: [
      [
        'Every position is a room',
        'A puzzle, a lock, a game. Draw the moves as doors, and it’s a building.',
      ],
      ['In rings, like a ripple', 'First all rooms one door away, then two, then three.'],
      ['Crumbs for the way back', 'Write down where you came from, and the shortest way is yours.'],
      ['Follow the wall', 'Go as deep as you can. Turn around only when there’s nothing left.'],
      ['In and out', 'Two times for each room, and you know who’s inside of whom.'],
      [
        'Two costumes are enough',
        'Red next to blue, blue next to red. Until two neighbors wear the same.',
      ],
      ['What has to come first', 'Coat before hat, shirt before coat. One order that hurts nobody.'],
      [
        'Put it together · From both ends',
        'One starts at the beginning, one at the end, and they meet in the middle.',
      ],
    ],
  },
  {
    name: 'The Quickest Way Back',
    next: [11, 13],
    lessons: [
      [
        'Fewest doors isn’t quickest',
        'Two long corridors or five short ones? Now every door has a price.',
      ],
      ['Always the nearest next', 'Of all the rooms you can see, step into the closest one.'],
      [
        'Why that room is settled',
        'Every detour starts somewhere further away. So it can’t get better.',
      ],
      ['A door that gives time back', 'Some steps pay you. Then you have to look more than once.'],
      [
        'From everywhere to everywhere',
        'Open one room after the other as a place to change, and watch the table.',
      ],
      [
        'A nose for the direction',
        'If you know roughly where it is, you don’t have to look behind you.',
      ],
      ['Everybody can get back', 'Rooms that belong together, because each leads to every other.'],
      [
        'Put it together · The widest way',
        'The piano has to get out. What counts is the narrowest door.',
      ],
    ],
  },
  {
    name: 'Take the Best One Now',
    next: [13],
    lessons: [
      [
        'The largest coin first',
        'It works with the coins in your pocket. It doesn’t work with all coins.',
      ],
      ['As many acts as possible', 'Who goes first? Not the shortest, and not the first to arrive.'],
      ['Swap, and nothing gets worse', 'Turn any perfect plan into yours, one exchange at a time.'],
      ['Who’s late the least?', 'Six costumes, six deadlines, and one sewing machine.'],
      ['The cheapest ropes', 'Connect everything, and never close a circle.'],
      ['Grow from one lamp', 'The same net, woven from a single point outward.'],
      ['Short names for common things', 'What you say often should be short. But nobody may mix it up.'],
      [
        'Put it together · When greedy is wrong',
        'Half a cape is useless, and suddenly the best piece is a trap.',
      ],
    ],
  },
  {
    name: 'Try, and Take It Back',
    next: [13],
    lessons: [
      [
        'Three wheels of a lock',
        'One thousand numbers, no clue, and a system that misses none of them.',
      ],
      ['Eight queens on one board', 'Put one down. If it goes wrong later, pick it up again.'],
      ['Stop early', 'Once it can’t work anymore, everything behind it can’t, either.'],
      [
        'The hardest place first',
        'Start where you have the least choice. It sounds wrong, and it’s quick.',
      ],
      ['Nothing better behind this door', 'If even a miracle wouldn’t beat what you have, don’t go in.'],
      ['Two halves that meet', 'A trillion becomes two million, if you’re clever about the middle.'],
      ['Good enough, and quickly', 'Take any tour, and untangle it until nothing crosses.'],
      [
        'Put it together · The seating plan',
        'Twelve guests, nine feuds, and a table that has to work by eight.',
      ],
    ],
  },
  {
    name: 'Write It Down Once',
    next: [],
    lessons: [
      [
        'How many ways up the stairs?',
        'The last step came from one below, or from two below. That’s all.',
      ],
      ['The fewest coins, for real', 'Every amount is one coin more than a smaller amount.'],
      ['Through the grid', 'Each square asks the one above and the one on its left.'],
      ['Pack the trunk', 'Take it or leave it, for every thing and for every free kilogram.'],
      ['From one word to the other', 'Change, add, remove. How far apart are two spellings?'],
      ['The longest climb', 'Deal the cards onto piles, and count the piles.'],
      ['Read the way back', 'The table knows the best number. It also knows how you got there.'],
      [
        'Put it together · Which trick is it?',
        'The curtain goes up, and nobody tells you which algorithm to use.',
      ],
    ],
  },
]
export const algorithmsUnits = outline.map((u) => u.name)
export const algorithmsLinks = outline.map((u) => u.next)
// Unit 8 has seven lessons, and all others have eight. `step` is the place inside the unit.
export type AlgorithmLesson = Lesson & { algorithm: true; step: number; last: boolean }
export const algorithmsLessons: AlgorithmLesson[] = outline
  .flatMap((u, unit) =>
    u.lessons.map(([title, brief], step) => ({
      id: 0,
      unit,
      step,
      last: step === u.lessons.length - 1,
      algorithm: true as const,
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
export const algorithmsFirst = outline.map((_, k) => algorithmsLessons.find((l) => l.unit === k)!.id)
