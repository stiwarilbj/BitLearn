import type { Lesson } from '../course.ts'

type Unit = {
  name: string
  // Units that build on this one, for the concept map
  next: number[]
  lessons: [title: string, brief: string][]
}
const first = 1321
const outline: Unit[] = [
  {
    name: 'Bits on a Wire',
    next: [1, 4],
    lessons: [
      ['High or low?', 'A wire only knows more or less voltage. The rest is an agreement.'],
      [
        'When do you look?',
        'Two clocks that differ by a hair will read the wrong bits sooner or later.',
      ],
      ['Sixteen dots', 'Say four bits with a single signal, until the noise gets in the way.'],
      [
        'Where does it begin?',
        'A stream has no pages, so both sides need a mark that can’t appear by accident.',
      ],
      ['Is it still the same?', 'A few extra bits tell you that something broke on the way.'],
      [
        'Repair without asking',
        'With the right extra bits, the receiver finds the mistake and fixes it alone.',
      ],
      ['How far can it go?', 'Every meter takes a little. A budget shows what’s left at the end.'],
      [
        'Put it together · A link across the valley',
        'A farm, a school and two kilometers of air. Choose the link that also works in the rain.',
      ],
    ],
  },
  {
    name: 'One Local Network',
    next: [2, 3],
    lessons: [
      [
        'Everybody on one cable',
        'Talk when it’s quiet. If two start together, both wait for a random while.',
      ],
      ['What’s in a frame?', 'Fourteen bytes in front, four behind, and your data in the middle.'],
      [
        'A box that learns',
        'A switch starts out knowing nobody and finds out who lives where by listening.',
      ],
      ['Who has this address?', 'Before the first packet can leave, somebody has to shout a question.'],
      ['A circle is a trap', 'One cable too many, and a single message fills the whole network.'],
      ['One switch, three networks', 'Guests, tills and cameras share a box and never meet.'],
      ['You can’t hear them', 'Two laptops talk over each other because there’s a wall between them.'],
      [
        'Put it together · The office goes quiet',
        'Forty people have no network at 9:05. Four tables tell you why.',
      ],
    ],
  },
  {
    name: 'Planning the Addresses',
    next: [3, 7],
    lessons: [
      [
        'A stencil for addresses',
        'A mask covers the machine and leaves the network. It takes one simple operation.',
      ],
      ['Blocks of every size', 'Cut one range so that every department fits and nobody hoards.'],
      [
        'Next door or out?',
        'Each device makes one decision per packet, and one wrong number spoils it.',
      ],
      [
        'One line for many networks',
        'Good plans make short tables. Bad ones make every router remember everything.',
      ],
      [
        'Too big for the tunnel',
        'Small pages load and large ones hang. The packets don’t fit, and nobody says so.',
      ],
      [
        'A message that dies on purpose',
        'Every packet carries a counter. Send one with a small number, and it reveals a router.',
      ],
      ['More addresses than sand', 'With IPv6, you plan networks instead of saving addresses.'],
      [
        'Put it together · Two companies, one plan',
        'Both have used 10.0.0.0 for twenty years. On Monday, they become one.',
      ],
    ],
  },
  {
    name: 'Finding the Way',
    next: [7, 8],
    lessons: [
      [
        'Signposts by hand',
        'Write the tables of four routers yourself, and see how quickly it gets old.',
      ],
      [
        'Ask the neighbors',
        'Routers tell each other how far everything is, and the truth spreads step by step.',
      ],
      ['Bad news travels slowly', 'Two routers can convince each other of a way that no longer exists.'],
      [
        'Everyone gets the map',
        'Each router describes its own street, and all of them draw the same city.',
      ],
      ['What does a road cost?', 'Turn one number, and half the traffic takes another way.'],
      ['Two roads are better', 'Use both lines at once without mixing up the order of anything.'],
      ['Who pays whom?', 'Between companies, the shortest way loses against the cheapest one.'],
      [
        'Put it together · The ring around the city',
        'A digger hits the cable at noon. Nobody on a call should notice.',
      ],
    ],
  },
  {
    name: 'Waiting in Line',
    next: [5, 8],
    lessons: [
      [
        'Where the time goes',
        'A packet’s journey has four kinds of delay, and only one of them is distance.',
      ],
      ['Nearly full is too full', 'At 95% there’s still room, and yet everybody waits.'],
      ['The buffer that was too kind', 'It never throws anything away, and that’s the problem.'],
      ['Who goes first?', 'One line, three kinds of traffic, and an order that you decide.'],
      ['A bucket of tokens', 'Allow a short sprint, and still keep the average.'],
      ['Say it early', 'A small sign in time is better than a full stop later.'],
      ['Smooth it out', 'Packets arrive in clumps. Hold them for a moment, and the voice sounds right.'],
      [
        'Put it together · The backup and the meeting',
        'Both run at ten o’clock over the same line. Make room for both.',
      ],
    ],
  },
  {
    name: 'TCP from the Inside',
    next: [6, 8],
    lessons: [
      [
        'One missing piece',
        'Send everything again, or only what’s gone? It depends on what the receipts say.',
      ],
      [
        'How long is too long?',
        'A good timer knows what’s normal, and what’s normal changes all the time.',
      ],
      ['The receiver says stop', 'A fast sender and a slow reader need a way to talk about it.'],
      [
        'A saw with soft teeth',
        'Double it, add a little, cut it in half. That rhythm carries most of the internet.',
      ],
      ['Loss or delay?', 'Two ways to notice that a line is full, and one of them notices sooner.'],
      ['Tiny packets', 'Two good ideas meet, and every keystroke waits for 40 milliseconds.'],
      [
        'Hello, goodbye and silence',
        'A connection has a life, and some of the dead ones still take up a chair.',
      ],
      [
        'Put it together · Ten gigabits, and nobody gets them',
        'The line is huge, the copy is slow. Find out which of five limits you’ve hit.',
      ],
    ],
  },
  {
    name: 'Programs That Talk',
    next: [7, 8],
    lessons: [
      ['A file that answers', 'Ten lines are enough for a server. The operating system does the rest.'],
      ['A stream has no messages', 'You send two words and receive one and a half. That’s not a bug.'],
      [
        'Ten thousand guests, one waiter',
        'Most connections are silent most of the time. Don’t hire a person for each.',
      ],
      [
        'Try again, but not all at once',
        'A thousand polite clients can keep a server down for an hour.',
      ],
      ['Which end first?', 'The same four bytes mean 1 or 16,777,216. Agree before you send them.'],
      ['Is there a printer here?', 'Find somebody whose name and address you don’t know.'],
      ['One address, many machines', 'Share the visitors out, and notice when a machine stops working.'],
      [
        'Put it together · Did the ball hit?',
        'Everyone on the screen lives a little in the past. Make a fair game out of it.',
      ],
    ],
  },
  {
    name: 'Data Centers and Clouds',
    next: [8],
    lessons: [
      ['Many small switches', 'Don’t buy a giant. Build a net in which every way is the same length.'],
      ['A network on top of a network', 'Machines move around, and their addresses come along.'],
      [
        'A private line through public land',
        'Two offices, one tunnel, and a list that says what belongs in it.',
      ],
      [
        'Your own corner of the cloud',
        'Subnets, tables and gates: the same old parts, drawn with a mouse.',
      ],
      [
        'Rules are read from the top',
        'One line in the wrong place opens a door or shuts everybody out.',
      ],
      ['Match, then act', 'Take the thinking out of the boxes, and put it into one program.'],
      [
        'Everybody answers at once',
        'Forty quick replies arrive in the same instant, and most of them drown.',
      ],
      [
        'Put it together · The shop moves to the cloud',
        'Three layers, two buildings, and no way in except the front door.',
      ],
    ],
  },
  {
    name: 'Finding the Fault',
    next: [],
    lessons: [
      [
        'Read what really happened',
        'Ten thousand packets, and one filter that leaves the five that matter.',
      ],
      ['Cut the problem in half', 'Eight places could be broken. Three questions are enough.'],
      ['How fast is it really?', 'A speed test measures the test. Learn what else is in the number.'],
      ['An average hides the spike', 'The graph says 30%, and packets are still being dropped.'],
      [
        'Change it without fear',
        'Every network engineer has locked themselves out once. Here’s how to do it only once.',
      ],
      ['Two of everything?', 'A spare helps only if it doesn’t break together with the first one.'],
      ['Too many guests at the door', 'A flood of fake visitors, and the real ones in between.'],
      [
        'Put it together · Ten past three',
        'Your phone rings at night. The first ten minutes decide the next three hours.',
      ],
    ],
  },
]
export const networkUnits = outline.map((u) => u.name)
export const networkLinks = outline.map((u) => u.next)
export type NetworkLesson = Lesson & { network: true }
export const networkLessons: NetworkLesson[] = outline.flatMap((u, unit) =>
  u.lessons.map(([title, brief], i) => ({
    id: first + unit * 8 + i,
    unit,
    network: true as const,
    title,
    prompt: brief,
    why: brief,
    display: '',
    minutes: i === 7 ? 12 : 8,
    task: undefined,
  })),
)
