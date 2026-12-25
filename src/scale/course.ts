import type { Lesson } from '../course.ts'

type Unit = {
  name: string
  // Units that build on this one, for the concept map
  next: number[]
  lessons: [title: string, brief: string][]
}
const first = 1393
const outline: Unit[] = [
  {
    name: 'How Much Is Too Much?',
    next: [1, 2, 10],
    lessons: [
      ['The ceiling', 'Every system can take a certain amount. Find it before your visitors do.'],
      ['Where does it pinch?', 'Widen the narrowest place, and only that one. Anything else is wasted.'],
      ['How many are inside?', 'Multiply how many come by how long they stay. That’s all you need.'],
      ['The slowest one percent', 'The average looks fine, and some people still wait forever.'],
      ['What can’t be shared', 'Ten cooks aren’t ten times as fast if there’s only one oven.'],
      [
        'Bigger or more?',
        'One huge machine or many small ones: both have a price that isn’t on the bill.',
      ],
      ['A dress rehearsal', 'Send pretend visitors before the real ones come, and send them honestly.'],
      [
        'Put it together · The night before the sale',
        'Tomorrow at ten, 40,000 people want 5,000 tickets. Do the math on one sheet of paper.',
      ],
    ],
  },
  {
    name: 'Sharing the Work',
    next: [3, 4, 12],
    lessons: [
      ['Any server will do', 'If a server remembers nothing about you, any other one can take over.'],
      ['Who gets the next one?', 'Taking turns is fair. It’s just not always clever.'],
      ['Same guest, same table', 'Send people back to the server that already knows what they need.'],
      ['More staff by the hour', 'Add servers when it gets busy, and notice early enough that it will.'],
      ['The first one waits', 'A sleeping program costs nothing, until somebody has to wake it up.'],
      ['Do it later', 'Write it on a list, say thank you, and work through the list in peace.'],
      ['Wait for the bus', 'Ten small trips cost more than one with ten passengers.'],
      [
        'Put it together · The sale opens at ten',
        'A wave of people in one second, and a shop that’s built for a quiet afternoon.',
      ],
    ],
  },
  {
    name: 'Remembering the Answer',
    next: [3, 4],
    lessons: [
      [
        'The second time is free',
        'From 90 to 99 percent sounds like a detail. It’s ten times less work.',
      ],
      ['What stays, what goes?', 'The shelf is full. Whatever you throw out will be asked for next.'],
      ['Old news', 'A copy is a promise that nothing has changed. How long do you dare to keep it?'],
      ['Everyone at once', 'One popular answer expires, and a thousand people ask for it together.'],
      ['Who writes first?', 'Two steps in the wrong order, and the old price stays forever.'],
      ['Layer upon layer', 'Five places can hold a copy, and each of them has its own idea of now.'],
      ['The celebrity', 'You have fifty servers, and all the fans are standing in front of one.'],
      [
        'Put it together · The cache is empty',
        'After a restart, everything is healthy and nothing works. Warm it up slowly.',
      ],
    ],
  },
  {
    name: 'When the Data Won’t Fit',
    next: [4, 13],
    lessons: [
      [
        'Ask once, not a hundred times',
        'The query is fast. It just runs once for every line on the page.',
      ],
      ['Copies for the readers', 'Copies take the load off, and they’re always a moment behind.'],
      ['Cut it into pieces', 'Choose what to cut by, because you’ll live with it for years.'],
      ['Moving with the lights on', 'Carry a billion rows to a new home while people keep using them.'],
      ['A line at the counter', 'More connections make the database slower. Fewer are often enough.'],
      [
        'Do the work before they ask',
        'Prepare the answer when something changes, or when somebody looks?',
      ],
      [
        'Off to the attic',
        'Nearly all questions are about this week. The rest can live somewhere cheap.',
      ],
      [
        'Put it together · Reviews for the whole world',
        'From a thousand to a billion reviews. Take each step only when it’s needed.',
      ],
    ],
  },
  {
    name: 'Growing Without Going Broke',
    next: [5, 10],
    lessons: [
      [
        'One program or thirty?',
        'Cut where people rarely need each other, and leave the rest together.',
      ],
      ['Don’t wait for everyone', 'Ask ten helpers, and the slowest one decides how fast you are.'],
      ['A thousand customers, one house', 'One of them throws a party, and the others can’t sleep.'],
      ['Closer to the people', 'Light takes its time. So bring the answer to where the questions are.'],
      ['What does a click cost?', 'Follow the money of a single request, and you’ll find the waste.'],
      ['Less is faster', 'The cheapest server is the one you didn’t need.'],
      [
        'Put it together · From a garage to a stadium',
        'A hundred users, then ten million. Do the next right thing, and not the one after it.',
      ],
    ],
  },
  {
    name: 'Think Like a Burglar',
    next: [6, 7, 9],
    lessons: [
      ['What’s worth stealing?', 'Nobody climbs through the roof if the key is under the mat.'],
      ['Every door you open', 'Old test pages, forgotten ports: list your doors before others do.'],
      ['Where trust ends', 'Draw a line around what’s yours. Check everything that crosses it.'],
      ['As little as possible', 'If a key opens one room, a lost key costs you one room.'],
      ['Walls behind walls', 'Every wall has a hole. Arrange them so that the holes don’t line up.'],
      ['Which way does it fall?', 'When the lock breaks, is the door open or shut?'],
      ['Six ways to go wrong', 'Walk through a drawing with six questions, and find the gaps on paper.'],
      [
        'Put it together · The app for the dentist',
        'Small practice, small budget, very private data. Spend it where it counts.',
      ],
    ],
  },
  {
    name: 'Who Are You?',
    next: [7, 9],
    lessons: [
      ['How long does guessing take?', 'Length beats strange symbols, and the math shows by how much.'],
      ['Never write it down', 'Check a password without knowing it, even if the list gets stolen.'],
      [
        'The same key everywhere',
        'Another shop was robbed, and now they’re trying those keys on yours.',
      ],
      ['Six digits that expire', 'Your phone and a server calculate the same number and never talk.'],
      ['A key nobody can phish', 'It only answers to the right address, whatever you believe you see.'],
      ['Still you?', 'How long do you believe someone after they’ve shown their ID once?'],
      [
        'Sign in with somebody else',
        'Let another site vouch for you without handing it over your password.',
      ],
      [
        'Put it together · I lost my phone',
        'The strongest lock is worth nothing if the help desk opens the window.',
      ],
    ],
  },
  {
    name: 'What May You Do?',
    next: [8, 9],
    lessons: [
      ['Rooms and keycards', 'Give rights to jobs, and jobs to people.'],
      ['It depends', 'A doctor may read this file. This doctor, today, on this ward.'],
      ['Change the number in the address', 'Order 1042 is mine. What happens if I ask for 1043?'],
      ['When a name becomes a command', 'A text field where people can give orders to your database.'],
      [
        'A messenger with too many keys',
        'Your server fetches whatever it’s told to, even from your own cellar.',
      ],
      ['Files from strangers', 'It says it’s a picture. Its name says where it wants to go.'],
      ['A diary nobody can rewrite', 'If someone changes a page, every page after it gives them away.'],
      [
        'Put it together · The school portal',
        'Children, parents, teachers, and one relative who mustn’t see the address.',
      ],
    ],
  },
  {
    name: 'Keys, Seals and Strangers',
    next: [9, 13],
    lessons: [
      [
        'Scramble it properly',
        'Encrypted, and you can still see what it is. Here’s why, and what helps.',
      ],
      ['A seal, not a box', 'Everybody may read it. Nobody may change it.'],
      ['Where do the keys live?', 'You’ve locked the safe. Now where do you put the key?'],
      [
        'A password in the code',
        'Deleted yesterday, and still there for everyone who knows where to look.',
      ],
      ['Parts from strangers', 'You wrote 2,000 lines. The other 200,000 came with them.'],
      ['Who built this?', 'The code is clean. Is that also what’s running on your servers?'],
      ['Patch day', 'Four hundred warnings, and time for ten. Which ones?'],
      [
        'Put it together · A key on the internet',
        'At 14:02, somebody publishes your key. Robots will find it in minutes.',
      ],
    ],
  },
  {
    name: 'Catching the Thief',
    next: [11, 14],
    lessons: [
      ['Not so fast', 'A hundred per minute sounds clear. It depends on when the minute begins.'],
      [
        'Customers or robots?',
        'Stop the machines that buy up everything, and let the fast fans through.',
      ],
      [
        'Something isn’t right',
        'One in ten thousand is a burglar, and your alarm is right 99% of the time.',
      ],
      ['Lock it, but keep the traces', 'Pull the plug, and you’ve also wiped away the fingerprints.'],
      ['What you don’t have', 'Nobody can steal data that you never collected.'],
      ['Pay someone to break in', 'Better a stranger with an invoice than one without.'],
      [
        'Put it together · The weekend break-in',
        'Friday evening to Monday morning, seen from both sides of the door.',
      ],
    ],
  },
  {
    name: 'How Good Is Good Enough?',
    next: [11, 12, 13],
    lessons: [
      ['What does “up” mean?', 'The server says it’s fine. Nobody can buy anything.'],
      ['How many nines?', 'Each nine cuts the time you have for mistakes to a tenth.'],
      [
        'Chains and spares',
        'Ten good parts in a row make a bad whole. Two bad ones side by side, a good one.',
      ],
      ['A budget for mistakes', 'If you never fail, you’re probably too slow.'],
      [
        'When should the phone ring?',
        'At three in the morning, only for things that can’t wait until nine.',
      ],
      ['The price of perfect', 'The next nine costs ten times as much, and most people won’t notice.'],
      ['A promise with a price', 'What you promise, what you aim for, and why they must differ.'],
      [
        'Put it together · A target for the ticket shop',
        'Three things to measure, three numbers, and a rule for the day they’re missed.',
      ],
    ],
  },
  {
    name: 'Seeing Inside',
    next: [12, 13, 14],
    lessons: [
      ['Four numbers on the wall', 'How much, how slow, how broken, how full. Start there.'],
      ['A diary worth reading', 'Write so that you’ll find it later, and so that you can afford it.'],
      ['Follow one request', 'Eleven services and one slow click. Tie them together with a number.'],
      [
        'Count without going broke',
        'One harmless label too many, and you’re storing ten million numbers.',
      ],
      ['A picture that lies', 'The same data, drawn five ways. Only two of them tell you the truth.'],
      ['The alarm that cried wolf', 'After the hundredth false alarm, nobody gets up for the real one.'],
      [
        'Is it me or them?',
        'All your numbers are green, because the people who can’t reach you aren’t in them.',
      ],
      [
        'Put it together · Slow since Tuesday',
        'No error, no alarm, just a feeling. Find out what happened on Tuesday.',
      ],
    ],
  },
  {
    name: 'When Others Fail You',
    next: [13, 14],
    lessons: [
      ['How long do you wait?', 'A helper that never answers is worse than one that says no.'],
      [
        'Three times three times three',
        'Everybody tries again a little, and together they finish the job of breaking it.',
      ],
      ['The fuse', 'Stop asking someone who can’t answer. Check now and then if they’re back.'],
      ['Watertight rooms', 'One room fills with water, and the ship keeps going.'],
      ['Say no early', 'Turn some away at the door, and the ones inside get served.'],
      ['A little worse is fine', 'No recommendations today, but you can still buy the book.'],
      ['Saved, but not sent', 'Two systems, one change, and a crash right in between.'],
      [
        'Put it together · The payment partner is slow',
        'Not broken, just slow. That’s what takes your whole shop down.',
      ],
    ],
  },
  {
    name: 'Change Without Breaking',
    next: [14],
    lessons: [
      ['Most trouble is homemade', 'Ten small changes are safer than one with ten things in it.'],
      ['One canary first', 'Give the new version to a few people, and look very closely.'],
      [
        'Two of everything for a minute',
        'Build the new house next door, and then move the street sign.',
      ],
      ['A switch for every feature', 'It’s on the servers since Monday. People see it on Thursday.'],
      [
        'Change the table while people eat',
        'Rename a column without a single failed request. It takes four steps.',
      ],
      ['The way back', 'Going back is quick, unless your data has already moved on.'],
      ['Settings are code, too', 'One comma in a file, and half the internet is gone.'],
      [
        'Put it together · Friday, 4 pm',
        'The fix is ready, the weekend is close. Do you press the button?',
      ],
    ],
  },
  {
    name: 'The Worst Day',
    next: [],
    lessons: [
      ['One building burns', 'Three buildings, and any two must be able to carry everything.'],
      ['How much may you lose?', 'An hour of data or a minute? Decide it on a calm day.'],
      ['The backup nobody tried', 'Everybody has backups. What you need is a restore.'],
      ['Break it on purpose', 'Pull a plug at two in the afternoon, while everybody’s awake.'],
      ['Who does what?', 'Twelve people in a call, and nobody’s in charge. Fix that first.'],
      ['Nobody’s fault', 'Ask how it made sense at the time, and you’ll hear the truth.'],
      [
        'Put it together · The concert of the year',
        'A wave of fans, an army of robots and a burning data center. Keep the doors open.',
      ],
    ],
  },
]
export const scaleUnits = outline.map((u) => u.name)
export const scaleLinks = outline.map((u) => u.next)
// The three sections, and the unit that each one starts with
export const scaleParts: [name: string, unit: number, brief: string][] = [
  ['Scalability', 0, 'Stay fast when ten times as many people come'],
  ['Security', 5, 'Keep out the ones who shouldn’t get in'],
  ['Reliability', 10, 'Keep working when something breaks'],
]
// `step` counts within a unit. The units don’t all have eight lessons, so an ID can’t tell.
export type ScaleLesson = Lesson & { scale: true; step: number; last: boolean }
export const scaleLessons: ScaleLesson[] = outline
  .flatMap((u, unit) =>
    u.lessons.map(([title, brief], step) => ({
      unit,
      step,
      last: step === u.lessons.length - 1,
      scale: true as const,
      title,
      prompt: brief,
      why: brief,
      display: '',
      minutes: step === u.lessons.length - 1 ? 12 : 8,
      task: undefined,
    })),
  )
  .map((l, i) => ({ id: first + i, ...l }))
