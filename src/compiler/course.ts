import type { Lesson } from '../course.ts'

type Unit = {
  name: string
  // Units that build on this one, for the concept map
  next: number[]
  lessons: [title: string, brief: string][]
}
const first = 1703
const outline: Unit[] = [
  {
    name: 'From Text to Light',
    next: [1, 13],
    lessons: [
      [
        'The lamp can’t read',
        'A lighthouse computer knows about twenty words, and “please blink” isn’t one of them.',
      ],
      [
        'Read it out, or write it down',
        'An interpreter helps you every time. A compiler helps you once, and then it goes home.',
      ],
      [
        'Six desks in a row',
        'Each desk does one small job and passes the paper on. Follow a line of code through all of them.',
      ],
      [
        'Different words, same light',
        'A translation may change everything about a program, except what people can see.',
      ],
      [
        'Meet in the middle',
        'Five languages and four machines make twenty compilers. With one shared draft, it’s nine parts.',
      ],
      [
        'A compiler that compiles itself',
        'The first one has to be written in something else. After that, the ladder can go.',
      ],
      [
        'Put it together · A whole compiler, small enough to hold',
        'Text goes in, light comes out, and you can see every wheel turn.',
      ],
    ],
  },
  {
    name: 'Letters into Words',
    next: [2],
    lessons: [
      [
        'Where does a word end?',
        'The computer sees a long row of characters. Somebody has to make the first cuts.',
      ],
      [
        'One pattern for every number',
        'You can’t list all the numbers in the world, but five characters can describe them.',
      ],
      [
        'A walk along the letters',
        'A small map with circles and arrows reads a word, one letter per step, and never turns back.',
      ],
      [
        'Two places at once',
        'What if one letter could lead to two circles? Then you stand on both of them.',
      ],
      [
        'A name for every crowd',
        'Give each group of places a name, and the map with many ways becomes one with a single way.',
      ],
      [
        'Circles that say the same',
        'If no word in the world can tell two places apart, you only need one of them.',
      ],
      [
        'The longest word wins',
        'Is it <= or < and then =? One simple rule answers this for every language you know.',
      ],
      [
        'Put it together · Spaces that mean something',
        'In some languages, an empty space at the start of a line changes the whole program.',
      ],
    ],
  },
  {
    name: 'Words into Sentences',
    next: [3, 4],
    lessons: [
      [
        'A rule that mentions itself',
        'Four short rules, and you can write more programs than there are grains of sand.',
      ],
      [
        'How this sentence came to be',
        'Start with one word, replace it again and again, and a tree grows along the way.',
      ],
      ['One sentence, two trees', 'Flash twice, then wait, three times. How often does the lamp wait?'],
      [
        'Who holds on tighter?',
        'Nobody writes the brackets in 2 + 3 * 4, and everybody sees them anyway.',
      ],
      [
        'Whose else is it?',
        'Two ifs and one else. The eye believes the spaces, and the compiler doesn’t care.',
      ],
      [
        'Counting needs a pile',
        'A map with circles forgets how many brackets are open. A pile of plates remembers.',
      ],
      [
        'Put it together · Rules for a small language',
        'Write the grammar of Minnow, and see which sentences get in.',
      ],
    ],
  },
  {
    name: 'Reading from the Top',
    next: [5],
    lessons: [
      [
        'One function for every rule',
        'The program that reads your code has the same shape as the grammar itself.',
      ],
      ['One look ahead', 'At every fork, the reader peeks at a single word. Usually that’s enough.'],
      [
        'What can come first?',
        'Two sets per rule, filled in round after round, until nothing new turns up.',
      ],
      [
        'A table instead of functions',
        'Put every decision into a grid, and the reader shrinks to a loop of ten lines.',
      ],
      [
        'The rule that never starts',
        'It calls itself before it has read a single word, and then it does so again.',
      ],
      ['How hard does it pull?', 'Two numbers per sign replace a whole staircase of rules.'],
      [
        'Put it together · Try, go back, remember',
        'Guessing is allowed as long as you write down what you’ve already tried.',
      ],
    ],
  },
  {
    name: 'Reading from the Bottom',
    next: [5],
    lessons: [
      [
        'Wait first, decide later',
        'Collect words on a pile until the top of it looks like the end of a rule.',
      ],
      ['A dot that moves', 'How far have we read? One small dot in the middle of a rule keeps track.'],
      [
        'A map of everything you’ve seen',
        'The reader never looks back at the pile. The circle it stands on already knows.',
      ],
      ['Two grids and a pile', 'No human wants to write this table. A program makes it in a blink.'],
      [
        'When two moves fit',
        'Take the word, or finish the rule? The table has two answers in one square.',
      ],
      [
        'Keep going after a mistake',
        'One missing bracket, and 40 complaints follow. A good reader finds its feet again.',
      ],
      [
        'Put it together · Read only what changed',
        'You type one letter, and 9,000 lines keep their colors. Nobody read them all again.',
      ],
    ],
  },
  {
    name: 'The Tree and Its Names',
    next: [6, 7],
    lessons: [
      [
        'The brackets can go home',
        'They’ve done their job once the tree has the right shape. Most of the other signs have, too.',
      ],
      [
        'Three ways through a tree',
        'Print it, calculate it, count it. The walk stays the same, and only the moment changes.',
      ],
      [
        'Which “turns” do you mean?',
        'Three things share one name, and the program still knows which is which.',
      ],
      [
        'A pile of drawers',
        'Open a drawer when a block starts, close it when the block ends, and look from the top down.',
      ],
      [
        'Used before it was written',
        'Two functions call each other. Whichever comes first, it mentions somebody unknown.',
      ],
      ['Names that travel along', 'A function leaves home and takes a few names in its suitcase.'],
      [
        'An error you’d say thanks for',
        'Where is it, what did you expect, and did you maybe mean “turns”?',
      ],
      [
        'Put it together · Rename it everywhere',
        'Search and replace changes 14 places. Only nine of them were the right ones.',
      ],
    ],
  },
  {
    name: 'Do These Fit?',
    next: [7],
    lessons: [
      [
        'Three plus true',
        'One language says 4, one says no, and one says no before you’ve even pressed start.',
      ],
      [
        'Types climb up the tree',
        'The leaves know what they are. Every branch works it out from the ones below.',
      ],
      ['You don’t have to say it', 'You wrote let x = 5. The compiler has eyes, too.'],
      ['Solve for the question mark', 'Each line of code is an equation, and the unknowns are types.'],
      [
        'One box for everything',
        'A list of numbers, a list of names, a list of lists. Do you need one program or three?',
      ],
      [
        'A dog is an animal',
        'So is a list of dogs a list of animals? Only until somebody puts a cat in.',
      ],
      [
        'Maybe there’s nothing',
        'After the right question, the same name is safe. The compiler remembers that you asked.',
      ],
      [
        'Put it together · Rules that let good programs in',
        'Stop six mistakes, and don’t bother the four programs that were fine.',
      ],
    ],
  },
  {
    name: 'The Draft in the Middle',
    next: [8, 11, 12],
    lessons: [
      ['Three names per line', 'One long sum becomes four short ones, and every result gets a name.'],
      [
        'Jumps instead of brackets',
        'If, while and repeat all turn into the same two things: a question and a jump.',
      ],
      [
        'One way in, one way out',
        'Cut the draft into blocks, draw the arrows, and your program is a map.',
      ],
      [
        'Nobody gets past this one',
        'Some places have to be crossed, whatever happens. That’s worth knowing.',
      ],
      [
        'A new name for every value',
        'x is 3, then x is 7. Call them x₁ and x₂, and half of all questions answer themselves.',
      ],
      [
        'Where two values meet',
        'Two roads come together, each with its own x. A small Greek letter picks one.',
      ],
      [
        'A pile, or cups with names',
        'Two ways to write the same sum. One is short, and the other is quick.',
      ],
      [
        'Put it together · Draw this map',
        'Here are the blocks and arrows. Write a program that looks like this from above.',
      ],
    ],
  },
  {
    name: 'What Do We Know Here?',
    next: [9, 11],
    lessons: [
      [
        'Is this still needed?',
        'Read the program backward, and you’ll know which values can be forgotten.',
      ],
      [
        'Which value arrives?',
        'Three lines write to x. Which of them could have been the last one before you read it?',
      ],
      [
        'Round and round, until nothing moves',
        'Loops feed their own beginning. So you go around again until the answer stands still.',
      ],
      [
        'On every road, or on some?',
        'One little word decides if you may reuse a result or have to calculate it again.',
      ],
      [
        'When in doubt, say maybe',
        'A compiler that isn’t sure keeps its hands off. It’s allowed to miss a chance, never to lie.',
      ],
      [
        'Two names, one list',
        'You changed ys, and xs is different now. The compiler has to expect that everywhere.',
      ],
      [
        'Put it together · A warning before it happens',
        'Nobody has run the program yet, and you already know that line 7 divides by zero.',
      ],
    ],
  },
  {
    name: 'Less Work, Same Light',
    next: [10, 13],
    lessons: [
      ['Calculate it now', 'Sixty times sixty is the same on every night. So why ask the lamp?'],
      [
        'Nobody asked for that',
        'If nobody reads the answer, the question can go. Then the question before it can, too.',
      ],
      [
        'You’ve done that already',
        'The same sum on two lines is one sum too many. Finding it takes a table and some care.',
      ],
      [
        'Carry it out of the loop',
        'A thousand rounds, and the same small sum in each. Do it once, at the door.',
      ],
      [
        'Cheaper neighbors',
        'Multiplying takes four beats, and shifting takes one. Watch out for numbers below zero.',
      ],
      [
        'Move in with the caller',
        'The visit takes longer than the work. So the function moves in, and the walls come down.',
      ],
      [
        'Who cleans up first?',
        'Five improvements in 120 orders. Some of them only work after another has cleaned up.',
      ],
      [
        'Put it together · Are you allowed to?',
        'Seven clever ideas from Odo. Four of them change what the lamp does.',
      ],
    ],
  },
  {
    name: 'Loops in a Hurry',
    next: [],
    lessons: [
      [
        'Walk along the shelf',
        'Swap two names, and the same loop runs almost four times as fast. The sum stays the same.',
      ],
      [
        'Small tiles',
        'The whole table doesn’t fit on the desk. So work on one corner until it’s finished.',
      ],
      [
        'Four rounds in one',
        'Ask “are we done?” less often, and the loop spends its time on something useful.',
      ],
      [
        'Four numbers in one go',
        'One instruction, four sums. The hard part is what to do with the last three numbers.',
      ],
      [
        'Does round 5 need round 4?',
        'Draw an arrow from each result to whoever reads it. The arrows decide what may move.',
      ],
      [
        'Put it together · A map of the sea floor',
        '64 times 64 points before the fog comes. Change the program, and count the beats.',
      ],
    ],
  },
  {
    name: 'Into the Machine’s Words',
    next: [12],
    lessons: [
      [
        'Tiles on a tree',
        'Cover every branch with an instruction. The big tiles are cheaper than the small ones.',
      ],
      [
        'Four cups on the table',
        'Everything else is in the cellar, and the stairs take three beats each way.',
      ],
      [
        'Neighbors never share a color',
        'Handing out registers is like coloring a map, and four colors have to do.',
      ],
      [
        'Somebody has to go',
        'Five values, four cups. Send the right one to the cellar, and nobody notices.',
      ],
      [
        'Once from top to bottom',
        'No map, no coloring. Just one walk through the program with a list of who’s busy.',
      ],
      [
        'Don’t just stand there',
        'The answer from memory takes a while. Do something else in the meantime.',
      ],
      [
        'How do I get back?',
        'A function calls a function that calls a function. Each one leaves a note on the pile.',
      ],
      [
        'Put it together · Beat the compiler',
        'Here’s the machine code. Make it quicker, and don’t change a single flash.',
      ],
    ],
  },
  {
    name: 'While It’s Running',
    next: [13],
    lessons: [
      [
        'Somebody else has that one',
        'Your file calls a function that lives in another file. Who fills in the address?',
      ],
      [
        'A machine that doesn’t exist',
        'It has no wires and no metal, and it runs the same way on every computer in the world.',
      ],
      [
        'What nobody can reach',
        'Follow all the strings from the door. Whatever isn’t tied to anything may go.',
      ],
      [
        'The young ones don’t stay long',
        'Most things are thrown away minutes after they were made. So clean where they are.',
      ],
      [
        'Count who’s holding on',
        'Zero hands on it, and it’s gone right away. Two that hold each other stay forever.',
      ],
      [
        'Which bark is it?',
        'One line, four kinds of animals. The program finds the right function and remembers it.',
      ],
      [
        'Only the busy parts',
        'Compiling takes time. So wait until you know which ten lines are worth it.',
      ],
      [
        'Put it together · A bet you can lose',
        'It was a number 5,000 times. So bet that it’s one again, and keep an eye on the door.',
      ],
    ],
  },
  {
    name: 'Can You Trust It?',
    next: [],
    lessons: [
      [
        'Programs nobody wrote',
        'Dice write a thousand strange programs a second. One of them finds your bug.',
      ],
      ['Make it smaller', 'The bug hides in 60 lines. Take some away, and check if it’s still there.'],
      [
        'Only what has changed',
        'You changed one comment in one file. So why is everybody waiting for eleven minutes?',
      ],
      [
        'The giants next door',
        'Write the front, borrow the rest, and run Minnow in every browser on earth.',
      ],
      [
        'Put it together · The whole way, one last time',
        'Follow one line from text to light, and stop the improvement that would change it.',
      ],
    ],
  },
]
export const compilerUnits = outline.map((u) => u.name)
export const compilerLinks = outline.map((u) => u.next)
// `step` counts within a unit, because the units have between five and eight lessons.
export type CompilerLesson = Lesson & { compiler: true; step: number; last: boolean }
export const compilerLessons: CompilerLesson[] = outline
  .flatMap((u, unit) =>
    u.lessons.map(([title, brief], step) => ({
      unit,
      step,
      last: step === u.lessons.length - 1,
      compiler: true as const,
      title,
      prompt: brief,
      why: brief,
      display: '',
      minutes: step === u.lessons.length - 1 ? 13 : 10,
      task: undefined,
    })),
  )
  .map((l, i) => ({ id: first + i, ...l }))
