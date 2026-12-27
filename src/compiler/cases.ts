import { n0, nice, per, type Case } from '../interview/model.ts'
import {
  branch,
  cheat,
  code,
  columns,
  letter,
  mock,
  note,
  runs,
  sim,
  states,
  strip,
  table,
  term,
  twig,
  wire,
} from '../read/model.ts'

const round = (x: number) => (x < 10 ? x.toFixed(1).replace('.0', '') : n0(x))
const time = (s: number) =>
  s < 1e-3
    ? round(s * 1e6) + ' µs'
    : s < 1
      ? round(s * 1000) + ' ms'
      : s < 90
        ? round(s) + ' s'
        : s < 5400
          ? round(s / 60) + ' min'
          : s < 172800
            ? round(s / 3600) + ' h'
            : s < 6.3e7
              ? n0(s / 86400) + ' days'
              : n0(s / 31557600) + ' years'
const room = (bytes: number) =>
  bytes < 1e6
    ? round(bytes / 1e3) + ' KB'
    : bytes < 1e9
      ? round(bytes / 1e6) + ' MB'
      : bytes < 1e12
        ? round(bytes / 1e9) + ' GB'
        : round(bytes / 1e12) + ' TB'
const many = (n: number, one: string, more = one + 's') => (n === 1 ? `one ${one}` : `${n0(n)} ${more}`)

