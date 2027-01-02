import type { Lesson } from '../course.ts'

type Unit = {
  name: string
  // Units that build on this one, for the concept map
  next: number[]
  lessons: [title: string, brief: string][]
}
const first = 2861
const outline: Unit[] = [
  {
    name: 'Where Did I Put It?',
    next: [1, 2],
    lessons: [
      [
        'A shelf is a decision',
        'The same ten things, kept in three ways. Each way makes one question easy.',
      ],
      ['One long street of boxes', 'Memory has house numbers. Everything else is built on that.'],
      [
        'What it does, and how it does it',
        'A promise on the front, a mechanism in the back, and a wall between them.',
      ],
      ['Count steps, not seconds', 'A clock measures the computer. Counting measures the idea.'],
      [
        'Twice as much, and then?',
        'Five curves that decide whether a program survives its own success.',
      ],
      ['Close by is quick', 'Memory arrives in handfuls of eight. Good neighbors come along for free.'],
      [
        'A promise that nobody breaks',
        'One sentence that’s true before and after every change keeps the whole thing standing.',
      ],
      [
        'Put it together · The first morning',
        'Five customers, three ways to keep things, and a stopwatch that counts steps.',
      ],
    ],
  },
  {
    name: 'One Long Shelf',
    next: [3, 4, 8, 10],
    lessons: [
      [
        'Straight to number 41',
        'One multiplication and one addition, and you’re there. However long the shelf is.',
      ],
      ['Make room in the middle', 'One new hat, and everybody behind it has to move over.'],
      ['The shelf is full', 'You can’t stretch it. You can only move into a bigger one.'],
      [
        'Expensive once, cheap on average',
        'A big move now and then, paid for by all the easy days in between.',
      ],
      ['When to give room back', 'Shrink too eagerly, and you’ll be moving back and forth all day.'],
      [
        'In order, so you can halve',
        'Twenty looks for a million tags, and what it costs to stay in order.',
      ],
      ['Rows and columns on one shelf', 'A table is a long shelf that somebody has folded.'],
      [
        'Put it together · A summer of umbrellas',
        'Things come and go all day, and nobody cares about the order. Use that.',
      ],
    ],
  },
  {
    name: 'Follow the String',
    next: [3, 5, 6],
    lessons: [
      [
        'Each one knows the next',
        'Things can lie anywhere, as long as a string leads from one to another.',
      ],
      [
        'In between, without moving anything',
        'Two knots, and the new one is part of the chain. In the right order, though.',
      ],
      ['A hook at the front', 'One empty piece at the beginning makes three special cases disappear.'],
      [
        'Strings in both directions',
        'Whoever knows both neighbors can leave without asking anyone else.',
      ],
      ['Round and round', 'A chain without an end, on purpose or by accident.'],
      ['Turn the whole chain around', 'Three fingers, one walk, and every string points the other way.'],
      ['Why the shelf often wins', 'On paper, the chain is faster. Then memory has a word in it.'],
      [
        'Put it together · A chain without strings',
        'The same chain in two plain shelves, with numbers in place of strings.',
      ],
    ],
  },
  {
    name: 'At the Counter',
    next: [5, 11],
    lessons: [
      [
        'The last one in is on top',
        'A pile has one open end. That’s all it takes to remember the way back.',
      ],
      ['Undo, redo, and a lost future', 'Two piles that hand things to each other.'],
      ['First come, first served', 'A line is fair. Letting everybody step forward is expensive.'],
      ['A ring of places', 'When you reach the end, start again at the front.'],
      ['Full or empty?', 'Both look exactly the same. Three ways out.'],
      ['Two piles make a line', 'Turn a pile over once, and the first one is on top again.'],
      ['Open at both ends', 'In and out on the left and on the right, built from blocks.'],
      [
        'Put it together · Saturday at noon',
        'The line is longer than the room. Somebody has to decide what happens next.',
      ],
    ],
  },
  {
    name: 'A Locker With a Formula',
    next: [5, 13],
    lessons: [
      ['From a name to a number', 'Don’t search. Calculate where it has to be.'],
      [
        'Two names, one locker',
        'It happens much sooner than you’d think. Ask 23 people for their birthday.',
      ],
      ['A string in every locker', 'Let them share, and keep the strings short.'],
      ['The next free one', 'Taken? Try the one next to it. And watch the crowds grow.'],
      [
        'An empty locker that isn’t',
        'Take something out the wrong way, and other things become invisible.',
      ],
      ['Too full, so everybody moves', 'From 70 percent on, every guest gets more expensive.'],
      ['A formula that mixes well', 'A lazy formula puts half the city into the same three lockers.'],
      [
        'Put it together · Your own dictionary',
        'Forty lines that do what Python does for you every day.',
      ],
    ],
  },
  {
    name: 'Lockers at Work',
    next: [12, 13],
    lessons: [
      ['Have I seen this before?', 'Names without anything behind them, and the questions they answer.'],
      [
        'Equal things, equal numbers',
        'Change a thing after you’ve put it away, and you’ll never find it again.',
      ],
      ['Remember the order', 'A list of entries, and a tiny table that only points into it.'],
      ['Take from the rich', 'Whoever is close to home gives way to somebody who has come far.'],
      [
        'Two homes for everybody',
        'Two places to look, never more. Somebody may have to move out for it.',
      ],
      ['Move a little every day', 'A million things don’t have to move at the same moment.'],
      [
        'Throw out what nobody uses',
        'A map and a chain that know each other, and do together what neither can alone.',
      ],
      [
        'Put it together · Count, group, match',
        'Three everyday jobs, one walk through the data for each.',
      ],
    ],
  },
  {
    name: 'A Question at Every Fork',
    next: [7, 8, 9],
    lessons: [
      ['One above, many below', 'Root, leaf, height, depth. The words for everything that branches.'],
      [
        'Four ways to walk',
        'Before, between, after, or floor by floor. The same tree tells four stories.',
      ],
      [
        'Smaller to the left, larger to the right',
        'One question at every fork, and half of what’s left is out of the game.',
      ],
      ['It goes where you got lost', 'Look for something that isn’t there. That’s where it belongs.'],
      ['Take one out', 'A leaf is easy. A fork needs somebody to take its place.'],
      ['Who comes next?', 'Walk through the whole tree in order, with nothing but a small pile.'],
      ['Everything from 20 to 40', 'Skip whole branches, because you know what can’t be in them.'],
      ['Put it together · A crooked tree', 'Plant the tags in order, and the tree turns into a chain.'],
    ],
  },
  {
    name: 'Trees That Straighten Up',
    next: [14],
    lessons: [
      ['A small turn', 'Two strings change, the order stays, and one side gets shorter.'],
      ['Never more than one apart', 'A strict rule for both sides of every fork.'],
      [
        'Four kinds of crooked',
        'Two can be fixed with one turn. The other two need a second one first.',
      ],
      ['Red and black', 'Two colors and four rules, and no path is more than twice as long as another.'],
      [
        'Drawers for two or three',
        'The same tree without colors. Suddenly, the rules explain themselves.',
      ],
      ['Let the dice decide', 'Give every guest a random number. No bad order can hurt you anymore.'],
      ['What you use moves up', 'A tree that learns what’s popular, without writing anything down.'],
      ['The express line', 'A chain with fast lanes above it, built by flipping coins.'],
      [
        'Put it together · Who’s in place 500?',
        'A tree that can count finds the middle of a million things in twenty steps.',
      ],
    ],
  },
  {
    name: 'Most Urgent First',
    next: [11],
    lessons: [
      ['Who’s next?', 'Not whoever came first, but whoever needs it most.'],
      ['A tree without strings', 'A full tree fits into a shelf, and a little math finds the parents.'],
      [
        'Climb until it fits',
        'The new one starts at the bottom and passes everybody who can wait longer.',
      ],
      ['Sink until it fits', 'The last one takes the seat at the top, and then finds its real place.'],
      ['A heap out of a pile', 'Start in the middle and go backward. It’s cheaper than it looks.'],
      ['Change your mind', 'Something becomes urgent. But where is it?'],
      ['Right in the middle', 'Two heaps, back to back, always know the middle value.'],
      [
        'Put it together · The ten best of a million',
        'You don’t have to sort a million things to find ten.',
      ],
    ],
  },
  {
    name: 'Letter by Letter',
    next: [13],
    lessons: [
      ['A path made of letters', 'Words that begin the same way share the beginning.'],
      ['What could come next?', 'Three letters are enough for a good list of suggestions.'],
      ['Squeeze the long hallways', 'Where there’s no fork, one string is enough for five letters.'],
      ['How wide is a fork?', '26 drawers at every fork, or only the ones that are in use.'],
      [
        'Nothing but left and right',
        'With two letters, zero and one, you can find your way through any number.',
      ],
      ['Every ending, in order', 'Sort all the endings of a text, and you can find any piece of it.'],
      ['A gap at the cursor', 'Typing is fast because the empty space is always where you are.'],
      [
        'Put it together · A very long letter',
        'Never change a text. Only write down which pieces it’s made of.',
      ],
    ],
  },
  {
    name: 'Any Stretch of the Shelf',
    next: [],
    lessons: [
      ['Add up once, ask forever', 'Two looks and one subtraction, for any stretch you like.'],
      ['Corners are enough', 'The sum of any rectangle from four numbers.'],
      [
        'Sums that know their length',
        'A shelf where every place looks after as many neighbors as its number says.',
      ],
      ['Floors of sums', 'Any stretch, put together from a few ready-made pieces.'],
      ['Change one, fix its path', 'One thing changes, and only the floors above it have to know.'],
      ['Write it down, do it later', 'A note on the door is quicker than knocking on a thousand doors.'],
      ['Two stickers that overlap', 'For the smallest value, it doesn’t hurt to count something twice.'],
      [
        'Put it together · Who was here at three?',
        'A tree of visits, and a small number that says where not to look.',
      ],
    ],
  },
  {
    name: 'The Tram Map',
    next: [12],
    lessons: [
      ['Stops and lines', 'Anything that’s connected to something else can be drawn like this.'],
      ['A table of yes and no', 'One look answers one question. The empty squares cost money, though.'],
      ['A note at every stop', 'Only write down what’s really there.'],
      ['Three long lists', 'The whole city in three shelves, without a single string.'],
      ['One way, and how far', 'Arrows and numbers turn a drawing into a plan.'],
      ['The waiting room decides', 'A line, a pile or a heap. The same walk, three different journeys.'],
      ['A map that nobody drew', 'A maze, a puzzle, a chessboard. The stops are made while you walk.'],
      [
        'Put it together · First this, then that',
        'Count the arrows that point at you. At zero, it’s your turn.',
      ],
    ],
  },
  {
    name: 'What Belongs Together',
    next: [],
    lessons: [
      [
        'Is that the same suitcase?',
        'Everything points at somebody, and at the end there’s one name for the whole group.',
      ],
      ['The smaller group moves', 'One comparison, and the paths stay short forever.'],
      ['Shortcuts on the way back', 'Whoever has walked the long way may point straight at the goal.'],
      ['How many, how far, and take it back', 'A group can know more about itself than its name.'],
      ['A number full of switches', '64 yes-or-no answers in a single number.'],
      ['Count the lights', 'How many are on? Which one is first? There’s a trick for each.'],
      [
        'Three kinds of boxes',
        'Few, many, or all in a row. Each box packs itself the way that suits it.',
      ],
      [
        'Put it together · Islands at high tide',
        'The water rises, and every moment you know how many islands are left.',
      ],
    ],
  },
  {
    name: 'Nearly Right Is Enough',
    next: [],
    lessons: [
      ['Surely not, or probably', 'A filter that never misses anything, and is wrong once in a while.'],
      [
        'How many switches does it take?',
        'Ten per thing, and one answer in a hundred is a false alarm.',
      ],
      ['Fingerprints you can take back', 'A small print of everything, in one of two places.'],
      [
        'Count everything on four rows',
        'A million names, a few thousand counters, and a guess that’s never too low.',
      ],
      ['How many different ones?', 'The longest run of heads tells you how often somebody has flipped.'],
      ['A fair handful', 'Ten out of a stream that nobody knows the end of.'],
      ['How alike are two bags?', 'Compare a few small numbers, and leave the bags closed.'],
      [
        'Put it together · Who’s calling all the time?',
        'Find the loudest callers among ten million, in a few kilobytes.',
      ],
    ],
  },
  {
    name: 'Cellars, Copies, and Choices',
    next: [],
    lessons: [
      ['Every trip downstairs costs', 'Bring up a whole drawer each time, and make the tree wide.'],
      ['Split the full drawer', 'Too full? Cut it in half and send the middle one upstairs.'],
      ['All the leaves in a row', 'Find the first one, and then simply keep walking.'],
      ['Write first, tidy up later', 'Small sorted piles, and somebody who merges them at night.'],
      ['Every version, still there', 'Change a tree without changing it. Nearly everything is shared.'],
      ['Squares in squares', 'Cut the city into four until every square is nearly empty.'],
      ['Two hands on one shelf', 'What goes wrong when two people sort the same drawer.'],
      ['Which one?', 'Not the best structure. The one that suits the questions.'],
      [
        'Put it together · The whole office',
        'Five counters, one building, and everything you’ve built so far.',
      ],
    ],
  },
]
export const structuresUnits = outline.map((u) => u.name)
export const structuresLinks = outline.map((u) => u.next)
// The units on balanced trees and on cellars have nine lessons, and all others have eight. `step` is the
// place inside the unit.
export type StructureLesson = Lesson & { structure: true; step: number; last: boolean }
export const structuresLessons: StructureLesson[] = outline
  .flatMap((u, unit) =>
    u.lessons.map(([title, brief], step) => ({
      id: 0,
      unit,
      step,
      last: step === u.lessons.length - 1,
      structure: true as const,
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
export const structuresFirst = outline.map((_, k) => structuresLessons.find((l) => l.unit === k)!.id)
