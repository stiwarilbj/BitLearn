import type { Lesson } from '../course.ts'

type Unit = {
  name: string
  // Units that build on this one, for the concept map
  next: number[]
  lessons: [title: string, brief: string][]
}
const first = 1265
const outline: Unit[] = [
  {
    name: 'A Click Goes Out',
    next: [1, 2, 3],
    lessons: [
      ['Half a second, a dozen helpers', 'Follow one click from your finger to the page and back.'],
      ['Cut into packets', 'Nobody gets a line of their own. Sharing one works better than it sounds.'],
      ['Wide or near?', 'A wide connection and a quick one are two different things.'],
      ['Glass under the sea', 'Where the signal really travels, and why a satellite can feel slow.'],
      ['The last few meters', 'Your Wi-Fi shares the air with a wall, a microwave and the neighbors.'],
      ['Envelopes in envelopes', 'Every helper adds a label of its own and ignores the others.'],
      ['Nobody owns it', 'Tens of thousands of networks agree to pass on each other’s mail.'],
      [
        'Put it together · A choppy video call',
        'Three measurements tell you whose fault it is: yours, the provider’s or theirs.',
      ],
    ],
  },
  {
    name: 'Addresses and Routes',
    next: [2, 3],
    lessons: [
      ['Thirty-two switches', 'An IP address is one long number, written so that people can read it.'],
      ['Streets and house numbers', 'The front of an address names the network, the rest the machine.'],
      ['An address for a while', 'Your phone borrows its address and has to give it back.'],
      [
        'One address for the whole house',
        'The router keeps a notebook so that every answer finds its way.',
      ],
      ['When the numbers ran out', 'The new addresses are enormous. Moving to them takes decades.'],
      ['Only the next step', 'No router knows the whole way. Each one knows who to ask next.'],
      [
        'Routes are rumors',
        'Networks tell each other what they can reach, and mostly they’re believed.',
      ],
      [
        'Put it together · An anchor on the cable',
        'A ship cuts a line at sea. Find out who notices, and what a spare is worth.',
      ],
    ],
  },
  {
    name: 'Names',
    next: [4, 5],
    lessons: [
      ['Reading an address', 'A web address has six parts, and one of them never leaves your computer.'],
      ['Asking your way down', 'Three questions lead from “I have no idea” to the right machine.'],
      [
        'Answers that expire',
        'Every answer carries a best-before date. It decides how fast you can move.',
      ],
      ['More than one kind of answer', 'Web, mail and proof of ownership all hang on the same name.'],
      ['Moving out without closing', 'Change the machine behind a name while people keep walking in.'],
      ['Same question, other answer', 'Who you are and where you ask can change what a name means.'],
      ['Names that look right', 'Read a name from the right. Whoever owns the end owns it all.'],
      [
        'Put it together · The shop that vanished',
        'The machines are fine, and nobody can reach them. Search with real commands.',
      ],
    ],
  },
  {
    name: 'Delivery',
    next: [4, 6],
    lessons: [
      ['Doors with numbers', 'One machine, many programs. The port decides which one gets the message.'],
      ['First, a handshake', 'Before the first word there’s a round trip, and distance sets the price.'],
      ['Nothing may go missing', 'Numbers and receipts turn a careless network into a careful one.'],
      ['How much may be on the way?', 'Waiting for every receipt leaves the road empty.'],
      ['Everybody slows down a little', 'Millions of senders share the lines, and nobody is in charge.'],
      ['Late is worse than lost', 'For a voice or a game, an old packet is only in the way.'],
      ['A new road on the old ground', 'QUIC puts the careful part where it can still be changed.'],
      [
        'Put it together · A concert for 40,000 homes',
        'Choose how much to store ahead, so that nobody waits and nobody hears it late.',
      ],
    ],
  },
  {
    name: 'Speaking HTTP',
    next: [5, 6],
    lessons: [
      ['A letter in plain text', 'You could type a web request by hand. Here, you will.'],
      ['Verbs with a promise', 'GET promises to change nothing. Somebody relies on that every second.'],
      ['Three digits', 'The first digit tells whose move it is.'],
      ['The small print', 'Headers are where the two sides quietly agree on the details.'],
      ['Moved, please follow', 'A signpost costs a round trip. Three in a row cost three.'],
      ['What a form carries', 'The same fields can travel in three kinds of packaging.'],
      ['When programs do the reading', 'An API is a website for programs, and it needs manners too.'],
      [
        'Put it together · One click, two orders',
        'The answer got lost, so the phone asked again. Make sure that it costs nothing.',
      ],
    ],
  },
  {
    name: 'Secrets and Trust',
    next: [6],
    lessons: [
      [
        'What the café can read',
        'See your own traffic through the eyes of the person at the next table.',
      ],
      ['A secret made in public', 'Two people agree on a key while everybody listens.'],
      ['Who says that’s you?', 'A certificate is a name, a key and a signature that somebody trusts.'],
      ['The lock doesn’t mean honest', 'A thief can have a perfectly good lock. What helps instead?'],
      ['How a site remembers you', 'HTTP forgets you after every page. A small note brings you back.'],
      [
        'Fences between sites',
        'Your bank and a game are open in two tabs. Why can’t one read the other?',
      ],
      ['When text becomes code', 'A comment can be a program, if the page is careless with it.'],
      [
        'Put it together · The library computer',
        'Build a login that survives a shared machine, a thief and a forgotten tab.',
      ],
    ],
  },
  {
    name: 'Fast and Always There',
    next: [],
    lessons: [
      ['What the browser waits for', 'One file in the wrong place can hold up the whole page.'],
      ['Don’t fetch it twice', 'The fastest request is the one that never leaves.'],
      ['A copy around the corner', 'You can’t make light faster, but you can move the page closer.'],
      ['Fewer bytes', 'Text repeats itself, and pictures carry more than the eye can see.'],
      ['Many things on one line', 'Fifty files, one connection, and nobody waits in a queue.'],
      ['Who speaks first?', 'Keep asking, keep listening, or let the server ring you.'],
      ['When the line is gone', 'A good page still works in a tunnel and tidies up afterward.'],
      [
        'Put it together · A page, a form and a reload',
        'Rebuild all three from the first question to the last byte, and make them quick.',
      ],
    ],
  },
]
export const netUnits = outline.map((u) => u.name)
export const netLinks = outline.map((u) => u.next)
export type NetLesson = Lesson & { net: true }
export const netLessons: NetLesson[] = outline.flatMap((u, unit) =>
  u.lessons.map(([title, brief], i) => ({
    id: first + unit * 8 + i,
    unit,
    net: true as const,
    title,
    prompt: brief,
    why: brief,
    display: '',
    minutes: i === 7 ? 12 : 8,
    task: undefined,
  })),
)