// Fourteen interviews of 45 minutes, one for each unit. Every step adds parts to the plan and a new sketch.
const all: Case[] = [
  {
    title: 'The sales team writes its own rules',
    brief:
      'We sell office supplies to 40,000 companies. Each one has its own discounts, and our developers type them into the program by hand. That’s 300 changes a month, and each one waits for two weeks. The sales team wants to do it without us. What would you build?',
    aim: 'Do you ask if a language is needed at all? And do you know when it pays to translate something instead of reading it out?',
    asks: [
      [
        'What does such a rule look like?',
        'Ten percent off paper, from 500 dollars on. Or free delivery on Fridays. Some have three conditions.',
        'Nearly all of them are “if this, then that”. That could be a form with a few fields. Only what doesn’t fit into the form needs text.',
      ],
      [
        'How often are the rules used?',
        'For each price on each page. About 2,000 prices a second in the morning.',
        'Written 300 times a month, and used 2,000 times a second. That speaks for translating each rule once and keeping the result.',
      ],
      [
        'What happens if somebody writes nonsense?',
        'Last year, a customer got everything for one cent. It was a comma in the wrong place.',
        'So a rule gets checked before it counts. Does it make sense, and what would it have done to yesterday’s orders?',
      ],
      [
        'Who else reads these rules?',
        'The customers have them in their contracts. Once a year, the auditors compare the two.',
        'Then a rule has to read like a sentence, and old versions have to stay.',
      ],
    ],
    dials: [
      { name: 'Prices a second', min: 10, max: 20000, step: 10, start: 2000 },
      { name: 'Rules checked for each price', min: 1, max: 500, step: 1, start: 30 },
      { name: 'Microseconds to read out a rule', min: 1, max: 500, step: 1, start: 40 },
      { name: 'Times as quick, once translated', min: 2, max: 50, step: 1, start: 10 },
    ],
    math: ([prices, rules, micro, quick]) => {
      const busy = (prices * rules * micro) / 1e6
      return [
        ['Rules checked a second', n0(prices * rules)],
        ['Processors busy, read out', busy < 0.1 ? 'less than 0.1' : round(busy)],
        ['Processors busy, translated', busy / quick < 0.1 ? 'less than 0.1' : round(busy / quick)],
        ['One price, read out', time((rules * micro) / 1e6)],
      ]
    },
    say: ([prices, rules, micro, quick]) => {
      const busy = (prices * rules * micro) / 1e6
      return busy < 1
        ? 'One processor has time left over. I’d read the rules out, line by line, and leave the translating for later. It’s half the work.'
        : busy < 30
          ? `Reading the rules out keeps ${round(busy)} processors busy. That’s affordable for a start. Translated, it’s ${busy / quick < 0.1 ? 'next to nothing' : round(busy / quick)}. I’d plan for it, and do it second.`
          : `${n0(busy)} processors that do nothing but read rules. Here, translating pays from the first day. I’d also ask why each price has to look at ${many(rules, 'rule')}.`
    },
    plan: wire(
      'Form or text:0:0|Reader:1:0|Checks:2:0|Yesterday’s orders:2:1|Rule book:3:0|Price service:3:1',
      '0>1 one sentence|1>2 as a tree|3>2 what would change?|2>4 approved, with a date|4>5 ready to run',
      [2],
    ),
    steps: [
      [
        'Do we need a language?',
        'I’d look at last year’s changes first. If nine out of ten fit into a form with five fields, I’d build the form. For the rest, there’s a tiny language with one sentence per rule, such as `10% off paper from 500`. It has no loops, so each rule always comes to an end. The form and the text both turn into the same tree. After that, nobody has to know where a rule came from.',
        2,
        1,
      ],
      [
        'Check before it counts',
        'The checks walk over the tree. Is there a group of goods with that name? Is it a percentage between 0 and 100? Then the new rule runs over yesterday’s orders, and whoever wrote it sees that 412 of them would have been cheaper, by $1,900 in all. If that’s what they wanted, a second person approves it.',
        4,
        3,
      ],
      [
        'Translate once, use it all day',
        'An approved rule becomes a small function that the price service keeps in memory. From then on, no price ever reads text again. Next to it, I’d store the text, the date, and who approved it. If somebody asks in March why a pen cost $1.10 in January, we can run the old rule once more.',
        6,
        5,
      ],
    ],
    looks: [
      twig('(rule (and paper (>= total 500)) (off 10%))::what the form and the text both turn into'),
      mock(
        'page New rule',
        'h 10% off paper from 500\np Yesterday: 412 of 9,300 orders\np Cheaper by $1,900 in all\nbutton.main Ask for approval',
      ),
      table(
        'Version,Valid from,Rule/1,Jan 4,8% off paper/2,Mar 1,10% off paper from 500/3,Jun 15,12% off paper from 800',
      ),
    ],
    twists: [
      {
        name: 'Just use Python',
        ask: 'One of us says: why invent a language? Let them write Python.',
        weak: 'Good idea. Everybody can learn Python.',
        strong:
          'Then somebody can also write a loop that never ends, or read all our customer data by accident. We’d have to lock all of that up, and that’s hard. A tiny language can only do what we allow: compare, calculate, give a discount. What it can’t do is its biggest advantage. For our own developers, Python would be fine.',
        at: [0, 1],
        look: table(
          'What it can do,Rule language,Python/Give a discount,yes,yes/Run forever,no,yes!!/Read other files,no,yes!!/Be checked before,completely,hardly',
        ),
      },
      {
        name: 'Two rules at once',
        ask: 'Paper is 10% off, and on Fridays, everything’s 15% off. It’s Friday, and somebody’s buying paper.',
        weak: 'We take the first one that fits.',
        strong:
          'Then the order in a list decides about money, and nobody can see it. Each rule should say if it can be combined with others. If not, the better one for the customer wins, and the page shows which one it was. And when somebody writes a rule that meets an old one, the checks should say so before it’s approved.',
        at: [2, 4],
        look: table(
          'A box of paper,Price/without a rule,$40.00/10% off paper,$36.00/15% off on Fridays,$34.00!!/both of them,$30.60',
        ),
      },
      {
        name: 'It’s become slow',
        ask: 'After a year, there are 30,000 rules, and a page takes three seconds.',
        weak: 'We’ll need bigger servers.',
        strong:
          'Which of the 30,000 can even apply? Most belong to one customer or one group of goods. So when they’re translated, I’d sort them into drawers by customer and group. Then a price looks at 30 rules again. But I’d measure first. Maybe it’s only three rules that ask the warehouse each time.',
        at: [4, 5],
        look: columns('All of them:30000|Its drawer:30', '', 'rules to check for one price'),
      },
    ],
    more: [
      [
        'Would you write this compiler yourself?',
        'For such small rules, yes. Reading, checking and running them is a few hundred lines. If they wanted loops and lists one day, I’d stop and take an existing small language. Otherwise, we’d grow a bad one by accident.',
      ],
      [
        'What would you build in the first month?',
        'The form, the checks and a simple reader that walks over the tree for each price. Translating comes later. The tree stays the same, so nobody has to write a single rule again.',
      ],
      [
        'How do you know that the translation is right?',
        'I’d keep both ways: the slow walk over the tree and the quick function. At night, they calculate 100,000 random prices, and they have to agree on every cent. If they don’t, I want to know that before the customers do.',
      ],
    ],
    sheet: cheat(
      'A small language for others',
      'First: Would a form do?|Tree: One shape for form and text|Small: No loops, so it always ends|Checks: Before it counts, with real orders|Speed: Translate once, use often|Later: Text, date and name stay|Two rules: Say who wins',
    ),
    model: sim(
      'readorwrite',
      {},
      'The program is new every night. Find one that’s worth translating even if it runs only once.',
      'win=1 fresh=1 runs<=1',
    ),
  },
  {
    title: 'One pattern, and the site stood still',
    brief:
      'We make software for help desks. Customers can write their own search patterns, and each ticket that fits goes into a folder. They love it. On Monday, somebody saved a new pattern, and all our servers were at 100% for half an hour. How do we keep the feature and never have that again?',
    aim: 'Do you know why a short pattern can take forever? And do you repair the reason, and not only this one pattern?',
    asks: [
      [
        'What did the pattern look like?',
        '`^(\\w+\\s?)*$`. It was meant to find tickets with nothing but words in them.',
        'That’s a repetition inside a repetition. Each letter can belong to the inner one or start a new round of the outer one. So the number of ways explodes as soon as the text doesn’t fit.',
      ],
      [
        'What do customers use the patterns for?',
        'Order numbers, error codes, words in the subject. Nothing fancy.',
        'Then nobody needs the rare features, such as “the same letter again”. That opens the door to a different kind of engine.',
      ],
      [
        'How long are the tickets?',
        'Mostly half a page. But some people paste a whole log into it, with 5 MB.',
        'So even a harmless pattern needs a limit on how much it reads.',
      ],
      [
        'What happened to the other customers?',
        'They were down, too. All of them share the same servers.',
        'One customer’s pattern may only slow down that customer. So it has to move out of the main program.',
      ],
    ],
    dials: [
      { name: 'Letters in the ticket', min: 5, max: 60, step: 1, start: 28 },
      { name: 'Patterns per ticket', min: 1, max: 500, step: 1, start: 40 },
      { name: 'Tickets a second', min: 1, max: 2000, step: 1, start: 50 },
      { name: 'Million steps a second', min: 10, max: 1000, step: 10, start: 100 },
    ],
    math: ([letters, patterns, tickets, speed]) => [
      ['One road at a time, at worst', time(2 ** letters / (speed * 1e6))],
      ['With one more letter', time(2 ** (letters + 1) / (speed * 1e6))],
      ['All roads at once', time((letters * 6) / (speed * 1e6))],
      ['Patterns to run each second', n0(patterns * tickets)],
    ],
    say: ([letters, , , speed]) => {
      const s = 2 ** letters / (speed * 1e6)
      return s < 0.05
        ? 'Nobody notices anything yet. That’s the dangerous part: in every test with a short text, this pattern looks perfectly fine.'
        : s < 60
          ? `${time(s)} for ${letters} letters. Each further letter doubles it. Ten more letters, and it’s ${time(s * 1024)}.`
          : `${time(s)}, for a text with ${letters} letters. A quicker server won’t save us. It has to be another way of reading.`
    },
    plan: wire(
      'Pattern:0:0|Check:1:0|Map with circles:2:0|Room of its own:3:0|New ticket:2:1|Folders:3:1',
      '0>1 on saving|1>2 built once|2>3 all roads at once|4>3 100 KB at most|3>5 fits, or doesn’t|1>0 what’s wrong with it',
      [3],
    ),
    steps: [
      [
        'An engine that can’t explode',
        'Many languages come with an engine that tries one road, goes back, and tries the next. With `(\\w+\\s?)*`, each letter can double the number of roads. There’s another kind that stands on all places at once. RE2 works like that, and so do the engines in Go and Rust. It reads each letter once, however strange the pattern is. There are a few things it can’t do, but our customers don’t use those.',
        3,
        2,
      ],
      [
        'A room of its own, with a clock',
        'It can’t explode anymore, but 5 MB times 40 patterns is still a lot. So the patterns run in processes of their own, with 50 milliseconds per ticket and only the first 100 KB of the text. If a pattern takes too long, it’s paused, and its owner gets a message. The website itself never runs a customer’s pattern.',
        5,
        4,
      ],
      [
        'Say it while they’re still there',
        'The check happens on saving, and not at night. It says in plain words what’s wrong. Then it runs the pattern over the last 1,000 tickets and shows how many would have fit. “All of them” is usually a mistake, too, and now somebody notices.',
        6,
        6,
      ],
    ],
    looks: [
      states('words:0:0*|gap:1:0*', 'words>words letter|words>gap space|gap>words letter', 'words gap'),
      runs('Pattern 1:3 3 2 3 2 3|Pattern 2:50 stop - - - -|Pattern 3:2 2 2 2 2 2', []),
      mock(
        'page New folder',
        'h Order numbers\np Pattern: A-\\d{6}\np Fits 84 of your last 1,000 tickets\nbutton.main Save',
      ),
    ],
    twists: [
      {
        name: 'Fourteen old ones',
        ask: 'With the new engine, 14 of our 9,000 saved patterns don’t work anymore.',
        weak: 'We’ll keep the old engine for those 14.',
        strong:
          'Then the hole stays open for whoever finds it. I’d look at all 14. Usually, they point back at something, like `(.)\\1` for a double letter. For the common ones, we can offer a ready-made button. I’d write to the others before we switch. If one is really needed, it runs in the old engine with the clock, and only for that customer.',
        at: [1, 2],
        look: table(
          'Pattern,What it finds,New engine/A-\\d{6},an order number,yes/(error¦fail).*,trouble,yes/(.)\\1,a double letter,no!!',
        ),
      },
      {
        name: 'And our own?',
        ask: 'What about the patterns that our own developers have written?',
        weak: 'They know what they’re doing.',
        strong:
          'So did the people whose single pattern took a large part of the web offline for 27 minutes in 2019. It isn’t about being careful. A tool should look for a repetition inside a repetition with every change, and our own code should use the new engine, too. Then nobody has to know it by heart.',
        at: [2],
        look: term(
          'check',
          '$ check-patterns src/\nmail.js:41  ^(\\w+\\s?)*$\n! can take 2 to the power of n steps\n1 of 212 patterns is risky',
          [1, 2],
        ),
      },
      {
        name: 'Greetings from Vienna',
        ask: 'A customer in Vienna says that `\\w+` doesn’t find “Grüße” as one word.',
        weak: 'Then they should list the special letters.',
        strong:
          'In many engines, `\\w` means only A to Z, digits and the underscore, unless you ask for more. I’d ask for more, for everybody, because a letter is a letter. There’s a second trap: ü can be stored as one character or as two, and both look the same. So I’d bring the text and the pattern into the same form first. And both words go into our tests right away.',
        at: [1, 4],
        look: strip('G|r|u|¨|ß|e', [2, 3], 'one|one|half|half|one|one'),
      },
    ],
    more: [
      [
        'What would you have done on Monday, in the first five minutes?',
        'Switch off all customer patterns with one switch. If there isn’t such a switch, that’s the first thing I’d build afterward. Tickets that arrive in the meantime get sorted later. Nobody’s hurt by that.',
      ],
      [
        'Isn’t a time limit enough?',
        'It protects the others, and I’d build it first. But a pattern that stops after 50 milliseconds doesn’t sort anything, and the customer asks why. With an engine that can’t explode, the clock is only a seat belt.',
      ],
      [
        'Can you find out in advance if a pattern is dangerous?',
        'Often. A repetition inside a repetition, or two choices that begin the same way, are typical signs. You can also feed it texts like “aaaaaaaa!” that get longer and longer, and see if the time doubles. But changing the engine is safer than finding all of them.',
      ],
    ],
    sheet: cheat(
      'Patterns from strangers',
      'Danger: A repetition inside a repetition|Engine: All roads at once|Limits: Time and length|Own room: Only one customer waits|On saving: Check, and show what fits|Switch: Off for all, in one click|Letters: More than A to Z',
    ),
    model: sim(
      'twolights',
      {},
      'Break the slow way: more than 4,000 visits with no more than 15 letters. The other way has to stay below 40.',
      'tries>4000 length<=15 looks<40',
    ),
  },
  {
    title: 'Diesel or hybrid and under 20,000',
    brief:
      'We run a site for used cars, with 600,000 of them. Dealers want to type what they’re looking for: diesel or hybrid and under 20,000. Last week, one of them got a list full of expensive diesels and wasn’t happy with us. Design this search box.',
    aim: 'Do you notice that this sentence has two meanings? And do you settle it with the people who use it, and not only with a textbook?',
    asks: [
      [
        'What did the dealer mean?',
        'Diesel or hybrid, and both under 20,000. We showed all diesels, and the hybrids under 20,000.',
        'The program did what most languages do: “and” holds on tighter than “or”. People read it differently. So it isn’t really a bug. It’s one sentence with two trees.',
      ],
      [
        'Who types these searches?',
        '2,000 dealers, every day, mostly on their phones. None of them write programs.',
        'They won’t learn rules about brackets. The box has to show what it’s understood.',
      ],
      [
        'Are searches saved?',
        'About 30,000 of them. People get an email when a new car fits.',
        'Then I can’t simply change what a sentence means. Old searches have to keep their meaning.',
      ],
      [
        'Which words do they use?',
        'Brand, fuel, price, year, miles. And plenty of typos.',
        'That’s a small set of names, so good hints are possible. And each name has a type: 20,000 is a price here, and 2019 is a year.',
      ],
    ],
    dials: [
      { name: 'Conditions in one search', min: 2, max: 8, step: 1, start: 3 },
      { name: 'Cars', min: 1000, max: 2000000, step: 1000, start: 600000 },
      { name: 'Cars that fit one condition, in %', min: 1, max: 90, step: 1, start: 20 },
      { name: 'Searches a second', min: 1, max: 2000, step: 1, start: 40 },
    ],
    math: ([n, cars, fit, searches]) => {
      const trees = [1, 1, 2, 5, 14, 42, 132, 429][n - 1],
        p = fit / 100
      return [
        ['Ways to set the brackets', n0(trees)],
        ['Found, with “and” everywhere', n0(cars * p ** n)],
        ['Found, with “or” everywhere', n0(cars * (1 - (1 - p) ** n))],
        [
          'Cars read each second',
          cars * searches < 1e6 ? n0(cars * searches) : round((cars * searches) / 1e6) + ' million',
        ],
      ]
    },
    say: ([n, cars, fit]) => {
      const p = fit / 100,
        few = cars * p ** n,
        lots = cars * (1 - (1 - p) ** n)
      return few < 1
        ? `With “and” everywhere, nothing’s left. With “or” everywhere, it’s ${n0(lots)}. An empty page needs a hint about which condition is to blame.`
        : `Between ${n0(few)} and ${n0(lots)} cars, just because of where the brackets are. If the box takes the wrong way without a word, the dealer blames the site.`
    },
    plan: wire(
      'Text:0:0|Reader:1:0|Tree:2:0|Cards:1:1|Database:3:0|Saved searches:2:1',
      '0>1 as typed|1>2 one meaning|2>3 “that’s what I understood”|2>4 values kept apart|2>5 the tree and a version',
      [2],
    ),
    steps: [
      [
        'One sentence, one tree',
        'First, I’d write the rules down. A search is a row of conditions, joined by “and” or “or”, and brackets are allowed. “and” binds tighter, because every database does it like that. But if both words turn up without brackets, I don’t trust my own rule. Then the box asks, with two buttons. That’s the one spot where people and machines read it differently.',
        3,
        2,
      ],
      [
        'Show what’s been understood',
        'Below the box, the search appears as cards: “diesel or hybrid” on one, “under $20,000” on the other. Whoever wants something else drags a card. Typos get a hint right there: did you mean hybrid? And one unknown word doesn’t ruin the search. The reader marks it, goes on behind it, and uses the rest.',
        4,
        3,
      ],
      [
        'From the tree to the database',
        'The query is built from the tree, and never by gluing pieces of text together. The values travel separately, so nobody can sneak a command into the box. What we save is the tree, too, along with the version of the rules. If “or” gets a new meaning one day, the 30,000 old searches keep theirs.',
        6,
        5,
      ],
    ],
    looks: [
      twig(
        '(and (or diesel hybrid) under_20,000)::what the dealer meant|(or diesel (and hybrid under_20,000))::what we searched for',
      ),
      mock(
        'phone',
        'h Diesel or hybrid\np and\nh Under $20,000\np Did you mean “hybrid”? You wrote hybrd.\nbutton.main Show 1,214 cars',
      ),
      code(
        "SELECT * FROM cars\nWHERE (fuel = $1 OR fuel = $2)\n  AND price < $3;\n-- $1 'diesel'  $2 'hybrid'  $3 20000",
        [1, 2],
      ),
    ],
    twists: [
      {
        name: 'Let an AI do it',
        ask: 'Why don’t we give the text to a language model and let it write the query?',
        weak: 'Good idea. Then we don’t need any rules.',
        strong:
          'I’d let it translate, but not decide. It turns “something cheap for a family of five” into our tree. That tree goes through the same checks and appears as cards, and the dealer can say no. So it can suggest a wrong search, but never a dangerous query. And for “diesel under 20,000”, nobody should have to wait for a model.',
        at: [0, 1, 3],
        look: table(
          'Text,Who reads it,Then/diesel under 20000,our reader,cards/something for five people,a model,our tree and cards/DROP TABLE cars,our reader,an unknown word',
        ),
      },
      {
        name: 'Not red or blue',
        ask: 'Now dealers type “not red or blue”.',
        weak: '“not” belongs to the next word. That’s easy.',
        strong:
          'Then a blue car is on the list, and nobody means that. I’d ask five dealers, but I’m fairly sure they mean neither red nor blue. So after “not”, a list of colors belongs together, and the card says “neither red nor blue”. That’s against the textbook, so it goes into the help page, with exactly this example.',
        at: [1, 3],
        look: table('Car,not (red or blue),(not red) or blue/red,no,no/blue,no,yes!!/green,yes,yes'),
      },
      {
        name: 'Four thousand brands',
        ask: 'Somebody pasted a list with 4,000 names, joined by “or”, and the server fell over.',
        weak: 'We’ll only allow 200 characters.',
        strong:
          'I’d limit what’s expensive, and say so: 50 conditions, and brackets ten deep. The reader called itself once per “or”, and at some point there was no room left. A long row of “or” should become one knot with many children, and not a staircase. But I’d also ask what the dealer was after. Maybe it was “everything but these five”. We’ve just learned “not” for that.',
        at: [1, 2],
        look: twig('(or a (or b (or c d)))::a staircase|(or a b c d)::one knot'),
      },
    ],
    more: [
      [
        'Would you build this with a tool or by hand?',
        'By hand. It’s about five rules, and I want full control over the messages. For a real language with a hundred rules, I’d want a grammar in a file, so that everybody can look up what’s allowed.',
      ],
      [
        'Why not only checkboxes?',
        'For most people, checkboxes are better, and they should stay. They can’t say “or” between two different things, though, and dealers do that all day. Both can fill the same tree, so nobody has to choose forever.',
      ],
      [
        'How would you notice that people still get wrong lists?',
        'By watching what they do next. If somebody drags a card right after searching, we’ve misunderstood them. I’d collect these sentences and read twenty of them each week. That’s better than any opinion in a meeting.',
      ],
    ],
    sheet: cheat(
      'A search that’s typed',
      'Meaning: One sentence, one tree|“and” with “or”: Better ask|Show it: Cards that can be moved|Typos: Mark, and go on|Database: Values never in the text|Saved: The tree, with a version|Limits: Many children, not a staircase',
    ),
    model: sim(
      'tighter',
      {},
      'Keep the sum 2 + 3 * 4 - 1, and don’t add brackets. Change the rules until 15 comes out.',
      'result=15 same=1',
    ),
  },
  {
    title: 'Files from 8,000 strangers',
    brief:
      '8,000 suppliers send us their price lists as JSON. Some have three lines, and some have 4 GB. Our service reads all of them with the same library, and about twice a month, it dies. How would you read files from strangers?',
    aim: 'Do you treat a file as something that can hurt you? And do you know what a reader keeps in memory while it’s working?',
    asks: [
      [
        'How does it die?',
        'Once, it ran out of memory. The other time, we saw “stack overflow”, and that file was tiny.',
        'Those are two different problems. One file was too large, and the other one was too deep. 100,000 opening brackets fit into 100 KB.',
      ],
      [
        'What do you need from these files?',
        'A list of articles: number, price, stock. We ignore the rest.',
        'So we never need the whole tree. One article at a time is enough.',
      ],
      [
        'What happens if one article is broken?',
        'We throw the whole file away. Then all goods of that supplier are missing for a day.',
        'One bad article shouldn’t cost 40,000 good ones. The reader has to be able to go on after a mistake.',
      ],
      [
        'Is it always proper JSON?',
        'Nearly. Some have a comma too many at the end, and some write comments.',
        'I’ll have to decide how friendly we want to be. Whatever we accept once, we’ll have to accept forever.',
      ],
    ],
    dials: [
      { name: 'Size of the file in MB', min: 1, max: 8000, step: 1, start: 4000 },
      { name: 'As a tree, it’s this many times larger', min: 2, max: 20, step: 1, start: 6 },
      { name: 'Files at the same time', min: 1, max: 100, step: 1, start: 8 },
      { name: 'MB read in a second', min: 10, max: 1000, step: 10, start: 100 },
    ],
    math: ([mb, fold, files, speed]) => [
      ['One file as a whole tree', room(mb * fold * 1e6)],
      ['All of them at the same time', room(mb * fold * files * 1e6)],
      ['Article by article, with 1 MB each', room(files * 1e6)],
      ['Reading one file takes', time(mb / speed)],
    ],
    say: ([mb, fold, files]) => {
      const gb = (mb * fold * files) / 1000
      return gb < 4
        ? 'This fits into any server, so I’d build the whole tree and be done with it. A limit for the size still belongs in there.'
        : gb < 64
          ? `${round(gb)} GB at the worst moment. It’ll work for a while. Then one supplier has a good year, and it’s over.`
          : `${n0(gb)} GB for lists from which we only need three numbers per line. Nobody should buy memory for that. Read an article, hand it on, forget it.`
    },
    plan: wire(
      'Supplier:0:0|Shelf:1:0|Reader:2:0|Articles:3:0|Report:2:1|Supplier’s page:1:1',
      '0>1 as it came|1>2 piece by piece|2>3 one article at a time|2>4 line 812: no price|4>5 what to repair',
      [2],
    ),
    steps: [
      [
        'Don’t build the tree',
        'First, the file goes onto a shelf just as it came, so that we can always look at it again. Then a reader goes through it piece by piece. It has a small function for each rule: list, article, value. As soon as an article is complete, it’s handed on and forgotten. So there’s never more than one in memory, no matter if there are three or 40 million.',
        4,
        3,
      ],
      [
        'Count the brackets',
        'For each opening bracket, a function calls another one, and each call needs some room. That’s how the tiny file did it. So the reader counts how deep it is. Our articles have three levels. At 50, it stops and says why. A text without an end and a number with a million digits get a limit, too. Each limit has a message that a person can understand.',
        5,
        4,
      ],
      [
        'Leave out the broken one',
        'If an article has no price, the reader looks for the end of this article and goes on behind it. In the evening, the supplier sees on a page that 39,998 were taken over and two weren’t, with their lines. If more than one in a hundred is broken, we take none of them. Then something’s wrong with the whole file, and yesterday’s prices are the safer ones.',
        6,
        5,
      ],
    ],
    looks: [
      strip(
        'file|…|article|article|…',
        [2],
        'on the shelf|already forgotten|in memory|not read yet|not read yet',
      ),
      code(
        'function value(depth) {\n  if (depth > 50) stop("more than 50 deep")\n  if (next() === "[") return list(depth + 1)\n  if (next() === "{") return article(depth + 1)\n  return word()\n}',
        [1],
      ),
      mock(
        'page Your price list',
        'h Taken over: 39,998\np Line 812: no price\np Line 4,077: the price is “ask us”\nbutton.main Send again',
      ),
    ],
    twists: [
      {
        name: 'One comma',
        ask: 'A supplier writes prices as “1,200”. Our old library turned that into 1.',
        weak: 'We’ll take out the comma.',
        strong:
          'Is that one thousand two hundred, or one and a fifth? In Germany, it’s the second one. I can’t know, and a wrong idea about a price gets expensive. So this article goes into the report, with exactly that question. If the supplier always means the same, they can say so once, for all of their files. The reader itself stays strict.',
        at: [2, 4],
        look: note(
          '“1,200”',
          'New York: one thousand two hundred|Berlin: one and a fifth|Our old library: one',
        ),
      },
      {
        name: 'The same name twice',
        ask: 'One article has two prices: first 500, then 5. The shop took the last one, and billing took the first.',
        weak: 'Then both should take the last one.',
        strong:
          'The standard only says that names should be unique, so two good libraries may treat this differently. I’d turn such an article away. The larger problem is that two programs read the same text. Sooner or later, they’ll understand two different things, and somebody will make use of it. One of them should read it, and all others should get the result.',
        at: [2, 3],
        look: letter(
          'Article 77120',
          '{ "article": 77120,\n  "price": 500,\n  "stock": 12,\n  "price": 5 }',
        ),
      },
      {
        name: 'Ten times as quick',
        ask: '4 GB take 40 seconds. We’d like four.',
        weak: 'Then ten readers share the file.',
        strong:
          'Somewhere in the middle, a reader can’t know if it’s inside a text or not. So it can’t just begin there. If a supplier sends one article per line instead, it can: it looks for the next line break and starts. I’d offer that to the 20 largest ones. For everybody else, 40 seconds at night are fine, and I’d leave it at that.',
        at: [1, 2],
        look: runs('Reader 1:1 2 3 4|Reader 2:5 6 7 8|Reader 3:9 10 11 12', []),
      },
    ],
    more: [
      [
        'Would you write the reader yourself?',
        'No. There are good libraries that read piece by piece. I’d write the part on top of it: what an article is, and which limits there are. And I’d look at the settings first, because many libraries already have a limit for the depth.',
      ],
      [
        'How would you test it?',
        'With every file that’s ever come in. We’ve got them on the shelf. Then with a program that breaks good files at random: one bracket less, one letter more. The reader may say no as often as it likes, but it must never fall over.',
      ],
      [
        'And if it dies anyway?',
        'Then only for one supplier. Each file is read in a process of its own, with a fixed amount of memory. If that dies, the other 7,999 don’t notice, and the file goes on a list for a person.',
      ],
    ],
    sheet: cheat(
      'Files from outside',
      'Large: Piece by piece, never as a whole|Deep: Count, and stop at 50|Broken: Report it, and go on|Too many broken: Take none|Unclear: Ask, don’t interpret|One reader: Others get the result|Shelf: Keep it as it came',
    ),
    model: sim(
      'trynotes',
      {},
      'Read a sentence that’s nine brackets deep, with no more than 40 tries.',
      'fits=1 deep>=9 tries<=40',
    ),
  },
  {
    title: 'The colors come later',
    brief:
      'We make an editor for people who control stage lights. They write small scripts in the browser. With a file of 20,000 lines, each key takes 300 milliseconds until something happens. And as soon as a bracket is missing, everything below it turns red. Make it feel good again.',
    aim: 'Do you know what people notice and what they don’t? And can you use what you knew a moment ago?',
    asks: [
      [
        'What happens when I press a key?',
        'The whole text is read, checked and painted again.',
        'Those are three jobs with three deadlines. The letter has to be there at once. Colors may come a moment later, and checks later still.',
      ],
      [
        'How much does one key change?',
        'Usually a single word on a single line.',
        'So 19,999 lines are the same as before. If the old tree is still around, nearly all of it can stay.',
      ],
      [
        'When do people see all that red?',
        'While they’re typing. They open a bracket, and it takes them ten seconds to close it.',
        'Then an unfinished text is the normal case here. The reader has to get along with half sentences.',
      ],
      [
        'Does anything else read these files?',
        'The lighting desk does, when the show starts. It has a reader of its own.',
        'Two readers for one language. If they disagree, the editor says it’s fine, and the stage stays dark. I want one set of rules for both.',
      ],
    ],
    dials: [
      { name: 'Lines', min: 100, max: 100000, step: 100, start: 20000 },
      { name: 'Microseconds per line', min: 1, max: 100, step: 1, start: 15 },
      { name: 'Keys a second', min: 1, max: 15, step: 1, start: 6 },
      { name: 'Lines that really have to be read again', min: 1, max: 2000, step: 1, start: 40 },
    ],
    math: ([lines, micro, keys, few]) => [
      ['Reading everything', time((lines * micro) / 1e6)],
      ['Reading what’s changed', time((Math.min(lines, few) * micro) / 1e6)],
      ['Time between two keys', time(1 / keys)],
      ['Keys that pile up in ten seconds', n0(Math.max(0, keys * 10 - 1e7 / (lines * micro)))],
    ],
    say: ([lines, micro, keys, few]) => {
      const all = (lines * micro) / 1e6,
        some = (Math.min(lines, few) * micro) / 1e6
      return all < 0.016
        ? 'That’s less than one frame on the screen. Here, I’d read everything each time and not build anything clever.'
        : all < 1 / keys
          ? `It just keeps up, but the letter still comes ${time(all)} late. People feel that. They can’t say what it is, only that the editor is “heavy”.`
          : `The next key arrives before the last one is finished. So the editor falls behind and types on after the hands have stopped. With only the changed lines, it’s ${time(some)}.`
    },
    plan: wire(
      'Key:0:0|Text on screen:1:0|Reader:2:0|Old tree:2:1|Colors:3:0|Checks:3:1',
      '0>1 at once|1>2 what’s changed|3>2 what still fits|2>4 the visible lines first|2>5 when the hands rest',
      [2],
    ),
    steps: [
      [
        'The letter comes first',
        'The letter appears right away and waits for nobody. Reading moves to a helper in the background. If the next key arrives before it’s done, it drops its work and starts again with the newer text. That alone makes typing feel normal, even if the colors are still slow.',
        3,
        2,
      ],
      [
        'Read only what’s changed',
        'The old tree stays. After a key, the reader takes over every part that the change doesn’t touch, without looking inside. Only the way from the changed word up to the root is new. That’s about 40 lines instead of 20,000, so less than a millisecond. The colors begin with the 60 lines that can be seen right now.',
        5,
        4,
      ],
      [
        'Stay calm about mistakes',
        'If something’s missing, the reader marks the smallest possible spot and goes on at a safe place, such as the end of a line or a block. Everything further away keeps its color. Messages wait until the hands have rested for half a second. And a bracket that was opened just now is gray, not red.',
        6,
        5,
      ],
    ],
    looks: [
      table(
        'Job,May take/Show the letter,16 ms/Color the visible lines,50 ms/Check everything,until you pause',
      ),
      columns('Everything:20000|What’s changed:40', '', 'lines to read after one key'),
      code('scene "storm" {\n  lamp(3, 80      // only this spot\n  wait 2\n  lamp(3, 0)\n}', [1]),
    ],
    twists: [
      {
        name: 'A single quotation mark',
        ask: 'Somebody types one quotation mark in line 3. Now 20,000 lines are one long text.',
        weak: 'That’s just how languages are.',
        strong:
          'Is a text allowed to go over several lines in our language? If it isn’t, it ends at the line break, and only one line is affected. If it is, everything below really does mean something else now. But nobody wants to look at that for two seconds. So the editor adds the second quotation mark by itself, and the lines further down wait a moment before they change.',
        at: [2, 4],
        look: code('say "The storm begins\nlamp(3, 80)\nwait 2\nlamp(3, 0)', [0]),
      },
      {
        name: 'Fine here, wrong there',
        ask: 'The lighting desk refuses a script that our editor was happy with. It was ten minutes before the show.',
        weak: 'Then we’ll repair the editor.',
        strong:
          'And next month, it’ll be the other way around. I’d take the rules out of both programs and write them down once, as a grammar. From that, a tool makes the reader for the desk and the one for the editor. Until then, all 3,000 shows of our customers go through both readers every night. Each difference is a line on a list, and the list gets shorter.',
        at: [2, 5],
        look: table(
          'Script,Editor,Desk/opera.show,fine,fine/school.show,fine,line 88!!/dance.show,fine,fine',
        ),
      },
      {
        name: 'Two people, one file',
        ask: 'Next year, two people should be able to write in the same script.',
        weak: 'We’ll lock the file for one of them.',
        strong:
          'For the reader, hardly anything changes. It hears “at place 812, three letters more” and doesn’t care who typed them. The hard part comes before that, if both of them change the same spot at the same moment. There are ready-made methods for shared texts, so I wouldn’t invent one. And a message about a mistake should only appear for whoever’s typing there.',
        at: [0, 1],
        look: runs('Ana:l a m p ( 3|Tom:- - w a i t|Reader:+1 +1 +2 +2 +2 +2', []),
      },
    ],
    more: [
      [
        'Would patterns be enough for the colors?',
        'Many editors work like that, line by line. It’s quick, and it’s hard to break. But patterns can’t count brackets, so they never know if this “on” is a name or a command. I’d use them for the first moment, until the tree is there.',
      ],
      [
        'How would you measure “feels good”?',
        'The time from the key to the letter, for the slowest one in a hundred, on an old laptop in a theater. An average hides exactly those moments that people complain about.',
      ],
      [
        'What’s the worst file you can think of?',
        'One with a single line of two million characters. Some program will export that one day. Then “read the changed line again” means reading everything. So the reader has to be able to start in the middle of a line.',
      ],
    ],
    sheet: cheat(
      'Quick while you type',
      'Letter: At once, whatever else happens|Reading: In the background, can be dropped|Tree: Keep it, and change one way up|Colors: What’s visible first|Mistakes: Small spot, then go on|Messages: When the hands rest|Rules: One grammar for all readers',
    ),
    model: sim(
      'onlychanged',
      {},
      'Change something, but let nearly the whole old tree stay. No more than three parts may be built again.',
      'small=1 big=0',
    ),
  },
  {
    title: 'The price without the tax',
    brief:
      'In our code, there’s a function called price. It forgets the tax. There’s a better one now, and all 60 teams should use it, so that the old one can go. We’ve got 4,000 files. We tried search and replace, and it took the shop down. How would you do it?',
    aim: 'Do you know the difference between a word and what it means? And do you think about the people whose code you’re changing?',
    asks: [
      [
        'What did search and replace break?',
        'A column in the database is called price, too. And so is a variable in nearly every file.',
        'So the word has at least three meanings. For each place, we have to know which one it is. Only a tool that really reads the code can tell.',
      ],
      [
        'Can every call be found by reading?',
        'Mostly. A few teams keep the names of functions in a settings file and call them from there.',
        'No tool sees those in the code. I’d find them while the program’s running: the old function writes down who’s calling.',
      ],
      [
        'Is the new one always right in place of the old one?',
        'No. Billing adds the tax itself.',
        'Then it’s more than a new name. In billing, people would pay the tax twice. A tool can do the easy places, and people have to look at the others.',
      ],
      [
        'Who’s allowed to change the code of 60 teams?',
        'Nobody. Each team approves its own changes.',
        'So one huge change is out of the question. I need many small ones that somebody can approve in two minutes.',
      ],
    ],
    dials: [
      { name: 'Places with this word', min: 100, max: 20000, step: 100, start: 9200 },
      { name: 'Of those, the function is meant, in %', min: 1, max: 100, step: 1, start: 18 },
      { name: 'A tool can do, in %', min: 0, max: 100, step: 1, start: 85 },
      { name: 'Minutes for one by hand', min: 1, max: 60, step: 1, start: 10 },
    ],
    math: ([places, meant, tool, minutes]) => {
      const real = Math.round((places * meant) / 100),
        left = real - Math.round((real * tool) / 100)
      return [
        ['Search and replace would break', n0(places - real)],
        ['The function is really meant', n0(real)],
        ['Left for people', n0(left)],
        ['That’s in working days', round((left * minutes) / 480)],
      ]
    },
    say: ([places, meant, tool, minutes]) => {
      const real = Math.round((places * meant) / 100),
        left = real - Math.round((real * tool) / 100)
      return real < 60
        ? `Only ${many(real, 'real place')}. I’d do that by hand in an afternoon and talk to the teams on the way.`
        : tool < 30
          ? `${n0(left)} places by hand are ${round((left * minutes) / 480)} working days, spread over 60 teams that have other plans. Without a better tool, this takes a year.`
          : `The tool does the boring part. ${n0(left)} places need a person, and that’s ${n0(left / 60) === '0' ? 'less than one' : 'about ' + n0(left / 60)} per team. Nobody can say no to that.`
    },
    plan: wire(
      'All files:0:0|Reader with names:1:0|List of calls:2:0|Small changes:3:0|All the teams:3:1|Old function:2:1',
      '0>1 as trees|1>2 which price is meant?|2>3 one per team|3>4 two minutes each|5>2 who’s still calling?',
      [1],
    ),
    steps: [
      [
        'Find the meaning, not the word',
        'A tool reads all the files, builds the trees, and looks up each name: which line does it belong to? What’s left is a list of 1,656 real calls, each with its file and its team. The column and the variables aren’t on it. Tools like that exist for most languages. The “rename” command in an editor uses the same knowledge.',
        3,
        2,
      ],
      [
        'Change the tree, not the text',
        'For the easy cases, a small program changes the call in the tree and prints only that part again. All other spaces and comments stay where they were. If somebody adds the tax in the same line, both steps turn into one. If it isn’t sure, it changes nothing and leaves a note. Each team gets one change with its own files, already tested.',
        5,
        4,
      ],
      [
        'Close the door behind you',
        'From now on, a new call of the old function is an error, and the message says what to use instead. Old calls are only counted. And the old function writes down who’s calling, which also shows the ones from the settings files. Once it’s been quiet for a month, it can go.',
        6,
        5,
      ],
    ],
    looks: [
      table(
        'Place,What “price” means,Change it?/cart.js:12,the function,yes!!/cart.js:14,a variable,no/orders.sql:3,a column,no/bill.js:88,the function,ask first',
      ),
      code('- const total = price(item) * 1.19\n+ const total = priceWithTax(item)', [1]),
      columns('Week 1:1656|Week 3:610|Week 6:90|Week 10:0', '', 'calls of the old function'),
    ],
    twists: [
      {
        name: 'The tool isn’t sure',
        ask: 'Half of our code has no types. What’s `item.price()`? The tool can’t know.',
        weak: 'Then we do that half by hand.',
        strong:
          'I’d sort them by how sure we are. If `item` was made three lines above, it’s clear. If it comes from somewhere else, the tool may only say “maybe”. For those, I’d let the tests run and write down what really arrives. That turns most of them into a yes or a no. The rest goes to people, with a link that jumps to the line.',
        at: [1, 5],
        look: columns('Sure:1090|Clear after tests:430|For people:136', '', 'of 1,656 calls'),
      },
      {
        name: 'One team doesn’t answer',
        ask: 'It’s been six weeks, and one team hasn’t approved anything.',
        weak: 'Then their boss has to push them.',
        strong:
          'Perhaps they’re up to their necks in work, or the change is wrong for them and nobody has said so. I’d go there and do the first one together. If there’s really no time, their 14 calls move to a copy with an ugly name that only they may use. Then the others can finish, and everybody sees what’s still open.',
        at: [3, 4],
        look: note(
          'Still open',
          'Shipping: 14 calls, uses the copy|Reason: moving to a new building|Ask again: in March|Everybody else: done',
        ),
      },
      {
        name: 'Phones from last year',
        ask: 'Our app asks the server for `/price`, too. Some people haven’t updated it for two years.',
        weak: 'They’ll have to update it then.',
        strong:
          'Those are two things: a name in our code, and a promise to the outside. In our code, the old name can go. Outside, `/price` stays, and behind it, the new function works and leaves out the tax. The app sends its version along, so we can see how many old ones are left. When it’s one in a thousand, we can talk about an end.',
        at: [5],
        look: letter(
          'An old phone asks',
          'GET /price/77120 HTTP/1.1\nApp-Version: 3.2\n\n200 OK\n{ "cents": 1680 }',
        ),
      },
    ],
    more: [
      [
        'How do you know that nothing else has changed?',
        'For the easy places, I’d compare the two results for a few thousand real items: old price plus tax, and the new function. They have to be the same to the cent. And each change is small enough that somebody can read it to the end.',
      ],
      [
        'Would you do all this for a function that’s only called 40 times?',
        'No. For 40, I’d take the editor’s rename, look at each place, and be done before lunch. The tool pays when there are more places than anybody wants to look at.',
      ],
      [
        'What would you like to have had ten years ago?',
        'Better names. If the old one had been called `priceBeforeTax`, half of these calls would never have been written. And a rule that shows who’s allowed to call what.',
      ],
    ],
    sheet: cheat(
      'One name in 4,000 files',
      'Word: Isn’t the same as meaning|Tool: Reads trees, and looks up names|Easy: The program does it|Unsure: Leave it, and say so|Teams: Small changes, one each|New calls: Forbidden from today|Outside: Promises stay longer',
    ),
    model: sim(
      'renameall',
      {},
      'Give line 2’s fog a new name wherever it’s meant, and don’t run into trouble on the way.',
      'right=1 caught=0',
    ),
  },
  {
    title: 'Types for 800,000 lines',
    brief:
      'We have 800,000 lines of Python without any types. Every week, something breaks at night, because there was nothing where everybody expected a value. Our boss has read that types solve this. 45 people work on this code. What do you do?',
    aim: 'Do you promise more than you can keep? And do you start where it helps, and not where it’s easy?',
    asks: [
      [
        'What exactly broke in the last few months?',
        '26 bad nights since summer. In 15 of them, there was nothing instead of a value. In four, text instead of a number. The rest had other reasons.',
        'So types would have caught 19 of 26. That’s a lot, and it’s an honest number. The other seven would have happened anyway.',
      ],
      [
        'Which files were they in?',
        'Nearly always the same ones: payments, and whatever reads files from partners.',
        'Then nobody has to touch 800,000 lines. The first 40,000 would bring most of it.',
      ],
      [
        'What do the 45 people think of it?',
        'Ten love it, ten hate it, and the others want to go home at five.',
        'So it mustn’t slow anybody down in the first months. No complaints about files that nobody’s touched.',
      ],
      [
        'Are there tests?',
        'For about half of the code.',
        'That’s useful. While the tests run, we can write down what really arrives in each function. That’s a first draft, and nobody had to type it.',
      ],
    ],
    dials: [
      { name: 'Thousand lines', min: 10, max: 5000, step: 10, start: 800 },
      { name: 'Lines per person and day', min: 50, max: 2000, step: 50, start: 400 },
      { name: 'People working on it', min: 1, max: 45, step: 1, start: 3 },
      { name: 'Bad nights a month', min: 0, max: 30, step: 1, start: 4 },
    ],
    math: ([kilo, speed, people, nights]) => {
      const all = (kilo * 1000) / (speed * people),
        first = all / 20
      return [
        ['Working days for everything', n0(Math.max(1, all))],
        ['Bad nights until then', n0((all / 21) * nights)],
        ['Working days for the first 5%', n0(Math.max(1, first))],
        ['Bad nights until then, only', n0((first / 21) * nights)],
      ]
    },
    say: ([kilo, speed, people, nights]) => {
      const months = (kilo * 1000) / (speed * people) / 21
      return nights === 0
        ? 'No bad nights at all? Then I’d ask what we want to solve here.'
        : months < 3
          ? 'That’s manageable. I’d still begin with the files that have caused the trouble. Then the others can see early on what it’s good for.'
          : `Everything would take ${months < 24 ? n0(months) + ' months' : round(months / 12) + ' years'}, and during that time, nothing else happens. The first 5% is done after ${round(months / 20) === '1' ? 'a month' : months / 20 < 1 ? 'a few weeks' : round(months / 20) + ' months'}. If they’re the right ones, most of the nights are quiet by then.`
    },
    plan: wire(
      'Code:0:0|Checker:1:0|Strict corner:2:0|Tests that watch:0:1|Door with a check:1:1|The rest:2:1',
      '0>1 with every change|1>2 no exceptions here|3>1 a first draft|4>2 what comes in is right|2>5 one neighbor a month',
      [2],
    ),
    steps: [
      [
        'One corner where it’s strict',
        'Payments come first. In this corner, each function says what it takes and what it gives back. If something can be missing, the code has to ask before it uses it. The checker looks at every change. Outside of the corner, it only speaks up if it’s sure, and it doesn’t say a word about old lines.',
        3,
        2,
      ],
      [
        'A real check at the door',
        'Types are a promise on paper, and a partner’s file has never heard of it. So wherever something comes in from outside, there’s a check that really runs: is there a price, and is it a number? Behind that door, the types are true. The first draft comes from the tests, which have written down what arrives. People only have to correct it.',
        5,
        4,
      ],
      [
        'Let it grow',
        'Whoever changes a file outside of the corner adds types to the functions they touch. And each month, the corner gets a new neighbor. I’d show two numbers on the wall: how many calls the checker understands, and the bad nights. If the second one doesn’t go down, we’ve been working on the wrong files.',
        6,
        5,
      ],
    ],
    looks: [
      code(
        'def fee(card: Card | None) -> int:\n    if card is None:\n        return 0\n    return card.cents // 100',
        [1],
      ),
      code(
        'row = read_row(line)\nif not isinstance(row.get("cents"), int):\n    report(line, "no price")\nelse:\n    pay(Payment(cents=row["cents"]))',
        [1],
      ),
      columns('July:5|Aug:4|Sept:2|Oct:1', '', 'bad nights a month'),
    ],
    twists: [
      {
        name: 'Anything goes',
        ask: 'After three months, 90% of our functions have types. But in half of them, it says `Any`.',
        weak: 'That’s better than nothing.',
        strong:
          '`Any` switches the checker off, and it’s contagious: whatever you take out of an `Any` is one, too. So 90% is the wrong number. I’d count the calls that are really checked. In the strict corner, `Any` is forbidden. Everywhere else, there’s an honest word for “I don’t know”: with `object`, you have to look before you use it.',
        at: [1, 2],
        look: table(
          'Written as,May you use it right away?,Does the checker help?/Card,yes,yes/object,first look,yes/Any,yes,no!!',
        ),
      },
      {
        name: 'It’s right, and it’s red',
        ask: 'Somebody complains: “My code is right, and the checker still says no. That’s cost me an hour.”',
        weak: 'The checker is always right.',
        strong:
          'It isn’t. It’s careful, and it turns away good programs, too. That’s the deal. So there has to be a way out: one line that says “ignore”, with a reason next to it. Once a month, we read these reasons. If the same one appears ten times, our rule is wrong, or our code is more complicated than it needs to be.',
        at: [1, 2],
        look: code(
          'fee = table[kind](card)  # type: ignore[index]\n# reason: kinds are checked in load()',
          [0],
        ),
      },
      {
        name: 'Typed, and still broken',
        ask: 'Last night, it happened inside the strict corner. Nothing there, in line 40.',
        weak: 'Then types don’t help.',
        strong:
          'Where did the value come from? I’d look for a door without a check. A new column in the database that may be empty, for example. While it’s running, Python doesn’t look at the types at all. So the missing check goes in. And I’d have the types for the database made from the database itself. Then the two can’t drift apart.',
        at: [4],
        look: table(
          'Column,In the database,In our types/cents,never empty,int/card,may be empty,Card!!/date,never empty,date',
        ),
      },
    ],
    more: [
      [
        'Wouldn’t a language with types be better from the start?',
        'For something new, perhaps. But writing 800,000 lines again takes years, and in that time, all the small corrections of the last ten years get lost and found again. I’d rather have 40,000 lines with types by next month.',
      ],
      [
        'How do you convince the ten who hate it?',
        'Not with a talk. I’d ask them for the ugliest file and do that one together. If the checker finds something real in the first hour, that helps. If it only gets in the way, I want to know that, too.',
      ],
      [
        'What would you never do?',
        'Set a goal like “100% by June”. Then everybody writes `Any`, and the number looks great. The goal is quiet nights. Types are one way to get there.',
      ],
    ],
    sheet: cheat(
      'Types for old code',
      'Goal: Quiet nights, not a percentage|Start: Where it hurts|Old lines: Stay silent about them|Draft: From tests that watch|Doors: Check for real|Any: Switches everything off|Way out: One line, with a reason',
    ),
    model: sim(
      'maybenothing',
      {},
      'On a silent night, the lamp should stay dark. But the program may never stop, and it may never complain.',
      'clean=1 lit<=4',
    ),
  },
  {
    title: 'One rule, three places',
    brief:
      'We sell train tickets. The rule for refunds exists three times: in the phone app, on the server, and in the machines at the stations. Three teams have written it in three languages. Last month, the app promised a traveler $18, and the machine paid out $12. What would you do?',
    aim: 'Do you see that the copies are the problem, and not the rule? And do you find a form in the middle that all three can live with?',
    asks: [
      [
        'Which of the two was right?',
        'Nobody knew. We asked the legal department, and it was neither.',
        'So there’s no original. First, we need one text that counts, and people who don’t write programs have to be able to read it.',
      ],
      [
        'Why don’t the app and the machines just ask the server?',
        'Some machines are offline for hours. And the app has to work in a tunnel.',
        'Then the rule has to travel to the devices. The question is in which form.',
      ],
      [
        'How often does it change?',
        'Three times a year. Twice with the timetable, and once very suddenly, for a strike.',
        'A new version of the app takes a week, and the machines get theirs once a month. So the rule has to be able to change without them.',
      ],
      [
        'How do the three of them calculate with cents?',
        'The app uses numbers with a point. The machine uses whole cents.',
        'That’s already one reason for differences. In the middle, there should only be whole cents, and it has to say exactly how they’re rounded.',
      ],
    ],
    dials: [
      { name: 'Places where the rules run', min: 1, max: 10, step: 1, start: 3 },
      { name: 'Rules', min: 1, max: 100, step: 1, start: 12 },
      { name: 'Changes a year', min: 1, max: 50, step: 1, start: 3 },
      { name: 'Days for one change in one place', min: 1, max: 20, step: 1, start: 5 },
    ],
    math: ([places, rules, changes, days]) => [
      ['Copies to look after', n0(places * rules)],
      ['Pairs that could disagree', places < 2 ? 'none' : n0((rules * places * (places - 1)) / 2)],
      ['Days a year, everywhere by hand', n0(places * changes * days)],
      ['Days a year, written once', n0(changes * days)],
    ],
    say: ([places, rules, changes, days]) =>
      places === 1
        ? 'With a single place, there’s nothing to share. I’d write the rule there, with good tests, and not build anything in the middle.'
        : places * changes * days < 20
          ? `${many(places * changes * days, 'day')} a year. The work isn’t a reason to build something in the middle. The ${n0((rules * places * (places - 1)) / 2)} pairs that could disagree are, if there’s money in them.`
          : `${n0(places * changes * days)} days a year for typing the same thing ${n0(places)} times. And each copy can be a bit different, without anybody noticing.`,
    plan: wire(
      'Rule as a sentence:0:0|Compiler:1:0|Draft:2:0|App and server:3:0|Machine:3:1|Test book:2:1',
      '0>1 the only original|1>2 small steps|2>3 at the next start|2>4 at night|5>2 2,000 cases',
      [2],
    ),
    steps: [
      [
        'One original',
        'The rule is written once, in a small language that the legal department can read: “up to 24 hours before, all but 10%.” A compiler checks it and turns it into a draft. That’s a short list of tiny steps, with whole cents and without loops. This draft is the thing in the middle. It’s never heard of phones or ticket machines.',
        3,
        2,
      ],
      [
        'A small reader in each place',
        'The app, the server and the machine each get a reader for the draft. It only has to know about 15 different steps, so that’s a few hundred lines. A new rule is then just a new file, with a date from which it counts. The app fetches it when it starts, and the machine at night. Whoever’s offline goes on with the old one and prints its number on the receipt.',
        5,
        4,
      ],
      [
        'The same answers everywhere',
        'Next to the rule, there’s a book with 2,000 cases: ticket, time, amount. The legal department has worked out 50 of them by hand. All three readers calculate the whole book after each change, and if a single cent is different, nothing goes out. So we also notice if it’s a reader that’s wrong, and not the rule.',
        6,
        5,
      ],
    ],
    looks: [
      note(
        'Refund, from June 1',
        'Up to 24 hours before: all but 10%|After that: nothing|Cents: rounded down|Checked by: the legal department',
      ),
      code(
        't1 = hours < 24\nif t1 jump late\nt2 = cents * 90\nt3 = t2 / 100\nreturn t3\nlate:\nreturn 0',
        [2, 3],
      ),
      table(
        'Ticket and time,App,Server,Machine/$20.00 and 30 hours,$18.00,$18.00,$18.00/$12.35 and 30 hours,$11.11,$11.11,$11.11/$20.00 and 3 hours,nothing,nothing,nothing',
      ),
    ],
    twists: [
      {
        name: 'Why not JavaScript?',
        ask: 'We could write it once in JavaScript and run that everywhere. Why all this?',
        weak: 'That would work, too.',
        strong:
          'It’s a fair idea. For the app and the server, it’d do. The oldest machines have so little memory that I’d have to check first. But JavaScript can do much more than a refund should: ask the clock, open the network, calculate with fractions. With 15 steps, I know that all three do the same thing. If all machines were new, I’d look at WebAssembly. That’s a draft like this one, only for everything.',
        at: [2, 4],
        look: table(
          'In the middle,15 steps,JavaScript/Always comes to an end,yes,no!!/Only whole cents,yes,no!!/Runs in the old machine,yes,to be checked/Work for us,a few hundred lines,none',
        ),
      },
      {
        name: 'Strike',
        ask: 'It’s Friday. There’s a strike, and from 6 pm on, everybody gets all of their money back.',
        weak: 'Then we switch the rule off by hand.',
        strong:
          'The legal department writes one line, three new cases go into the book, and a second person approves it. The app and the server have it within minutes. Some machines are offline and pay too little tonight. But there’s a number on each receipt. On Monday, we look for the ones with the old number and transfer the rest. Without that number, we’d never find these people.',
        at: [3, 4],
        look: note(
          'Receipt',
          'Ticket: $20.00|Paid back: nothing|Rule: number 41|Valid tonight: number 42|Still missing: $20.00',
        ),
      },
      {
        name: 'A new step',
        ask: 'The next rule needs the distance in miles. The old machines don’t know a step like that.',
        weak: 'Then all machines need an update first.',
        strong:
          'Each file says which steps it uses. A reader that doesn’t know one of them says so right away, and not in the middle of somebody’s refund. It keeps the old rule and sends these tickets to the counter. And maybe the compiler can help: if the distance comes from a table with the stations, it can turn it into steps that even the old machines understand.',
        at: [1, 2, 4],
        look: term(
          'machine 118',
          '$ load rule-43\n! step "miles" is new to me\nkeeping rule-42\ntickets by distance: to the counter',
          [1, 2],
        ),
      },
    ],
    more: [
      [
        'You could also make code for all three languages. Why don’t you?',
        'That’s a good way, too, and it’s quicker when it runs. But then each change needs a new version of all three programs. With the draft as a file, it doesn’t. And for twenty refunds a minute, nobody needs the speed.',
      ],
      [
        'How do you keep the 15 steps from turning into 80?',
        'Whoever wants a new one has to show me a rule that can’t be written without it. And jumps only go forward. So each rule comes to an end, whatever somebody writes.',
      ],
      [
        'What do you do with the $6 from last month?',
        'Pay them, and apologize. After that, I’d let the old three programs calculate all refunds of the last year and see who else is affected. It’s better to write to them than to wait until somebody finds out.',
      ],
    ],
    sheet: cheat(
      'The same rule everywhere',
      'Original: One text, readable for all|Draft: Few steps, whole cents, no loops|Readers: Small, one for each place|Test book: Same cent, or nothing goes out|New rule: A file with a date|Offline: The old one, with its number|One place only: Don’t build any of this',
    ),
    model: sim(
      'meetmiddle',
      {},
      'One language, three machines: the shared draft hardly saves a thing. Find out what makes it save 9 pieces.',
      'languages=1 machines=3 shared=1 saved>=9',
    ),
  },
  {
    title: 'Four hundred warnings a day',
    brief:
      'We write the software for infusion pumps in hospitals. A tool looks at our code and finds 400 possible problems with each change. People click all of them away. Two weeks ago, a real one was among them, and in a test, the pump ran at the wrong speed. What do you change?',
    aim: 'Do you know that a tool can be wrong in two ways? And do you decide which one is worse here?',
    asks: [
      [
        'How many of the 400 are real?',
        'We’ve looked at 100 of them. Three were real.',
        'Then it’s only human to ignore them. Nobody reads 97 false ones to find three. The tool has to change, and not the people.',
      ],
      [
        'What was the real one about?',
        'A value that was only set on one of two ways. When the sensor was silent, the pump used whatever happened to be in that place.',
        'A tool can answer this question for certain: is there a road on which nobody sets it? That should have been a stop sign, and not number 212 of 400.',
      ],
      [
        'Which mistakes are the worst for you?',
        'The wrong dose. Then a pump that stops. Everything else is annoying.',
        'So I’d sort the warnings by what could happen, and not by what the tool calls them.',
      ],
      [
        'Do you have to prove anything to somebody?',
        'For the part that controls the dose, the authority wants more than tests.',
        'There, “we haven’t found anything” isn’t enough. For that part, I want a check that would rather complain too often than miss something. How large is it? 4,000 lines? Then people can deal with it.',
      ],
    ],
    dials: [
      { name: 'Warnings for each change', min: 1, max: 1000, step: 1, start: 400 },
      { name: 'Real ones, in %', min: 1, max: 100, step: 1, start: 3 },
      { name: 'Minutes to look at one', min: 1, max: 30, step: 1, start: 4 },
      { name: 'Changes a day', min: 1, max: 100, step: 1, start: 12 },
    ],
    math: ([warnings, real, minutes, changes]) => [
      ['Real ones in each change', round((warnings * real) / 100)],
      ['False ones for each real one', real === 100 ? 'none' : round((100 - real) / real)],
      ['Looking at all of them takes', time(warnings * minutes * 60)],
      ['People who’d do nothing else', round((warnings * minutes * changes) / 480)],
    ],
    say: ([warnings, real, minutes, changes]) => {
      const people = (warnings * minutes * changes) / 480
      return people > 3
        ? `${n0(people)} people would do nothing but look at warnings. So nobody does it, and the real ones go out with the rest. More discipline won’t help here.`
        : real < 50
          ? 'It could be done now. But if most of them are false, people stop looking after a week. I’d raise the share of real ones first.'
          : 'A few warnings, and most of them are right. People read those. That’s the goal, even if the tool finds less than before.'
    },
    plan: wire(
      'New change:0:0|Sure checks:1:0|Stop sign:2:0|Careful checks:1:1|Second person:2:1|Monthly look:3:0',
      '0>1 only new lines|1>2 nearly always right|0>3 the dose part|3>4 each “maybe”|2>5 what’s been clicked away?',
      [2],
    ),
    steps: [
      [
        'Only what’s new, only what’s sure',
        'From tomorrow on, the 400 are gone. The tool only talks about lines that have just been changed, and only about three things that it’s nearly always right about: a value that isn’t set on some road, a division by zero, and reading past the end of a list. That may be two for each change. But those two stop it.',
        3,
        2,
      ],
      [
        'For the dose, the other way around',
        'In the 4,000 lines that control the dose, a “maybe” is enough to stop. There, the check has to follow each road and each value, and a second person looks at whatever stays open. Often, the answer is one more line that tests a value. Then the tool can see that it’s safe, and so can everybody else.',
        5,
        4,
      ],
      [
        'Look after the tool',
        'Whoever clicks something away picks a reason. Once a month, I’d read that list. A check that’s wrong more than once in ten times gets repaired, or it goes. And each mistake from the field leads to one question: which check would have seen this?',
        6,
        5,
      ],
    ],
    looks: [
      code(
        'int speed;\nif (sensor_ok())\n  speed = read_sensor();\nset_pump(speed);   // and if it isn’t ok?',
        [3],
      ),
      branch('sensor ok?{yes~speed is set;no~nobody sets it}'),
      table(
        'Check,Shown,Clicked away/Not set on some road,41 times,2 times/Division by zero,9 times,never/Name nobody uses,380 times,371 times!!',
      ),
    ],
    twists: [
      {
        name: 'It’s missed one',
        ask: 'The tool said that everything’s fine. Then a colleague found a mistake by reading.',
        weak: 'Then the tool is no good. Let’s buy another one.',
        strong:
          'No tool can find everything and never be wrong about it. That’s been proven. So I’d look at why. Here, the value went to another function through a pointer, and the quick checks don’t follow it there. If it’s rare, it gets a test. If it happens often, we write down what that function promises, and the tool can use that. In the dose part, I’d forbid such detours.',
        at: [1, 3],
        look: code(
          'void read_all(int *speed);   // sets it, or doesn’t\n\nint speed;\nread_all(&speed);\nset_pump(speed);',
          [0, 3],
        ),
      },
      {
        name: 'Eleven thousand old ones',
        ask: 'There are 11,000 warnings in the old code. Our boss would like to see a zero there.',
        weak: 'Then somebody will click through them until summer.',
        strong:
          'If we change 11,000 places in code that’s been running for years, we’ll add new mistakes. I’d freeze them: they’re on a list that may only get shorter. The dose part comes first, and people do it by hand. For the rest, whoever’s working in a file cleans up there. And I’d show the boss a different number, namely the mistakes that reached a hospital.',
        at: [0, 5],
        look: columns('Today:11000|Spring:9200|Summer:7100|Fall:5400', '', 'old warnings on the list'),
      },
      {
        name: 'Seventy minutes',
        ask: 'The careful check takes 70 minutes. By then, people have forgotten what they were doing.',
        weak: 'Then it’ll only run at night.',
        strong:
          'It can remember things. If a function hasn’t changed, and nothing that it calls has changed either, the old answer still counts. Then an ordinary change takes a few minutes, and only the first run of the day does it all. And the sure checks run right in the editor, while the thought is still warm.',
        at: [3],
        look: columns('Everything:70|What’s changed:4', 'min', 'for the careful check'),
      },
    ],
    more: [
      [
        'Would another programming language help?',
        'For this mistake, yes. In Rust, for example, a value that isn’t set on some road doesn’t compile. For a new pump, I’d think about it. For this one, I’d take the three checks and turn them into walls. That gets us there next week.',
      ],
      [
        'How do you win back people who’ve stopped looking?',
        'With a week in which each warning is right. If the first ten are real, they’ll look at number eleven. That’s why I’d rather start with too few than with too many.',
      ],
      [
        'What if somebody clicks a real one away again?',
        'With a stop sign, one person alone can’t do that. It takes a second one and a written reason. That sounds like a lot of work. With two warnings for each change, it isn’t.',
      ],
    ],
    sheet: cheat(
      'Warnings that count',
      'Two mistakes: Too many, or one missed|Everyday code: Only what’s sure|Dangerous code: Every “maybe” counts|Old code: Freeze it, never let it grow|Clicked away: With a reason|Bad check: Repair it, or remove it|Goal: Fewer mistakes outside, not zero inside',
    ),
    model: sim(
      'sevenwarnings',
      {},
      'Write a program that runs without an error and still gets warnings of six kinds.',
      'kinds>=6',
    ),
  },
  {
    title: 'Twelve minutes for a report',
    brief:
      'Our customers put reports together by clicking: columns, filters, sums. We turn the clicks into a database query. One customer has 80 million orders and waits twelve minutes for a report. If one of us writes the query by hand, it takes four seconds. Where would you start?',
    aim: 'Can you change the question without changing the answer? And do you know when that’s allowed?',
    asks: [
      [
        'What does our query look like?',
        'Like the clicks. First, everything’s joined. Then it’s filtered. In the end, most columns are thrown away.',
        'So the work is done in the wrong order. 80 million rows are carried through all of it, and at the end, 3,000 are left.',
      ],
      [
        'Doesn’t the database sort that out by itself?',
        'Often. But we wrap each click in a function of our own, and it can’t look inside.',
        'An optimizer can only move what it understands. So the first step is a query that the database can read.',
      ],
      [
        'Does the query by hand really give the same answer?',
        'Nearly. It has two rows fewer.',
        'Then it isn’t the same. I want to know everything about these two rows. A quick wrong report is worth less than a slow one.',
      ],
      [
        'How many reports are there?',
        '60,000 saved ones, in all kinds of shapes.',
        'So nobody can tune them by hand. We need a few rules that are always right, and a program that applies them.',
      ],
    ],
    dials: [
      { name: 'Million orders', min: 1, max: 1000, step: 1, start: 80 },
      { name: 'Left after the filter, in %', min: 1, max: 100, step: 1, start: 1 },
      { name: 'Columns in the tables', min: 5, max: 200, step: 1, start: 60 },
      { name: 'Columns in the report', min: 1, max: 20, step: 1, start: 5 },
    ],
    math: ([million, left, all, some]) => {
      const used = Math.min(all, some)
      return [
        ['Carried along, filter last', room(million * 1e6 * all * 8)],
        ['Carried along, filter first', room((million * 1e6 * all * 8 * left) / 100)],
        ['And only the columns we need', room((million * 1e6 * used * 8 * left) / 100)],
        ['So in all, it’s less by', n0((all * 100) / (used * left)) + ' times'],
      ]
    },
    say: ([million, left, all, some]) => {
      const less = (all * 100) / (Math.min(all, some) * left)
      return less > 100
        ? `${n0(less)} times less to carry, and not one number in the report changes. That comes from two rules: filter early, and only fetch what somebody reads.`
        : less > 5
          ? `${n0(less)} times less. That’s worth it, but it won’t turn twelve minutes into four seconds. I’d also look at how the tables are joined.`
          : `With this filter, nearly everything stays, and all of it is needed. Then the order hardly matters${million > 100 ? ', and I’d think about sums that are prepared at night' : ''}.`
    },
    plan: wire(
      'Clicks:0:0|Tree:1:0|Rewriter:2:0|Facts:1:1|Database:3:0|Comparison:3:1',
      '0>1 as they come|1>2 five rules|3>2 can this be empty?|2>4 one plain query|4>5 the same rows?',
      [2],
    ),
    steps: [
      [
        'A tree, and not a text',
        'I’d stop gluing the query together from pieces of text. The clicks become a tree: table, join, filter, columns, sum. In a tree, things can be moved. Five rules go over it. Work out what’s fixed. Push filters down. Fetch only the columns that somebody reads. Drop what’s there twice. Join small things first.',
        3,
        2,
      ],
      [
        'Only what’s always right',
        'Each rule comes with a condition. A filter may only move below a join if the join can’t add empty rows, for example. For that, the rewriter needs facts from the database: may this column be empty, and is that number unique? If it doesn’t know, it leaves things alone. A slow report is annoying. A wrong one ends up in a board meeting.',
        5,
        4,
      ],
      [
        'Compare the two',
        'At night, all 60,000 saved reports run twice on a small copy with 100,000 orders: the old way and the new way. The rows have to be the same. Then we switch over one customer after another, starting with those who wait the longest. If something looks odd, a button brings the old way back.',
        6,
        5,
      ],
    ],
    looks: [
      twig(
        '(columns (filter (join orders customers)))::as clicked|(join (filter (columns orders)) customers)::after the rules',
      ),
      table(
        'Rule,Allowed if/Filter below the join,no empty rows are added/Leave out a column,nobody reads it/Leave out “each only once”,the number is unique/Work it out now,it’s the same every time',
      ),
      term(
        'night run',
        '$ compare-reports --rows 100000\n59,998 the same\n! 2 different: 8812 and 40117\nswitched over: 0',
        [2],
      ),
    ],
    twists: [
      {
        name: 'The two missing rows',
        ask: 'We’ve found them. They’re orders from customers who’ve been deleted since.',
        weak: 'Then nobody needs them.',
        strong:
          'The report says “all orders”, so they belong there, with an empty name. The query by hand uses a join that only keeps orders with a customer. It was quicker, but it answered another question. That’s exactly what our rewriter must never do. These two rows go into the small copy, so that each new rule meets them on the first night.',
        at: [3, 5],
        look: table(
          'Order,Customer,Our report,By hand/7,Kim,there,there/8,deleted,there,missing!!/9,Ada,there,there',
        ),
      },
      {
        name: 'Quick, then slow again',
        ask: 'For a week, it took four seconds. Now it’s nine minutes, and nobody’s changed anything.',
        weak: 'We’ll restart the database.',
        strong:
          'The data has changed. A database estimates how many rows will be left at each step, and then picks a way. If its numbers are a month old, it picks the wrong one. I’d let it count again. Then I’d look at the plan and compare what it expected with what came. And from now on, I’d store the plan along with the time. Then we can see what’s different the next time.',
        at: [4],
        look: term(
          'plan',
          '$ explain analyze …\nJoin, one by one\n! expected 40 rows, got 2,900,000\n$ analyze orders\nJoin, with a table in memory',
          [2],
        ),
      },
      {
        name: 'Their own formulas',
        ask: 'Customers can write formulas. Some use the current time, and one uses a random number.',
        weak: 'We work them out once and use the result everywhere.',
        strong:
          'With “price times 1.2”, that’s right. With a random number, each row wants its own, so it can’t be shared. And the current time should be the same in the whole report, so I’d fix it at the start. Each function gets a label: always the same, the same within a report, or new each time. The rules look at the label before they touch anything.',
        at: [2, 3],
        look: table(
          'Formula,Label,May it be shared?/price × 1.2,always the same,yes/now(),the same in one report,yes/random(),new each time,no!!',
        ),
      },
    ],
    more: [
      [
        'Why don’t you just prepare all sums at night?',
        'For the ten reports that everybody opens in the morning, I’d do that. But with 60,000 different ones and new filters all day, we’d prepare a lot that nobody looks at. And the orders from this morning would be missing.',
      ],
      [
        'Which of the five rules would you build first?',
        'Only fetch the columns that somebody reads. It’s the simplest one, it needs hardly any facts, and with 60 columns, it brings a lot. Filters come second. After that, I’d measure before I go on.',
      ],
      [
        'How do you know that two queries always give the same answer?',
        'For all queries, no program can know that. That’s why each rule is small and has a condition that somebody can check by thinking. The comparison at night is the second net. It can show that I’m wrong. It can’t prove that I’m right.',
      ],
    ],
    sheet: cheat(
      'Rewrite a question',
      'Tree: Move things, don’t glue text|Early: Filter, and fetch few columns|Condition: Each rule has one|Not sure: Leave it as it is|Empty rows: The usual trap|Functions: Same, or new each time?|At night: Both ways, row by row',
    ),
    model: sim(
      'dominofall',
      {},
      'Only the gap has to be shown. Switch off the other two lamps, and watch who goes home with them.',
      'off=2 fell>=4',
    ),
  },
  {
    title: 'Rain in five minutes',
    brief:
      'We turn radar images into rain forecasts for farmers. An image has 8,000 by 8,000 points. For each point, we look at its eight neighbors, and we do that 60 times in a row. That takes 14 minutes, but there’s a new image every five. Make it quicker. The numbers have to stay exactly as they are.',
    aim: 'Do you measure before you start turning screws? And do you know what costs more, calculating or fetching?',
    asks: [
      [
        'What does the loop look like?',
        'Two loops, with the columns outside and the rows inside. A scientist wrote it the way it stood on paper.',
        'Then each step lands in a different row, far away in memory. From each load of 64 bytes, it uses four and throws the rest away. Swapping the two loops could already bring a lot, and it doesn’t change a single number.',
      ],
      [
        'Does a point need the new values of its neighbors?',
        'No. Each round reads the old image and writes a new one.',
        'That’s the best news so far. All points of a round can be done in any order, or at the same time.',
      ],
      [
        'How exact does it have to be?',
        'The scientists compare the last digit. They don’t trust programmers.',
        'So I can’t change the order in which numbers are added. They’d be rounded differently. That rules out a few tricks, and I’d say so right away.',
      ],
      [
        'What does it run on?',
        'On a server with 16 cores. We’re using one.',
        'Then there’s a lot of help standing around. But all 16 share one memory, so it won’t get 16 times as quick.',
      ],
    ],
    dials: [
      { name: 'Points on each side', min: 500, max: 20000, step: 500, start: 8000 },
      { name: 'Rounds', min: 1, max: 200, step: 1, start: 60 },
      { name: 'Nanoseconds for one point', min: 1, max: 400, step: 1, start: 220 },
      { name: 'Cores that are kept busy', min: 1, max: 64, step: 1, start: 1 },
    ],
    math: ([side, rounds, ns, cores]) => {
      const all = side * side * rounds
      return [
        [
          'Points in all rounds',
          all < 1e9 ? round(all / 1e6) + ' million' : round(all / 1e9) + ' billion',
        ],
        ['It takes, at best', time((all * ns) / 1e9 / cores)],
        ['For five minutes, one point may take', round((300e9 * cores) / all) + ' ns'],
        ['One image in memory', room(side * side * 4)],
      ]
    },
    say: ([side, rounds, ns, cores]) => {
      const s = (side * side * rounds * ns) / 1e9 / cores
      return s > 300
        ? `${time(s)} is too long. ${ns > 60 ? `And ${ns} nanoseconds for a few additions isn’t calculating. That’s waiting for memory.` : 'Each point is quick by now. So more of them have to be done at the same time.'}`
        : s > 60
          ? `${time(s)}. That’s enough. I’d stop here and keep the program easy to read, unless somebody needs more.`
          : `${time(s)}. There’s so much time left that I’d ask the scientists what they’d do with it. A finer grid, perhaps?`
    },
    plan: wire(
      'Image:0:0|Along the rows:1:0|Eight at a time:2:0|A strip per core:3:0|Several rounds each:3:1|Same digits?:2:1',
      '0>1 measured: 14 min|1>2 a guess: 2.6 min|2>3 a guess: 35 s|3>4 only if we need it|4>5 against the old one',
      [1],
    ),
    steps: [
      [
        'Measure, then swap the loops',
        'First, I’d look at how much of the time the processor just waits for memory. With this loop, it’s probably most of it. If the inner loop walks along a row, the next 15 numbers have already been delivered with the first one. I’d expect about 40 nanoseconds for a point instead of 220. Each point still adds up the same numbers in the same order, so the digits stay as they are.',
        2,
        1,
      ],
      [
        'Eight at a time',
        'No point needs a new value from its neighbors, so one instruction can do eight of them. Often, the compiler does that by itself, once it knows that the old and the new image never overlap. We have to promise it that. The edge of the image gets a small loop of its own. Then the question “am I at the edge?” is gone from the middle, where it was asked 60 times for each point.',
        3,
        2,
      ],
      [
        'All cores, and fewer trips',
        'Each core gets a strip of the image. But an image is 256 MB, and what’s right next to the processor holds much less. So all 16 end up waiting for the same memory. The way out is to do several rounds on a small piece before moving on. That’s fiddly where two pieces meet. I’d only do it if the first two steps aren’t enough, and I think they will be.',
        6,
        5,
      ],
    ],
    looks: [
      code(
        'for row in 1 .. 7998:\n  for col in 1 .. 7998:        // was outside\n    next[row][col] = mix(old, row, col)',
        [1],
      ),
      runs('Lane 1:a1 + b1 = c1|Lane 2:a2 + b2 = c2|Lane 3:a3 + b3 = c3|Lane 4:a4 + b4 = c4', []),
      columns('1 core:35|4:10|8:6|16:6', 's', 'more cores, but still one memory'),
    ],
    twists: [
      {
        name: 'The last digit',
        ask: 'The old program says 3.1000002, and yours says 3.1000001.',
        weak: 'Nobody’s going to notice that.',
        strong:
          'The scientists will, and they’re right to ask. I’d look for the step that did it. Most likely, an option allowed the compiler to add in a different order, for example `-ffast-math`. I’d take it out and measure what that costs. If it’s a lot, I’d go to them with both numbers and a map of all the differences. It’s their forecast, so it’s their decision.',
        at: [2, 5],
        look: table('Order,Result/(a + b) + c,3.1000002/a + (b + c),3.1000001/on paper,the same'),
      },
      {
        name: 'Twice the cores, same time',
        ask: 'We’ve rented a server with 32 cores. It’s not one second quicker.',
        weak: 'Then the program isn’t parallel enough.',
        strong:
          'It might be the memory. If eight cores already take everything that it can deliver, the other 24 stand in line. You’d see it in the numbers: the more cores there are, the slower each one gets. Then further cores don’t help, but fewer trips do. That’s the moment for several rounds on each piece. And I’d give the 32 cores back.',
        at: [3, 4],
        look: columns('8 cores:6|16:6|32:6', 's', 'all of them wait for the same memory'),
      },
      {
        name: 'What about a graphics card?',
        ask: 'Everybody says we should use a graphics card.',
        weak: 'Yes. They’re always quicker.',
        strong:
          'For this kind of work, they’re great, because each point does the same thing. But the image has to get there and back, and somebody has to look after a second version of the program. We needed five minutes, and we’re well below one. So I’d keep the version that a scientist can still read. If they want a hundred forecasts at once one day, let’s talk about it again.',
        at: [2, 3],
        look: note(
          'Do we need it?',
          'Needed: below 5 minutes|We have: below 1 minute|It’d bring: more speed|It’d cost: a second program',
        ),
      },
    ],
    more: [
      [
        'What if the scientists change the formula next month?',
        'Then it has to be in one place, as a small function for a single point, without any of our tricks around it. The loops, the lanes and the strips are ours. That way, they can change the weather, and we can change the speed.',
      ],
      [
        'How would you find out what the program’s waiting for?',
        'With a tool that reads the counters in the processor: how many instructions per beat, and how often something wasn’t nearby. If it does one instruction in ten beats, it isn’t calculating. Then I don’t have to look at the formula at all.',
      ],
      [
        'Would you write parts of it in machine code?',
        'No. I’d read the machine code, though, to see if the compiler has really used the wide instructions. If it hasn’t, it can usually tell me why. Then I change the loop until it can.',
      ],
    ],
    sheet: cheat(
      'A loop that’s too slow',
      'First: Is it calculating, or waiting?|Along the row: Use what’s been delivered|Lanes: If rounds don’t need each other|Edges: A loop of their own|Cores: They share one memory|Digits: The order of adding matters|Stop: When it’s quick enough',
    ),
    model: sim(
      'roundsinone',
      {},
      'It has to be right for every length, with no more than 30 words of code and at most 15 beats per number.',
      'always=1 words<=30 per<=15',
    ),
  },
  {
    title: 'The meter in the basement',
    brief:
      'Three million of our electricity meters hang in basements. Each has a chip with 64 KB for the program, and 63.4 KB are in use. From spring on, a new law wants them to send their values every 15 minutes, encrypted. Nobody wants to visit three million basements. What do you do?',
    aim: 'Do you know what makes a program large? And do you think about what happens in a basement if an update goes wrong?',
    asks: [
      [
        'How large is the new part?',
        'A first version has 9 KB.',
        '0.6 KB are free, so we’re missing 8.4. That’s 13% of the whole program. No single trick brings that much, but several of them could.',
      ],
      [
        'How is it compiled today?',
        'The way it was in 2014. With the option for speed, and with a compiler from back then.',
        'There’s an option for size, and that’s the cheapest thing to try. A newer compiler could help, too. But then every byte is different, and everything has to be tested again.',
      ],
      [
        'Does anything in there have to be quick?',
        'Only the measuring, 4,000 times a second. The rest has all the time in the world.',
        'So the measuring stays as it is, and the rest may be slow and small.',
      ],
      [
        'What happens if an update breaks off halfway?',
        'There’s no room for two programs. But there’s a second memory with the values of the last two years.',
        'If that one’s large enough, the update can wait there until it’s complete. That matters more to me than the 8.4 KB, because a dead meter means a visit.',
      ],
    ],
    dials: [
      { name: 'The new part in KB', min: 1, max: 20, step: 1, start: 9 },
      { name: 'Smaller, thanks to the option, in %', min: 0, max: 30, step: 1, start: 8 },
      { name: 'Smaller, thanks to clearing out, in %', min: 0, max: 30, step: 1, start: 7 },
      { name: 'Updates that fail, out of 100,000', min: 0, max: 500, step: 1, start: 20 },
    ],
    math: ([fresh, option, clear, fail]) => {
      const old = 63.4 * (1 - option / 100) * (1 - clear / 100),
        left = 64 - old - fresh
      return [
        ['The old program after that', old.toFixed(1) + ' KB'],
        ['With the new part', (old + fresh).toFixed(1) + ' KB'],
        [left < 0 ? 'Too much' : 'Still free', Math.abs(left).toFixed(1) + ' KB'],
        ['Basements to visit', n0(30 * fail)],
      ]
    },
    say: ([fresh, option, clear, fail]) => {
      const left = 64 - 63.4 * (1 - option / 100) * (1 - clear / 100) - fresh
      return left < 0
        ? `It doesn’t fit yet. ${(-left).toFixed(1)} KB are missing, and I’d first look for the largest pieces, not for clever tricks.`
        : left < 1
          ? `It fits, with ${n0(left * 1000)} bytes to spare. That’s enough for this law, but not for the next one. ${fail > 100 ? `And ${n0(30 * fail)} visits are a much larger problem than the memory.` : 'I’d say that out loud now, and not in two years.'}`
          : `${left.toFixed(1)} KB are free. ${fail > 100 ? `Now I’d put all my time into the update itself: ${n0(30 * fail)} visits are too many.` : 'Now I can sleep, and somebody can still repair a mistake later.'}`
    },
    plan: wire(
      'Old program:0:0|Map of bytes:1:0|Small and slow:2:0|Measuring:2:1|New part:3:0|Starter:3:1',
      '0>1 who needs how much?|1>2 option for size|1>3 stays as it is|2>4 makes room|5>4 only complete updates',
      [4],
    ),
    steps: [
      [
        'Who needs the room?',
        'Before I change anything, I want a list of all functions with their sizes. The linker writes such a map if you ask it. I’d bet on three things: error messages as whole sentences that nobody can read in a basement, a library for numbers with a point, and small functions that have moved in with every caller, because back then “quick” was the goal.',
        2,
        1,
      ],
      [
        'Small where nobody’s in a hurry',
        'The measuring keeps its option for speed. The rest is compiled for size, and the linker leaves out what nobody calls. Error messages become numbers, and the sentences move to the technician’s tablet. Watts with a point become whole milliwatts, so the library can go. Together, I’d expect about 14%.',
        4,
        3,
      ],
      [
        'An update that can’t get stuck',
        'The update arrives in small pieces and is collected in the second memory. The old program goes on measuring all that time. Only when everything’s there and the signature is right does the small starter copy it over. If the power goes out in the middle, the starter simply begins again. First, 100 meters in our own building get it, then 10,000, and then the rest.',
        6,
        5,
      ],
    ],
    looks: [
      table(
        'Part,Today,After that/Measuring,9 KB,9 KB/Radio,28 KB,25.4 KB/Display,21.9 KB,19.4 KB/Error messages,3 KB,0.4 KB/Numbers with a point,1.5 KB,gone!!',
      ),
      code(
        '- float watts = volts * amps;\n- print("Sensor %d is not responding", n);\n+ int milliwatts = centivolts * centiamps / 10;\n+ print("E%d", 40 + n);',
        [2, 3],
      ),
      runs('Meter:old old old old - new|Second memory:- 1 2 all all all|Starter:- - - - copy -', []),
    ],
    twists: [
      {
        name: 'After nine days',
        ask: 'In our lab, one meter restarts every nine days. With the old compiler, it never did.',
        weak: 'Then the new compiler has a bug.',
        strong:
          'That’s possible, but it’s rare. More often, our own code relied on something that nobody ever promised, and the new compiler makes use of that. I’d look at the pile of function calls first: does it grow into the values? I’d fill the room with a pattern and look a day later how much of it is still there. If that’s not it, half of the files come from the old compiler and half from the new one, until a single file is left.',
        at: [2, 5],
        look: strip('values|A5|A5|A5|calls|calls', [1, 2, 3], 'fixed|never|never|never|used|used'),
      },
      {
        name: 'Three hundred bytes',
        ask: 'Everything’s done, and we’re still missing 300 bytes.',
        weak: 'Then somebody writes a part in machine code.',
        strong:
          'I’d look for repetition first. If the same six lines are in there three times, one function saves more than 300 bytes. Then I’d look at functions that juggle many values at once. If they don’t fit into the registers, each one costs extra words for putting it away and getting it back. Cut in two, such a function often gets smaller. Machine code would be my last choice, because four years from now, nobody will dare to touch it.',
        at: [1, 2],
        look: code(
          'store [sp+4], r3   // no cup free\nmul r3, r1, r2\nshow r3\nload r3, [sp+4]    // and back again',
          [0, 3],
        ),
      },
      {
        name: 'A new chip',
        ask: 'The factory has stopped making this chip. The next meters get a different one.',
        weak: 'Then we’ll write the program a second time.',
        strong:
          'The program stays the same. Only the last part of the compiler changes: other registers, other instructions. I’d worry about everything that we’ve written around the compiler, such as fixed addresses, the order of the bytes, and a few lines of machine code. That all moves into one small file for each chip. And from then on, each test runs on both of them.',
        at: [2, 3],
        look: table(
          'Part,Old chip,New chip/The program,the same,the same/Compiler: the front,the same,the same/Compiler: the end,16 registers,31 registers!!/Our small file,addresses,other addresses!!',
        ),
      },
    ],
    more: [
      [
        'Why is “quick” often larger?',
        'Because speed is bought with copies. A function moves in with each caller, and a loop does four rounds in one. That saves jumps and questions, but the same code is there several times. On a chip with 64 KB, that’s a luxury.',
      ],
      [
        'How do you make sure that the measuring is still quick enough?',
        'At 4,000 times a second, there are 250 microseconds for each value. I’d let the chip switch a pin on when it begins and off when it’s done, and watch that for a day. What counts is the longest time, and not the average.',
      ],
      [
        'What would you do differently in the next meter?',
        'Leave room for two complete programs. Then an update can fail, and the old one just goes on. A bit more memory costs a few cents for each meter. A visit costs more than the meter itself.',
      ],
    ],
    sheet: cheat(
      'When it doesn’t fit',
      'Map: Who needs how much?|Quick part: Leave it alone|The rest: Compile it for size|Texts: Numbers instead of sentences|Update: Complete and signed, then copy|Roll out: 100, then 10,000, then all|Next time: Room for two',
    ),
    model: sim(
      'housecall',
      {},
      'The chip is nearly full. Get the program down to 31 words, no matter how many beats it takes.',
      'words<=31',
    ),
  },
  {
    title: 'Standing still at eight',
    brief:
      'We sell tickets for concerts. When a big sale opens at eight, everything stands still for two seconds, again and again. The processors aren’t even busy. And after each release, the first five minutes are slow, too. It’s written in Java. What’s going on there?',
    aim: 'Do you know what a program does besides its own work? And do you look before you turn the knobs?',
    asks: [
      [
        'What’s in the log during these two seconds?',
        '“Pause, full collection, 1.8 s.” We thought that was normal.',
        'So somebody’s cleaning up, and everybody else has to stand still. Now the question is why there’s so much to clean at once.',
      ],
      [
        'What does one click leave behind?',
        'About 2 MB. We load the whole seating plan for each click.',
        '3,000 clicks a second make 6 GB of garbage a second. Nearly all of it is useless a moment later. That’s what the nursery is for, if it’s large enough.',
      ],
      [
        'How much memory is there, and how much is really needed?',
        '32 GB. After cleaning up, 11 GB are left.',
        'So there’s room. 11 GB is a lot, though. I’d like to know what that is. Perhaps something that never forgets anything.',
      ],
      [
        'What does “slow after a release” mean?',
        'A page takes 900 milliseconds instead of 80. After five minutes, it’s fine.',
        'In the beginning, the program is read out step by step, and only the busy parts get compiled. So a fresh server shouldn’t get its full share of visitors right away.',
      ],
    ],
    dials: [
      { name: 'Clicks a second', min: 10, max: 10000, step: 10, start: 3000 },
      { name: 'KB that each one leaves behind', min: 10, max: 5000, step: 10, start: 2000 },
      { name: 'GB for the nursery', min: 1, max: 20, step: 1, start: 2 },
      { name: 'GB that stay', min: 1, max: 20, step: 1, start: 11 },
    ],
    math: ([clicks, kb, nursery, stay]) => {
      const each = (clicks * kb) / 1e6
      return [
        ['Garbage in a second', room(each * 1e9)],
        ['The nursery is full after', time(nursery / each)],
        ['Clicks in progress at that moment', n0(Math.min(clicks * 0.4, (nursery * 1e6) / kb))],
        ['A full cleaning, at 6 GB a second', time(stay / 6)],
      ]
    },
    say: ([clicks, kb, nursery, stay]) => {
      const full = (nursery * 1e6) / (clicks * kb)
      return full < 0.4
        ? 'If a click takes 0.4 seconds, the nursery is full before a single one is finished. So all of it is still in use, moves in with the old things, and dies there. That’s how the big pauses begin.'
        : full < 4
          ? `The nursery lasts for ${time(full)}. Most clicks are finished by then. Some still move out, and at some point, the ${n0(stay)} GB have to be cleaned.`
          : `${time(full)} between two small cleanings. By then, nearly everything is dead, and what’s dead costs nothing. The big pause hardly ever comes.`
    },
    plan: wire(
      'Buyers:0:0|Shop:1:0|Nursery:2:0|Old things:3:0|Shared seating plan:2:1|New server:1:1',
      '0>1 3,000 clicks a second|1>2 what a click leaves|2>3 whoever survives|1>4 read by everybody|5>1 warmed up first',
      [2],
    ),
    steps: [
      [
        'Who survives, and why?',
        'With 6 GB of garbage a second and 2 GB for the nursery, it’s full three times a second. Under load, a click takes about 400 milliseconds. So when the cleaning comes, most of it is still in use, and it moves in with the old things. A moment later, it’s dead. The old part fills up with that, and then everybody has to stop. The first thing to try is one setting: a much larger nursery.',
        4,
        3,
      ],
      [
        'Leave less behind',
        'The seating plan is the same for all 3,000 clicks. So it’s loaded once, and everybody reads the same one. A click only gets the list of free seats. That’s 40 KB instead of 2 MB. No setting in the world brings as much as that. I’d also look at the 11 GB: if that’s a cache, it needs a limit and a rule for who has to go.',
        5,
        4,
      ],
      [
        'Warm up before the doors open',
        'A new server first gets a few thousand recorded clicks, with nobody waiting at the other end. During that time, the busy parts get compiled. Then it gets 5% of the real visitors, and a minute later its full share. For a big sale, all servers start an hour early, and that day, nobody releases anything.',
        6,
        5,
      ],
    ],
    looks: [
      term(
        'log at eight',
        '20:00:01 small cleaning, 2 GB, 40 ms\n20:00:01 small cleaning, 2 GB, 60 ms\n20:00:02 small cleaning, 2 GB, 95 ms\n! 20:00:03 full cleaning, 1.8 s\n20:00:05 small cleaning, 2 GB, 40 ms',
        [3],
      ),
      code(
        '// before: 2 MB for each click\nPlan plan = loadPlan(hall);\n\n// after: once, and then everybody reads it\nPlan plan = plans.get(hall);\nint[] free = freeSeats(show);',
        [4],
      ),
      columns('Start:900|1 min:410|3 min:140|5 min:80', 'ms', 'for one page, on a fresh server'),
    ],
    twists: [
      {
        name: 'A cleaner without pauses',
        ask: 'There are cleaners that work while the program’s running. Why don’t we just switch one on?',
        weak: 'Good idea, let’s do that.',
        strong:
          'I’d try it, because it’s only a setting. But it isn’t free. It needs processor time all day long and more room, since new garbage arrives while it’s cleaning. With 6 GB a second, it could lose that race, and then everybody waits after all. So I’d make less garbage first. Then I’d run both with recorded clicks and compare the slowest one in a hundred.',
        at: [2, 3],
        look: table(
          'Cleaner,Longest pause,What it costs/All stop,1.8 s!!,little work/While running,under 1 ms,processor time and room/Less garbage,shorter with both,a day of work',
        ),
      },
      {
        name: 'It never comes back down',
        ask: 'After each cleaning, a bit more is left: 11 GB, 12 GB, 13 GB. After two days, it’s full.',
        weak: 'Then we restart it every night.',
        strong:
          'Something’s holding on to things that nobody needs anymore. A restart is okay for tonight, and I’d call it what it is: a bandage. Then I’d take two pictures of the memory, an hour apart. What’s grown? And who’s holding the string? Often, it’s a list of everybody who wants to be told about something, and nobody’s ever taken off it.',
        at: [3],
        look: columns('Mon:11|Tue:19|Wed:30', 'GB', 'left after cleaning, of 32 GB'),
      },
      {
        name: 'Slow at noon',
        ask: 'Today, it was quick all morning. At noon, the prices took ten times as long for a minute. Then it was fine again.',
        weak: 'That must have been the network.',
        strong:
          'What was new at noon? I’d guess a new kind of ticket, a voucher for example. The compiler had only ever seen two kinds and had bet on that. If the bet is lost, the program goes back to the slow way, watches for a while, and is compiled again. There’s an option that writes this into the log, so we can check. If it hurts, all kinds should turn up while we’re warming up.',
        at: [1, 5],
        look: runs('Tickets:a b a b a v v a|Program:fast fast fast fast fast slow slow fast', [5]),
      },
    ],
    more: [
      [
        'Would it help to write it in another language?',
        'In Rust, nobody cleans up, so there are no pauses like that. But 2 MB for each click would be slow there, too. I wouldn’t write a shop again because of a seating plan. A day of looking at what each click leaves behind brings more.',
      ],
      [
        'Which number would you put on the wall?',
        'How long the slowest one in a hundred buyers waits, and below it, the pauses, on the same time line. If the two go up at the same moment, nobody has to guess. An average of 90 milliseconds would have hidden all of this.',
      ],
      [
        'How do you practice for eight o’clock?',
        'With the clicks from the last big sale. We record them, without names, and play them back at double speed on a copy. If it holds, we know something. If it doesn’t, it’s Tuesday morning and not Friday at eight.',
      ],
    ],
    sheet: cheat(
      'When everybody has to wait',
      'Look: What’s in the log?|Nursery: Large enough to outlive a click|Garbage: The best is none|Old things: Limits for every cache|Growing: Who’s holding the string?|Fresh server: Warm up, then 5%|Bets: Show it all kinds early',
    ),
    model: sim(
      'nurserysize',
      {},
      'Nobody may ever wait longer than 65 beats. All the cleaning together may take up to 700.',
      'longest<=65 beats<=700 young=80',
    ),
  },
  {
    title: 'Nine percent for free',
    brief:
      'Our bank runs on nine million lines of C++. With a new compiler, the programs need 9% less processor time. That would save us about 400 servers. But in the test, one person’s interest is off by a single cent, out of two million customers. What do you do?',
    aim: 'Do you blame the compiler or your own code, and how do you find out which it is? And how do you bring something like that into the world?',
    asks: [
      [
        'Does the cent come back each time?',
        'Yes. The same customer, the same cent, every time.',
        'That’s a gift. It’s not chance, so I can cut away everything that has nothing to do with it.',
      ],
      [
        'Is it there without optimization, too?',
        'No. Only with the options that we use for real.',
        'So an improvement is involved. It could be wrong. Or it’s allowed, and our code relies on something that nobody promised. The second one is far more common.',
      ],
      [
        'How long does it take to compile everything?',
        '90 minutes, on 40 machines.',
        'Then I can’t try a thousand things with the whole program. I need a way to swap single files between the old and the new compiler.',
      ],
      [
        'Who has to sign in the end?',
        'The auditors. They want to be sure that what’s running is what was tested.',
        'So the same text has to give the same bytes each time. That helps us, too: what’s still the same doesn’t have to be tested again.',
      ],
    ],
    dials: [
      { name: 'Files', min: 10, max: 100000, step: 10, start: 24000 },
      { name: 'Minutes for one attempt', min: 1, max: 120, step: 1, start: 12 },
      { name: 'Servers today', min: 10, max: 20000, step: 10, start: 4400 },
      { name: 'Less processor time, in %', min: 1, max: 30, step: 1, start: 9 },
    ],
    math: ([files, minutes, servers, less]) => {
      const rounds = Math.ceil(Math.log2(files))
      return [
        ['One file after the other', time(files * minutes * 60)],
        ['Rounds, if you halve each time', n0(rounds)],
        ['Halving takes', time(rounds * minutes * 60)],
        ['Servers saved', n0((servers * less) / 100)],
      ]
    },
    say: ([files, minutes, servers, less]) => {
      const rounds = Math.ceil(Math.log2(files)),
        saved = (servers * less) / 100
      return saved < 20
        ? `${n0(saved)} servers wouldn’t be a reason to touch nine million lines. That the old compiler won’t be repaired forever still is one.`
        : `${n0(rounds)} rounds instead of ${n0(files)} attempts. ${rounds * minutes < 480 ? 'By this evening, we know which file it is.' : 'It takes a few days, and it can run by itself.'} For ${n0(saved)} servers, that’s time well spent.`
    },
    plan: wire(
      'Code:0:0|Old compiler:1:0|New compiler:1:1|Compare:2:0|Three lines:3:0|One server, then all:3:1',
      '0>1 the same text|0>2 the same text|1>3 two million customers|2>3 two million customers|3>4 make it smaller|3>5 once it’s quiet',
      [3],
    ),
    steps: [
      [
        'Two builds, one answer',
        'Everything gets built twice, and both programs calculate the same two million customers. One cent is different. Then I start mixing: half of the files from the new compiler, half from the old one. Is the cent still off? Then I know which half to look at. With 24,000 files, that takes 15 rounds, so about three hours. In the end, there’s one file, and then one function.',
        4,
        4,
      ],
      [
        'Make it small, then look',
        'A tool takes away lines as long as the difference is still there. Three are left, and one of them says `balance * rate + fee`. The new compiler does “times” and “plus” in one instruction and rounds once instead of twice. That’s allowed, and it’s even more exact. But for this one customer, the result sat right between two cents. The mistake is ours: money doesn’t belong in numbers with a point.',
        5,
        5,
      ],
      [
        'Out into the world, step by step',
        'We repair the calculation, with whole cents and a rule for rounding, and this customer becomes a test. Then one server with the new program calculates alongside the others, and nobody uses its results. After a quiet week, 5% of the servers get it, then 30%, then all. For a month, the old program stays ready. The auditors get a list with fingerprints, so they can check what’s really running.',
        6,
        6,
      ],
    ],
    looks: [
      columns('Start:24000|Round 4:1500|Round 8:94|Round 15:1', '', 'files that could be to blame'),
      code(
        'double due(double balance, double rate, double fee) {\n  return round(100 * (balance * rate + fee)) / 100;\n}',
        [1],
      ),
      table(
        'Week,New program on,Its results/1,one server,only compared/2,5% of them,count/3,30% of them,count/4,all of them,count',
      ),
    ],
    twists: [
      {
        name: 'This time, it isn’t us',
        ask: 'Two weeks later, there’s another difference. This time, your three lines are perfectly fine.',
        weak: 'Then we go back to the old compiler and wait.',
        strong:
          'That happens. With random programs, people have found hundreds of such mistakes in the best compilers. I’d report the three lines, because something that small gets repaired quickly. Until then, I’d switch off this one improvement for this one file, with a note and a date. And I’d search our own code for the same pattern. If it’s in one place, it may be in ten.',
        at: [2, 4],
        look: note(
          'Report',
          'Lines: three|Expected: 7 cents|With the option: 8 cents|Without it: 7 cents|Until then: off for fees.cpp',
        ),
      },
      {
        name: 'Ninety minutes for a comment',
        ask: 'Since the change, everything’s built again each time. Even if somebody only changes a comment.',
        weak: 'Then we buy quicker machines.',
        strong:
          'We’ve got a shelf with finished pieces, haven’t we? I’d guess that the label on them contains a date or the name of a folder. It should be a fingerprint of everything that goes in: the text, the options, and the version of the compiler. If the fingerprint is known, the piece comes from the shelf, even if a colleague made it. One thing must never be missing from it. Otherwise, you get an old piece, and nobody tells you.',
        at: [1, 2],
        look: table(
          'In the fingerprint?,Result/The text,yes/The options,yes/Version of the compiler,yes/Date and folder,no!!',
        ),
      },
      {
        name: 'Who made the compiler?',
        ask: 'An auditor asks how we know that nobody’s hidden something in the compiler itself.',
        weak: 'It comes from a well-known project.',
        strong:
          'We can’t see that by reading our own code. Ken Thompson showed that in 1984. What helps: two groups that don’t know each other build the compiler from the same text, and the bytes have to be the same. For that, dates and folder names have to stay out of it. For the calculation of interest, I’d go one step further and build it with a completely different compiler, too. Both have to agree on every cent.',
        at: [1, 2, 3],
        look: term(
          'two builds',
          '$ fingerprint ours/cc theirs/cc\n4b1e…90 ours/cc\n4b1e…90 theirs/cc\nthe same',
          [3],
        ),
      },
    ],
    more: [
      [
        'Would you do all this for 9%?',
        '400 servers are a good reason, but not the only one. In three years, nobody will repair the old version anymore. I’d rather change it every year in small steps than once in ten years with a big bang.',
      ],
      [
        'What would run by itself after that?',
        'Dice, every night. A program writes thousands of small calculations, and both compilers have to agree on them. If something turns up, it’s made smaller right away. In the morning, there are three lines in somebody’s inbox, or none.',
      ],
      [
        'What if you can’t find the reason?',
        'Then this one file stays with the old compiler for now, and that’s written down with a name and a date. I wouldn’t hide it, and I wouldn’t stop everything because of it. But I couldn’t sign for it either, as long as we don’t know if there’s a second cent.',
      ],
    ],
    sheet: cheat(
      'A new compiler',
      'Twice: The same text, both compilers|Different: Halve the files, then the lines|Reason: Usually our own code|Money: Whole cents|World: Alongside, 5%, 30%, all|Builds: Fingerprints, and no dates|At night: Let the dice look for more',
    ),
    model: sim(
      'dicehunt',
      {},
      'Find all three mistakes in the improvements, and use no more than 500 programs.',
      'found=3 rolled<=500',
    ),
  },
]

export const cases: Case[] = nice(all)
