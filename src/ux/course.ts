import type { Lesson } from '../course.ts'

type Unit = {
  name: string
  // Units that build on this one, for the concept map
  next: number[]
  lessons: [title: string, brief: string][]
}
const first = 1153
const outline: Unit[] = [
  {
    name: 'What the Eye Sees First',
    next: [1, 3],
    lessons: [
      ['The first second', 'A screen gets one glance. Decide what that glance should find.'],
      ['Close means related', 'Distance alone tells people what belongs together.'],
      ['Line things up', 'A shared edge makes order that nobody notices and everybody feels.'],
      ['Room to breathe', 'Empty space does work. A handful of sizes is enough for all of it.'],
      ['Type that reads well', 'Size, line length and line height decide whether anyone reads it.'],
      ['Color with a job', 'Give each color one meaning, and never let it speak alone.'],
      [
        'Symbols, pictures and charts',
        'A picture is quick to see. Whether it’s understood is another matter.',
      ],
      [
        'Put it together · Repair a crowded screen',
        'Bring order to a clinic screen that shows everything.',
      ],
    ],
  },
  {
    name: 'Knowing What to Do',
    next: [2, 3],
    lessons: [
      ['The picture in your head', 'People bring their own idea of how a thing works. Meet it.'],
      ['It looks like a button', 'If it can be pressed, it has to look that way.'],
      ['Big and near', 'How long it takes to hit a target, in one short formula.'],
      ['Fewer, better choices', 'Every option costs a little time, for everybody, every day.'],
      ['Did it work?', 'A tenth of a second, a second, ten seconds: three limits for waiting.'],
      ['Motion with a reason', 'Movement can explain where something went. Or just be in the way.'],
      ['Everybody slips', 'People will press the wrong button. Make that cheap.'],
      ['Put it together · Two minutes to the train', 'Design a ticket machine for people in a hurry.'],
    ],
  },
  {
    name: 'Getting It Done',
    next: [4],
    lessons: [
      ['Where am I?', 'Three questions that every page has to answer.'],
      ['Sort it like people think', 'The company’s own departments make a terrible menu.'],
      ['Search that finds it', 'People type fast, misspell, and use their own words.'],
      ['Ask for less', 'Every field costs you a few people. Which ones are worth it?'],
      ['Help while they type', 'When to speak up about a mistake, and what to say.'],
      ['Words are the interface', 'Take the words away, and most screens are a row of gray boxes.'],
      ['Every state counts', 'Empty, loading, broken, too much: the screens nobody drew.'],
      [
        'Put it together · A checkout people finish',
        'Find out where buyers get lost, and win them back.',
      ],
    ],
  },
  {
    name: 'For Everyone, Everywhere',
    next: [4],
    lessons: [
      ['Can you read this?', 'Contrast is a number. Sunlight and tired eyes decide the rest.'],
      ['No mouse needed', 'Put your mouse away and see how far you get.'],
      ['A screen you can hear', 'A page is also a text that somebody listens to.'],
      ['Bigger, calmer, quieter', 'Large text, less motion, no sound: settings that people rely on.'],
      ['One page, many widths', 'Let the content decide where the layout changes.'],
      ['Made for thumbs', 'One hand, a moving bus, and a thumb that reaches only so far.'],
      [
        'Names, dates and languages',
        'German is long, Arabic runs the other way, and names have no rules.',
      ],
      ['Put it together · A bus app in bright sun', 'Design for one hand, no signal and glaring light.'],
    ],
  },
  {
    name: 'Finding Out What Works',
    next: [],
    lessons: [
      ['Watch, then ask', 'What people say and what they do are two different stories.'],
      ['Sketch it first', 'Paper is the cheapest place to be wrong.'],
      ['Five people and a task', 'Watch a few people struggle, repair, and watch again.'],
      ['Ten rules of thumb', 'A checklist finds a lot before the first person does.'],
      ['Two versions, one question', 'Let thousands of visitors decide, and don’t stop too early.'],
      ['One button, a hundred screens', 'Decide it once, name it, and use it everywhere.'],
      ['Designs that trick you', 'The same knowledge can help people or work against them.'],
      [
        'Put it together · From complaint to release',
        'Take one angry message all the way to a better screen.',
      ],
    ],
  },
]
export const uxUnits = outline.map((u) => u.name)
export const uxLinks = outline.map((u) => u.next)
export type UxLesson = Lesson & { ux: true }
export const uxLessons: UxLesson[] = outline.flatMap((u, unit) =>
  u.lessons.map(([title, brief], i) => ({
    id: first + unit * 8 + i,
    unit,
    ux: true as const,
    title,
    prompt: brief,
    why: brief,
    display: '',
    minutes: i === 7 ? 12 : 8,
    task: undefined,
  })),
)
