// Screens with real trouble, and repairs that cost hours. Not every repair is worth its time.
export type Repair = { name: string; hours: number; secs: number; wrong: number; why: string }
export type Scene = {
  title: string
  task: string
  // Seconds until people are done, and how many of 100 get it wrong or give up
  secs: number
  wrong: number
  count: string
  repairs: Repair[]
  screen: (on: boolean[]) => [frame: string, rows: string]
}
export const scenes = {
  clinic: {
    title: 'The front desk of a clinic',
    task: 'find out who’s next',
    secs: 14,
    wrong: 22,
    count: 'call the wrong patient',
    repairs: [
      {
        name: 'Make the next patient big',
        hours: 3,
        secs: 5,
        wrong: 7,
        why: 'One glance answers the question that comes up all day.',
      },
      {
        name: 'Put the others in columns',
        hours: 3,
        secs: 2.5,
        wrong: 4,
        why: 'Times under times, names under names. Now you can compare.',
      },
      {
        name: 'Drop the file numbers',
        hours: 1,
        secs: 1.5,
        wrong: 2,
        why: 'Nobody at the desk ever used them.',
      },
      {
        name: 'Red only for real trouble',
        hours: 1,
        secs: 1,
        wrong: 4,
        why: 'When everything is red, nothing is.',
      },
      {
        name: 'Rounder corners and a new logo',
        hours: 5,
        secs: 0,
        wrong: 0,
        why: 'It looks fresher, and it’s exactly as hard to read.',
      },
    ],
    screen: ([big, cells, drop, red]) => [
      'page Front desk',
      [
        big ? 'quiet Next\nbig Anna Kowalski\np 9:20, room 2, here since 9:12\ngap' : '',
        cells ? `cells *Time | *Name | *Room${drop ? '' : ' | *File'}` : '',
        ...[
          ['9:20', 'Anna Kowalski', '2', 'K-20417', 'Here'],
          ['9:40', 'Ben Ortiz', '1', 'O-11873', 'Late'],
          ['10:00', 'Chloe Park', '2', 'P-30092', 'Here'],
          ['10:20', 'Dev Shah', '3', 'S-20555', 'Here'],
        ]
          .slice(big ? 1 : 0)
          .map(([time, name, room, file, state]) =>
            cells
              ? `cells ${time} | ${red && state === 'Late' ? '!' : ''}${name}${red && state === 'Late' ? ' (late)' : ''} | ${room}${drop ? '' : ' | ' + file}`
              : `p${red ? '' : '.red'} ${name.toUpperCase()} ${time} RM ${room}${drop ? '' : ' FILE ' + file} ${state.toUpperCase()}`,
          ),
      ]
        .filter(Boolean)
        .join('\n'),
    ],
  },
  tickets: {
    title: 'A ticket machine at the station',
    task: 'buy a ticket to the airport',
    secs: 75,
    wrong: 24,
    count: 'miss the train or buy the wrong ticket',
    repairs: [
      {
        name: 'Show the five usual places',
        hours: 4,
        secs: 24,
        wrong: 6,
        why: 'Most people go to one of five places.',
      },
      {
        name: 'Say places instead of zones',
        hours: 3,
        secs: 10,
        wrong: 8,
        why: 'Nobody knows what zone they live in.',
      },
      {
        name: 'Big buttons with some space',
        hours: 2,
        secs: 8,
        wrong: 4,
        why: 'Cold fingers, a glove, a child on one arm.',
      },
      {
        name: 'Answer each press at once',
        hours: 5,
        secs: 9,
        wrong: 2,
        why: 'Without an answer, people press again and end up one screen too far.',
      },
      {
        name: 'A moving train on the start screen',
        hours: 6,
        secs: -4,
        wrong: 0,
        why: 'It’s pretty, and everyone has to wait until it’s gone.',
      },
    ],
    screen: ([places, words, big, , train]) => [
      'page Tickets',
      [
        train ? 'pic.low A train drives by' : '',
        places || words ? 'h Where to?' : 'h Select tariff zone',
        places
          ? big
            ? 'pair *:pin: Airport | :pin: Center\npair Harbor | University\npair Stadium | All places'
            : 'chips *Airport | Center | Harbor | University | Stadium | All places'
          : words
            ? 'ghost Name of a place'
            : 'chips A | AB | ABC | ABC+ | BC | C1 | C2',
        words ? 'row Airport, one way | *$4.80' : 'row Single ABC+ T2 red. | $4.80',
        big ? 'main Pay $4.80' : 'main.small OK',
      ]
        .filter(Boolean)
        .join('\n'),
    ],
  },
  checkout: {
    title: 'The checkout of a small shop',
    task: 'pay for a full cart',
    secs: 170,
    wrong: 48,
    count: 'give up',
    repairs: [
      {
        name: 'Buy without an account',
        hours: 5,
        secs: 45,
        wrong: 14,
        why: 'They came to buy something and not to join something.',
      },
      {
        name: 'Show shipping in the cart',
        hours: 2,
        secs: 0,
        wrong: 11,
        why: 'A surprise at the end feels like a trick.',
      },
      {
        name: 'Drop four fields',
        hours: 2,
        secs: 34,
        wrong: 6,
        why: 'Nobody could say what the fax number was for.',
      },
      {
        name: 'Explain errors at the field',
        hours: 4,
        secs: 18,
        wrong: 6,
        why: 'Now you see what’s wrong, and where.',
      },
      {
        name: 'A clock that counts down',
        hours: 1,
        secs: 5,
        wrong: -7,
        why: 'It rushes people into mistakes, and it isn’t even true.',
      },
    ],
    screen: ([guest, shipping, drop, errors, clock]) => [
      'phone Checkout',
      [
        clock ? 'alert Only 4:59 left!' : '',
        guest ? '' : 'field Password | \nfield Password again | ',
        'field Email | sam@mail.com',
        drop ? '' : 'field Fax | \nfield Company | ',
        errors
          ? 'field ZIP code | 0213 | One digit is missing'
          : 'field ZIP code | 0213\nalert Error in form',
        shipping ? 'row Shoes | $80\nrow Shipping | $6\nrow *Total | *$86' : 'row *Total | *$80',
        guest ? 'main Pay $' + (shipping ? '86' : '80') : 'main Register',
        shipping ? '' : 'quiet Plus shipping',
      ]
        .filter(Boolean)
        .join('\n'),
    ],
  },
  bus: {
    title: 'A bus app in bright sun',
    task: 'see when the bus comes',
    secs: 21,
    wrong: 34,
    count: 'miss their bus',
    repairs: [
      {
        name: 'Dark text on white',
        hours: 1,
        secs: 5,
        wrong: 9,
        why: 'Sunlight swallows light gray first.',
      },
      {
        name: 'Large buttons at the bottom',
        hours: 3,
        secs: 4,
        wrong: 9,
        why: 'That’s where the thumb already is.',
      },
      {
        name: 'Keep the last known times',
        hours: 6,
        secs: 5,
        wrong: 8,
        why: 'An old time with a note beats an empty screen.',
      },
      {
        name: 'Names for the screen reader',
        hours: 2,
        secs: 1,
        wrong: 4,
        why: '“Button, button, button” helps nobody.',
      },
      {
        name: 'A map behind the text',
        hours: 6,
        secs: -3,
        wrong: -4,
        why: 'It makes every letter harder to read.',
      },
    ],
    screen: ([dark, low, old, names, map]) => [
      'phone Bus 7',
      [
        map ? 'pic.low A map behind everything' : '',
        old ? 'tip No signal. From 9:12:' : 'alert Connection failed',
        old ? `${dark ? 'big' : 'big.faint'} 9:20` : '',
        old
          ? `${dark ? 'p' : 'p.faint'} Bus 7 to the airport\n${dark ? 'row' : 'row.faint'} Then | 9:35 and 9:50`
          : 'gap.big',
        'gap',
        low
          ? names
            ? 'pair *:pin: My stop | :bell: Wake me'
            : 'pair *:pin: | :bell:'
          : names
            ? 'signs :pin: Stop | :bell: Alarm | :gear: More'
            : 'signs :pin: | :bell: | :gear:',
      ]
        .filter(Boolean)
        .join('\n'),
    ],
  },
  parking: {
    title: 'A parking app that charges twice',
    task: 'pay once, and know that it worked',
    secs: 40,
    wrong: 26,
    count: 'pay twice or don’t know if they paid',
    repairs: [
      {
        name: 'Say “Paid” with the end time',
        hours: 2,
        secs: 12,
        wrong: 10,
        why: 'That’s what people were pressing for the second time.',
      },
      {
        name: 'Switch the button off once pressed',
        hours: 1,
        secs: 2,
        wrong: 7,
        why: 'The second press hits nothing.',
      },
      {
        name: 'Refuse the same payment twice',
        hours: 6,
        secs: 0,
        wrong: 5,
        why: 'The screen can fail. The server has the last word.',
      },
      {
        name: 'Show the running ticket on top',
        hours: 3,
        secs: 9,
        wrong: 2,
        why: 'Whoever opens the app again sees at once that all’s well.',
      },
      {
        name: 'Apologize and offer a coupon',
        hours: 2,
        secs: -2,
        wrong: 0,
        why: 'Kind, but tomorrow somebody else pays twice.',
      },
    ],
    screen: ([paid, off, , top, sorry]) => [
      'phone Parking',
      [
        sorry ? 'tip Sorry about the trouble! Here’s 10% off.' : '',
        top ? 'box\nquiet Running now\nrow *BO 4711 | *until 11:40\nend' : '',
        paid ? 'ok Paid. You can park until 11:40.' : 'row Zone 14 | 2 hours\nrow Price | $5.00',
        paid ? 'button Add time' : off ? 'button.dim Paying…' : 'main Pay',
      ]
        .filter(Boolean)
        .join('\n'),
    ],
  },
} satisfies Record<string, Scene>
export type SceneName = keyof typeof scenes
export function result(name: SceneName, on: boolean[]) {
  const s: Scene = scenes[name]
  const used = s.repairs.filter((_, i) => on[i])
  const sum = (k: 'hours' | 'secs' | 'wrong') => used.reduce((n, r) => n + r[k], 0)
  return {
    secs: Math.round(10 * Math.max(1, s.secs - sum('secs'))) / 10,
    wrong: Math.max(1, s.wrong - sum('wrong')),
    hours: sum('hours'),
    count: used.length,
  }
}
