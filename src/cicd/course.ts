import type { Lesson } from '../course.ts'

type Unit = {
  name: string
  // Units that build on this one, for the concept map
  next: number[]
  lessons: [title: string, brief: string][]
}
const first = 1933
const outline: Unit[] = [
  {
    name: 'Small Cabins, Often',
    next: [1, 2],
    lessons: [
      [
        'Eleven steps on a sticky note',
        'The release list hangs next to the phone. On a busy Saturday, step seven gets forgotten.',
      ],
      [
        'Three weeks apart',
        'Two people change the same page, each alone. Then comes the day when it has to be one page again.',
      ],
      [
        'Green and green makes red',
        'Both changes work. Together they don’t, although nobody has touched the same line.',
      ],
      [
        'A robot that starts by itself',
        'Fetch the code, set up, run the tests. Nobody has to remember it, and nobody can be too busy.',
      ],
      [
        'Zero means fine',
        'Every program ends with a number. The whole pipeline listens to it, and a small pipe can hide it.',
      ],
      [
        'Stop the cable',
        'The main line is broken, and eight people stand in front of it. What comes first, the fix or the ride?',
      ],
      [
        'Which change was it?',
        'Sixty-four changes since Monday, and one of them loses the last cabin. Six questions are enough.',
      ],
      [
        'Put it together · A month on the mountain',
        'The same team and the same work, for four weeks. You decide how often the cabins ride.',
      ],
    ],
  },
  {
    name: 'A Recipe for a Robot',
    next: [2, 3],
    lessons: [
      ['A file that says when', 'A typo in the manual doesn’t need an hour of tests. A new brake does.'],
      [
        'An empty room every time',
        'It works on Jonna’s laptop. The robot starts with nothing, and that’s the best thing about it.',
      ],
      [
        'Side by side, or one after another',
        'Four jobs, four rooms. Only one chain of them decides how long you wait.',
      ],
      [
        'Don’t fetch the world twice',
        'Each run downloads the same 400 MB. What can stay in the room, and when does it go stale?',
      ],
      [
        'Three versions, two systems',
        'Six rooms from four lines. One of them finds a mistake that nobody here could have seen.',
      ],
      [
        'Whatever happens, sweep the floor',
        'The test fails, and the practice cable runs on all night. Who switches it off?',
      ],
      [
        'Only what the change can touch',
        'One repository, nine parts. A new color for the map shouldn’t test the brakes.',
      ],
      [
        'Put it together · Ten minutes, no more',
        'A pipeline that takes 41 minutes, and eight things you can do about it.',
      ],
    ],
  },
  {
    name: 'Gates You Can Trust',
    next: [4],
    lessons: [
      [
        'Many small ones, a few big ones',
        'A thousand quick checks or thirty slow ones? They catch different things.',
      ],
      [
        'The cheapest gate first',
        'Why let somebody climb for twenty minutes if the ticket was never valid?',
      ],
      [
        'Red for no reason',
        'The same code, red in the morning and green after lunch. Soon nobody looks up anymore.',
      ],
      [
        'What a percentage can’t see',
        'Every line has been tested. The price is still wrong, and no test has noticed.',
      ],
      [
        'Eight helpers, one pile of tests',
        'Split the pile, and one helper still gets the heavy ones. The slowest decides.',
      ],
      [
        'Line up before the cable',
        'Twenty changes want to get in within the hour, and each one was tested against a different yesterday.',
      ],
      ['Who may pass?', 'A lock on the main line, and a few rules that hold for the boss as well.'],
      [
        'Put it together · A gate people believe',
        'Quick, honest and hard to walk around. Usually you get two of the three.',
      ],
    ],
  },
  {
    name: 'One Cabin, All the Way Up',
    next: [4],
    lessons: [
      [
        'Build it once',
        'Tested in the valley, built again at the top. Who says it’s still the same cabin?',
      ],
      [
        'The same bytes again',
        'Pack the same three files twice, and you get two different packages. Something has slipped in.',
      ],
      [
        'What a version number promises',
        'Three numbers and two dots. They tell you whether you can sleep after an update.',
      ],
      [
        'The label that moved',
        'It said v4 yesterday and it says v4 today. What’s inside is something else.',
      ],
      [
        'Settings stay at the station',
        'The same cabin for practice and for guests. Only the signs around it are different.',
      ],
      [
        'The key under the mat',
        'A password in the code stays there, even after somebody has deleted it.',
      ],
      [
        'A key that melts',
        'What nobody owns, nobody can lose. This key is made on the spot and gone after an hour.',
      ],
      [
        'Put it together · What’s in the cabin?',
        'A list of all parts, a note about who built it, and a seal that shows if somebody was at it.',
      ],
    ],
  },
  {
    name: 'The Ride to the Top',
    next: [5],
    lessons: [
      [
        'Up there, but the doors are closed',
        'The new cabin hangs on the cable, and no guest knows. That’s a surprisingly good idea.',
      ],
      [
        'One cabin at a time',
        'Swap twelve cabins while the line keeps running. Somebody will ride with the old and the new one.',
      ],
      [
        'Two cables',
        'The second one stands ready, and a lever decides. It costs twice as much for an hour.',
      ],
      [
        'Two guests in the first cabin',
        'They arrive safely. What does that tell you about the next two thousand?',
      ],
      [
        'A switch inside',
        'Turn a feature on for ten guests out of a hundred, without sending a new cabin.',
      ],
      ['The table can’t ride back', 'Code can return to yesterday in a minute. The data has moved on.'],
      ['The way down', 'Something is wrong at the top. Fix it quickly, or go back first?'],
      [
        'Put it together · Friday, ten to four',
        'A release, a tired team and a weekend. Which rules would you like to have now?',
      ],
    ],
  },
  {
    name: 'The View from the Summit',
    next: [],
    lessons: [
      ['Five numbers', 'How often, how long, how badly, how quickly back, and how much was unplanned.'],
      [
        'Why small cabins are safer',
        'Ten changes in one ride, or ten rides with one change? The math is on the side of the small ones.',
      ],
      [
        'The plan on the wall',
        'Somebody turned a screw at night and told no one. The plan notices, and turns it back.',
      ],
      [
        'A mountain for every change',
        'Each change gets a small mountain of its own, and it’s gone when the change is in.',
      ],
      [
        'Nine hundred lines of log',
        'The last line is red. The reason stands four hundred lines above it.',
      ],
      [
        'When the robot is ill',
        'The pipeline is down, and so is the ticket office. How do you ship the fix?',
      ],
      ['Does anybody need to sign?', 'A committee meets on Thursdays. What does its signature change?'],
      [
        'Put it together · Build the whole line',
        'From one laptop to two thousand guests per hour, with everything you know now.',
      ],
    ],
  },
]
export const cicdUnits = outline.map((u) => u.name)
export const cicdLinks = outline.map((u) => u.next)
export type CicdLesson = Lesson & { cicd: true; step: number; last: boolean }
export const cicdLessons: CicdLesson[] = outline
  .flatMap((u, unit) =>
    u.lessons.map(([title, brief], step) => ({
      unit,
      step,
      last: step === u.lessons.length - 1,
      cicd: true as const,
      title,
      prompt: brief,
      why: brief,
      display: '',
      minutes: step === u.lessons.length - 1 ? 13 : 10,
      task: undefined,
    })),
  )
  .map((l, i) => ({ id: first + i, ...l }))
