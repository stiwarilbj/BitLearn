import type { Lesson } from '../course.ts'

type Unit = {
  name: string
  // Units that build on this one, for the concept map
  next: number[]
  lessons: [title: string, brief: string][]
}
const first = 2014
const outline: Unit[] = [
  {
    name: 'Before the First Box',
    next: [1, 13],
    lessons: [
      [
        'Five mountains, one sky',
        'When does it take more than one computer? Less often than you’d think.',
      ],
      ['What must never happen', 'Not every wish weighs the same. Find the few that nobody may break.'],
      ['Numbers on a napkin', 'Five minutes of rough math can save you half a year of building.'],
      [
        'Something is broken right now',
        'With a thousand disks, a dead one isn’t an accident. It’s Tuesday.',
      ],
      ['How far is it?', 'Light needs its time, too. Count the trips before you count the servers.'],
      ['Talk less', 'The fastest message is the one that nobody has to send.'],
      ['Write down why', 'A decision without its reason gets made again every year.'],
      [
        'Put it together · A plan for the first night',
        'Two pages, four numbers, and a list of what you’re leaving out.',
      ],
    ],
  },
  {
    name: 'Shapes of a System',
    next: [2, 4],
    lessons: [
      [
        'Who remembers?',
        'Programs without a memory are easy to replace. Something has to remember, though.',
      ],
      ['One boss, many, or none', 'Who may accept a change? That one answer shapes all the rest.'],
      ['Share a disk, or share nothing', 'Where the data lives decides what can grow on its own.'],
      ['The brain and the hands', 'The hands should keep working when the brain is away for a while.'],
      ['Many small copies', 'Ten small systems instead of a big one, so that only a tenth can fail.'],
      ['Ask, tell, or leave a note', 'Three ways to pass on work, and what each of them ties together.'],
      ['Who holds up whom?', 'Find the circle before it finds you on the day everything restarts.'],
      [
        'Put it together · Three sketches on a wall',
        'The same task in three shapes, and four questions that tell them apart.',
      ],
    ],
  },
  {
    name: 'A Store for Small Things',
    next: [3, 8],
    lessons: [
      ['A key, a value, and a promise', 'Leave out almost everything, and see what becomes possible.'],
      ['Never look back', 'Writing at the end of a file is the quickest thing a disk can do.'],
      [
        'Sorted, sealed and stacked',
        'Files that never change, and a tiny index that finds anything in them.',
      ],
      ['Probably not in here', 'A few bits per key save you most of the trips to the disk.'],
      ['Tidy up at night', 'Old versions pile up. Merging them costs something, and so does waiting.'],
      [
        'Who holds which star?',
        'Every key has three homes, and any server can tell you where they are.',
      ],
      [
        'Three copies, two answers',
        'Tune how many have to answer, and watch what the slowest one does to you.',
      ],
      [
        'Put it together · A store of your own',
        'Build it, fill it, crash it, and read everything back.',
      ],
    ],
  },
  {
    name: 'A Log for Everything',
    next: [7, 9],
    lessons: [
      ['Only ever add at the end', 'One file, many readers, and each of them has a bookmark.'],
      ['Files that close', 'Cut the log into pieces, and throwing away last week takes no time at all.'],
      ['Lanes for the crowd', 'More lanes mean more helpers, and order only within a lane.'],
      ['Who’s really up to date?', 'A message counts when enough copies have it. Who are “enough”?'],
      [
        'The leader goes, the log stays',
        'Two copies disagree about the last three lines. Somebody has to cut.',
      ],
      ['Readers in a team', 'Ten lanes and four helpers. Then one of them goes for lunch.'],
      ['Keep only the newest', 'A log that forgets the right things turns into a table.'],
      [
        'Put it together · Ten million flashes a night',
        'Size it, break a machine at midnight, and lose nothing.',
      ],
    ],
  },
  {
    name: 'Somebody Has to Decide',
    next: [5, 8, 10],
    lessons: [
      [
        'Two telescopes, one star',
        'Some questions need one answer. Keep the place that gives it small.',
      ],
      [
        'A small tree of truths',
        'A few hundred names, a version for each, and nothing that anyone can sneak in.',
      ],
      ['A lock with an end', 'Whoever holds it may vanish. That’s why it runs out by itself.'],
      ['The guard who fell asleep', 'You held the lock when you checked. That was four seconds ago.'],
      [
        'Tell me when it changes',
        'Nobody should ask every second. And nobody may miss a change, either.',
      ],
      ['Stand in line', 'A hundred programs want to lead. Wake up one, not all of them.'],
      [
        'What doesn’t belong in there',
        'It’s so reliable that everybody puts something in. Until it isn’t.',
      ],
      [
        'Put it together · Who points the telescope?',
        'One owner per mirror, even while the network is falling apart.',
      ],
    ],
  },
  {
    name: 'Room for Big Pictures',
    next: [6, 9],
    lessons: [
      ['Cut it into chunks', 'A picture is too big for one disk, and its pieces fit on any of them.'],
      ['One who knows where', 'Ask for the address here, and fetch the picture over there.'],
      ['Where do the copies go?', 'Three copies on one shelf are one copy, if the shelf falls over.'],
      ['Any six of nine', 'Half the space of three copies, and it survives one more failure.'],
      ['Always repairing', 'Lost data is a race: does the repair finish before the next disk dies?'],
      ['Small things, big boxes', 'A billion thumbnails would drown the index. Pack them together.'],
      ['Written once, never changed', 'If nothing changes, nobody can see a half-changed thing.'],
      [
        'Put it together · Twenty terabytes before breakfast',
        'One night of pictures, stored, checked and safe by eight.',
      ],
    ],
  },
  {
    name: 'Work for a Thousand Machines',
    next: [7],
    lessons: [
      [
        'Bring the work to the data',
        'A program is small, a night of pictures isn’t. Guess which one should travel.',
      ],
      ['Map, shuffle, reduce', 'Two small functions, and one large move in the middle.'],
      ['Waiting for the last one', 'Ninety-nine machines are done. The hundredth has a bad disk.'],
      ['Do it again, get the same', 'If a repeat changes nothing, a crash is just a delay.'],
      ['One very heavy key', 'The Milky Way is one word, and it’s everywhere.'],
      ['A plan, not a list', 'Tell the system what you want, and let it choose the steps.'],
      ['Who gets which machine?', 'Big jobs, small jobs, urgent jobs, and one box to pack them into.'],
      ['Put it together · The whole sky by Monday', 'Ten years of pictures, one weekend, and a budget.'],
    ],
  },
  {
    name: 'Answers While It Happens',
    next: [9, 10],
    lessons: [
      [
        'Two clocks on every flash',
        'When it happened, and when you heard about it. Mix them up, and your numbers lie.',
      ],
      ['Count what, until when?', 'A river has no end, so you cut it into buckets.'],
      [
        'Is anybody still coming?',
        'At some point you have to close the door. Say when, and say it out loud.',
      ],
      [
        'A memory that survives',
        'A marker floats down the river, and everyone it passes takes a photo.',
      ],
      [
        'Once, as seen from outside',
        'Inside, everything may happen twice. The phone should still ring only once.',
      ],
      [
        'Too fast for the last one',
        'Slow down, put aside, drop, or add people. Doing nothing is also a choice.',
      ],
      ['Two rivers meet', 'Match a flash with the weather of the same minute, whichever comes first.'],
      [
        'Put it together · A flash in sixty seconds',
        'From the camera to an astronomer’s phone, with a minute to spare. Exactly one.',
      ],
    ],
  },
  {
    name: 'One Database, Five Mountains',
    next: [11, 12],
    lessons: [
      [
        'A thousand small kingdoms',
        'Cut the table into ranges, and give every range a small government.',
      ],
      [
        'Where does the leader live?',
        'Every write visits the leader first. Move the leader, and the map changes.',
      ],
      [
        'A clock that admits it',
        'It says: between 12.003 and 12.010. That’s worth more than a wrong 12.006.',
      ],
      ['Clocks without atoms', 'Part time, part counter, and never behind what it has seen.'],
      ['Read the past', 'Yesterday doesn’t change, so any copy can tell you about it.'],
      ['A change in two kingdoms', 'Two ranges, one transaction, and a record that says how it ended.'],
      ['What are you waiting for?', 'Even on a sunny day, you choose between quick and correct.'],
      [
        'Put it together · One catalog for five mountains',
        'Decide for every table where it lives and how long a write may take.',
      ],
    ],
  },
  {
    name: 'Close to the Reader',
    next: [12],
    lessons: [
      [
        'The same data, turned around',
        'Store it the way it’s written, and once more the way it’s read.',
      ],
      [
        'Where does the index live?',
        'Next to the data or on its own. One makes reading dear, the other writing.',
      ],
      [
        'Ask everyone, keep the best',
        'Forty machines each know their ten best. Who knows the ten best of all?',
      ],
      ['The copy that lied', 'The update was there first, and the old answer overwrote it.'],
      ['Now or when somebody asks?', 'Do the work once per write or once per read. Count both.'],
      ['Closer than the data center', 'Three layers of helpers between you and the picture of Saturn.'],
      [
        'Throw it away, build it again',
        'If you can rebuild it from the source, you can change your mind.',
      ],
      [
        'Put it together · A sky map for a million visitors',
        'On Saturday, it’s on the news. The source must not notice.',
      ],
    ],
  },
  {
    name: 'Long Errands',
    next: [12],
    lessons: [
      [
        'A job that takes three weeks',
        'No program lives that long. The errand has to live somewhere else.',
      ],
      ['Write down every step', 'Play the diary again, and the program stands where it stood.'],
      ['Wake me in nine days', 'A million alarm clocks, and nobody who looks at all of them.'],
      ['When step four says no', 'Go back in order, and know the step after which there’s no way back.'],
      [
        'Waiting for a person',
        'People answer after an hour, after a week, or never. Plan for all three.',
      ],
      [
        'Change the recipe midway',
        'Four thousand errands are on the road, and today you change the route.',
      ],
      [
        'Ten thousand at once',
        'Fair lines, helpers that vanish, and one customer with nine thousand jobs.',
      ],
      [
        'Put it together · From a flash to a spectrum',
        'Nine days, four telescopes, two people, and a power cut.',
      ],
    ],
  },
  {
    name: 'Often Offline',
    next: [13],
    lessons: [
      ['The mountain without a line', 'Snow took the cable. The sky is clear, so the work goes on.'],
      [
        'What did I miss?',
        'Send what’s new and nothing else. For that, both sides need to know what’s new.',
      ],
      ['Three hours of satellite', 'A thin line for a short time. What goes first?'],
      ['Two notes about one night', 'Both wrote something, and nobody was wrong. What now?'],
      ['Typing together', 'Two people edit the same sentence, and the letters stay where they belong.'],
      ['Numbers for the road', 'Hand out the numbers before you leave, and nobody has to ask.'],
      ['Trust, but check at home', 'A device that was gone for a month comes back with old rules.'],
      [
        'Put it together · The snowed-in station',
        'Eleven days without a line, and a clean catalog on day twelve.',
      ],
    ],
  },
  {
    name: 'Change It While It Runs',
    next: [13],
    lessons: [
      ['Two versions at one table', 'During every upgrade, old and new have to talk to each other.'],
      ['Fields come and go', 'Give every field a number, and never use that number again.'],
      [
        'Move house without closing',
        'Write to both, copy the rest, compare, and only then change the sign.',
      ],
      ['Compare in the dark', 'Ask the old one and the new one, and show only one answer.'],
      ['One mountain first', 'Give every change the time it needs to show its bad side.'],
      ['Split while it’s full', 'The range is too big, and nobody wants to stop writing.'],
      ['Switch it off for good', 'Who’s still using it? Find out before they do.'],
      [
        'Put it together · A new catalog by spring',
        'Forty billion rows, five sites, and not one night off.',
      ],
    ],
  },
  {
    name: 'Would It Hold?',
    next: [],
    lessons: [
      [
        'Say it so a machine can check',
        'Write the promise as a line of code, and try every order there is.',
      ],
      [
        'A thousand nights in a minute',
        'Fake the network, fake the clock, and play the bad night again and again.',
      ],
      ['Break it for real', 'Pull a cable, write down what everybody saw, and ask if any story fits.'],
      ['It won’t come back by itself', 'The cause is long gone, and the system is still on its knees.'],
      ['Ready before you need it', 'The day it breaks is a bad day to order machines.'],
      ['Explain it to a stranger', 'If you can’t draw it in five minutes, you don’t know it yet.'],
      [
        'Put it together · First light',
        'Your system, one night, and everything that can go wrong at once.',
      ],
    ],
  },
]
export const blueprintUnits = outline.map((u) => u.name)
export const blueprintLinks = outline.map((u) => u.next)
// The last unit has seven lessons, and all others have eight. `step` is the place inside the unit.
export type BlueprintLesson = Lesson & { blueprint: true; step: number; last: boolean }
export const blueprintLessons: BlueprintLesson[] = outline.flatMap((u, unit) =>
  u.lessons.map(([title, brief], step) => ({
    id: first + unit * 8 + step,
    unit,
    step,
    last: step === u.lessons.length - 1,
    blueprint: true as const,
    title,
    prompt: brief,
    why: brief,
    display: '',
    minutes: step === u.lessons.length - 1 ? 13 : 11,
    task: undefined,
  })),
)
