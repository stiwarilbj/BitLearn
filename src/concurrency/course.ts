import type { Lesson } from '../course.ts'

type Unit = {
  name: string
  // Units that build on this one, for the concept map
  next: number[]
  lessons: [title: string, brief: string][]
}
const first = 1805
const outline: Unit[] = [
  {
    name: 'Two Hands, One Stage',
    next: [1, 4],
    lessons: [
      [
        'Two hands, one puppet',
        'Ivo pulls, Mara pulls, and nobody has said who goes first. Today, you decide.',
      ],
      [
        'One visitor too few',
        'Two doors, two people counting, one number on the wall. In the evening, somebody is missing.',
      ],
      [
        'How many shows are there?',
        'Two puppeteers with four moves each can play 70 different shows. With ten each, it’s 184,756.',
      ],
      [
        'It worked a thousand times',
        'Every rehearsal went well. That says less about the opening night than you’d think.',
      ],
      [
        'Check, then grab',
        'You look, the seat is free, you sit down on somebody’s lap. What happened in between?',
      ],
      [
        'What belongs to whom?',
        'Nobody can step on your toes in your own room. So first, find out what’s shared at all.',
      ],
      [
        'Put it together · Every possible show',
        'Don’t hope for the right order. Let a small machine play all of them, and count the bad ones.',
      ],
    ],
  },
  {
    name: 'Only One Crown',
    next: [2, 3, 6],
    lessons: [
      ['Whoever wears the crown may speak', 'One crown, one speaker, and suddenly 70 shows become two.'],
      [
        'After you',
        'Can two people share a stage without a crown, only by being polite? Yes, with three notes.',
      ],
      [
        'One move that nobody can split',
        'Look and take are two moves. A lock only works because the hardware can do both as one.',
      ],
      [
        'Wait at the door or go to sleep?',
        'Knocking all the time gets you in quickly, and wears you out. Sleeping has its price, too.',
      ],
      [
        'One key or one for every drawer?',
        'A single key is easy to understand. Then twelve people stand in line for one cabinet.',
      ],
      [
        'Many may look, one may paint',
        'Ten people can read the same poster at once. It only gets tricky when somebody brings paint.',
      ],
      [
        'Put it together · The prop cabinet',
        'Eight puppeteers, one cabinet, sixteen drawers. Hand out the keys so that nobody has to wait.',
      ],
    ],
  },
  {
    name: 'Tangled Strings',
    next: [7],
    lessons: [
      [
        'Crown here, sword there',
        'Ivo has the crown and wants the sword. Mara has the sword and wants the crown.',
      ],
      [
        'Four things at once',
        'A deadlock needs four things at the same time. Take one away, whichever you like.',
      ],
      [
        'Always in the same order',
        'One small rule on a note at the wall, and the strings can never tangle again.',
      ],
      [
        'Who’s waiting for whom?',
        'Draw an arrow from everyone who waits. If the arrows make a circle, get the scissors.',
      ],
      [
        'After you. No, after you!',
        'Both step aside, both step back. Everybody’s moving, and nobody gets through the door.',
      ],
      [
        'The one who never gets a turn',
        'On Mars, a computer kept restarting, because the most important job waited for the least important one.',
      ],
      [
        'Put it together · Five puppets, five spoons',
        'Everyone needs two spoons for the soup. Seat them so that nobody starves and nobody gets stuck.',
      ],
    ],
  },
  {
    name: 'Wait for the Cue',
    next: [5],
    lessons: [
      [
        'Are we there yet?',
        'You can ask a hundred times whether the curtain is up. Or somebody taps you on the shoulder.',
      ],
      [
        'Wake up and look again',
        'Being called doesn’t mean that the moon is still there. One word in the code makes the difference.',
      ],
      [
        'The call that nobody heard',
        'Bo called a second too early. Now everybody waits for a call that has already happened.',
      ],
      [
        'Three lanterns for five puppets',
        'A lock lets in one. A bowl with three lanterns lets in three, and nobody has to count.',
      ],
      [
        'The shelf between two rooms',
        'The workshop builds, the stage plays, and a small shelf keeps both of them calm.',
      ],
      [
        'Nobody starts before everyone is here',
        'Act two begins when the last one is done with act one, no matter who that is.',
      ],
      [
        'Put it together · Change the scenery in the dark',
        'Six jobs, four people, thirty seconds of darkness. Give everybody the right cue.',
      ],
    ],
  },
  {
    name: 'One Person, Many Puppets',
    next: [5],
    lessons: [
      [
        'Waiting doesn’t need a hand',
        'The glue has to dry for ten minutes. Pim could stare at it, or do nine other things.',
      ],
      [
        'Now, next, later',
        'Three lines print in an order that surprises everybody once. After this, it won’t surprise you.',
      ],
      [
        'One after the other, or all at once?',
        'The same three waits take six seconds or three. The only difference is where one word stands.',
      ],
      [
        'Please don’t hog the stage',
        'With one person for everything, a single long speech stops all the other puppets.',
      ],
      [
        'The old answer comes last',
        'You typed “fox”, and the page shows the results for “f”. The slow answer has won.',
      ],
      [
        'Ten at a time',
        'You could ask for a thousand posters at once. The printer would like to have a word with you.',
      ],
      [
        'Put it together · No loose ends',
        'Whoever starts something waits for it. A simple rule that keeps strings from dangling.',
      ],
    ],
  },
  {
    name: 'Letters, Not a Shared Table',
    next: [7],
    lessons: [
      [
        'Pass it on and let go',
        'If you hand over the puppet and never touch it again, nobody needs a crown.',
      ],
      [
        'Hand to hand, or leave it on the shelf?',
        'Do you wait until somebody takes it from you, or put it down and go on?',
      ],
      [
        'Whoever knocks first',
        'Two doors and a clock. You don’t know which one will be first, and you don’t need to.',
      ],
      [
        'Everyone has a mailbox',
        'One letter at a time, in your own room. How two million people can be online with few locks.',
      ],
      [
        'Down the line',
        'Carve, paint, dress. Three people in a row are three times as quick, unless one is slow.',
      ],
      [
        'A photo of the table',
        'Never change the table. Take a new photo, and let the others keep looking at the old one.',
      ],
      [
        'Put it together · The ticket office',
        'Four windows, one seating plan, no locks. Every wish goes into one slot.',
      ],
    ],
  },
  {
    name: 'Under the Stage',
    next: [7],
    lessons: [
      [
        'Everyone has a notepad',
        'Mara has written it down. That doesn’t mean that Ivo can read it already.',
      ],
      [
        'Somebody tidied up your lines',
        'The order in your code is a suggestion. The compiler and the processor have ideas of their own.',
      ],
      [
        'Finished, and everything before it too',
        'A little flag says: whatever I did before this, you’ll see it now.',
      ],
      [
        'Try, and try again',
        'Read, calculate, and only write if nobody was quicker. If somebody was, start over.',
      ],
      [
        'The same name, another puppet',
        'The fox still hangs on top, so nothing has changed. Or has it been gone and come back?',
      ],
      [
        'Too close together',
        'Two people write on two different notes, and still slow each other down. It’s the same page.',
      ],
      [
        'Put it together · What can the two of them see?',
        'Two tiny programs, four lines, three kinds of computers. Which results are possible?',
      ],
    ],
  },
  {
    name: 'Many Hands, Light Work',
    next: [],
    lessons: [
      [
        'Thirty costumes by Friday',
        'Ten people sew ten times as quickly. Then everyone waits for the only pair of good scissors.',
      ],
      [
        'The longest string decides',
        'A hundred helpers can’t finish before the longest chain of jobs is done.',
      ],
      [
        'Help your neighbor',
        'Whoever is done takes work from somebody else’s pile. From the bottom, please.',
      ],
      [
        'Add it up like a tournament',
        'Sixteen numbers, eight people, four rounds. Winners go on, and nobody waits for a single total.',
      ],
      [
        'How many hands do we need?',
        'Eight threads for eight cores? That depends on how long each of them only waits.',
      ],
      [
        'Looking for the one bad night',
        'A bug that shows up once in a million nights can be found this afternoon.',
      ],
      [
        'Put it together · Opening night',
        'Find the show that goes wrong, repair one rule, and prove that no show goes wrong anymore.',
      ],
    ],
  },
]
export const concurrencyUnits = outline.map((u) => u.name)
export const concurrencyLinks = outline.map((u) => u.next)
export type ConcurrencyLesson = Lesson & { concurrency: true; step: number; last: boolean }
export const concurrencyLessons: ConcurrencyLesson[] = outline
  .flatMap((u, unit) =>
    u.lessons.map(([title, brief], step) => ({
      unit,
      step,
      last: step === u.lessons.length - 1,
      concurrency: true as const,
      title,
      prompt: brief,
      why: brief,
      display: '',
      minutes: step === u.lessons.length - 1 ? 13 : 10,
      task: undefined,
    })),
  )
  .map((l, i) => ({ id: first + i, ...l }))
