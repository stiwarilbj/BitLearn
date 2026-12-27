import type { Lesson } from '../course.ts'

type Unit = {
  name: string
  // Units that build on this one, for the concept map
  next: number[]
  lessons: [title: string, brief: string][]
}
const first = 1861
const outline: Unit[] = [
  {
    name: 'One Quick Hand or a Thousand Slow Ones',
    next: [1, 6],
    lessons: [
      [
        'Eight million stones',
        'A mosaic for the new station, 3,840 stones wide. Alone, you’d lay stones for more than a year.',
      ],
      [
        'Quick or many',
        'A sports car is quicker than a bus. So why does nobody take 50 people to work in sports cars?',
      ],
      [
        'How a game machine learned arithmetic',
        'It was built to color triangles. Then a few researchers told it that their numbers were triangles.',
      ],
      [
        'A picture is a recipe',
        'Ask each stone where it is, and it can work out its own color. Nobody has to ask the neighbor.',
      ],
      [
        'Which work can be shared out?',
        'A thousand hands can knit a thousand scarves. They can’t knit one scarf a thousand times as quickly.',
      ],
      [
        'The slow part decides',
        'The GPU is a hundred times as quick, and the program three times. Where has the rest gone?',
      ],
      [
        'Is it worth the trip?',
        'For a small errand, the truck spends more time on the road than the crew needs for the work.',
      ],
      [
        'Put it together · Open the workshop',
        'Six orders on the desk, one quick office, one large crew. Who does what?',
      ],
    ],
  },
  {
    name: 'One Recipe, Many Hands',
    next: [2, 3],
    lessons: [
      [
        'The same sheet for everybody',
        'One page of instructions, a thousand workers. Only the number on their back is different.',
      ],
      [
        'Crews and sections',
        'Who works with whom, and how does stone number 77 find out that it’s number 77?',
      ],
      [
        'Two hundred stones, crews of 64',
        'It never comes out even. Three crews are too few, and with four, somebody lays stones in the air.',
      ],
      [
        'Two warehouses, one road',
        'The stones are in the office, the crew is in the hall. The address alone doesn’t help anyone.',
      ],
      [
        'The order slip',
        'The office hands over a slip and goes on. That’s great, unless it looks at the wall too early.',
      ],
      [
        'Row and column',
        'A wall is flat, and memory is a long line. One little formula connects the two.',
      ],
      [
        'The same idea in other words',
        'Kernel, shader, work-group, thread: five languages, and one crew that you know already.',
      ],
      [
        'Put it together · Soften the edges',
        'Every stone looks at its eight neighbors and becomes a little like them.',
      ],
    ],
  },
  {
    name: 'Thirty-Two at the Same Word',
    next: [4],
    lessons: [
      [
        'The caller',
        'Nuri calls “lift”, and 32 people lift. There’s one voice in the room, not thirty-two.',
      ],
      [
        'When half of them wait',
        'The red ones do this, the blue ones do that. With one caller, that takes twice as long.',
      ],
      [
        'The longest loop wins',
        '31 are done after three rounds. The last one needs sixty, and everybody watches.',
      ],
      [
        'Where they meet again',
        'They’ve gone separate ways. How soon the crew is together again is up to you.',
      ],
      ['Vectors by another name', 'The CPU has crews, too. You just have to call them yourself.'],
      [
        'Somebody else’s turn',
        'The stones take 400 beats to arrive. A good caller calls the next crew in the meantime.',
      ],
      [
        'How many crews fit in the room?',
        'The pockets are sewn onto the wall, and there are only so many. Large bags, fewer people.',
      ],
      [
        'Put it together · Sort the work first',
        'Same stones, same recipe, a third of the time. Only the order is different.',
      ],
    ],
  },
  {
    name: 'The Long Way to the Warehouse',
    next: [4, 6],
    lessons: [
      ['Pocket, shelf, yard', 'A hand is at the pocket in one beat, and at the warehouse in 400.'],
      [
        'A trolley holds 32 stones',
        'It always leaves full. Whether you need one stone or all 32 is your problem.',
      ],
      [
        'All the reds in one box',
        'Pack a box for each stone, or a box for each color? The trolley has an opinion.',
      ],
      [
        'Row by row or column by column',
        'What’s perfect for one quick person is the worst plan for a crew.',
      ],
      ['The shelf in the room', 'Fetch it once, use it eight times. You only have to say so.'],
      [
        'Wide, not quick',
        'The road to the warehouse has thousands of lanes. Every trip still takes just as long.',
      ],
      [
        'The shelf that forgets',
        'It keeps what was there last. With a small trick, that’s exactly what you need next.',
      ],
      [
        'Put it together · Turn the picture',
        'Rows become columns. It sounds easy, and it’s the hardest thing you can do to a trolley.',
      ],
    ],
  },
  {
    name: 'Nobody May Shove',
    next: [5],
    lessons: [
      ['Wait at the table', 'Nobody reaches into the bowl until everybody has put something in.'],
      [
        'Two hands in one bowl',
        'Both count 41, both write 42. One stone is missing, and nobody did anything wrong.',
      ],
      [
        'One bowl for everyone?',
        'Atomic is correct. With a thousand people at one bowl, it’s also a long line.',
      ],
      [
        'A word within the crew',
        'You don’t have to put it on the shelf. You can just ask the person next to you.',
      ],
      [
        'Why nobody gets a key',
        'A lock, a crew and one caller: the one who has the key waits for those who want it.',
      ],
      [
        'The crews don’t talk',
        'Crew 7 can’t wait for crew 12. Maybe crew 12 hasn’t even come to work yet.',
      ],
      [
        'Same stones, another sum',
        'Add the same numbers in another order, and the last digits change. That’s not a bug.',
      ],
      [
        'Put it together · Count the colors',
        'Eight thousand stones, six colors, one bill for the supplier. How do you count with a crowd?',
      ],
    ],
  },
  {
    name: 'Patterns for Many Hands',
    next: [7],
    lessons: [
      [
        'A tournament for numbers',
        '1,024 numbers, ten rounds, one winner. Nobody ever waits for a single total.',
      ],
      [
        'Everything up to here',
        'Where does my piece go? Add up everything before it, all at the same time.',
      ],
      [
        'Keep only the good ones',
        'Half of the stones are chipped. How do a thousand people close the gaps without a word?',
      ],
      [
        'Ask the neighbors',
        'The same small question, everywhere on the wall, a hundred times in a row.',
      ],
      ['Sort without a boss', 'No pivot, no plan, no surprises. Just a net of small comparisons.'],
      [
        'Mostly nothing',
        'A huge table with a few numbers in it. Whoever stores the zeros needs a second warehouse.',
      ],
      [
        'Waves through the tunnels',
        'One person asks all neighbors, and they ask all of theirs. After six waves, everybody knows.',
      ],
      [
        'Put it together · Snow over the station',
        'Four thousand flakes that must not touch. Who’s near whom?',
      ],
    ],
  },
  {
    name: 'Where Does the Time Go?',
    next: [7],
    lessons: [
      [
        'The roof over the workshop',
        'A sloping roof and a flat one. You hit your head on whichever comes first.',
      ],
      [
        'Read the label',
        '82 trillion per second, it says on the box. Your kernel gets nine. Both are true.',
      ],
      [
        'Stop the right clock',
        'It took four microseconds! No, that was the time for handing over the slip.',
      ],
      [
        'Smaller numbers, fuller trolleys',
        'Half the digits, twice the stones on every trolley. Can you see the difference?',
      ],
      [
        'One walk instead of three',
        'Brighten, tint, clamp: three trips to the warehouse for one stone.',
      ],
      ['Always busy, hardly working', 'The display says 100%. One single person is sweeping the hall.'],
      [
        'Every stone costs power',
        'Doing the sum costs next to nothing. Fetching the numbers makes the hall warm.',
      ],
      [
        'Put it together · Find the brake',
        'A kernel that’s ten times too slow, four suspects, and a table with numbers.',
      ],
    ],
  },
  {
    name: 'Matrices, Everywhere',
    next: [8],
    lessons: [
      [
        'One row, one column, one number',
        'Pictures, sounds, sentences. In the end, it’s this one little sum, again and again.',
      ],
      [
        'Cut it into tiles',
        'The same sum in another order, and three out of four trips aren’t needed anymore.',
      ],
      [
        'A machine that can do one thing',
        'It only multiplies tables. It doesn’t do anything else, and that’s the secret.',
      ],
      [
        'A layer is a table',
        'A neural network is less mysterious than you think. It’s mostly shopping lists.',
      ],
      [
        'Does the model fit?',
        'The weights fit easily. Then training starts, and the memory is full four times over.',
      ],
      ['Half the digits', 'Learn with small numbers without losing the small steps.'],
      [
        'Fill the bus',
        'One question at a time, or sixty-four? The passengers and the driver don’t agree.',
      ],
      [
        'Put it together · A thousand questions',
        'A chat that starts answering at once and never stops, for as many people as possible.',
      ],
    ],
  },
  {
    name: 'More Than One Workshop',
    next: [],
    lessons: [
      [
        'Three lines at the loading ramp',
        'One unloads, one lays stones, one loads. They only have to wait for what they need.',
      ],
      [
        'Straight to the neighbor',
        'From hall to hall over the yard, or all the way through the office?',
      ],
      ['Split the wall', 'Two halls, two halves, and one row of stones that both of them need.'],
      ['Everybody needs the sum', 'Eight halls, one total for all of them. Send it around in a ring.'],
      [
        'Three ways to cut a model',
        'Everybody gets a copy, everybody gets a floor, or everybody gets a slice.',
      ],
      ['Share one workshop', 'One GPU, seven customers. Who’s allowed to be loud?'],
      [
        'When a hall goes dark',
        'With one machine, that’s bad luck. With 16,000, it’s every three hours.',
      ],
      [
        'Put it together · Plan the big hall',
        'A model, a deadline, a budget. How many halls, which roads, and how often do you save?',
      ],
    ],
  },
]
export const gpuUnits = outline.map((u) => u.name)
export const gpuLinks = outline.map((u) => u.next)
export type GpuLesson = Lesson & { gpu: true; step: number; last: boolean }
export const gpuLessons: GpuLesson[] = outline
  .flatMap((u, unit) =>
    u.lessons.map(([title, brief], step) => ({
      unit,
      step,
      last: step === u.lessons.length - 1,
      gpu: true as const,
      title,
      prompt: brief,
      why: brief,
      display: '',
      minutes: step === u.lessons.length - 1 ? 13 : 10,
      task: undefined,
    })),
  )
  .map((l, i) => ({ id: first + i, ...l }))
