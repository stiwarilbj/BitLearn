import type { Lesson } from '../course.ts'

type Unit = {
  name: string
  // Units that build on this one, for the concept map
  next: number[]
  lessons: [title: string, brief: string][]
}
const first = 1557
const outline: Unit[] = [
  {
    name: 'Renting a Computer',
    next: [1, 2, 3, 6],
    lessons: [
      ['Somebody else’s computer', 'Buy one or rent one? It depends on how often it would be bored.'],
      [
        'Neighbors you never meet',
        'One big machine is cut into many small ones. Somebody has to make them fit.',
      ],
      ['Choosing from the menu', 'Hundreds of sizes, and only two numbers that decide.'],
      [
        'Saving up for later',
        'Some machines are cheap because they expect you to be quiet most of the time.',
      ],
      [
        'Ready to serve',
        'A new machine is only useful once it’s dressed. That can take ten seconds or ten minutes.',
      ],
      [
        'What’s left in the morning?',
        'Restart, stop, delete: three buttons, and the last one doesn’t forgive.',
      ],
      ['Who does the dishes?', 'The landlord fixes the roof. You still have to lock the door.'],
      [
        'Put it together · Out of the closet',
        'The server lives between coats and a vacuum cleaner. Move it without losing an order.',
      ],
    ],
  },
  {
    name: 'Where on Earth?',
    next: [4, 8, 9],
    lessons: [
      [
        'Three houses, one city',
        'If one house goes dark, the others have to carry its work. Did you leave them room?',
      ],
      [
        'Close, cheap or clean?',
        'A city for your machines: near the people, light on the wallet, and allowed by law.',
      ],
      [
        'How far does it reach?',
        'Some things live in one house, some in the whole city, and some everywhere.',
      ],
      ['A second kitchen', 'It can be a recipe in a drawer or a whole restaurant with the lights on.'],
      [
        'The sign on the door',
        'You’ve moved everything to the other city. Now the visitors have to notice.',
      ],
      [
        'Data that stays at home',
        'The customer lives in Vienna. Their name turns up in a log in Virginia.',
      ],
      [
        'Small talk costs money',
        'Two programs chat all day, from house to house, and somebody counts the words.',
      ],
      [
        'Put it together · The city goes quiet',
        'Move at once, or wait until the lights come back? Decide before it happens.',
      ],
    ],
  },
  {
    name: 'Bytes for Rent',
    next: [4, 5, 8],
    lessons: [
      [
        'Three kinds of shelves',
        'A drawer, a shared cabinet and a warehouse with numbers. Each hates a different job.',
      ],
      [
        'Folders that don’t exist',
        'It looks like a tree of folders. In truth, it’s one endless list of names.',
      ],
      ['Eleven nines', 'Three copies are safe. There’s a cleverer way that needs half the room.'],
      [
        'A movie in a hundred pieces',
        'The train goes into a tunnel at 97 percent. Must it all start again?',
      ],
      ['A link for ten minutes', 'Let somebody in for one file, without giving them a key.'],
      ['Nothing is ever gone', 'Every version stays, which saves your day and grows on your bill.'],
      ['The cold cellar', 'Cheap to store, expensive to fetch, and slow. What belongs down there?'],
      [
        'Put it together · Two million photos',
        'Halve the bill for the photos, and get back what somebody deletes by accident.',
      ],
    ],
  },
  {
    name: 'Boxes in Boxes',
    next: [4, 7],
    lessons: [
      [
        'Pack it in layers',
        'Change one word, and wait eight minutes. Or eight seconds, if you pack it well.',
      ],
      [
        'Walls or curtains?',
        'Your own house, or a room in a shared one: one is safer, the other is ready at once.',
      ],
      [
        'Say what you want',
        'Don’t give orders. Say how it should be, and let somebody keep it that way.',
      ],
      [
        'How much room do you need?',
        'Ask for too much and it stays empty. Ask for too little and you’re thrown out.',
      ],
      ['Alive, but not ready', 'It’s breathing. That doesn’t mean it can take orders yet.'],
      [
        'One in, one out',
        'Replace all your programs while people are using them, and never have too few.',
      ],
      ['Look for the label', 'Addresses change every minute. Labels don’t.'],
      [
        'Put it together · Five boxes in trouble',
        'None of them starts, and each has its own reason. Read what they say.',
      ],
    ],
  },
  {
    name: 'No Servers in Sight',
    next: [7, 8],
    lessons: [
      ['One helper per photo', 'A photo arrives, a helper appears, does one thing and goes away again.'],
      [
        'Paid by the blink',
        'Twice the memory costs twice as much per second. So why can it be cheaper?',
      ],
      ['Too many helpers', 'A thousand of them are no problem. The one database they all call is.'],
      [
        'Out of sight for a moment',
        'Someone takes a letter from the pile. What if they never come back?',
      ],
      [
        'The letter nobody can read',
        'One broken message stops the line, again and again, until you put it aside.',
      ],
      [
        'Tell everyone once',
        'One order, and four people need to hear about it, each for a different reason.',
      ],
      ['A recipe with steps', 'Charge, print, send. What happens if the second step fails?'],
      [
        'Put it together · From phone to bookshelf',
        'A photo book finds its way through six helpers. Find where it gets lost.',
      ],
    ],
  },
  {
    name: 'Who Holds the Keys?',
    next: [6, 7, 9],
    lessons: [
      [
        'A badge instead of a key',
        'A key works until somebody takes it away. A badge works until noon.',
      ],
      [
        'How to read a policy',
        'Nothing is allowed, unless a line allows it. And one line can overrule them all.',
      ],
      ['The star that opened everything', 'It was only for the afternoon. That was three years ago.'],
      [
        'A visitor from another account',
        'Let another company in, but only through one door, and only for you.',
      ],
      [
        'The box on the sidewalk',
        'Three locks have to be open before the whole world can read your files.',
      ],
      [
        'Not all eggs in one account',
        'A stolen key opens everything it can reach. So let it reach little.',
      ],
      [
        'Change the lock while people walk through',
        'A new password for the database, and nobody is left standing outside.',
      ],
      [
        'Put it together · The last day at work',
        'Somebody leaves the company. How many ways in do they still have?',
      ],
    ],
  },
  {
    name: 'Reading the Bill',
    next: [8, 9],
    lessons: [
      ['A receipt with 400 lines', 'Three of them make up most of the sum. One of them surprises you.'],
      ['It’s free to come in', 'Your data gets in for nothing. Leaving is what costs.'],
      ['Promise to stay', 'It’s a third off if you commit for a year. For how much of it?'],
      ['The cheap seats', 'Up to 90 percent off, and somebody may ask you to leave in two minutes.'],
      ['Lights off at night', 'The week has 168 hours. Your office is awake for 50 of them.'],
      ['Who ordered this?', 'It’s the 9th, and half the money is gone. How early could you have known?'],
      [
        'Put it together · Half the bill',
        'Cut it in half without anybody noticing, except the person who pays.',
      ],
    ],
  },
  {
    name: 'Built from a Recipe',
    next: [9],
    lessons: [
      ['Somebody clicked something', 'The recipe says one thing, the kitchen another. Who’s right?'],
      [
        'Look before you leap',
        'One changed word can mean “rename it” or “throw it away and build a new one”.',
      ],
      ['What needs what?', 'No machine without a network. Let the recipe find its own order.'],
      [
        'The notebook in the kitchen',
        'It says what has been built. Two people write in it at the same time.',
      ],
      [
        'One recipe, three kitchens',
        'It worked in the test. The real one is different in exactly one place.',
      ],
      [
        'Don’t fix it, replace it',
        'Twelve machines that used to be the same. Now each has a secret of its own.',
      ],
      [
        'Put it together · Rebuild it by Friday',
        'Everything is gone. What’s in the recipe, and what was only in somebody’s head?',
      ],
    ],
  },
  {
    name: 'Somebody Else Runs It',
    next: [9],
    lessons: [
      ['The understudy', 'The main database collapses. Its double knows every line and steps in.'],
      [
        'The stove and the pantry',
        'Ten cooks for an hour, and the same food for years. Pay for each on its own.',
      ],
      ['Read less, pay less', 'The question costs two cents or twenty dollars. It’s the same question.'],
      [
        'A drawer with a good name',
        'Ten billion things, and each of them within a blink, if you name them well.',
      ],
      [
        'The limit nobody read',
        'Everything runs until number 101. Then a small sentence in the manual counts.',
      ],
      ['When the control room goes dark', 'The machines keep running. You just can’t order new ones.'],
      [
        'Put it together · Ten years of orders',
        'The report takes an hour and costs a fortune. The answer fits on a napkin.',
      ],
    ],
  },
  {
    name: 'Moving House',
    next: [],
    lessons: [
      [
        'Seven ways to move',
        'Carry it, rebuild it, rent it or leave it behind. Not everything deserves a truck.',
      ],
      ['A truck full of disks', 'The line is fast. The truck is faster, from a certain size on.'],
      ['Half here, half there', 'If you move one of two good friends, they’ll be on the phone all day.'],
      ['How hard is it to leave?', 'Every convenience is a small anchor. Know how many you’ve dropped.'],
      ['Close to the camera', 'Forty cameras film an empty hall. Do you really want to send all that?'],
      ['When the wind blows', 'The same job, three hours later, with half the exhaust.'],
      [
        'Put it together · December',
        'Everybody wants a photo book by the 24th. One month of storms, and one budget.',
      ],
    ],
  },
]
export const cloudUnits = outline.map((u) => u.name)
export const cloudLinks = outline.map((u) => u.next)
// `step` counts within a unit, because four of them are shorter.
export type CloudLesson = Lesson & { cloud: true; step: number; last: boolean }
export const cloudLessons: CloudLesson[] = outline
  .flatMap((u, unit) =>
    u.lessons.map(([title, brief], step) => ({
      unit,
      step,
      last: step === u.lessons.length - 1,
      cloud: true as const,
      title,
      prompt: brief,
      why: brief,
      display: '',
      minutes: step === u.lessons.length - 1 ? 12 : 8,
      task: undefined,
    })),
  )
  .map((l, i) => ({ id: first + i, ...l }))
