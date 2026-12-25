import { money, n0, nice, per, type Case } from '../interview/model.ts'
import { cheat, mock, sim, term, wire } from '../read/model.ts'

const span = (s: number) =>
  s < 1
    ? Math.max(1, Math.round(s * 1000)) + ' ms'
    : s < 100
      ? (s < 10 ? s.toFixed(1).replace('.0', '') : n0(s)) + ' seconds'
      : s < 7200
        ? n0(s / 60) + ' minutes'
        : s < 172800
          ? n0(s / 3600) + ' hours'
          : s < 86400 * 700
            ? n0(s / 86400) + ' days'
            : n0(s / 31557600) + ' years'
const big = (n: number) =>
  n >= 1e12
    ? n0(n / 1e12) + ' trillion'
    : n >= 1e9
      ? (n / 1e9).toFixed(1).replace('.0', '') + ' billion'
      : n >= 1e6
        ? (n / 1e6).toFixed(1).replace('.0', '') + ' million'
        : n0(n)
// Never claim a round 100% or 0% that isn’t one
const part = (n: number) =>
  n >= 99.95 && n < 100 ? 'nearly 100%' : n > 0 && n < 0.05 ? 'nearly 0%' : per(n)
const many = (n: number, one: string, more = one + 's') =>
  n0(n) + ' ' + (Math.round(n) === 1 ? one : more)

