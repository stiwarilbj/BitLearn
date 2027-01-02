import { n0, type Case } from '../../interview/model.ts'
import { cheat, code, sim, table, wire } from '../../read/model.ts'
import { bars, cells, lines, row, shape, slots, spans } from '../../structures/draw.ts'
import { chance, euro, long } from './say.ts'

// Units 1 to 3: think ahead, secret letters, strangers who share a secret
export const one: Case[] = [
  {
    title: 'Five thousand euros and a vet',
    brief:
      'You’re visiting a vet. Twelve people work here, and there are four computers, a laptop for house calls, and a cabinet with medicine that’s worth something on the street. Last month, the practice next door was locked out of its own computers for three weeks. Our vet has 5,000 euros and one question for you: “What do I do first?”',
    aim: 'Do you start with what’s worth protecting, or do you start with a shopping list?',
    asks: [
      [
        'What would hurt most if it were gone tomorrow morning?',
        'The appointments and the patient files. Without them, I don’t know which dog gets which medicine.',
        'So the first thing isn’t a secret. It’s that the files are *there*. That changes the whole order.',
      ],
      [
        'And what would hurt if everybody could read it?',
        'The bills, maybe. Nobody cares about a rabbit’s blood test.',
        'Good to know. Then I won’t spend half of the money on keeping rabbits secret.',
      ],
      [
        'Is there a copy of the files?',
        'On a drive. It’s always plugged into the same computer.',
        'Then whoever locks the computer locks the copy, too. That’s the cheapest thing to fix here.',
      ],
      [
        'Who could want something from you?',
        'Somebody who wants the medicine. And these people with the emails.',
        'Two very different visitors. One of them comes through the window, and the other one writes to ten thousand practices at once and doesn’t even know yours.',
      ],
    ],
    dials: [
      { name: 'Strange emails per week', min: 5, max: 200, step: 5, start: 40 },
      { name: 'Clicks per 1,000 of them', min: 1, max: 50, step: 1, start: 5 },
      { name: 'Days closed after a bad one', min: 1, max: 30, step: 1, start: 15 },
      { name: 'Lost for each day, in euros', min: 200, max: 5000, step: 100, start: 1800 },
    ],
    math: ([mails, click, days, loss]) => {
      const clicks = (mails * 52 * click) / 1000,
        bad = clicks / 50
      return [
        ['Clicks per year', n0(clicks)],
        [
          'A bad one comes',
          bad >= 1 ? bad.toFixed(1) + ' times a year' : 'every ' + (1 / bad).toFixed(1) + ' years',
        ],
        ['It costs', euro(days * loss)],
        ['That’s per year', euro(bad * days * loss)],
      ]
    },
    say: ([mails, click, days, loss]) => {
      const year = ((mails * 52 * click) / 1000 / 50) * days * loss
      return `I assume that one in 50 clicks gets through to something serious. Then it costs about ${euro(year)} per year on average. ${year > 10000 ? 'So 5,000 euros are well spent, even if they only prevent half of it.' : year > 5000 ? 'So 5,000 euros pay off within two years, if they prevent half of it.' : 'So I wouldn’t spend more than that each year, and I’d start with what’s nearly free.'} And if the files are back after one day, the damage is only ${euro(loss)}.`
    },
    plan: wire(
      'Files:0:0|Copy, unplugged:1:0|Test in spring:2:0|Email:0:1|Second factor:1:1|Updates:2:1|Medicine cabinet:3:0|A phone list:3:1',
      '0>1 each night|1>2 does it come back?|3>4 a password isn’t enough|4>5 old holes',
      [0, 1],
    ),
    steps: [
      [
        'The files have to come back',
        'I buy two drives for 160 euros. One of them is always at home with the vet, and they swap on Fridays. Once a quarter, we put a file back and see if it opens. That alone turns three weeks into one day.',
        3,
        2,
      ],
      [
        'Make the cheap attack expensive',
        'The people with the emails want it easy. A second factor for email and for the booking system costs nothing, and the updates get installed at night. That sorts out nearly everybody who isn’t interested in *this* practice.',
        6,
        4,
      ],
      [
        'The window, and a piece of paper',
        'The cabinet gets a better lock, for 300 euros, because the medicine is what a burglar comes for. And next to the phone, there’s a sheet: unplug the computer, don’t switch it off, call this number. In that order.',
        8,
        4,
      ],
    ],
    looks: [
      shape(
        spans('now:0-21_closed!|with a copy:0-1_closed*', 21, 'days'),
        'The attack is the same. What’s different is the morning after',
      ),
      table(
        'What|Costs|Stops\na second factor|nothing|stolen passwords\nupdates at night|nothing|old holes\na training day|900 euros|a few clicks',
      ),
      shape(
        lines(
          '1  {Unplug the network cable.}*\n2  Leave the computer on.\n3  Call Samir: 0155 …\n4  Write down the time.',
        ),
        'On paper, because the computer’s what’s broken',
      ),
    ],
    twists: [
      {
        name: 'A box for 4,500 euros',
        ask: 'A salesperson was here yesterday. There’s a box for 4,500 euros that “stops all attacks.” Should we take it?',
        weak: 'If it stops all attacks, then yes.',
        strong:
          'I’d ask which of our three things it protects. It doesn’t bring back files, and it doesn’t watch the cabinet. Maybe it stops some of the emails, which the second factor does for free. So it would use up the money and leave the largest problem as it is. And “all attacks” is a sentence after which I stop listening.',
        at: [1, 4],
        look: table(
          'What hurts|Does the box help?\nthe files are gone|no\na click on a bad link|sometimes\nthe cabinet is empty|no',
        ),
      },
      {
        name: 'The laptop is gone',
        ask: 'Somebody stole the laptop from the car this morning.',
        weak: 'We change the password.',
        strong:
          'If its disk is encrypted, then it’s a loss of 700 euros and a bad day. So I’d check that today for all machines. It’s one switch. If it isn’t, then the files of all customers are in strange hands, and we have to tell them. In any case, I lock this laptop out of the booking system right now, because it may still be signed in.',
        at: [0],
        look: shape(
          slots(
            'disk_encrypted=€700*|not_encrypted=1,900_customers!|still_signed_in=lock_it_out*',
            true,
          ),
          'One switch decides which of these days it’s going to be',
        ),
      },
      {
        name: 'Nobody uses it',
        ask: 'You come back after half a year. The second factor’s switched off again. It was “annoying.”',
        weak: 'I explain to everybody how important it is.',
        strong:
          'If twelve people switch it off, then it was built wrong. I ask when it annoys them. Maybe it asks at each of four computers, 30 times a day, with gloves on. Then the computers in the practice get remembered for a week, and it only asks when somebody signs in from outside. That’s where the danger was anyway.',
        at: [4],
        look: shape(bars('before:30! after:1='), 'How often it asks each person, per day'),
      },
    ],
    more: [
      [
        'Why didn’t you begin with the strongest lock you can get?',
        'Because I don’t know yet what it’s for. Here, the worst day is the one without files, and no lock helps with that.',
      ],
      [
        'What did you leave out on purpose?',
        'Secret services, and somebody who breaks the encryption. They exist, but not for a vet in a small town. I say that out loud, so that nobody believes I forgot it.',
      ],
      [
        'How do you know that it worked?',
        'I don’t measure how many attacks there were. I measure if the file came back in spring, if the updates are installed, and if somebody finds the sheet next to the phone.',
      ],
    ],
    sheet: cheat(
      'The first hour with somebody who asks for help',
      'First: What would hurt most tomorrow?|Gone, read or changed: Three different problems|Who: The one who means you, and the one who writes to everybody|Cheap first: A copy, a second factor, updates|Always ask: What exactly does this box stop?|Annoying: Gets switched off|At the end: Say what you left out',
    ),
    model: sim(
      'cyWorth',
      {},
      'Make the letters a bad business for the thief: at least *50 euros* lost.',
      'profit<=-50',
    ),
  },
  {
    title: 'Forty thousand talking thermometers',
    brief:
      'We build thermometers for refrigerated trucks. 40,000 of them send a message by radio every ten seconds: truck, time, temperature. It’s encrypted, with one key for all of them, which is in every device. A customer now showed us that somebody can make a warm truck look cold. Please design the message again. The chip is tiny, and the battery has to last three years.',
    aim: 'Do you know what encryption doesn’t do, and can you make sure that a number is never used twice?',
    asks: [
      [
        'Is the temperature a secret at all?',
        'Hm. Not really. But nobody should be able to change it.',
        'Then the seal is more important than the secret. I’ll do both, because it costs just a few bytes. But now I know what must never be missing.',
      ],
      [
        'Can somebody open a thermometer?',
        'Sure. You can buy one for 60 euros.',
        'Then the one key is as good as public. Whoever opens one can speak for all 40,000. So each of them needs its own.',
      ],
      [
        'Does a message sometimes get lost?',
        'All the time. Trucks drive through tunnels.',
        'So each message has to work alone. I can’t rely on the one before it.',
      ],
      [
        'What happens when somebody changes the battery?',
        'It starts again from zero.',
        'That’s the most dangerous sentence so far. If a counter starts from zero again, the same number comes twice with the same key.',
      ],
    ],
    dials: [
      { name: 'Messages per minute', min: 1, max: 60, step: 1, start: 6 },
      { name: 'Years until it’s replaced', min: 1, max: 15, step: 1, start: 3 },
      { name: 'Bytes for the random number', min: 3, max: 12, step: 1, start: 4 },
      { name: 'Thermometers with the same key', min: 1, max: 40000, step: 1, start: 1 },
    ],
    math: ([rate, years, bytes, many]) => {
      const sent = rate * 60 * 24 * 365 * years * many,
        room = 2 ** (8 * bytes)
      return [
        ['Messages with one key', sent < 1e12 ? big2(sent) : '10^' + Math.floor(Math.log10(sent))],
        ['Possible numbers', bytes > 6 ? '2^' + 8 * bytes : n0(room)],
        ['The same number twice', chance(1 - Math.exp(-((sent / room) * sent) / 2))],
        ['A counter would last', long(room / (rate * 60 * 24 * 365))],
      ]
    },
    say: ([rate, years, bytes, many]) => {
      const sent = rate * 60 * 24 * 365 * years * many,
        p = 1 - Math.exp(-((sent / 2 ** (8 * bytes)) * sent) / 2)
      return p > 0.01
        ? `If I roll the dice for each message, ${p > 0.99 ? 'it’s nearly certain that the same number comes twice' : 'the same number comes twice with a chance of ' + chance(p)}. Then somebody can lay both messages on top of each other. So I count instead of rolling dice. A counter never repeats until it’s full.`
        : `With ${bytes} bytes, even random numbers are fine. The chance of using one twice is ${chance(p)}. But each byte costs battery on the radio. A counter needs fewer, and it also tells me which message is the latest.`
    },
    plan: wire(
      'Thermometer:0:0|Own key:0:1|Counter:1:1|Lock and seal:1:0|Radio:2:0|Receiver:3:0|Last number seen:3:1',
      '1>3 never leaves|2>3 never twice|0>3 −18.4 °C|3>4 29 bytes|4>5 may get lost|6>5 only higher ones',
      [2, 3],
    ),
    steps: [
      [
        'One key for each of them',
        'In the factory, each thermometer gets a key of its own, calculated from its number and a master key that stays in the factory. So we don’t need a table with 40,000 keys. And whoever opens one only has that one.',
        4,
        3,
      ],
      [
        'Count, lock and seal',
        'In each message: the number of the truck and the counter, readable, and then the temperature, locked. The seal covers *everything*, also the readable part. Otherwise, somebody could stick a cold temperature onto another truck.',
        5,
        4,
      ],
      [
        'The receiver remembers the last number',
        'If a message arrives with number 812, then everything up to 812 is over. So yesterday’s cold message can’t be played again today. Gaps are fine, because of the tunnels. Only backward isn’t.',
        7,
        6,
      ],
    ],
    looks: [
      code(
        'key = seal(number, factory_key)\n# opened one? You have one.\n# not 40,000',
        [0],
        'Calculated once, in the factory',
      ),
      shape(
        row('truck count −18.4🔒 seal=', '', { from: false }),
        '4 bytes, 4 bytes, 5 bytes and 16 for the seal',
      ),
      table(
        'Arrives|Last one|Answer\n811|810|good\n815|811|good, tunnel\n812|815|too old, away with it',
      ),
    ],
    twists: [
      {
        name: 'The battery was empty',
        ask: 'Somebody changes the battery. The counter was in memory. Now it’s at zero.',
        weak: 'The receiver should accept low numbers then.',
        strong:
          'Then the trick with yesterday’s message would work again. And even worse: number 5 comes a second time with the same key, and two messages can be laid on top of each other. So the counter goes into permanent memory. Writing it each time would wear that out, so I write only every thousandth one, *in advance*. After a restart, it jumps up to the next thousand. We lose a few numbers, and never use one twice.',
        at: [2, 6],
        look: shape(
          spans('used:0-5_before= 10-14_after=|skipped:5-10_never_used~', 15, 'hundred'),
          'A gap is free. Going back isn’t',
        ),
      },
      {
        name: 'Save the 16 bytes',
        ask: 'The seal takes more than half of the message. The battery people want to leave it out. It’s encrypted anyway.',
        weak: 'Well, if it’s encrypted, nobody can read it.',
        strong:
          'But they can change it without reading it. If somebody knows that it says “+12.0,” they flip a few bits, and it says “−12.0.” That’s exactly what your customer showed you. I can shorten the seal, though. With 8 bytes, somebody would need about ten billion billion tries on average, and each one goes over the radio. I’d take that and not go any lower.',
        at: [3],
        look: shape(
          cells('+12.0 🔒 −12.0!/+12.0 🔒 broken=', '', 'without_seal with_seal'),
          'Nobody had to know the key for the first row',
        ),
      },
      {
        name: 'The truck is simply warm',
        ask: 'Now a driver puts the thermometer into a cooler with ice.',
        weak: 'We need stronger encryption.',
        strong:
          'No encryption in the world helps here. The thermometer tells the truth: it’s cold where it is. The message only proves that *this* device measured it. I’d look at the curve instead. A truck whose door opens twenty times and that stays at exactly −18.0 is suspicious. Or a second sensor in the door. And I’d write this limit into the contract, so nobody promises too much.',
        at: [0],
        look: shape(
          lines(
            'door opens   {−14.2}*\ndoor closes  −17.9\ndoor opens   {−18.0}!\ndoor opens   {−18.0}!',
          ),
          'Too good to be true',
        ),
      },
    ],
    more: [
      [
        'Which method would you take?',
        'One that locks and seals in a single step, such as ChaCha20 with Poly1305 or AES in GCM mode. And from a library, not from me. What I design is where the number comes from, because that’s where people make mistakes.',
      ],
      [
        'How do the 40,000 old ones get their new keys?',
        'Not by radio with the old key, because that one’s known. At the next service, by cable. Until then, I’d show them as “not trusted” in the customer’s table.',
      ],
      [
        'What if the factory key gets stolen?',
        'Then it’s all over, for every thermometer. So it’s in a device that calculates with it and never gives it away, and a new series gets a new one. I’d want to know who can go near it.',
      ],
    ],
    sheet: cheat(
      'A tiny message that nobody can change',
      'Ask: Secret, or just unchanged?|One key for all: Is public as soon as one is opened|The number: Count, and never go back|After a restart: Jump ahead|The seal: Over everything, also what’s readable|Old messages: Remember the last number|Can’t be solved: A lie in front of the sensor',
    ),
    model: sim(
      'cyTwice',
      {},
      'The same number came twice. Show how much that gives away: read at least *35* letters.',
      'known>=35',
    ),
  },
  {
    title: 'Nineteen thousand tickets, no network',
    brief:
      'A music festival on an island. 19,000 people arrive on Friday afternoon, through twelve gates. Each has a ticket on the phone, a square with a pattern. There’s one antenna on the island, and it gives up as soon as the first thousand people are there. Last year, there were 600 tickets that existed twice. How do you check them this year?',
    aim: 'Do you see what a signature can do here, and what it can’t?',
    asks: [
      [
        'Were the 600 false tickets invented or copied?',
        'Copied. Screenshots, sold three times.',
        'Then there are two problems. Invented tickets, which a signature stops. And copies, which are perfectly real tickets. Nobody can tell from the picture.',
      ],
      [
        'Do the gates have any way to talk to each other?',
        'There’s a cable between them. But it goes past the stage, and somebody trips over it every year.',
        'Great, a cable. I’ll use it and make sure that it works without it, too.',
      ],
      [
        'May people leave and come back?',
        'Yes, with a wristband.',
        'So the ticket counts only *once*, for the first time. After that, the wristband takes over. That makes it much easier.',
      ],
      [
        'Is there a name on the ticket?',
        'No. We don’t want to check any passports.',
        'I like that. Then I have to solve it without names.',
      ],
    ],
    dials: [
      { name: 'Guests', min: 1000, max: 60000, step: 1000, start: 19000 },
      { name: 'Gates', min: 2, max: 40, step: 1, start: 12 },
      { name: 'Seconds for each guest', min: 2, max: 20, step: 1, start: 6 },
      { name: 'Tickets that were given back', min: 0, max: 5000, step: 100, start: 800 },
    ],
    math: ([guests, gates, sec, back]) => [
      ['Until all are inside', ((guests * sec) / gates / 3600).toFixed(1) + ' hours'],
      ['Per gate and minute', n0(60 / sec)],
      ['All numbers on one device', n0((guests * 8) / 1000) + ' KB'],
      ['List of returned tickets', ((back * 8) / 1000).toFixed(1) + ' KB'],
    ],
    say: ([guests, gates, sec]) => {
      const h = (guests * sec) / gates / 3600
      return `${n0(guests)} guests at ${gates} gates take ${h.toFixed(1)} hours. ${h > 4 ? 'That’s too long in the sun. Each second per guest counts, so nothing may wait for a network.' : 'That’s all right.'} Checking a signature takes a thousandth of a second. The slow part is people looking for their phone.`
    },
    plan: wire(
      'Ticket office:0:0|Secret key:0:1|Ticket with signature:1:0|Gate:2:0|Public key:2:1|Already inside:3:0|Other gates:3:1',
      '1>0 stays at home|0>2 number, day, signature|2>3 show it|4>3 was loaded before|3>5 seen before?|6>5 over the cable',
      [3],
    ),
    steps: [
      [
        'A ticket that can prove itself',
        'On the ticket, there’s a number, the day, and a signature from the office. The secret key for that stays at home, on the mainland. So nobody can invent a ticket, not even somebody who steals a device at the gate.',
        3,
        2,
      ],
      [
        'The gate only needs the public key',
        'It was loaded on Thursday, together with the list of returned tickets. Now the gate can check everything alone, without a single bar of signal. Invented tickets are over.',
        5,
        4,
      ],
      [
        'And each number only once',
        'The gate writes down each number that’s gone through. Over the cable, all twelve tell each other. If the same number comes a second time, it’s red. Whoever comes first is in, and whoever bought a screenshot has a problem.',
        7,
        6,
      ],
    ],
    looks: [
      shape(
        row('no._4711 Friday signature=', '', { from: false }),
        'Anybody can read it, and nobody can write it',
      ),
      table(
        'At the gate|Stolen?\npublic key|doesn’t matter, it’s public\nlist of returned tickets|only numbers\nsecret key|isn’t there',
      ),
      shape(
        slots('4711=14:02,_gate_3|4712=14:02,_gate_9|4711=14:31_again!', true),
        'The first one’s in. The second one goes to the info desk',
      ),
    ],
    twists: [
      {
        name: 'Somebody trips over the cable',
        ask: 'It’s 3 p.m., and gates 7 to 12 are cut off from the rest.',
        weak: 'Then we have to stop until it’s repaired.',
        strong:
          'With 1,600 guests waiting at each gate? No. They go on. Invented tickets still don’t get in, because that doesn’t need a cable. Only a copy can slip through now, once on each side. When the cable’s back, both sides compare their lists, and we know how many there were. I’d rather have twenty too many inside than ten thousand angry people outside. But that’s the festival’s decision, and I’d ask for it *before* Friday.',
        at: [5, 6],
        look: table(
          'Without a cable|Still works?\ninvented ticket|stopped\nreturned ticket|stopped\ncopy, at the same side|stopped\ncopy, at the other side|gets in',
        ),
      },
      {
        name: 'The screenshot came first',
        ask: 'Somebody at gate 4 is crying. They bought a real ticket, and it’s red. Somebody with a screenshot of it got in first.',
        weak: 'Red is red. They should’ve come earlier.',
        strong:
          'The square doesn’t know who bought it. So the tickets should *move*. The app shows a new one every 30 seconds, made from a secret on the phone and the time. A screenshot is worthless half a minute later. Both the phone and the gate only need a clock for that, and no network. For this year, I’d look up the sale: whoever has the confirmation and the card gets in.',
        at: [2, 3],
        look: shape(
          spans(
            'the square:0-30_A= 30-60_B= 60-90_C=|screenshot:10-30_works! 30-90_worthless~',
            90,
            'seconds',
          ),
          'The picture gets old',
        ),
      },
      {
        name: 'The secret key is on a stick',
        ask: 'It turns out that the secret key is on a memory stick, and the intern took it to the island. “Just in case.”',
        weak: 'Then the intern has to take good care of it.',
        strong:
          'As long as it’s lying around here, somebody can print perfect tickets, and no gate will notice. Is it possible that it was copied? If so, I’d switch to a second key. So the gates should know two public keys from the start, one of them as a spare. All tickets that were sold up to Thursday are in a list of numbers, and that’s just 152 KB. Then the gates only let in what’s on the list.',
        at: [1, 4],
        look: shape(
          slots('key_1=maybe_copied!|key_2=at_home=|list_of_numbers=152_KB=', true),
          'A spare key only helps if the door already knows it',
        ),
      },
    ],
    more: [
      [
        'Why not just a list of all numbers, without any signature?',
        'For 19,000, that would work. But whoever steals the list from a gate can make tickets from it. With a signature, nothing at the gate is worth stealing.',
      ],
      [
        'What does the gate learn about the guests?',
        'A number and a time. Not a name. On Monday, I delete the times, because then it’s only a list of when somebody danced.',
      ],
      [
        'How would you test it?',
        'With twelve devices in a field, 200 people and 30 false tickets of each kind. And somebody pulls the cable without telling anybody beforehand.',
      ],
    ],
    sheet: cheat(
      'Real, and only once',
      'Invented: A signature stops it, without a network|Copied: Only a memory stops it|At the door: Public key only, nothing worth stealing|Cut off: Go on, and compare later|Screenshots: The ticket changes with the time|The secret key: Stays at home, and there’s a spare',
    ),
    model: sim(
      'cySign',
      {},
      'Show what happens if the fingerprint is too short: find a second text for the *same* signature.',
      'forged>=1',
    ),
  },
]
const big2 = (n: number) =>
  n < 1e6 ? n0(n) : n < 1e9 ? (n / 1e6).toFixed(1) + ' million' : (n / 1e9).toFixed(1) + ' billion'