// Fifteen design interviews, one for each unit. Every step adds parts to the plan and a new sketch.
const all: Case[] = [
  {
    title: 'One ferry, one summer',
    brief:
      'An island has a single car ferry. On the first of March at 8 am, all 9,000 car places for the summer go on sale. Last year, the page was gone at 8:01, and people drove to the harbor to shout. How do you get through this morning?',
    aim: 'Do you turn “a lot of people” into numbers before you buy anything?',
    asks: [
      [
        'How many people want a place at 8 o’clock?',
        'About 30,000. Half the island has cousins on the mainland.',
        'So two out of three will get nothing. No server changes that. What I can change is how fair it is, and how early they find out.',
      ],
      [
        'What did the page do in its last minute?',
        'It got slower and slower. People kept pressing reload.',
        'Every reload is one more question for a server that’s already drowning. The page has to give people a reason to keep their hands still.',
      ],
      [
        'How long does it take to book?',
        'Four minutes, because of the license plate and the length of the car.',
        'Now I can count how many are inside at once: people let in per minute, times four. That number decides everything else.',
      ],
      [
        'Does it have to be first come, first served?',
        'We always did it like that. Nobody ever asked.',
        'Then I’ll bring a second idea along. Who’s there before eight goes into a draw, and nobody has to be faster than their neighbor.',
      ],
    ],
    dials: [
      { name: 'People at eight', min: 2000, max: 100000, step: 1000, start: 30000 },
      { name: 'Pages each one opens a minute', min: 1, max: 12, step: 1, start: 6 },
      { name: 'Let in per minute', min: 100, max: 3000, step: 100, start: 800 },
    ],
    math: ([people, pages, door]) => [
      ['Requests a second, all at once', n0((people * pages) / 60)],
      ['Inside at the same time, with a door', n0(Math.min(people, door * 4))],
      ['Requests a second, with a door', n0((Math.min(people, door * 4) * pages) / 60)],
      ['The last one waits', span((people / door) * 60)],
    ],
    say: ([people, , door]) => {
      const wait = people / door
      return wait > 90
        ? `The servers are fine, but the last person waits for ${span(wait * 60)}. By then, the summer is long gone, so I’d show how many places are left next to the line.`
        : wait < 10
          ? `Everybody’s inside within ${span(wait * 60)}. That hardly slows anyone down, so the servers have to be able to carry nearly the whole crowd.`
          : `With a door, ${n0(Math.min(people, door * 4))} people are inside at once, and not ${n0(people)}. ${people > 9000 ? `After about ${n0(9000 / door)} minutes, all 9,000 places are taken, so I’d tell the rest of the line right then.` : `The last one waits for ${span(wait * 60)}, and there’s a place for everyone.`}`
    },
    plan: wire(
      'People:0:0|Waiting room:1:0|Booking page:2:0|Places left:3:0|Still picture of the page:0:1|Bank:2:1|Tickets by mail:3:1',
      '0>1 8:00|1>2 800 a minute|2>3 Held for 10 minutes|4>0 Before eight|2>5 Pay|3>6 Later, from a list',
      [1],
    ),
    steps: [
      [
        'A page that can’t fall over',
        'Until eight, everybody looks at the same still picture with a clock on it. It lives in a cache close to them, and our servers don’t even notice. At eight, the clock opens the way to the waiting room.',
        2,
        1,
      ],
      [
        'A door with a number',
        'The waiting room lets in 800 people a minute. That’s 3,200 inside at once, and I’ve rehearsed that with pretend visitors. Whoever chooses a place holds it for ten minutes, so nobody loses it while looking for a license plate.',
        4,
        3,
      ],
      [
        'Only the necessary, right now',
        'During the four minutes, only two things have to happen at once: hold the place, and pay. The ticket can be mailed an hour later. Everything that can wait goes on a list.',
        7,
        6,
      ],
    ],
    looks: [
      mock(
        'phone Ferry',
        'quiet March 1\nbig 07:52\np The sale starts at 8:00.\ntip You don’t have to reload. This page does it for you.',
      ),
      mock(
        'phone Ferry',
        'h You’re in line\nbar 61 | 3,200 people ahead of you\nrow About | 4 minutes\nrow Places left | 4,900\nquiet You can put your phone down',
      ),
      term(
        'rehearsal, February 20',
        'people inside   3,200\nrequests/s        320\nslowest 1%     410 ms\nbusiest server    61%\ndatabase          48%',
      ),
    ],
    twists: [
      {
        name: 'Everyone at 7:59',
        ask: 'Forty thousand people are already there one minute before eight. Who gets the first place?',
        weak: 'Whoever’s page loads first. That’s what first come, first served means.',
        strong:
          'I’d shuffle everyone who’s there before eight, and line up those who come later behind them. Otherwise, a fast connection wins, or a robot. I’d also write this on the page a week before, because fair only feels fair if you knew about it.',
        at: [1],
        look: mock(
          'phone Ferry',
          'h The draw is over\nbig 4,213\np That’s your place in line, out of 40,000.\nquiet Everybody who was here before 8:00 took part',
        ),
      },
      {
        name: 'The bank gets slow',
        ask: 'At 8:09, the bank needs 20 seconds for each payment instead of two.',
        weak: 'That’s the bank’s problem. We can’t do anything about it.',
        strong:
          'People stay inside longer now, so more of them pile up, with the same number coming in. I’d turn down the door, from 800 to 500 a minute, and hold the places longer. That’s one dial, and I’d have practiced turning it.',
        at: [1, 5],
        look: term(
          'harbor office, 8:09',
          'inside      3,200 -> 4,100\nbank        2 s -> 20 s\n\n$ door --per-minute 500\nok, from now on',
          [3],
        ),
      },
      {
        name: 'The robot buys July',
        ask: 'One address has booked 60 places within two minutes.',
        weak: 'We block that address.',
        strong:
          'Tomorrow it has a different one. Two places per person and a license plate on each ticket would make the places worthless for a reseller. I’d let these 60 run out, and put them back on sale at a time that I announce.',
        at: [2, 3],
        look: mock(
          'card',
          'quiet Rules for this summer\nrow Places per person | 2\nrow Ticket belongs to | the plate\nrow Give it back | until 48 hours before\nok 60 places are back at noon',
        ),
      },
    ],
    more: [
      [
        'Why not rent 50 servers for this one morning?',
        'I’d rent a few. But all of them ask the same table how many places are left, and that table doesn’t get faster. The door protects the one spot that I can’t multiply.',
      ],
      [
        'How do you know that 800 is the right number?',
        'From a rehearsal two weeks before. I send in pretend visitors who type slowly and change their minds, and turn it up until the slowest one percent waits too long. Then I go back a third.',
      ],
      [
        'What do the 21,000 people get who go home without a place?',
        'An honest word, early. When places run low, the line says so. And there’s a second list: whoever’s on it gets a mail when somebody cancels.',
      ],
    ],
    sheet: cheat(
      'A rush at eight o’clock',
      'Count: People a minute, times minutes inside|Protect: The one table that everybody asks|Door: Lets in what you’ve rehearsed|Fair: Shuffle the early ones, say so before|Later: Tickets, mails, receipts',
    ),
    model: sim(
      'saleplan',
      {},
      'Now you only have 8 servers. Sell all 5,000 tickets within 15 minutes, and stay under both marks.',
      'busy<=70 pay<=100 minutes<=15 servers<=8',
    ),
  },
  {
    title: 'Two minutes on television',
    brief:
      'Six people sew rain jackets and sell them online, about three an hour. On Thursday at 8:17 pm, a TV show with four million viewers will talk about them for two minutes. They have two days. What do you do?',
    aim: 'Do you see that new servers come too late for a wave of one minute?',
    asks: [
      [
        'What does the shop run on now?',
        'One small server. It also makes the pictures smaller and sends the mails.',
        'That’s three jobs in one place. On Thursday, it should do nothing but sell. The other two can move out first.',
      ],
      [
        'Do you know the exact minute?',
        'They told us 8:17, give or take five minutes.',
        'Good, then nothing has to react by itself. I can have the servers awake by 7:30. That’s a luxury that most waves don’t give you.',
      ],
      [
        'How many jackets do you have?',
        'Four hundred. We could sew 200 a week after that.',
        'So most people can’t buy one that evening, no matter what I build. The page needs a way to order now and get it in May.',
      ],
      [
        'What happens to somebody’s cart if a server stops?',
        'The cart is in the server’s memory, I think.',
        'With five servers, that would be a cart that comes and goes. It has to move to a shared store before I add a second one.',
      ],
    ],
    dials: [
      { name: 'Viewers, in millions', min: 0.5, max: 10, step: 0.5, start: 4 },
      { name: 'Of 1,000, reach for the phone', min: 1, max: 50, step: 1, start: 10 },
      { name: 'Within how many seconds', min: 10, max: 600, step: 10, start: 60 },
    ],
    math: ([viewers, reach, within]) => {
      const people = viewers * 1000 * reach,
        rate = people / within
      return [
        ['Visitors', n0(people)],
        ['Per second', n0(rate)],
        ['Servers, at 100 a second and 60% busy', n0(Math.ceil(rate / 60))],
        ['Gone before new servers are up, after 3 minutes', per(Math.min(100, 18000 / within))],
      ]
    },
    say: ([viewers, reach, within]) => {
      const rate = (viewers * 1000 * reach) / within
      return within <= 180
        ? `${n0(rate)} visitors a second, and the wave is over before a new server has even started. I’d have ${many(Math.ceil(rate / 60), 'server')} running before the show begins.`
        : `The wave takes ${span(within)}, so new servers would still arrive in time for the end of it. I’d start most of the ${n0(Math.ceil(rate / 60))} early anyway. We know the date.`
    },
    plan: wire(
      'Viewers:0:0|Load balancer:1:0|Shop servers:2:0|Orders:3:0|Pictures, close by:0:1|Carts:2:1|List of mails:3:1',
      '0>1 667 a second|1>2 Shortest line|2>3 One order each|0>4 Never reach us|2>5 Shared|3>6 Later',
      [1, 2],
    ),
    steps: [
      [
        'Several, and all alike',
        'I put a load balancer in front, and several copies of the shop behind it. It hands each visitor to the copy with the shortest line, and asks every two seconds who’s still alive.',
        4,
        3,
      ],
      [
        'Nothing personal on a server',
        'Carts move into a shared store. From now on, any copy can serve anyone, and I can add or lose one in the middle of the show. Pictures come from a cache, so they never touch us.',
        6,
        5,
      ],
      [
        'Awake by half past seven',
        'Twelve copies start at 7:30 pm and get a few hundred pretend visitors to warm up. The rule for adding more stays on, as a second net. Mails go on a list, and one worker sends them through the night.',
        7,
        6,
      ],
    ],
    looks: [
      term(
        'who is there?',
        'shop-1   ok     14 in line\nshop-2   ok     11 in line\nshop-3   no answer, skipped\nshop-4   ok     12 in line',
        [2],
      ),
      mock(
        'phone Rain jacket',
        'pic Yellow, size M\nrow In your cart | 1\nmain Buy\nquiet Still there after a reload, on any server',
      ),
      mock(
        'card',
        'quiet Thursday\nrow 7:30 | 12 servers awake\nrow 7:45 | 300 pretend visitors\nrow *8:17 | on the air\nrow 9:30 | back to 2 servers',
      ),
    ],
    twists: [
      {
        name: 'Sold out in 40 seconds',
        ask: 'All 400 jackets are gone at 8:18, and 30,000 people are still looking.',
        weak: 'We show “sold out”. The servers did their job.',
        strong:
          'Then the most expensive two minutes of the year end with a dead end. Before the show, I’d switch on a second button: order now, delivery in May. It’s the same path through the shop, so it costs nothing to build.',
        at: [2, 3],
        look: mock(
          'phone Rain jacket',
          'h The first 400 are gone\np We’re sewing 200 a week. Yours could be ready in May.\nmain Order for May\nghost Tell me when there’s more',
        ),
      },
      {
        name: 'Ten minutes early',
        ask: 'The show goes faster than planned. The jackets come at 8:07.',
        weak: 'Then I hope the servers can start quickly.',
        strong:
          'They’ve been awake since 7:30, so nothing changes. That’s why I wouldn’t plan to the minute. Forty extra minutes for twelve small servers cost about as much as one coffee.',
        at: [2],
        look: term(
          'servers, 8:07 pm',
          'awake since 7:30      12\nbusy                  58%\nadded by the rule       0\ncost since 7:30     $1.80',
        ),
      },
      {
        name: 'One server coughs',
        ask: 'Shop-3 still answers “I’m fine”, but each page takes it nine seconds.',
        weak: 'The check is green, so it stays in.',
        strong:
          'The check asks the wrong question. I’d let it load a real product page, and count slow as broken. And with the shortest line instead of taking turns, a slow copy gets fewer visitors all by itself.',
        at: [1],
        look: term(
          'check, before and after',
          'GET /alive      200   3 ms\nGET /jacket/7   200   9.1 s\n\nshop-3 is out, 11 left',
          [1],
        ),
      },
    ],
    more: [
      [
        'Wouldn’t a program without servers do all this for you?',
        'Partly. The provider starts copies as they’re needed, and there’s no bill for quiet nights. But each new copy has a cold start, and there’s a limit for how many may start in a minute. I’d ask for that number before Thursday.',
      ],
      [
        'What’s the first thing that breaks if you’re wrong about the four million?',
        'The order table, because everybody writes into it. I can’t double that on a Thursday evening. So the shop has a waiting room that’s switched off, and I know where the switch is.',
      ],
      [
        'And on Friday?',
        'I go back to two servers. The shared carts and the list of mails stay, because they’re just as useful with three orders an hour.',
      ],
    ],
    sheet: cheat(
      'A wave with a date',
      'Early: Start before the wave, not during it|Alike: No carts or files on a server|Check: Load a real page, slow counts as broken|Later: Mails and pictures can wait|After: Turn it down again',
    ),
    model: sim(
      'staffing',
      {},
      'Write a rule for a normal day that never has too few servers, and pays for no more than 150 server hours.',
      'late<=0 hours<=150',
    ),
  },
  {
    title: 'Everybody looks at the sky',
    brief:
      'A weather app has 600,000 visits a minute when a storm comes, and 20,000 on a sunny day. A single forecast takes 200 milliseconds of hard math. The founders think they need thirty times as many servers for bad weather.',
    aim: 'Do you notice that all these people ask the same few questions?',
    asks: [
      [
        'How often does a forecast change?',
        'There’s a new one every ten minutes. In between, it’s the same.',
        'So for ten minutes, the answer for a place never changes. Two people in the same street don’t need two calculations.',
      ],
      [
        'How exact is a place?',
        'The app sends the exact position, with seven digits after the dot.',
        'That’s the width of a finger. With so many digits, no two people ever ask the same question. The weather itself comes in squares of about a mile.',
      ],
      [
        'What if somebody sees an old forecast?',
        'Ten minutes are fine for sun and rain. A storm warning has to be there at once.',
        'Then these are two different things, and they get two different clocks. The warning shouldn’t sit in the same box as the temperature.',
      ],
      [
        'What happens at the moment a new forecast arrives?',
        'We delete all the old ones, and the app gets slow for a minute or two.',
        'That’s when thousands of people find an empty shelf together. It’s a problem that you’ve built yourselves, so it’s also one that you can take apart again.',
      ],
    ],
    dials: [
      { name: 'Visits a minute', min: 10000, max: 2000000, step: 10000, start: 600000 },
      { name: 'Places people ask about', min: 500, max: 100000, step: 500, start: 20000 },
      { name: 'Keep a forecast, in minutes', min: 1, max: 60, step: 1, start: 10 },
    ],
    math: ([visits, places, keep]) => {
      const rate = visits / 60,
        sums = Math.min(rate, places / (keep * 60))
      return [
        ['Questions a second', n0(rate)],
        ['Calculations a second', sums < 10 ? sums.toFixed(1) : n0(sums)],
        ['Answered from the shelf', part(100 - (100 * sums) / rate)],
        ['Servers, at 25 calculations a second', n0(Math.ceil(sums / 25))],
      ]
    },
    say: ([visits, places, keep]) => {
      const rate = visits / 60,
        sums = Math.min(rate, places / (keep * 60))
      return keep > 15
        ? `Very cheap, and too old. After ${keep} minutes, people would still see the last forecast, although there’s a new one every ten.`
        : sums / rate > 0.2
          ? `The shelf only catches ${per(100 - (100 * sums) / rate)}. With so many places for so few visitors, I’d make the squares on the map larger.`
          : `${n0(rate)} people a second ask, but only ${n0(Math.max(1, sums))} times does somebody have to calculate. Twice as many visitors wouldn’t change that number, and that’s the nice part.`
    },
    plan: wire(
      'App:0:0|Edge server:1:0|Shared cache:2:0|Forecast math:3:0|Phone’s own shelf:0:1|Weather warnings:1:1|New forecast:3:1',
      '0>1 Square 4417|1>2 If it’s missing|2>3 One question each|0>4 One minute|5>1 At once|6>3 Every 10 minutes',
      [1, 2],
    ),
    steps: [
      [
        'A question that repeats',
        'I round the position to a square of one mile before it leaves the phone. Now a whole neighborhood asks for square 4417, and the answer can be used again. It also means that we never know where exactly somebody lives.',
        2,
        1,
      ],
      [
        'Shelves on the way',
        'The edge server close by keeps each square for a minute, and the shared cache behind it for ten. Only what’s missing in both reaches the math. If a thousand people miss the same square, one question goes through, and the others wait for its answer.',
        4,
        3,
      ],
      [
        'Fresh on two clocks',
        'New forecasts overwrite the old ones, square by square, instead of deleting them all. Warnings don’t wait for any clock. They’re pushed to the edge the second they’re out.',
        7,
        6,
      ],
    ],
    looks: [
      term(
        'the same street, twice',
        '# before\n/at/40.7306145,-73.9866022\n/at/40.7306171,-73.9866010\n\n# after\n/square/4417\n/square/4417',
        [5, 6],
      ),
      mock(
        'card',
        'quiet 1,000 questions for the weather\nbar 78 | Edge server\nbar 21 | Shared cache\nrow Calculated | 3\nok 2 servers instead of 400',
      ),
      mock(
        'phone Today',
        'alert Storm from 4 pm. Bring in what can fly.\nbig 61°\nquiet Forecast from 2:50 pm\nrow *Warning | 9 seconds old',
      ),
    ],
    twists: [
      {
        name: 'The cache restarts',
        ask: 'During the storm, the shared cache restarts, and it’s empty.',
        weak: 'It’ll fill up again by itself.',
        strong:
          'It would, if the math could survive until then. Behind an empty cache, 300 times as many questions arrive. The edge servers may show an old forecast for a while, and I’d fill the 500 busiest squares first, before anybody gets in.',
        at: [2, 3],
        look: term(
          'filling up, 4:12 pm',
          'squares loaded     500 of 20k\nfound on the shelf        64%\nold ones shown            31%\ncalculations/s     44, max 50',
        ),
      },
      {
        name: 'One square for a whole city',
        ask: 'A hurricane is heading for one city, and half the country looks at that one square.',
        weak: 'We add more cache servers.',
        strong:
          'One square lives on one machine, so nine new ones would stand next to it and watch. I’d put copies of that square on every machine, or better, straight into the edge servers. There, a single answer serves millions.',
        at: [1, 2],
        look: mock(
          'card',
          'quiet Cache servers, requests per second\nbar 96 | Server 3, square 4417\nbar 9 | Server 1\nbar 8 | Server 2\nok With copies: 38 each',
        ),
      },
      {
        name: 'The warning that was too old',
        ask: 'Someone was shown “no warnings” eight minutes after the alarm went out.',
        weak: 'We set all times to ten seconds.',
        strong:
          'That would throw away the whole benefit for something that happens twice a year. Warnings get a path of their own and aren’t kept on the phone. I’d also show how old each thing is, so that nobody has to trust it blindly.',
        at: [4, 5],
        look: mock(
          'card',
          'h How long may it live?\nrow Temperature | 10 minutes\nrow Map with clouds | 5 minutes\nrow Name of the town | 30 days\nrow *Warning | never kept',
        ),
      },
    ],
    more: [
      [
        'Why keep it in two places, and not just in one?',
        'The edge server saves the trip, and the shared cache saves the math. With only an edge, all 200 of them would ask for the same square. With only a shared cache, someone in Denver would wait for Virginia.',
      ],
      [
        'What do you do for somebody in a square that nobody ever asks for?',
        'They wait 200 milliseconds, and that’s fine. I’d just make sure that rare squares don’t push out the popular ones, for example when a search engine walks across the whole map.',
      ],
      [
        'How would you notice that the cache isn’t helping anymore?',
        'I’d watch the share that’s found on the shelf. If it drops from 99 to 98 percent, that sounds like nothing. For the math behind it, it’s twice the work.',
      ],
    ],
    sheet: cheat(
      'The same answer for everyone',
      'Round: Ask in a way that repeats|Clock: As long as it stays true, and no longer|Miss: One goes and asks, the others wait|Empty: Fill the popular ones before you open|Warnings: Never from a shelf',
    ),
    model: sim(
      'onion',
      {},
      'Set the four clocks so that nothing is older than 30 seconds, and at most 25 requests a second reach the database.',
      'oldest<=30 base<=25',
    ),
  },
  {
    title: 'The chat that forgets nothing',
    brief:
      'Families share one chat, some of them for ten years. There are 40 million new messages a day. The database is a single huge machine, and it will be full in five months. You can’t buy a bigger one. What now?',
    aim: 'Do you choose the cut by the questions that people ask?',
    asks: [
      [
        'What do people do when they open the app?',
        'They open one family and read the last 30 messages. Almost always.',
        'So a question is about one family, and about the newest. If each family’s messages stay together, a question only goes to one machine.',
      ],
      [
        'How often does anybody scroll back to 2017?',
        'Rarely. But when they do, it’s for a photo of someone who isn’t alive anymore.',
        'Then old messages may be slow, but they must never be gone. “Rarely used” and “not important” are two different things.',
      ],
      [
        'How large is the largest family?',
        'One has 140 members. It’s a village, really.',
        'That’s fine. The trouble starts when somebody uses it for a company with 50,000 people. I’d set a limit now, while nobody’s sad about it.',
      ],
      [
        'May the app be offline for a night while you move?',
        'It’s Christmas in every time zone at some point. Please don’t.',
        'So we move with the lights on. Old and new run side by side, and I compare them before I trust the new one.',
      ],
    ],
    dials: [
      { name: 'Messages a day, in millions', min: 1, max: 200, step: 1, start: 40 },
      { name: 'Bytes per message', min: 100, max: 2000, step: 50, start: 300 },
      { name: 'Years kept', min: 1, max: 15, step: 1, start: 10 },
    ],
    math: ([day, bytes, years]) => {
      const tb = (day * 1e6 * bytes * 365 * years) / 1e12
      return [
        ['New messages a second, at Christmas', n0((day * 1e6 * 5) / 86400)],
        ['All of them together', (tb < 10 ? tb.toFixed(1) : n0(tb)) + ' TB'],
        ['Machines, with 2 TB each', n0(Math.ceil(tb / 2))],
        ['Of that, older than a year', per(100 - 100 / years)],
      ]
    },
    say: ([day, bytes, years]) => {
      const tb = (day * 1e6 * bytes * 365 * years) / 1e12
      return tb < 2
        ? `${tb.toFixed(1)} TB still fit on one machine. I wouldn’t cut anything yet. I’d write the family’s number into every row, so that cutting is easy later.`
        : years > 3
          ? `${per(100 - 100 / years)} of it is older than a year, and hardly anyone looks at it. Before I plan for ${n0(Math.ceil(tb / 2))} fast machines, I’d send the old years to the cheap disks.`
          : `That’s ${n0(Math.ceil(tb / 2))} machines, all of them busy, because the messages are nearly all fresh. I’d start with twice as many slices as machines, so the next step is only moving slices.`
    },
    plan: wire(
      'App:0:0|Which slice?:1:0|Slices, first half:2:0|Slices, second half:2:1|Copies for reading:3:0|Attic, by year:3:1|Old database:1:1',
      '0>1 Family 88,120|1>2 Here|1>3 Or here|2>4 One second behind|3>5 After a year|6>1 Until all is moved',
      [1],
    ),
    steps: [
      [
        'Cut by family',
        'The family’s number decides the slice, and there are 256 slices from the first day. For now, they sit on four machines. When those get tight, I move slices, and not single messages.',
        4,
        3,
      ],
      [
        'New upstairs, old in the attic',
        'The last year stays on fast disks. Everything older goes to cheap ones, one drawer for each year. The app says “one moment” when somebody scrolls that far, and it takes two seconds.',
        6,
        5,
      ],
      [
        'Move while everybody lives there',
        'For two weeks, each new message is written to both places, and the old ones are copied over in small portions. Then I compare, read from the new place for one percent, and then for all.',
        7,
        6,
      ],
    ],
    looks: [
      term(
        'where does it live?',
        '$ slice --of family 88120\nslice 56, on machine 1\n\n$ slices --on 1\n64 slices, 1.1 TB, 38% busy',
      ),
      mock(
        'phone The Okafors',
        'quiet August 2017\nchip One moment, looking in the attic\npic At the lake\np You’ve got the same smile.\nquiet Loaded in 1.8 seconds',
      ),
      mock(
        'card',
        'h The move, day 9\ncheck *Write to both\ncheck *Copy the old rows\ncheck Compare everything\ncheck Read from the new\ncheck Turn off the old',
      ),
    ],
    twists: [
      {
        name: 'My message is gone',
        ask: 'Somebody writes a message, reloads, and it isn’t there. Ten seconds later, it is.',
        weak: 'That’s normal with copies. It’s called eventual consistency.',
        strong:
          'It’s normal, and it still feels like a bug. The copy is a second or more behind. For a minute after writing, I’d let that person read from the main machine. Everybody else won’t notice the difference.',
        at: [2, 4],
        look: term(
          'one person, 8:14 pm',
          '8:14:02  writes   main\n8:14:03  reads    copy   (old)\n\n# with the rule\n8:14:03  reads    main   (new)',
          [1],
        ),
      },
      {
        name: 'Find “lasagna”',
        ask: 'Product wants a search across all of somebody’s chats.',
        weak: 'We ask all 256 slices and put the answers together.',
        strong:
          'Someone in five families would need five slices, not 256, because I know their families. The words need an index next to each slice, with only that slice’s words in it. A search over everybody’s chats at once would be a different system, and I’d ask who needs it.',
        at: [1, 2, 3],
        look: mock(
          'phone Search',
          'field Search | lasagna\nrow The Okafors | 14\nrow Book club | 2\nquiet Asked 5 of 256 slices, 40 ms',
        ),
      },
      {
        name: 'Copied twice',
        ask: 'After the copy, the new place has 1,204 messages more than the old one.',
        weak: 'Better too many than too few.',
        strong:
          'Then somebody reads the same sentence twice and thinks we’re broken. These were written during the move, once live and once by the copy. Each message has a number, so writing it a second time should simply change nothing.',
        at: [2, 3, 6],
        look: term(
          'compare, slice 56',
          'old         8,114,020\nnew         8,115,224\ndouble          1,204\n\n# after writing by number\nnew         8,114,020',
          [2],
        ),
      },
    ],
    more: [
      [
        'Why not cut by date, so the old part is easy to move away?',
        'Because all of today’s writing would land on one machine, and the others would sleep. Inside a slice, I do keep them in order of time. That way I get both.',
      ],
      [
        'Would another kind of database solve this without cutting?',
        'Some cut by themselves, and that’s worth a look. I’d still have to tell it what to cut by. That’s the decision that’s hard to take back, whichever product it is.',
      ],
      [
        'What about photos?',
        'They were never in the database, I hope. They belong in a file storage, and a message just has the address of its photo.',
      ],
    ],
    sheet: cheat(
      'Cut before it’s full',
      'By what?: What almost every question has in it|Slices: Many small ones on a few machines|Old: Cheap, slow, and never gone|Move: Write to both, copy, compare, switch|Own words: Read them from the main machine',
    ),
    model: sim(
      'attic',
      {},
      'Pay at most $200 a month, answer 85% of questions quickly, and search in 6 ms.',
      'cost<=200 quick>=85 search<=6',
    ),
  },
  {
    title: 'January second, 6 am',
    brief:
      'Gyms use your app to sell places in their classes. On January 2, everybody wants to be a new person, and new classes open at 6 am. One chain has 900 of your 4,000 gyms. Last year, it got what it wanted, and all the others got error messages.',
    aim: 'Do you protect the small customers from the large one?',
    asks: [
      [
        'What exactly broke last January?',
        'The chain sent a mail to all of its members at 5:59.',
        'So it wasn’t the date, it was one customer. Next time it could be a Tuesday in May. I need a limit for each, not only more servers.',
      ],
      [
        'What does a small gym pay, and what does the chain pay?',
        'Forty dollars a month. The chain pays 30,000 in total.',
        'Per gym, that’s about the same. The chain is one contract, though, so I understand why nobody likes to tell them no.',
      ],
      [
        'How is the app built?',
        'It’s one program and one database. Fourteen people work on it.',
        'That’s fine for fourteen people. I wouldn’t cut it up because of one morning. I’d put more copies of it next to each other.',
      ],
      [
        'What was your cloud bill in January?',
        'Three times December’s. Nobody could say why.',
        'Then the bill gets labels, too. If I don’t know what costs money, I’ll save in the wrong place.',
      ],
    ],
    dials: [
      { name: 'Gyms', min: 1000, max: 20000, step: 100, start: 4000 },
      { name: 'Members per gym', min: 100, max: 3000, step: 100, start: 800 },
      { name: 'Of 100 members, book at six', min: 1, max: 30, step: 1, start: 5 },
    ],
    math: ([gyms, members, share]) => {
      const rate = (gyms * members * share) / 100 / 300
      return [
        ['Bookings in the first five minutes', n0(rate * 300)],
        ['Per second', n0(rate)],
        ['Of that, the large chain', per((100 * 900) / gyms)],
        ['Servers, at 50 bookings a second each', n0(Math.ceil(rate / 50))],
      ]
    },
    say: ([gyms, members, share]) => {
      const rate = (gyms * members * share) / 100 / 300,
        chain = 900 / gyms
      return chain > 0.4
        ? `The chain makes up ${per(chain * 100)} of everything. At that size, I’d give it a house of its own, and the other ${n0(gyms - 900)} gyms wouldn’t even notice its mornings.`
        : `${many(Math.ceil(rate / 50), 'server')} would do, if all gyms behaved alike. They don’t. If the chain comes with three times its share, it needs ${n0(Math.ceil((rate * chain * 3) / 50))} of them for itself.`
    },
    plan: wire(
      'Members:0:0|Front door:1:0|House A:2:0|House B:2:1|Chain’s own house:3:1|Reports:3:0|Limit for each gym:1:1',
      '0>1 Which gym is it?|1>2 Gyms 1 to 1,600|1>3 The rest|3>4 Moves out|2>5 At night|6>1 40 a second',
      [1],
    ),
    steps: [
      [
        'Several whole houses',
        'I run the complete app several times, each with its own database, and put about 1,600 gyms into each house. If one of them has a bad morning, the others don’t hear about it.',
        4,
        3,
      ],
      [
        'A room for the loud one',
        'The chain gets a house of its own. That’s not a punishment. It can grow as it likes, we know what it costs, and nobody’s next to it.',
        6,
        5,
      ],
      [
        'A limit that nobody notices',
        'Every gym may send 40 requests a second, which is ten times an ordinary morning. Above that, its own members wait a moment, and nobody else’s. The limit also catches a partner’s program that runs in circles.',
        7,
        6,
      ],
    ],
    looks: [
      term(
        'who lives where?',
        'house A   1,600 gyms   41%\nhouse B   1,500 gyms   39%\nhouse C     900 gyms   77%\n\nno neighbors in house C',
        [2],
      ),
      mock(
        'card',
        'quiet January 2, 6:01 am\nbar 77 | The chain’s house\nbar 41 | House A\nbar 39 | House B\nok 3,100 small gyms slept through it',
      ),
      mock(
        'card',
        'quiet What January costs\nrow Database | $4,100\nrow *Traffic, big pictures | $6,900\nrow Servers | $2,300\nrow Logs from 2023 | $1,800',
      ),
    ],
    twists: [
      {
        name: 'The bill of the pictures',
        ask: 'Half of the bill is for sending pictures of treadmills.',
        weak: 'We ask the provider for a discount.',
        strong:
          'First, I’d stop sending them so large. The app shows them as wide as a stamp, and sends them as wide as a poster. Smaller ones, kept close to the people, take away most of that line. After that, I’d ask for the discount.',
        at: [2, 3],
        look: term(
          'treadmill.jpg',
          'was      4,000 px   2,900 KB\nnow        640 px      48 KB\n\nper month\nwas      $6,900\nnow        $310',
          [1],
        ),
      },
      {
        name: 'Gyms in Tokyo',
        ask: 'In March, 300 gyms in Japan start. All your houses are in Virginia.',
        weak: 'We move everything to a place in the middle.',
        strong:
          'There is no middle between those two. But a gym in Osaka never needs data from Ohio. So I’d build house D in Tokyo and put the Japanese gyms in it. Cutting by gym pays off a second time.',
        at: [1, 3],
        look: mock(
          'card',
          'h From Osaka\nrow To Virginia | 160 ms\nrow *To Tokyo | 10 ms\nquiet A page asks four times in a row\nok 640 ms becomes 40 ms',
        ),
      },
      {
        name: 'Let’s have 30 services',
        ask: 'A new manager wants to cut the program into 30 services before next January.',
        weak: 'Yes, that’s how the large companies do it.',
        strong:
          'With fourteen people, that’s two services for each, and a network between things that used to be a simple call. Classes and payments could be cut apart one day, when two teams get in each other’s way. January needs more houses, not more pieces.',
        at: [2, 3],
        look: mock(
          'card',
          'quiet For one booking\nrow One program | 1 call, 3 ms\nrow 30 services | 9 calls, 70 ms\nrow People per service | 0.5\nquiet Who gets up at night for it?',
        ),
      },
    ],
    more: [
      [
        'Doesn’t a separate house for each group mean four times the work?',
        'It would, if somebody did it by hand. All houses are built by the same script, and get the same version, one after the other. That even helps me: house A finds out first if a release is bad.',
      ],
      [
        'How do you decide which gyms live together?',
        'I spread out the large ones, and mix gyms that are busy at different times. When a house gets too full, one gym moves, with the same steps as any other move.',
      ],
      [
        'What would you leave out if you only had two weeks?',
        'The houses. I’d build the limit for each gym first, because that takes days, not months. It doesn’t make January fast, but it makes it fair.',
      ],
    ],
    sheet: cheat(
      'One loud, 3,100 quiet',
      'Limit: One for each customer, high and firm|Houses: The whole app, several times|Loud: A house of its own|Bill: A label on everything that costs|Pieces: As many as you have teams',
    ),
    model: sim(
      'neighbors',
      {},
      'The loud one wants 1,500. Let all the neighbors sleep, and use at least 98% of the house.',
      'party>=1500 sleepless<=0 used>=98',
    ),
  },
  {
    title: 'A visit without a waiting room',
    brief:
      'A start-up of six lets people talk to a doctor by video. Doctors read files, write prescriptions, and send them to a pharmacy. There are 20,000 patients, and nobody has thought about attackers yet. You have 45 minutes. Where do you look?',
    aim: 'Do you go through the drawing in order, or do you name the first attack that comes to mind?',
    asks: [
      [
        'What would hurt most if it got out, or got changed?',
        'The files. And the prescriptions, I guess.',
        'These are two different fears. A file must not be read by the wrong person. A prescription must not be written by the wrong one. I’ll follow both through the drawing.',
      ],
      [
        'Who’d want that?',
        'Someone who wants pills. Or money.',
        'So one of them pretends to be a doctor, and the other locks the files and sends a bill. Spies from a foreign country can wait until next year.',
      ],
      [
        'How does a doctor sign in?',
        'With an email address and a password. Some of them share one with their assistant.',
        'That’s the widest door in the house. It opens every file and the prescription pad, and it can be copied by asking nicely.',
      ],
      [
        'What can one doctor see?',
        'All patients. It was easier that way.',
        'Then a single stolen password is worth 20,000 files. I can make that number a hundred times smaller without stopping a single thief.',
      ],
    ],
    dials: [
      { name: 'Patients', min: 1000, max: 200000, step: 1000, start: 20000 },
      { name: 'Files that one doctor can open', min: 50, max: 200000, step: 50, start: 20000 },
      { name: 'Chance of a stolen password a year, in percent', min: 1, max: 60, step: 1, start: 20 },
    ],
    math: ([patients, open, chance]) => {
      const lost = Math.min(patients, open),
        cost = lost * 150
      return [
        ['Files lost with one password', n0(lost)],
        ['That costs, at $150 a file', money(cost)],
        ['Expected for a year', money((cost * chance) / 100)],
        ['A fix that halves it may cost', money((cost * chance) / 200)],
      ]
    },
    say: ([patients, open, chance]) => {
      const lost = Math.min(patients, open)
      return lost >= patients
        ? `Every password opens everything. I’d spend the first week on that, because fewer files per doctor helps against all thieves, even the ones I haven’t thought of.`
        : chance > 30
          ? `A password gets stolen every ${n0(100 / chance)} years or so. I’d give each doctor a security key. For six thousand dollars, that chance goes nearly to zero.`
          : `One password costs ${n0(lost)} files, ${per((100 * lost) / patients)} of all. That’s bad for those people and survivable for the company. I’d look at the prescriptions next.`
    },
    plan: wire(
      'Patient:0:0|Program:1:0|Files:2:0|Doctor:0:1|Sign-in with a key:1:1|Prescriptions:2:1|Pharmacy:3:1|Diary, out of reach:3:0',
      '0>1 Only their own|1>2 Their patients|3>4 Key and code|4>1 Who is it?|1>5 Signed by a doctor|5>6 Can check the seal|2>7 Each look',
      [4, 5],
    ),
    steps: [
      [
        'Draw it, and mark the borders',
        'First, I draw who talks to whom. Wherever an arrow goes from people to our program, trust ends. That gives me three places to look at, and not a list of 400 attacks from the internet.',
        3,
        2,
      ],
      [
        'Six questions for each place',
        'Can somebody pretend, change, deny, read along, block, or climb? The doctors’ sign-in fails the first one, and the prescriptions fail the second. So doctors get a security key, and each prescription gets a seal that the pharmacy can check.',
        7,
        6,
      ],
      [
        'What if it happens anyway?',
        'Doctors only open files of people they have an appointment with. Every look goes into a diary that nobody here can change. If 300 files are opened at night, someone gets a call.',
        8,
        7,
      ],
    ],
    looks: [
      term(
        'six questions, one page',
        'place          fails\nsign-in        pretend, block\nprescriptions  change\nfiles          read along\nvideo          none so far',
        [1],
      ),
      mock(
        'phone Sign in',
        'h Good morning\nfield Name | dr.okoye\nmain Touch your key\nquiet The key checks the address of this page. You don’t have to.',
      ),
      mock(
        'card',
        'quiet Diary, Tuesday\nrow 09:02, own patient | open\nrow 09:20, own patient | open\nrow *11:48, not a patient | with reason\nok 0 looks without a reason',
      ),
    ],
    twists: [
      {
        name: 'It has to be out on Friday',
        ask: 'Investors come on Friday. You only get two of your ten measures.',
        weak: 'Then we do the two that are finished the fastest.',
        strong:
          'I’d take the two that remove the most damage for a day of work: keys for the doctors, and files only with an appointment. The rest goes on a list with a name and a date next to each point. A gap that’s written down is better than one that’s forgotten.',
        at: [2, 4],
        look: mock(
          'card',
          'quiet Damage per year, in thousands\nrow Today | $600\nrow *With keys | $60\nrow *And fewer files | $1\nquiet Eight more are on the list',
        ),
      },
      {
        name: 'An emergency at 3 am',
        ask: 'A doctor needs the file of someone who isn’t their patient. The rule says no.',
        weak: 'Rules are rules. They have to call support in the morning.',
        strong:
          'If safe means that a person gets hurt, I’ve built it wrong. The doctor can break the glass: write one sentence, and the file opens. The next morning, someone reads the sentence.',
        at: [1, 2, 7],
        look: mock(
          'phone Not your patient',
          'alert You don’t have an appointment with this person.\nfield Why do you need it? | Collapsed, on the phone now\nmain Open for one hour\nquiet This will be read tomorrow',
        ),
      },
      {
        name: 'The forged prescription',
        ask: 'A pharmacy calls. A prescription looks real, but the doctor never wrote it.',
        weak: 'We delete it and change the password.',
        strong:
          'I’d look in the diary for who sent it, with which key, and from where. If the seal is right, then someone has the doctor’s key. If it’s wrong, the pharmacy never checked it. These need two completely different repairs.',
        at: [5, 6],
        look: term(
          'who wrote it?',
          '$ check rx-88120\nseal      none\ncame by   fax, not from us\n\n# 3 pharmacies still take fax',
          [1],
        ),
      },
    ],
    more: [
      [
        'Why not let experts attack it, and fix what they find?',
        'I’d do that too, later. If I did it now, they’d find the shared password within an hour and send me a bill for it. The easy ones, I can find with a pen.',
      ],
      [
        'What do you leave alone on purpose?',
        'Somebody could film the screen during a visit. I can’t prevent that, and I’d say so. It’s on the list, with the words “we accept this” and a name behind it.',
      ],
      [
        'How often do you do this again?',
        'Whenever the drawing gets a new box or a new arrow. That’s ten minutes, because the rest is still there. Once a year, I’d go through the whole page.',
      ],
    ],
    sheet: cheat(
      'Look like a burglar, in order',
      'Fear: What must not be read, changed or stopped?|Draw: Boxes, arrows, and where trust ends|Ask: The same six questions for each box|Shrink: What does one stolen password open?|List: What’s left, with a name and a date',
    ),
    model: sim(
      'stride',
      {},
      'Find all seven gaps, with no more than 12 questions.',
      'gaps>=7 asked<=12',
    ),
  },
  {
    title: 'City hall, without the line',
    brief:
      'A city wants 400,000 residents to renew passports and pay taxes from home. Some are 17, some are 91. Some don’t own a smartphone. If the wrong person gets in, they can move somebody’s address, and with it their mail. How do people sign in?',
    aim: 'Do you think about the way back in as carefully as about the front door?',
    asks: [
      [
        'What’s the worst thing someone could do in another person’s name?',
        'Change the address. After that, new bank cards arrive at the wrong house.',
        'So paying a dog tax and moving an address need different locks. I don’t have to be strict everywhere, only at a few doors.',
      ],
      [
        'What do people have, all of them?',
        'An ID card. Most have a phone. About 30,000 have neither a smartphone nor email.',
        'That’s one in thirteen. If I only build it for phones, these people pay for my nice solution with a morning in line.',
      ],
      [
        'What happens today if someone forgets a password?',
        'They call, and tell us their birthday.',
        'Then a birthday is the password. It doesn’t matter how good the sign-in is, if this one sentence walks past it.',
      ],
      [
        'How often do they use it?',
        'Twice a year.',
        'So everyone will have forgotten everything. It has to work without remembering, or half the city will use the way back in as the normal door.',
      ],
    ],
    dials: [
      { name: 'Residents', min: 10000, max: 2000000, step: 10000, start: 400000 },
      { name: 'Of 1,000, locked out each month', min: 1, max: 50, step: 1, start: 20 },
      { name: 'Minutes for each call', min: 2, max: 30, step: 1, start: 8 },
    ],
    math: ([people, lost, minutes]) => {
      const calls = (people * lost) / 1000
      return [
        ['Calls a month', n0(calls)],
        ['Hours on the phone', n0((calls * minutes) / 60)],
        ['People at the help desk', n0(Math.ceil((calls * minutes) / 60 / 130))],
        ['Liars among them, if it’s 1 in 1,000', n0(Math.max(1, calls / 1000))],
      ]
    },
    say: ([people, lost, minutes]) => {
      const calls = (people * lost) / 1000,
        desk = Math.ceil((calls * minutes) / 60 / 130)
      return desk > 15
        ? `${n0(desk)} people would do nothing but let others back in. I’d rather prevent the calls. A passkey can’t be forgotten, and spare codes on paper work without us.`
        : minutes < 5
          ? `In ${minutes} minutes, nobody can check who’s calling. The desk would be cheap, and it would be the easiest way into any account in town.`
          : `${many(desk, 'person', 'people')} at the desk, and about ${many(Math.max(1, calls / 1000), 'liar')} a month among ${n0(calls)} honest callers. The rules have to be good enough for the one and kind enough for the others.`
    },
    plan: wire(
      'Resident:0:0|Sign-in:1:0|City services:2:0|Move an address:3:0|City hall counter:0:1|Way back in:1:1|Letter to the old address:3:1',
      '0>1 Passkey, or card and code|1>2 Good for an hour|2>3 Only with the ID card|0>4 With an ID|4>5 Seen in person|5>1 A new key|3>6 “Was that you?”',
      [1, 5],
    ),
    steps: [
      [
        'Nothing to remember',
        'On a phone or computer, people use a passkey: a look or a finger, and done. It can’t be typed into a fake page. For everyone else, there’s a card with 40 codes, handed out at the counter. It’s old-fashioned, and it works at 91.',
        3,
        2,
      ],
      [
        'Few doors, stronger locks',
        'Reading and paying work with the normal sign-in. If you want to move an address, you hold your ID card to the phone, or you come by. A letter then goes to the old address, so the real owner has a week to say no.',
        4,
        3,
      ],
      [
        'The way back in',
        'Lost everything? Then come to the counter with your ID, or call and get called back on the number we already have. Nobody at the desk may decide on their own because someone sounds desperate.',
        7,
        7,
      ],
    ],
    looks: [
      mock(
        'phone My city',
        'h Welcome\nmain Use my face or finger\nghost Use code 17 from my card\nquiet No password. There isn’t one.',
      ),
      mock(
        'phone Move',
        'h A new address\nrow From | 12 Elm Street\nrow To | 4 Harbor Road\nmain Hold your ID card here\nquiet A letter goes to Elm Street today',
      ),
      mock(
        'card',
        'quiet Rules for the help desk\ncheck *Call back on the known number\ncheck *Two people for a new key\ncheck Ask for the birthday\nquiet The birthday is on the internet',
      ),
    ],
    twists: [
      {
        name: 'Somebody is crying',
        ask: 'A caller has lost a phone and has a flight in three hours. The passport form is in the account.',
        weak: 'We make an exception. They sound honest.',
        strong:
          'So does every good liar, and they know that a flight works best. I’d send this person to the counter next to the station, or call back on the known number. The desk needs a fast way that’s also safe, so nobody has to be brave on the phone.',
        at: [4, 5],
        look: mock(
          'card',
          'h In a hurry\nrow Call back, known number | 5 min\nrow Counter at the station | 20 min\nrow *Only a good story | no\nquiet It’s the same for everybody',
        ),
      },
      {
        name: 'A nice mail from the city',
        ask: '9,000 residents get a mail with a page that looks exactly like yours.',
        weak: 'We warn everyone to check the address.',
        strong:
          'I’d warn them, and not count on it. Passkeys simply don’t work on the wrong page, so those people are safe. The ones with paper codes aren’t, and that’s why a code is never enough to move an address.',
        at: [0, 1],
        look: term(
          'the fake page, day 2',
          'people who opened it    1,212\nwith a passkey            940\n  got in with those         0\nwith a paper code         272\n  got in with those        31',
          [2],
        ),
      },
      {
        name: 'Four million tries',
        ask: 'Overnight, someone tries passwords from an old leak, from 60,000 addresses.',
        weak: 'We lock every account after three wrong tries.',
        strong:
          'Then one robot locks out the whole city by breakfast. There are no passwords here to try, so I’d mostly watch. For the codes on paper, I’d slow down each account a little more after each miss, and tell the person.',
        at: [1],
        look: term(
          'sign-in, last night',
          'tries             4,012,330\nfrom                 60,214\nlocked out                0\ngot in                    0',
        ),
      },
    ],
    more: [
      [
        'Couldn’t people simply sign in with their Google account?',
        'As a choice, yes, and many would like it. But then a company decides who can reach city hall. If it closes an account, somebody can’t renew a passport. There has to be a way of our own.',
      ],
      [
        'How long does somebody stay signed in?',
        'An hour, and an address always needs a fresh check. In the library, someone else sits down at the same computer two minutes later.',
      ],
      [
        'How do you store the codes from the cards?',
        'Like passwords: salted and slowly scrambled, never as they are. If the list gets out, it’s useless. And each code works once.',
      ],
    ],
    sheet: cheat(
      'A door for everyone',
      'Front: Nothing to remember, nothing to type into a fake|Special: A second check for what can’t be undone|Back: The same care as in front|Kind: A way for people without a phone|Tell: “Was that you?”, on a second path',
    ),
    model: sim(
      'recovery',
      {},
      'Let in no more than one thief a month, and keep the average wait at half an hour or less.',
      'fakes<=1 mean<=0.5',
    ),
  },
  {
    title: 'The C that became an A',
    brief:
      'At a university, 1,200 teachers enter grades. In June, a student found out that a C from January had turned into an A, and told the office. Nobody can say who did it, when, or how many others there are. What do you change?',
    aim: 'Do you ask who may do what, and what stays behind afterward?',
    asks: [
      [
        'Who can change a grade?',
        'Every teacher. For every course, I think. The system never asked.',
        'So 1,200 people can change grades of 30,000. Each of them needs about four courses. All the rest is an accident waiting for a date.',
      ],
      [
        'When does a grade have to change?',
        'In the two weeks after the exam. Later, only if there was a mistake.',
        'That’s a gift. After two weeks, the grades can close like an envelope. Whoever wants to open it needs a second person.',
      ],
      [
        'Is there anything that shows old values?',
        'The database has the current grade. There’s a backup every night, for 30 days.',
        'January is gone, then. I can’t find the others that way. But all grades were also printed for the students in February, so I’d compare.',
      ],
      [
        'How does the page know which grades to show me?',
        'Your number is in the address. I’m 40117.',
        'I’d try 40118. If that shows somebody else’s grades, we have a second problem, and it’s been there for years.',
      ],
    ],
    dials: [
      { name: 'People who can change grades', min: 5, max: 3000, step: 5, start: 1200 },
      { name: 'Courses that each can change', min: 1, max: 3000, step: 1, start: 3000 },
      { name: 'Of 100 people, fall for a mail each year', min: 1, max: 20, step: 1, start: 3 },
    ],
    math: ([people, courses, fall]) => [
      ['Accounts lost in a year', ((people * fall) / 100).toFixed(1).replace('.0', '')],
      ['Chance that it’s at least one', part(100 * (1 - (1 - fall / 100) ** people))],
      ['Grades that one account can change', n0(courses * 40)],
      ['Share of all grades', part((100 * courses) / 3000)],
    ],
    say: ([people, courses, fall]) =>
      courses > 100
        ? `One lost account is enough for ${n0(courses * 40)} grades. I can’t make ${n0(people)} people perfect, but I can make each account boring. Four courses each, and nothing else.`
        : people * fall < 100
          ? `Few people with few rights. It’s hardly worth attacking anymore. Now I’d make sure that someone notices if it happens anyway.`
          : `About ${n0((people * fall) / 100)} accounts will be lost this year, whatever I do. With ${many(courses, 'course')} each, that’s ${n0(courses * 40)} grades per account, and the diary tells me which ones.`,
    plan: wire(
      'Teacher:0:0|May they?:1:0|Grades:2:0|Diary:3:0|Student:0:1|Own grades only:1:1|Second person:2:1|Seal, kept elsewhere:3:1',
      '0>1 Change course 212|1>2 Own course, open|2>3 Old, new, who, when|4>5 Number 40117|5>2 Is it yours?|6>2 After two weeks|3>7 Every night',
      [1, 3],
    ),
    steps: [
      [
        'Ask at every single change',
        'Before a grade changes, the program asks three things. Is this person signed in? Do they teach this course? Is it still open? The answer comes from the course list, so nobody has to hand out rights by hand each semester.',
        3,
        2,
      ],
      [
        'A diary that nobody can rewrite',
        'Every change leaves a line: old grade, new grade, who, when, and why. Lines can only be added. Each night, a seal over the whole diary goes to the state archive, so even our own administrators couldn’t change it quietly.',
        4,
        3,
      ],
      [
        'Closed after two weeks',
        'After that, a change needs a second person from the office, who didn’t ask for it. Students get a message about each change. They’re the best alarm we have, because nobody knows their grades better.',
        8,
        7,
      ],
    ],
    looks: [
      term(
        'may they?',
        '$ change 40117 course-212 A\nsigned in      yes, r.haas\nteaches 212    no\n\n! refused, and written down',
        [2],
      ),
      mock(
        'card',
        'quiet Diary, course 212\nrow Jan 28, 40117 | C, by t.lind\nrow *May 30, 40117 | C to A, by r.haas\nrow May 30, 23:41 | from outside\nquiet Seal of May 30: matches',
      ),
      mock(
        'phone University',
        'tip Your grade in Statistics was changed.\nrow Before | C\nrow Now | A\nmain That’s right\nghost I don’t know why',
      ),
    ],
    twists: [
      {
        name: 'Count up',
        ask: 'You try number 40118 in the address, and you see somebody else’s grades.',
        weak: 'We use long random numbers, so nobody can count.',
        strong:
          'That makes it harder to find them, but anyone with the address would still get in. The page has to ask if these grades belong to the person who’s signed in. After that, I’d check the server’s logs for who has counted before me.',
        at: [4, 5],
        look: term(
          'grades, with the check',
          'me = 40117\n\nGET /grades/40117    200\nGET /grades/40118    404\nGET /grades/40119    404',
          [3],
        ),
      },
      {
        name: 'The administrator did it',
        ask: 'It turns out that someone from your own IT team changed the grade directly in the database.',
        weak: 'We fire them. Problem solved.',
        strong:
          'The next one will have the same key. People who run the database shouldn’t be able to change grades alone, so I’d make that access short, with a reason and a second person. The seal at the archive shows if somebody went around it.',
        at: [2, 3, 7],
        look: mock(
          'card',
          'h Into the database\nrow Who | l.frey\nrow Why | Repair an index\nrow Agreed by | m.osei\nrow *Ends in | 55 minutes',
        ),
      },
      {
        name: 'The teacher is on vacation',
        ask: 'A teacher asks a colleague to enter 80 grades, and sends along the password.',
        weak: 'We remind everybody that this isn’t allowed.',
        strong:
          'They’ll do it again, because it’s the only way that works. I’d build the button that’s missing: lend this course to a colleague until Friday. Then the diary shows the right name, and no password travels by mail.',
        at: [0, 1],
        look: mock(
          'phone Course 212',
          'h Lend this course\nfield To | r.haas\nfield Until | Friday\nmain Lend it\nquiet Grades only, no exams',
        ),
      },
    ],
    more: [
      [
        'Isn’t a role “teacher” enough?',
        'It says what kind of thing somebody may do. It doesn’t say for whom. A teacher may change grades, but only of their own courses, and only while they’re open. The last two parts need more than a role.',
      ],
      [
        'How would you find the other changed grades from January?',
        'I’d compare the printed lists from February with today, line by line. What’s different and has no paper goes to the teacher. It’s two days of dull work, and there’s no trick that replaces it.',
      ],
      [
        'Who may read the diary?',
        'Two people who can’t change grades. And reading it leaves a line in it, too.',
      ],
    ],
    sheet: cheat(
      'Who may do what, to whom, until when',
      'Ask: At each change, on the server|Few: Your own courses, for two weeks|Diary: Add only, sealed somewhere else|Two: Late changes need a second person|Tell: The person it’s about hears of it',
    ),
    model: sim(
      'roles',
      {},
      'Lock nobody out, leave at most five rights that aren’t needed, and get by with 60 entries.',
      'missing<=0 extra<=5 work<=60',
    ),
  },
  {
    title: 'The camera above the crib',
    brief:
      'A company has sold 200,000 baby cameras. On the bottom of each one is the same password: “admin”. Last night, a stranger said hello to a child through one of them. It’s in the news. You start today.',
    aim: 'Do you separate what helps tonight from what keeps it from happening again?',
    asks: [
      [
        'Can anyone on the internet reach the cameras?',
        'Yes. Otherwise parents couldn’t look from the restaurant.',
        'That can work differently. The camera could call us, and the phone could call us, and nobody would have to call the camera.',
      ],
      [
        'Can you change something on the cameras from here?',
        'About one in ten looks for updates by itself. For the others, people have to press a button.',
        'So whatever I finish tonight only reaches 20,000 homes. For the rest, I need the owners, and I need words that they understand.',
      ],
      [
        'How does a camera know that an update comes from you?',
        'It downloads whatever is at our address.',
        'If I use that tonight, I should add a seal right away. Otherwise the next stranger ships an update of their own, to all 200,000 at once.',
      ],
      [
        'Where are the videos?',
        'On our servers. They’re encrypted. The key is in the settings, next to the address of the server.',
        'That’s a safe with the key in the lock. It’s not tonight’s fire, but it’s on this week’s list.',
      ],
    ],
    dials: [
      { name: 'Cameras', min: 1000, max: 1000000, step: 1000, start: 200000 },
      { name: 'Of 100, still have the first password', min: 0, max: 100, step: 1, start: 60 },
      { name: 'Of 100, update by themselves', min: 0, max: 100, step: 1, start: 10 },
    ],
    math: ([cameras, first, auto]) => {
      const open = (cameras * first) / 100
      return [
        ['Open to anyone right now', n0(open)],
        ['Closed by an update tonight', n0((open * auto) / 100)],
        ['Still open tomorrow', n0(open * (1 - auto / 100))],
        ['A robot finds them all within', 'about an hour'],
      ]
    },
    say: ([cameras, first, auto]) => {
      const left = (cameras * first * (100 - auto)) / 10000
      return first === 0
        ? `Nobody has the first password anymore, so this door is shut. That’s how it should have left the factory.`
        : auto >= 90
          ? `Nearly all of them repair themselves overnight. That’s worth more than any single fix, because the next gap will come.`
          : `Tomorrow, ${n0(left)} cameras will still be open. I’d block them on our side until their owners have chosen a password. A dark camera is bad. A stranger’s voice is worse.`
    },
    plan: wire(
      'Camera:0:1|Meeting point:1:0|Parent’s phone:0:0|Signed update:1:1|Videos:2:0|Vault for keys:3:0|Factory:2:1|Signing key, offline:3:1',
      '0>1 Calls us|2>1 Calls us, too|3>0 Seal checked|1>4 Sealed, one key each|5>4 Lends a key|6>3 Built twice|7>6 By two people',
      [0, 3],
    ),
    steps: [
      [
        'Tonight: shut the door',
        'We stop passing on connections to any camera with the first password. The app says why, and asks for a new one, right there. That takes away what the stranger used, and it doesn’t need a single update.',
        3,
        2,
      ],
      [
        'This week: a seal and a vault',
        'Every update gets a signature, and the camera refuses anything without one. The key for the videos moves out of the settings and into a vault that never hands it out. Each family’s videos get a small key of their own.',
        6,
        5,
      ],
      [
        'This quarter: a different factory',
        'No two cameras leave with the same password. The program is built on two machines, and has to come out the same. The key that signs updates lies in a safe, and it takes two people to use it.',
        8,
        7,
      ],
    ],
    looks: [
      mock(
        'phone Crib camera',
        'alert Your camera still has the password it was sold with. Strangers know it.\nfield New password | ••••••••••\nmain Protect it now\nquiet The picture comes back right after',
      ),
      term(
        'on the camera',
        'new version   4.2.0\nseal          ok, from us\ninstall       tonight, 3 am\n\nnew version   4.2.1\n! no seal, thrown away',
        [5],
      ),
      mock(
        'card',
        'quiet In every box, from May on\nrow Camera 0012843 | tulip-boat-41\nrow Camera 0012844 | lemon-gate-07\nok No two are the same',
      ),
    ],
    twists: [
      {
        name: 'The key is on the internet',
        ask: 'A colleague finds the key for the video storage in a public code folder. It’s been there since March.',
        weak: 'We delete the file.',
        strong:
          'Robots read such folders within minutes, so the key is burned. I’d make a second one, switch the servers over, and then cancel the old one, in that order. After that, I’d read the storage’s log since March, because I have to know who used it.',
        at: [4, 5],
        look: term(
          'the leaked key',
          'made       March 3\nleaked     March 9\ncanceled   today, 14:20\n\nused from  our servers\n!          2 other addresses',
          [5],
        ),
      },
      {
        name: 'A stranger’s library',
        ask: 'The part that shows the video comes from a hobby project. It has a serious gap, published this morning.',
        weak: 'We wait until they fix it.',
        strong:
          'First, I’d see if we even use the part with the gap. If we do, and it can be reached from outside, it goes out tonight, with the seal that we now have. I’d also send the project our fix. One person maintains it, for free.',
        at: [0, 3],
        look: mock(
          'card',
          'h Which first?\nrow *Video part, reachable | tonight\nrow Clock, sounds terrible | in June\nrow Printer code, not used | delete\nquiet Is it used? Is it reachable?',
        ),
      },
      {
        name: 'Cameras that never call',
        ask: 'After a month, 40,000 cameras still run the old version.',
        weak: 'We’ve informed everybody. That’s their choice.',
        strong:
          'Most of these people never read the mail. At our meeting point, an old camera gets no connection, only a page that explains the button. I’d also print on the next box until when we’ll send updates. A camera shouldn’t live longer than its repairs.',
        at: [0, 1],
        look: mock(
          'card',
          'quiet Versions, after one month\nbar 80 | 4.2 or newer\nbar 20 | Older, shown a help page\nrow Updates until | May 2033',
        ),
      },
    ],
    more: [
      [
        'Why not turn all cameras off tonight, to be safe?',
        'Because some parents use them for a child who’s ill. I’d only block the ones with the old password, and those come back within two minutes. If I couldn’t tell them apart, I’d think about it again.',
      ],
      [
        'Couldn’t you look at the videos yourselves?',
        'With one key in the settings, yes, and that’s the honest answer. The better design keeps each family’s key on their own phones. Then we store something that we can’t read, and nobody can force us to.',
      ],
      [
        'What do you write to the family?',
        'What happened, what we’ve done, and what they can do now. Without “a small number of users”, and without waiting until we know everything.',
      ],
    ],
    sheet: cheat(
      'Tonight, this week, this quarter',
      'Shut: Take away what was used|Seal: No update without a signature|Keys: In a vault, a small one for each family|Own: No two devices with the same password|Repair: By itself, and until a printed date',
    ),
    model: sim(
      'vault',
      {},
      'With 100 TB of videos, let no theft open everything, and change the key within ten minutes.',
      'open<=0 hours<=0.17 tb>=100',
    ),
  },
  {
    title: 'Twelve digits on a gift card',
    brief:
      'A chain sells gift cards with a 12-digit number. Anyone can type one into a web page and see how much is on it. Since November, customers have been complaining: they scratch their new card, and it’s empty. What’s going on, and what do you do?',
    aim: 'Do you count what an attack costs before you put up walls?',
    asks: [
      [
        'What does somebody need to spend a card?',
        'Just the number.',
        'Then the page that shows the balance is a guessing machine. It says for free whether a number is worth something.',
      ],
      [
        'How many questions does that page get?',
        'Forty a minute in summer. Now it’s 30,000 a minute, and nobody was alarmed, because the servers can take it.',
        'So the alarm watched the servers and not the customers. That’s 500 tries a second, and only a handful of them are people.',
      ],
      [
        'Where do they come from?',
        'From everywhere. No address asks more than twice.',
        'That rules out the simple limit per address. I have to count something that the robots can’t rent by the thousand.',
      ],
      [
        'Who’s most annoyed if we make it harder?',
        'Grandparents on December 24. They always check if it worked.',
        'That’s my second number, then. I won’t only count robots that we stop, but also the honest people who give up.',
      ],
    ],
    dials: [
      { name: 'Digits', min: 8, max: 20, step: 1, start: 12 },
      { name: 'Cards with money on them', min: 10000, max: 5000000, step: 10000, start: 500000 },
      { name: 'Tries per second', min: 1, max: 5000, step: 1, start: 500 },
    ],
    math: ([digits, cards, tries]) => {
      const once = 10 ** digits / cards,
        wait = once / tries
      return [
        ['One hit in', big(once) + ' tries'],
        ['That takes', span(wait)],
        ['Cards emptied a day', n0(Math.min(cards, 86400 / wait))],
        ['Damage a day, at $40', money(Math.min(cards, 86400 / wait) * 40)],
      ]
    },
    say: ([digits, cards, tries]) => {
      const day = Math.min(cards, (86400 * tries * cards) / 10 ** digits)
      return day < 0.1
        ? `At this rate, guessing isn’t worth the electricity. ${digits > 14 ? 'The longer number did that, without annoying anybody.' : 'The limit did that. I’d still make the next cards longer.'}`
        : day > 1000
          ? `${n0(day)} cards a day. With ${digits} digits, the number isn’t a secret, it’s a raffle ticket. I’d switch off the page right now and think afterward.`
          : `About ${many(Math.max(1, day), 'card')} a day. Four more digits would make that 10,000 times rarer, but the cards in people’s drawers are already printed. So the limit has to help them.`
    },
    plan: wire(
      'Visitor:0:0|Gate:1:0|Balance page:2:0|Cards:3:0|Robot:0:1|Watcher:2:1|Code under the foil:3:1',
      '0>1 One question|1>2 Five an hour|2>3 Number and code|4>1 500 a second|2>5 Every miss|5>1 Turn it tighter|6>3 Scratch it open',
      [1, 5],
    ),
    steps: [
      [
        'Make guessing expensive',
        'The page doesn’t need to be fast. It asks for a sign-in or a small computing task that takes a phone one second. For a person, that’s nothing. For 500 tries a second, it’s a hall full of machines.',
        4,
        3,
      ],
      [
        'Count the misses',
        'Honest people are wrong once, maybe twice. I count wrong numbers over the whole page, and not per address. If they jump from 4 to 30,000 a minute, someone gets a call, and the gate gets tighter by itself.',
        6,
        6,
      ],
      [
        'A second code under the foil',
        'New cards get four more digits, in a field that you scratch open. The page only says something if both are right. A photo of the shelf in the store is worth nothing now, either.',
        7,
        7,
      ],
    ],
    looks: [
      mock(
        'phone Balance',
        'field Card number | 6021 7730 4418\nfield Under the foil | 4471\nmain Show balance\nquiet One moment, checking that you’re a person',
      ),
      term(
        'balance page, per minute',
        '        asked   wrong\nJuly       40       4\nNov 12    310     260\nNov 13 30,000  29,990\n\n# alarm at 50 wrong a minute',
        [3],
      ),
      mock(
        'card',
        'pic Gift card, $40\nrow Number | 6021 7730 4418\nrow Scratch here | ████\nquiet If it’s open already, take another one',
      ),
    ],
    twists: [
      {
        name: 'December 24',
        ask: 'Your gate stops 95% of the robots, and also 2,000 grandparents.',
        weak: 'Security comes first. They can go to a store.',
        strong:
          'On that day, 2,000 lost people cost more than the robots do. The gate shouldn’t slam. It should ask one more question, and then let them in. For cards bought in the last week, I’d also print the balance on the receipt, so most of them don’t have to ask at all.',
        at: [0, 1],
        look: mock(
          'phone Balance',
          'h Is that really you?\np We’ve just sent you a code.\nfield Code | 4 digits\nmain Go on\nghost Call me instead',
        ),
      },
      {
        name: 'They’re inside',
        ask: 'It wasn’t guessing. Someone has been copying the card table from server 3 since October.',
        weak: 'We restart the server and change its password.',
        strong:
          'A restart wipes out the only witness. I’d pull its network cable, copy memory and disk, and get its logs to safety. Then I’d cancel the keys it had, and build a new server from scratch. And I’d freeze all cards sold since October.',
        at: [2, 3],
        look: term(
          'server 3, in this order',
          '1  cut it off          14:02\n2  copy memory, disk   14:10\n3  save the logs       14:31\n4  cancel its keys     14:40\n5  build a new one     16:55',
        ),
      },
      {
        name: 'A letter from a stranger',
        ask: 'A student writes: “I can see the balance of any card. What do I get for it?”',
        weak: 'We send a lawyer.',
        strong:
          'I’d say thank you within a day and ask how. If that’s threatening, the next one won’t write to us, they’ll sell it. The page should already say where to report something, what’s allowed, and what we pay.',
        at: [2],
        look: mock(
          'page Found something?',
          'h Tell us first\nrow We answer within | 1 day\nrow We pay | $100 to $5,000\nrow Please don’t | touch other people’s cards\nmain Write to us',
        ),
      },
    ],
    more: [
      [
        'Why don’t you just put up a picture puzzle?',
        'Robots solve them by now, or somebody does it for a tenth of a cent. For eyes that aren’t so good anymore, they’re a wall. I’d rather let the machine do some work that people don’t see.',
      ],
      [
        'What do you do about the cards that are already empty?',
        'Replace them, quickly and without a form. Forty dollars are less than what the phone call costs, and it’s our number that was too short.',
      ],
      [
        'What data about the cards would you delete?',
        'Who bought them, after the return period. We never needed that. If someone copies the table next year, I want it to be a boring table.',
      ],
    ],
    sheet: cheat(
      'When guessing pays off',
      'Count: Tries until a hit, and what a hit brings|Slow: It should cost the robot more than you|Misses: Watch them over the whole page|People: Count the honest ones you lose|Caught: Cut off, copy, cancel, build new',
    ),
    model: sim(
      'robots',
      {},
      'Lose no more than 5 honest visitors, and let in no more than 80 robots.',
      'lost<=5 robots<=80',
    ),
  },
  {
    title: 'The call that has to get through',
    brief:
      'A city wants new software for its emergency calls. It shows who’s calling, from where, and which ambulance is closest. The mayor says it must never be down, not for a second. The budget is normal. What do you promise?',
    aim: 'Can you turn “never” into a number that somebody can build?',
    asks: [
      [
        'What happens today when the computer is down?',
        'We take a pen. We’ve got cards for that. It works, it’s just slower.',
        'So the software isn’t the last line. People are. That changes my question: how long until they notice, and pick up the pen?',
      ],
      [
        'How much slower is paper?',
        'About 90 seconds more until an ambulance leaves.',
        'With that, I can say what a minute of downtime does. It’s 90 seconds for each call, and not the end of the world.',
      ],
      [
        'Which parts do you need for a call?',
        'The phone, the map, and the list of ambulances. The statistics are for the city council.',
        'Three parts need a high number. The statistics can sleep on a Sunday. If I treat all four alike, I’ll pay for the wrong one.',
      ],
      [
        'Who decides that it’s working?',
        'The company sends us a report each month. It says 100 percent.',
        'Seen from their own building, I bet. I’d count from the chair of the person who answers the phone: could they send an ambulance or not?',
      ],
    ],
    dials: [
      { name: 'Percent of the time it works', min: 99, max: 99.99, step: 0.01, start: 99.9 },
      { name: 'Calls an hour', min: 5, max: 500, step: 5, start: 60 },
      { name: 'Minutes until they pick up the pen', min: 1, max: 30, step: 1, start: 10 },
    ],
    math: ([up, calls, pen]) => {
      const down = (1 - up / 100) * 525600
      return [
        ['Down in a year', span(down * 60)],
        ['Calls during that time', n0((down / 60) * calls)],
        ['Times it goes down, at 30 minutes each', n0(Math.max(1, down / 30))],
        ['Calls that wait for the pen', n0((Math.min(down, Math.max(1, down / 30) * pen) / 60) * calls)],
      ]
    },
    say: ([up, calls, pen]) => {
      const down = (1 - up / 100) * 525600,
        stuck = (Math.min(down, Math.max(1, down / 30) * pen) / 60) * calls
      return pen <= 2
        ? `The pen is there within ${many(pen, 'minute')}, so only about ${n0(stuck)} calls a year really wait. That training costs an afternoon. No server gets me that much for the money.`
        : up >= 99.98
          ? `${up.toFixed(2)}% means two of everything, in two buildings, with people awake at night. For the phone and the map, I’d pay for that. For the rest, I wouldn’t.`
          : `About ${n0(stuck)} calls a year would hang in the air until someone reaches for the pen. I’d work on both ends: fewer outages, and an alarm in the room after ten seconds.`
    },
    plan: wire(
      'Caller:0:0|Phone system:1:0|Dispatcher:2:0|Ambulance:3:0|Phone system 2:1:1|Map and list, twice:2:1|Paper cards:3:1|Statistics:0:1',
      '0>1 911|1>2 Rings|2>3 Go|0>4 If one is down|4>2 Rings|5>2 In two buildings|2>6 After 10 seconds|4>7 Later',
      [2, 6],
    ),
    steps: [
      [
        'What counts as working?',
        'My number is this: of all calls, how many led to an ambulance on its way within 60 seconds? I measure that at the desk. A server with a green light that nobody can reach doesn’t count.',
        4,
        3,
      ],
      [
        'Two of what a call needs',
        'Parts in a row multiply, and each one makes the total worse. So the phone, the map and the list each get a twin in another building. I test the change from one to the other every Tuesday, with real calls.',
        6,
        6,
      ],
      [
        'A plan for the rest',
        'Even then, it’ll be down for some minutes a year. After ten seconds, a light goes on, and everyone takes a card. The statistics hang loosely on the side, where they can’t pull anything down.',
        8,
        8,
      ],
    ],
    looks: [
      mock(
        'card',
        'h May, seen from the desk\nrow Calls | 44,120\nrow Ambulance within 60 s | 44,087\nbig 99.93%\nquiet The company’s report says 100%',
      ),
      term(
        'multiply it',
        'one of each\n0.998 x 0.997 x 0.999 = 99.40%\n\ntwo of each\n0.999996 x 0.999991\n         x 0.999999 = 99.9986%',
        [5],
      ),
      mock(
        'card.dark',
        'alert No connection for 10 seconds\nbig Take a card\nrow Next ambulance, north | 4, 7\nrow Next ambulance, south | 2, 9\nquiet As of 8:41 pm',
      ),
    ],
    twists: [
      {
        name: 'Write “100 percent” in the contract',
        ask: 'The city’s lawyer wants 100 percent, with a penalty for each second below it.',
        weak: 'We sign it. We’ll be careful.',
        strong:
          'Nobody can keep that promise, so whoever signs it is planning to lie in the reports. I’d offer 99.95, counted at your desk, with a price for each step below. And I’d aim for 99.99 ourselves, so there’s room between the two.',
        at: [2],
        look: mock(
          'card',
          'h What we sign\nrow *We promise | 99.95%\nrow We aim for | 99.99%\nrow Below 99.95% | 10% back\nrow Below 99.5% | 50% back\nquiet Counted at the desk',
        ),
      },
      {
        name: 'Both twins are down',
        ask: 'Phone system 1 and 2 fail within the same minute.',
        weak: 'That’s nearly impossible. It was bad luck.',
        strong:
          'On paper, it’s once in centuries. So they weren’t independent. I’d look for what they share: the same update, the same power line, or the same expired certificate. From now on, the second one gets each update a week later.',
        at: [1, 4],
        look: term(
          'what did they share?',
          'building       different\npower          different\nprovider       different\nversion        7.2, both\ninstalled      last night, both',
          [4],
        ),
      },
      {
        name: 'It rang for nothing',
        ask: 'The new alarm rings four times a night. People have put tape over it.',
        weak: 'We tell them that they must not do that.',
        strong:
          'If people tape over it, it’s been wrong too often. I’d let it ring only when calls really fail, and only while they’re failing. For anything slower, there’s a list in the morning. An alarm is a promise: get up, it’s worth it.',
        at: [2, 5],
        look: mock(
          'card',
          'quiet Alarms last week\nrow Rang | 28\nrow Worth it | 1\nrow *With the new rule | 1 of 1\nquiet Rings if 1 of 20 calls fails for a minute',
        ),
      },
    ],
    more: [
      [
        'Why not just aim for 99.999 percent and be done with it?',
        'Because that’s five minutes a year, and people alone need longer than that to wake up. It would eat the budget for the ambulances. If I had the money, I’d buy two more of those first.',
      ],
      [
        'What do you do with the minutes that you’re allowed to be down?',
        'I use them. The Tuesday tests and the updates happen on purpose, at 4 am, with the cards on the table. If the budget is gone by May, there are no new features until June.',
      ],
      [
        'What if the map service from outside is only at 99.5?',
        'Then I can’t be better than that, if I need it for each call. So I’d keep a copy of the city’s map in the building. Streets don’t change between breakfast and lunch.',
      ],
    ],
    sheet: cheat(
      'What “never down” means',
      'Count: From the chair of whoever uses it|Row: Parts in a row multiply|Twins: Only help if they share nothing|Promise: Less than what you aim for|Pen: The plan for the minutes that are left',
    ),
    model: sim(
      'chains',
      {},
      'Bring the chain to at least 99.9 percent with 8 weeks of work.',
      'up>=99.9 cost<=8',
    ),
  },
  {
    title: 'Friday, seven, and no pizza',
    brief:
      'A chain with 300 pizza places takes its orders by app. Last Friday, a third of all orders vanished for 45 minutes. All servers were green. The team heard about it from a customer who posted a photo of an empty table. How do you make sure that you hear it first?',
    aim: 'Do you measure what the customer feels, or what the computer has to say?',
    asks: [
      [
        'What do your screens show?',
        'Processor, memory, disk. For each of the 40 servers. It’s 160 curves.',
        'None of these knows what a pizza is. 160 curves, and not one that would have dropped by a third at seven on Friday.',
      ],
      [
        'What does “vanished” mean?',
        'People paid, and the store never saw the order.',
        'So it broke in between. Every part thought that it had done its job. I need something that follows one order from the thumb to the oven.',
      ],
      [
        'Can you find a single order in your logs?',
        'If we know the server and the minute. Then it takes about an hour.',
        'An order touches six programs. If each of them writes the order’s number, an hour becomes ten seconds.',
      ],
      [
        'How many orders are normal on a Friday at seven?',
        'About 400 a minute. It’s nearly the same every week.',
        'Then the best alarm is already there: compare with last Friday. It doesn’t matter why the orders are missing, only that they are.',
      ],
    ],
    dials: [
      { name: 'Orders a minute', min: 10, max: 2000, step: 10, start: 400 },
      { name: 'Of 100 orders, lost', min: 1, max: 100, step: 1, start: 33 },
      { name: 'Minutes until you notice', min: 1, max: 180, step: 1, start: 45 },
    ],
    math: ([orders, lost, minutes]) => {
      const each = (orders * lost) / 100
      return [
        ['Orders lost', n0(each * minutes)],
        ['That costs, at $24 each', money(each * minutes * 24)],
        ['If an alarm rings after 3 minutes', money(each * Math.min(3, minutes) * 24)],
        ['Failed orders a minute, to ring for', n0(Math.max(1, each))],
      ]
    },
    say: ([orders, lost, minutes]) => {
      const each = (orders * lost) / 100
      return each < 5
        ? `Only ${n0(Math.max(1, each))} of ${n0(orders)} orders a minute go wrong. That could be a bad day at one bank. I’d wait for ten minutes in a row before I wake anyone.`
        : minutes <= 5
          ? `After ${many(minutes, 'minute')}, it’s ${n0(each * minutes)} orders. Now that you notice so early, most of the time goes into finding the cause, so I’d work on that next.`
          : `The mistake costs ${money(each * 24)} a minute, no matter how clever the repair is. So ${minutes} minutes of not knowing are the most expensive part, and the cheapest one to fix.`
    },
    plan: wire(
      'App:0:0|Orders:1:0|List of messages:2:0|Store screen:3:0|Four curves:1:1|Path of one order:3:1|Robot that orders:0:1|Phone at night:2:1',
      '0>1 Number 88120|1>2 Paid|2>3 Into the oven|1>4 Counts|2>5 Each step|3>5 Arrived|6>1 One margherita a minute|4>7 A third is missing',
      [4, 5],
    ),
    steps: [
      [
        'Four curves about pizza',
        'Orders a minute, how many fail, how long the slowest wait, and how full the tightest spot is. They hang on one screen, with last Friday in gray behind them. The other 160 stay in a drawer.',
        5,
        4,
      ],
      [
        'One number for the whole trip',
        'Each order gets a number at the first tap, and every program writes it down with the time. With that, I can draw the way of one single order and see the step where it ends.',
        6,
        6,
      ],
      [
        'An alarm that knows Friday',
        'If a third fewer orders than last week reach an oven, a phone rings. A small robot also orders one margherita a minute from a store that doesn’t exist. If that one gets lost, we know before anybody’s hungry.',
        8,
        8,
      ],
    ],
    looks: [
      mock(
        'card',
        'quiet Friday, 7:12 pm\nrow *Orders in ovens | 268, usually 400\nrow Failed | 33%\nrow Slowest 1% | 1.9 s\nrow Tightest spot | 41%',
      ),
      term(
        'order 88120',
        '19:04:10  app      tapped\n19:04:11  orders   saved\n19:04:12  pay      ok, $24\n19:04:12  list     written\n!         store    nothing',
        [4],
      ),
      mock(
        'phone 7:06 pm',
        'alert A third of all orders never reaches an oven\nrow Since | 7:03 pm\nrow Every store | in the west\nmain I’m on it\nghost Show the last changes',
      ),
    ],
    twists: [
      {
        name: 'Everything is fine on average',
        ask: 'Somebody says: “Our average is 0.4 seconds. There’s no problem.”',
        weak: 'The average is a good sign. I’d keep watching.',
        strong:
          'The average forgets the people it hurts. I’d split it, by store, by app version, and by how much is in the cart. Somewhere, there’s a group that waits nine seconds, and it’s probably the one with twelve pizzas for the office.',
        at: [4],
        look: mock(
          'card',
          'quiet Seconds for “Order”\nbar 5 | 1 pizza: 0.4\nbar 7 | 2 to 5: 0.6\nbar 95 | Over 10: 9.1\nquiet Average: 0.4',
        ),
      },
      {
        name: 'The logs cost more than the servers',
        ask: 'You now write down everything, and the bill has tripled.',
        weak: 'We only keep logs for one day.',
        strong:
          'Then Monday’s question about Friday has no answer. I’d keep every order that failed or was slow, and one in a hundred of the good ones. And I’d never put the customer’s number on a curve, because each number becomes a curve of its own.',
        at: [2, 5],
        look: term(
          'what we keep',
          'failed        all\nslow          all\nfine          1 of 100\n\nbefore        $9,400 a month\nafter           $610 a month',
          [2],
        ),
      },
      {
        name: 'It’s not us',
        ask: 'Your robot says that all is well, but one city can’t order.',
        weak: 'If our robot can do it, it must be their phones.',
        strong:
          'The robot sits in our building and uses the back door. I’d let one run in each region, over an ordinary mobile network. If only one city is dark, I’d look at the provider there and at our own map of addresses, before I touch a server.',
        at: [0, 6],
        look: mock(
          'card',
          'h One margherita, from\nrow Our office | 0.4 s\nrow Boston | 0.5 s\nrow *Denver | no answer\nrow Seattle | 0.5 s',
        ),
      },
    ],
    more: [
      [
        'Which alarms would you delete?',
        'All that nobody can do anything about at night. A disk at 70 percent is a note for Monday. If I cut 28 alarms down to one, people trust that one, and they get up.',
      ],
      [
        'How would you find the cause of last Friday’s outage?',
        'I’d put the changes on the same line of time as the curve. It dropped at 7:03, and at 7:01 somebody had changed the list’s settings for the west. That isn’t proof, but it’s a good place to start.',
      ],
      [
        'What’s the first thing that you’d build, if you only had one day?',
        'One line: orders that reach an oven, compared with last week, and a phone that rings. Everything else helps me find the cause. This one tells me that there is one.',
      ],
    ],
    sheet: cheat(
      'Hear it before the customer does',
      'Curve: Pizzas in ovens, not processors|Compare: With the same hour last week|Number: One for each order, in every log|Split: By store, version and size|Ring: Only if somebody has to get up',
    ),
    model: sim(
      'golden',
      {},
      'With only three curves, notice what’s going on in at least four of the five mornings.',
      'seen>=4 screens<=3',
    ),
  },
  {
    title: 'The gate stays down',
    brief:
      'Ninety parking garages let people out as soon as the bank has said yes to their card. On Saturday, the bank’s computer was stuck for 25 minutes. At one garage, 200 cars honked in the dark. The bank says it can’t promise anything. What do you change?',
    aim: 'Do you decide what happens when a partner doesn’t answer at all?',
    asks: [
      [
        'What did the bank’s computer do? Did it say no?',
        'It didn’t say anything. The machine showed “one moment” for a minute, then an error.',
        'Silence is worse than a no. After a no, the machine could do something else. So first, I need a point at which we stop waiting.',
      ],
      [
        'What does a ticket cost, usually?',
        'Nine dollars. At most 32 for a day.',
        'So nobody at the exit is stealing a car. They might get away with nine dollars. That makes the decision a lot easier.',
      ],
      [
        'What happened after the error?',
        'People put the card in again. And again.',
        'Then the bank got three times as many questions, just as it was trying to get up. And later, some people had paid twice.',
      ],
      [
        'Did all exits break?',
        'All of them. Even for people with a monthly pass, who don’t need the bank.',
        'They share something with the card payments, probably the same few workers. Those were all waiting on the phone with the bank.',
      ],
    ],
    dials: [
      { name: 'Cars an hour', min: 50, max: 2000, step: 50, start: 600 },
      { name: 'Seconds that we wait for the bank', min: 1, max: 120, step: 1, start: 60 },
      { name: 'Exits', min: 1, max: 10, step: 1, start: 3 },
    ],
    math: ([cars, wait, exits]) => {
      const out = (3600 / (wait + 12)) * exits,
        line = Math.max(0, ((cars - out) * 25) / 60)
      return [
        ['Cars an hour that get out, bank stuck', n0(out)],
        ['In line after 25 minutes', n0(line)],
        ['That’s how long', line < 1 ? 'no line' : n0(line * 20) + ' feet'],
        ['If you let all of them out for free', money(((cars * 25) / 60) * 9)],
      ]
    },
    say: ([cars, wait, exits]) => {
      const out = (3600 / (wait + 12)) * exits
      return out >= cars
        ? `With ${many(wait, 'second')} of patience, the line never grows, even with a dead bank. All that’s left to decide is what the gate does after that. I’d open it.`
        : wait <= 5
          ? `Even with ${many(wait, 'second')}, ${n0(cars)} cars don’t fit through ${many(exits, 'exit')}. After the third silence in a row, I wouldn’t ask the bank at all anymore.`
          : `Each car waits ${wait} seconds for nothing. I’d hang up after three. The bank answers 99 of 100 questions within two, so I’d lose almost nobody.`
    },
    plan: wire(
      'Car:0:0|Exit machine:1:0|Fuse:2:0|Bank:3:0|Monthly passes:0:1|Rules for “no answer”:1:1|List of open payments:2:1|Collector:3:1',
      '0>1 Card|1>2 3 seconds at most|2>3 If it’s awake|4>1 Without the bank|1>5 Under $40: open|5>6 Paid later|6>7 Slowly|7>3 Each number once',
      [2, 5],
    ),
    steps: [
      [
        'Hang up after three seconds',
        'I set a limit of three seconds. After five silences in a row, a fuse blows. For the next 30 seconds, nobody asks the bank at all, and that also helps the bank to get up.',
        4,
        3,
      ],
      [
        'Decide without the bank',
        'If there’s no answer, the gate opens, up to 40 dollars. The machine keeps the card’s token and writes the payment on a list. Monthly passes have workers of their own, so they don’t notice any of this.',
        7,
        6,
      ],
      [
        'Collect it later, once',
        'When the bank is back, a small program works through the list, slowly, and with growing pauses. Every payment has a number from the very first try. If the bank has seen the number already, it doesn’t charge again.',
        8,
        8,
      ],
    ],
    looks: [
      term(
        'exit 3, Saturday',
        'car 1   bank   3.0 s  silence\ncar 2   bank   3.0 s  silence\n...\ncar 6   fuse   0.0 s  open\ncar 7   fuse   0.0 s  open',
        [3, 4],
      ),
      mock(
        'card.dark',
        'big Drive safely!\np The bank isn’t answering. We’ll charge $9 to your card later.\nquiet Receipt: garage.example/88120',
      ),
      mock(
        'card',
        'quiet Sunday, 9 am\nbar 98 | 198 of 202 collected\nrow Refused by the bank | 4\nrow Charged twice | 0\nrow That costs us | $36',
      ),
    ],
    twists: [
      {
        name: 'All garages at once',
        ask: 'The bank comes back at 8:25. At 8:26, it’s down again, because 90 garages ask at the same moment.',
        weak: 'We try again every second until it works.',
        strong:
          'That’s how we knock it out ourselves. After the pause, each garage sends one single question. Only if that works do more follow. And each of them waits a random bit longer, so that they don’t arrive like a marching band.',
        at: [2, 7],
        look: term(
          'questions to the bank',
          '8:26  90 garages, 1 each   ok\n8:27  a tenth of the list  ok\n8:30  half                 ok\n8:40  everything           ok',
        ),
      },
      {
        name: 'Did it work or not?',
        ask: 'The machine asked, and the line went dead. Has the bank taken the nine dollars?',
        weak: 'We send it again. Better twice than never.',
        strong:
          'Nobody knows, not even us, and that’s the normal case with silence. So we send the same number again. If the first one got through, the bank answers “done already”. Without that number, I’d have to choose between losing money and stealing it.',
        at: [3, 6, 7],
        look: term(
          'the same number, twice',
          'POST pay  88120  $9\n!    no answer\n\nPOST pay  88120  $9\n     done already, 8:04 pm\n     charged once',
          [4],
        ),
      },
      {
        name: 'Somebody found the trick',
        ask: 'A few people have learned that a blocked signal opens the gate. They park for free every day.',
        weak: 'We go back to waiting for the bank.',
        strong:
          'Then 200 cars wait again because of three clever ones. I’d open the gate once for each card, and only while the fuse says that the bank is really gone. If a card has an open payment, it has to pay that one first.',
        at: [1, 5],
        look: mock(
          'card',
          'h Bank is silent\nrow Known card, all paid | open\nrow *Open payment from Monday | pay first\nrow Over $40 | call the guard\nquiet A guard answers within a minute',
        ),
      },
    ],
    more: [
      [
        'Why not have a second bank?',
        'That’s a good idea for the year after. Both would need to know our cards, and somebody has to test the change each month. With nine dollars a car, opening the gate is cheaper.',
      ],
      [
        'Who decides about the 40 dollars?',
        'Not me. I’d show the garage what 25 minutes cost: $2,250 if everyone drove out for free, and nearly all of it comes back. Then it’s a quick decision, and it’s made on a Tuesday, not in the dark.',
      ],
      [
        'What if your own list breaks, too?',
        'The machine writes each payment to its own small disk before the gate opens. If that fails, the gate opens anyway. I’d rather lose nine dollars than keep a family in a garage.',
      ],
    ],
    sheet: cheat(
      'When a partner goes silent',
      'Limit: Hang up long before people give up|Fuse: Don’t ask someone who’s down|Plan: What happens without an answer?|Number: The same one for each new try|Back: One question first, then slowly more',
    ),
    model: sim(
      'deadline',
      {},
      'Throw away no more than half a percent of the good answers, and keep at most 60 of the 200 workers busy when the partner hangs.',
      'cut<=0.5 busy<=60',
    ),
  },
  {
    title: 'Four thousand cash machines',
    brief:
      'A bank wants to bring new software to 4,000 cash machines. The last time, one mistake left a whole region without cash over Easter, and technicians had to drive to each machine. The board now asks for one update a year, to be safe. What do you say?',
    aim: 'Do you make changes smaller, or only rarer?',
    asks: [
      [
        'What was in the last update?',
        'Everything from eleven months. About 300 changes.',
        'So when it broke, there were 300 suspects. Fewer updates make each one larger. The board’s idea makes the next Easter worse.',
      ],
      [
        'Why did somebody have to drive there?',
        'The machines didn’t start anymore. There was no way to reach them.',
        'That’s the real problem. If a machine can go back to yesterday by itself, a mistake costs minutes and not a holiday.',
      ],
      [
        'Are all the machines alike?',
        'There are three models. The oldest one is from 2014, about 600 of them.',
        'Then the first group needs some of each. If I only test on the new ones at headquarters, the 600 old ones will tell me on day three.',
      ],
      [
        'How would you notice that something’s wrong?',
        'Customers call.',
        'I’d rather compare. A machine gives out money about 120 times a day. If the new ones do that less often than the old ones, I’ll know by lunch.',
      ],
    ],
    dials: [
      { name: 'Machines in the first step', min: 10, max: 4000, step: 10, start: 40 },
      { name: 'Each step is larger by', min: 2, max: 20, step: 1, start: 5 },
      { name: 'Days to watch each step', min: 1, max: 14, step: 1, start: 3 },
    ],
    math: ([first, grow, days]) => {
      const steps = Math.ceil(Math.log(4000 / first) / Math.log(grow) - 1e-9) + 1
      return [
        ['Steps until all 4,000 have it', n0(steps)],
        ['Days until then', n0((steps - 1) * days)],
        ['People without cash, if step 1 breaks', n0(first * 120)],
        ['Technicians needed on that day', n0(Math.ceil(first / 6))],
      ]
    },
    say: ([first, grow, days]) => {
      const steps = Math.ceil(Math.log(4000 / first) / Math.log(grow) - 1e-9) + 1
      return first > 500
        ? `${n0(first)} machines at once means that ${n0(first * 120)} people stand in front of a dark screen if it goes wrong. That’s Easter again. I’d start with 40.`
        : (steps - 1) * days > 28
          ? `It’s careful, but it takes ${n0((steps - 1) * days)} days. By then, the next update is waiting. I’d watch for a shorter time, with a better comparison.`
          : `${many(steps, 'step')} in ${n0((steps - 1) * days)} days, and the first one could hurt ${n0(first * 120)} people at most. A mistake that takes longer than ${many(days, 'day')} to show would still slip through, so I’d keep an eye on the older groups.`
    },
    plan: wire(
      'New version:0:0|Bank’s own lobby:1:0|40 machines:2:0|Everyone, in steps:3:0|Settings, checked too:0:1|Compare old and new:2:1|Old version, on the machine:3:1',
      '0>1 Small, every two weeks|1>2 Three models|2>3 If all is well|4>1 The same way|5>2 After each step|3>6 Back in 90 seconds',
      [2, 5],
    ),
    steps: [
      [
        'Small, and often',
        'Every two weeks, with about ten changes. If something breaks, there are ten suspects, and somebody still remembers why they wrote it. First, it runs in the bank’s own lobby, where the people who built it get their lunch money.',
        3,
        2,
      ],
      [
        'A few go first, and somebody compares',
        'Then 40 machines get it, of all three models, spread over the country. A program compares them with 40 that didn’t. If they give out money less often, everything stops by itself, on a Sunday, too.',
        6,
        5,
      ],
      [
        'The old one stays on board',
        'Each machine keeps the previous version on a second part of its disk. If the new one doesn’t give out money within ten minutes, the machine starts the old one, without asking anybody and without a network.',
        7,
        6,
      ],
    ],
    looks: [
      mock(
        'card',
        'h Every other Tuesday\nrow 10 am | our lobby\nrow Wednesday | 40 machines\nrow Next Monday | 200\nrow *Never | Friday, or before a holiday',
      ),
      term(
        'after 6 hours',
        '              old     new\npaid out     1,204   1,198\nfailed         0.4%    0.5%\n2014 model     0.5%    4.1%\n\n! stopped, 2014 model',
        [3],
      ),
      term(
        'machine 2231',
        '10:00  start 8.1\n10:04  no money for 1 card\n10:10  ! 8.1 is not healthy\n10:11  start 8.0, from disk 2\n10:12  paid out $60',
        [3],
      ),
    ],
    twists: [
      {
        name: 'A new field for each account',
        ask: 'Version 8.1 needs a different format for card limits. The old version can’t read it.',
        weak: 'We change the format on Sunday night, and all machines on Monday.',
        strong:
          'Then there’s no way back on Monday. I’d first ship a version that reads both, and wait until it’s everywhere. After that, the new format can come. The old one is removed last, when nothing asks for it anymore.',
        at: [2, 3, 6],
        look: mock(
          'card',
          'h One change, four updates\nrow 8.1 | reads both\nrow 8.2 | writes both\nrow 8.3 | writes only the new one\nrow 8.4 | forgets the old one\nok Each of them can go back',
        ),
      },
      {
        name: 'It was only a setting',
        ask: 'Nobody touched the program. Somebody changed the daily limit from 500 to 50, on all machines at once.',
        weak: 'It was only a setting. For those, we don’t need the whole procedure.',
        strong:
          'A setting can break as much as a program, and it’s everywhere within seconds. So it goes the same way: a check that knows what’s sensible, a second pair of eyes, 40 machines, and then the rest.',
        at: [3, 4],
        look: term(
          'limits.txt',
          '- per_day 500\n+ per_day 50\n\n! below 200, are you sure?\n  needs a second person',
          [3],
        ),
      },
      {
        name: 'The hole can’t wait',
        ask: 'A thief can empty the 2014 model with a USB stick. The repair is ready. It’s Friday, 4 pm.',
        weak: 'We never do anything on a Friday. That’s the rule.',
        strong:
          'The rule is for things that can wait. Here, waiting costs money tonight. The repair takes the same steps, only faster: the lobby, 40 machines for an hour, and then the 600. I’d ask two people to stay, and I’d stay, too.',
        at: [1, 2, 3],
        look: mock(
          'card',
          'quiet Friday, fast lane\nrow 4:00 pm | the lobby\nrow 4:30 pm | 40 machines\nrow 5:30 pm | 600 machines\nrow 9:00 pm | everyone goes home',
        ),
      },
    ],
    more: [
      [
        'If every change brings a risk, aren’t fewer changes safer?',
        'Per year, it’s the same 300 changes. In one box, all the mistakes come out on one day, and nobody can tell them apart. In 26 boxes, each one is small, and we get better at it every two weeks.',
      ],
      [
        'Why keep a new function hidden after it’s been installed?',
        'So that installing and switching on are two different days. If the new receipt causes trouble, I turn off the receipt. The rest of the update stays where it is.',
      ],
      [
        'What do you tell the board?',
        'That the last one left a region without cash for four days, and that the next one would cost 40 machines ten minutes. I’d ask for a year to show it, and for a number to measure me by.',
      ],
    ],
    sheet: cheat(
      'Changes that you can take back',
      'Small: Ten suspects, not 300|First: A few of every kind|Compare: New against old, by machine|Back: The old version is already there|Settings: Take the same road',
    ),
    model: sim(
      'canary',
      {},
      'Catch both broken versions, with no more than 40 failed orders each.',
      'seen>=1 hurt<=40',
    ),
  },
  {
    title: 'The station that mustn’t go quiet',
    brief:
      'A small radio station is where 300,000 people turn when a storm knocks everything else out. It sits next to a river. On Sunday, the cellar flooded. The music computer drowned, and it was quiet for 45 minutes. What does the station need before next winter?',
    aim: 'Do you plan for the worst day by asking what may be lost, and for how long?',
    asks: [
      [
        'What’s the one thing that has to work?',
        'A voice. Somebody has to be able to say “leave the lower town, now”.',
        'Not music, not the news page, not the ads. One microphone and a way to the antenna. That’s small enough to have twice.',
      ],
      [
        'How long may it be quiet?',
        'After five minutes, people think we’ve drowned, too.',
        'Five minutes aren’t enough to fix anything. So the second way has to be standing there already, and somebody has to be able to switch without the cellar.',
      ],
      [
        'What was on the music computer?',
        'Thirty years of recordings. And the plan for the week.',
        'The plan is replaceable by lunch. The recordings aren’t, ever. For the first I need speed, and for the second I need a copy far away.',
      ],
      [
        'Is there a backup?',
        'Yes! On a disk on the shelf above the computer.',
        'So it’s been under water as well. I’m sorry. And even if it’s dry, I’d ask when somebody last played something from it.',
      ],
    ],
    dials: [
      { name: 'Minutes until the second studio is on', min: 1, max: 120, step: 1, start: 45 },
      { name: 'Hours that the fuel lasts', min: 1, max: 96, step: 1, start: 8 },
      { name: 'Hours without power', min: 1, max: 120, step: 1, start: 30 },
    ],
    math: ([swap, fuel, dark]) => [
      ['Quiet at the start', span(swap * 60)],
      ['Quiet when the fuel runs out', dark > fuel ? span((dark - fuel) * 3600) : 'never'],
      ['Fuel to have there, at 3 gallons an hour', n0(dark * 3) + ' gallons'],
      [
        'On the air, of those hours',
        per(100 * Math.max(0, 1 - (swap / 60 + Math.max(0, dark - fuel)) / dark)),
      ],
    ],
    say: ([swap, fuel, dark]) =>
      dark > fuel
        ? `The first ${many(swap, 'minute')} aren’t the problem. After ${many(fuel, 'hour')}, the generator stops, and it’s quiet for ${many(dark - fuel, 'hour')}. I’d buy fuel before I buy a computer.`
        : swap > 5
          ? `The fuel lasts. Now the ${swap} minutes at the start are the longest silence. Somebody has to be able to switch over from home, with a phone and a piece of paper.`
          : `${many(swap, 'minute')} of silence, and then a voice until the power’s back. That’s a plan. Next, I’d turn off the power on a Tuesday and see if it’s true.`,
    plan: wire(
      'Studio by the river:1:0|Box that listens:2:0|Antenna:3:0|Room in the school, uphill:1:1|Listeners:3:1|Phone of the editor:2:1|Recordings, in another city:0:0|Practice, twice a year:0:1',
      '0>1 Sound|1>2 Whoever isn’t silent|3>1 If the river comes|2>4 98.5|5>1 Can speak, too|0>6 Every night|7>6 Play one from there',
      [1, 3],
    ),
    steps: [
      [
        'A second room, uphill',
        'One microphone, one small mixer and a battery go into the school on the hill. It’s dry, has its own power line, and a different river would have to come. Nothing in it needs the cellar.',
        4,
        3,
      ],
      [
        'Switch without thinking',
        'A small box at the antenna listens. If the studio is silent for 30 seconds, it takes the school. If that’s silent, too, the editor can call it and speak from a phone. No one has to drive through a storm to flip a switch.',
        6,
        5,
      ],
      [
        'A copy that you’ve heard',
        'The recordings go to another city every night, encrypted, and nobody at the station can delete them there. Twice a year, on a sunny Tuesday, we turn off the studio for real and play a song from the copy.',
        8,
        7,
      ],
    ],
    looks: [
      mock(
        'card',
        'h What may we lose?\nrow *A voice | 5 minutes\nrow The plan for the week | half a day\nrow Recordings | 3 days to get back\nrow Ads | who cares',
      ),
      term(
        'box at the antenna',
        '21:14:02  river     sound\n21:14:40  river     silent\n21:15:10  river     silent, 30 s\n21:15:10  school    on the air\n21:15:11  call the editor',
        [3],
      ),
      mock(
        'card',
        'quiet Practice, April 14\ncheck *Studio off at 10:00\ncheck *School on the air, 31 s\ncheck *A song from the copy\ncheck Generator: started, no fuel\nquiet Found in the sun, not in the storm',
      ),
    ],
    twists: [
      {
        name: 'Seven people, one microphone',
        ask: 'The river rises. Seven people are in the room, all talking, and two are already repairing the same thing.',
        weak: 'Everybody helps where they can. That’s how we’ve always done it.',
        strong:
          'One person leads and doesn’t touch anything. One speaks with the city, so nobody else has to. One writes down what we’ve tried, with the time. The other four can finally work, because nobody asks them how it’s going.',
        at: [0, 3],
        look: mock(
          'card',
          'h 9:20 pm\nrow Leads | Dana\nrow Talks to the city | Theo\nrow Writes it down | Mei\nrow Cables | Raj, Ines\nrow On the air | Kofi, Lea',
        ),
      },
      {
        name: 'Who left the door open?',
        ask: 'On Monday, the boss wants to know who didn’t close the cellar door.',
        weak: 'We find out who it was, so it doesn’t happen again.',
        strong:
          'If I ask who, the next one will hide it. I’d ask why an open door was enough. The most important computer stood at the lowest place in the building, next to its own backup. Any door, any pipe, any person would have done.',
        at: [0, 6],
        look: mock(
          'card',
          'h What we change\nrow Computer to the 2nd floor | by May 2\nrow A float that rings | by May 9\nrow Copies far away | done\nquiet No names. Three dates.',
        ),
      },
      {
        name: 'The copy is locked as well',
        ask: 'Not a flood this time: all files are encrypted, and someone wants money. Last night’s copy in the other city is encrypted as well.',
        weak: 'We pay. We have no choice.',
        strong:
          'I’d have lost if the older copies could be changed from here. That’s why the other city only accepts new files, and keeps the old ones for 90 days. So I’d take Saturday’s, on a fresh computer. The voice was never affected, because it doesn’t need any of these files.',
        at: [6],
        look: term(
          'copies, other city',
          'Fri   412,018 files   ok\nSat   412,031 files   ok\nSun   412,031 files   locked\n\ndelete or overwrite   refused\ntake Saturday         4 hours',
          [1],
        ),
      },
    ],
    more: [
      [
        'Why not run both studios all the time?',
        'For a voice, that would be nice, and it’s expensive for a small station. Thirty seconds of silence are fine here. A hospital would answer differently.',
      ],
      [
        'What if the antenna falls over?',
        'Then the two rooms don’t help. I’d ask the station in the next valley if they’d carry our voice for a day, and offer the same. That’s one phone call now, and it’s not possible anymore during the storm.',
      ],
      [
        'How do you know that any of this will work?',
        'I don’t, until we’ve pulled the plug ourselves. The first practice will go wrong somewhere, and that’s what it’s for. I’d rather find the empty fuel tank in April.',
      ],
    ],
    sheet: cheat(
      'Before the worst day',
      'Heart: The one thing that has to work|Lose: How much, and for how long?|Apart: A second place that shares nothing|Copy: Far away, can’t be deleted, tried out|Practice: Pull the plug in the sun',
    ),
    model: sim(
      'losing',
      {},
      'Lose no more than an hour of orders, have them back within 4 hours, and spend at most $150 a month.',
      'gap<=60 back<=240 cost<=150',
    ),
  },
]
export const cases = nice(all)
