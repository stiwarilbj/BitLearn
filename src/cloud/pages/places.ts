import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  parts,
  cheat,
  compare,
  columns,
  labels,
  lengths,
  strip,
  runs,
  wire,
  table,
  race,
  versus,
  lines,
  lanes,
  tiles,
  story,
  atlas,
  nest,
  mock,
  note,
  letter,
  loop,
} from '../../read/model.ts'

export default {
  1565: lesson(
    [
      page(
        'A city with several houses',
        `When you order a machine, you’re asked where. The answer is a [[region]], such as Frankfurt or Virginia. Think of it as a city. In it, there are usually three or more groups of data centers, each with its own power and its own cooling. They’re called [[availability zone]]s, and here they’re simply houses.

They stand some miles apart. That’s far enough that a fire or a flood hits only one of them, and close enough that a message arrives in a millisecond or two.`,
        nest(
          'Region:a city, such as Frankfurt|Zone:a house with its own power|Host:a big machine|Your machine:a slice of it',
          1,
        ),
      ),
      page(
        'Each one has to carry more',
        `If one house goes dark, its visitors go to the others. So there has to be room for them, every day, just in case. How much depends on how many houses share the work.`,
        dial(
          'Houses',
          '2|*3|4|6',
          (n) =>
            `With {} houses, each may be ${Math.round((100 * (n - 1)) / n)}% full at most. You pay for ${Math.round(100 / (n - 1))}% more machines than you need on a normal day.`,
          (n) =>
            strip(Array.from({ length: n }, () => Math.round((100 * (n - 1)) / n) + '% full').join('|')),
        ),
      ),
    ],
    [
      page(
        'The second light that goes out',
        `Three houses, each of them 90% full. That looks efficient, and one evening house A loses power. Its visitors go to B and C, which would now need 135% of what they have. B gets slower and slower and gives up. Now everybody’s in front of C.

A house has failed, and the shop fell because of the missing room in the others. That’s called a [[cascading failure]]. Nobody broke B and C. They were just too full.`,
        runs('House A:90 dark dark dark|House B:90 135 dark dark|House C:90 135 270 dark', [1], true),
      ),
      page(
        'Spare machines, or start them later?',
        `You could also start new machines only when a house goes dark. That’s cheaper for 364 days a year, and it has a catch.`,
        flip(
          'Already there=The room is paid for all year. When the light goes out, nothing has to happen.',
          'Ordered when needed=Thousands of customers have the same idea in the same minute. The two houses that are left may have run out of machines.',
          strip('A: dark|B: 67 → 100%|C: 67 → 100%'.replaceAll(': ', ' '), [0]),
          strip('A dark|B sold out|C sold out', [1, 2]),
        ),
      ),
    ],
    [
      page(
        'Turn one off yourself',
        `Nobody believes that the rest will hold until they’ve seen it. Pick a quiet Tuesday, tell everybody, and send no visitors to one of the houses for an hour. What breaks now would otherwise have broken at night.`,
        cheat(
          'Several houses',
          'Three are better than two: 50% spare machines instead of 100%|Spare room: Paid for and running, not only planned|The same everywhere: Machines, versions and settings|Data: In at least two houses, at the same moment|Practice: Take a house out for an hour, on purpose',
        ),
      ),
    ],
  ),
  1566: lesson(
    [
      page(
        'Four questions for a city',
        `The big providers have data centers in dozens of cities. In the list, they all look alike, and the form suggests the first one. Many companies in Europe have ended up in Virginia that way, and only noticed it because of the slow pages.

Ask four things. How far is it to my visitors? What does it cost there? What does the law say about my data? And where does the electricity come from?`,
        atlas('Vienna>Washington:110 ms|Vienna>Mumbai:93 ms|Vienna>Sydney:243 ms'),
      ),
      page(
        'Miles turn into milliseconds',
        `Light in a glass fiber covers about 125 miles in a millisecond, and the cable doesn’t run in a straight line. Then the answer has to come back.`,
        dial(
          'Miles',
          '100|400|*800|4300|10000',
          (n) =>
            `Over {} miles, a question and its answer take about ${Math.round(3 + (n * 1.609 * 2 * 1.5) / 200)} milliseconds.${n > 4000 ? ' A page that asks five times in a row makes you wait five times as long.' : ''}`,
          (n) =>
            columns(`There and back:${Math.round(3 + (n * 1.609 * 2 * 1.5) / 200)}|A blink:150`, ' ms'),
        ),
      ),
    ],
    [
      page(
        'The same machine, a different price',
        `Electricity, land and taxes aren’t the same everywhere, so the same machine can cost half as much again in another city. Often the oldest and largest regions are the cheapest. New services also arrive there first, and it can take a year until they’re everywhere.

So before you fall in love with a city, open its list. Is everything there that you need?`,
        columns(
          'Washington:100|Stockholm:104|Frankfurt:115|São Paulo:155',
          '%',
          'invented prices for the same machine',
        ),
      ),
      page(
        'When one answer beats all others',
        `Sometimes there’s nothing to weigh, because one of the four questions has already decided. Ask that one first, and you’ll save yourself a long meeting.`,
        choose(
          'The law|The clock|The planet',
          [
            '{} decides if a contract says that data may not leave the country. Then you choose among the cities that are left.',
            '{} decides for games, video calls and trading. There, every 10 milliseconds count, and you may need several cities.',
            '{} decides for work that nobody’s waiting for. A night’s computing can happen where the wind is blowing.',
          ],
          (i) =>
            table(
              [
                'City,In the EU?/Frankfurt,yes/London,no/Stockholm,yes',
                'City,To Vienna/Frankfurt,12 ms/London,22 ms/Montreal,100 ms',
                'City,CO₂ per kWh/Stockholm,25 g/Frankfurt,340 g/Mumbai,650 g',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Choose as if you’d stay',
        `Moving to another city later is possible, and it’s a real move: data, addresses, contracts. Measure before you decide. There are pages that show the way to every region from your own browser. Ask a few customers to open one.`,
        cheat(
          'A city for your machines',
          'Near the visitors: Under 40 ms, and nobody notices|Law: Look at the contracts first|List of services: Is everything there that you need?|Price: The same basket in three cities|Electricity: Many providers publish the grams for each region|Second city: Think about it now. It should be far enough away',
        ),
      ),
    ],
  ),
  1567: lesson(
    [
      page(
        'Where does it actually live?',
        `Everything you rent has an address, and it isn’t always obvious. A machine stands in one house. A disk hangs in one house as well, and can’t be plugged in anywhere else. File storage usually belongs to the whole city and keeps copies in several houses by itself. And the list of your users is valid all over the world.

Ask one question about every part: what has to fail so that this is gone?`,
        labels(
          'nest',
          'Everywhere=names, users, the bill|One city=file storage, doors for visitors|One house=machines, disks, small networks',
        ),
      ),
      page(
        'Small words in the order form',
        `The answer is on the order form. It’s just that few people know what the words mean. Here are the four that you’ll see most often.`,
        parts(
          'stack',
          'Zonal=Lives in one house. If the house goes dark, it’s gone until the light comes back.|Regional=Spread over several houses of a city. One of them may fail.|Multi-region=A copy in a second city. It costs more, and changes arrive there a little later.|Global=Has no address that you’d choose. If it fails, it fails for everybody.',
        ),
      ),
    ],
    [
      page(
        'The forgotten door',
        `Owlbook did everything right. Machines in three houses, a database with a double, photos everywhere. Then house A went dark, and nothing worked anymore.

All three houses reached the bank for payments through a single gateway, and it stood in house A. It had been there since the first week and cost $4 a month. Nobody had it on their list. The weakest part is rarely one of the big ones. It’s the small one that has always worked.`,
        wire(
          'House A:0:0|House B:0:1|House C:0:2|Gateway in A:1:0|Bank:2:0',
          '0>3x dark|1>3x dead end|2>3x dead end|3>4x closed',
          [3],
        ),
      ),
      page(
        'Go through the list with a pen',
        `There’s a simple exercise that finds nearly all of these spots. It takes an hour and a large sheet of paper.`,
        walk(
          'Draw=All the parts that take part in an order, including the boring ones.|Write=Put a letter next to each: H for one house, C for the city, W for the world.|Cross out=Take away everything in house A. Follow an order with your finger.|Decide=For each dead end: a second one, or do we accept it?|Repeat=After every bigger change. New parts like to move into house A.',
          (i) =>
            strip('Door C|Machines C|Gateway H|Database C|Photos C', i < 1 ? [] : i === 2 ? [2] : [2]),
        ),
      ),
    ],
    [
      page(
        'Not everything needs three houses',
        `Statistics that come an hour late don’t hurt anybody. A test system may sleep through the night. Reaching further costs money, so spend it where an order would stop.`,
        cheat(
          'How far does it reach?',
          'One house: Machines, disks, small networks, single gateways|One city: File storage, doors for visitors, managed databases with a double|The world: Users, names, the bill|The test: What has to fail so that this is gone?|The usual suspects: Gateways, jump machines, the build server, the one cron job',
        ),
      ),
    ],
  ),
  1568: lesson(
    [
      page(
        'Two numbers for a bad day',
        `Once in a while, it isn’t a house but the whole city: a broken cable, a wrong setting at the provider, a flood. For that day, you need two numbers, and the best time to talk about them is a calm afternoon.

How long may the shop be closed? That’s the [[recovery time objective]]. And how many minutes of orders may be missing afterward? That’s the [[recovery point objective]]. One looks forward from the outage, the other one back.`,
        strip(
          'last copy|orders nobody knows|city goes dark|closed|open again',
          [1, 3],
          'before||now||after',
        ),
      ),
      page(
        'From a recipe to a second restaurant',
        `Between “we have a backup” and “we have everything twice”, there are two more steps. All four have names that you’ll meet in every book on the subject.`,
        choose(
          'backup|pilot light|warm standby|two shops',
          [
            'With a {}, the second city holds a copy of the data and nothing else. Cheap, and it takes hours.',
            'With a {}, the data is kept fresh over there, like the small flame in a gas heater. The machines are built when they’re needed.',
            'With a {}, a small copy of the shop is always running. It only has to grow.',
            'With {}, both cities serve visitors all the time. If one goes dark, half of them go somewhere else.',
          ],
          (i) =>
            columns(
              `Cost:${[4, 15, 34, 100][i]}|Closed:${[95, 29, 14, 9][i]}`,
              '',
              'compared with the most expensive and the slowest',
            ),
        ),
      ),
    ],
    [
      page(
        'A plan that nobody has read',
        `At 3 in the morning, a file called “emergency-plan-final-2” is of little use if the last person who understood it left in spring. The password for the second city has expired. One table was never copied.

All of that comes out in an exercise, in two hours and with coffee. The provider doesn’t need to be down for it. You act as if.`,
        story(
          'January=The plan is written. Everybody nods.|June=The shop gets a second database. The plan doesn’t.|October=Exercise. The second database is missing. It’s added in ten minutes.|November=A real outage. It’s boring.',
          (i) =>
            note(
              'plan',
              [
                'machines: ok|orders: ok',
                'machines: ok|orders: ok|photos: ?',
                'machines: ok|orders: ok|photos: missing!',
                'machines: ok|orders: ok|photos: ok',
              ][i],
            ),
        ),
      ),
      page(
        'Who’s back first?',
        `Here are the four variants with the numbers from this lesson, all of them practiced. Start the race, and imagine that each second is ten minutes.`,
        race(
          'Two shops:15|Small copy:23|Fresh data:48|Only a backup:158',
          'min',
          'It’s the building and loading that takes so long, and neither can be rushed.',
        ),
      ),
    ],
    [
      page(
        'How much is enough?',
        `A flower shop can live with a closed day. For a hospital, ten minutes are too long. So don’t begin with the technology. Begin with what a closed hour costs, and compare that with the price of the second kitchen.`,
        cheat(
          'A second city',
          'First: How long may we be closed, and what may be missing?|Copy the data: Also when nothing else is copied|Write it down: Who decides, and after how many minutes|Practice: Twice a year, with a real switch|Don’t forget: Passwords, names, limits on the number of machines|The way back: It needs a plan as well',
        ),
      ),
    ],
  ),
  1569: lesson(
    [
      page(
        'The shop has moved, and nobody’s coming',
        `The second city is up. The orders are there, the machines are running, and it’s dead silent. The visitors are all standing at the old, dark door.

They look up the address in the [[DNS]], the phone book of the internet. A program checks the old shop every few seconds, a [[health check]]. If it stops answering, the program writes the new address into the book. From then on, everybody who looks it up gets the right one. Everybody who looks it up.`,
        lanes(
          'Visitor|Phone book|Checker',
          '2>1x still there?|2 No answer, 3 times|2>1 New address!|0>1 Where’s Owlbook?|1>0 In the new city',
        ),
      ),
      page(
        'A short memory costs questions',
        `Along with the address comes a time for which it may be remembered, the [[time to live]]. You choose it, long before you need it.`,
        dial(
          'Seconds',
          '30|*60|300|3600',
          (n) =>
            `If everybody remembers the address for {} seconds, the last ones arrive ${n < 60 ? 'half a minute' : n === 60 ? 'a minute' : n === 300 ? '5 minutes' : 'an hour'} after the switch. With 6,000 visitors at a time, that means ${Math.round(6000 / n)} ${Math.round(6000 / n) === 1 || n === 3600 ? 'questions' : 'questions'} a second for the phone book.`,
          (n) => columns(`Seconds until the last one:${n}|Questions a second:${Math.round(6000 / n)}`),
        ),
      ),
    ],
    [
      page(
        'Who says that it’s dark?',
        `A single lost packet doesn’t mean that a city has gone. If the checker turns the sign right away, it sends everybody across the country for nothing, and twice: there and back.

So good checkers are a little slow on purpose. They ask from several places in the world, and they want to hear “no answer” three times before they do anything. That costs half a minute, and saves you from switching because of a hiccup.`,
        wire(
          'Checker in Oslo:0:0|Checker in Rome:0:1|Checker in Boston:0:2|Shop:1:1|Sign:2:1',
          '0>3 fine|1>3x no answer|2>3 fine|3>4 two of three: stay',
          [4],
        ),
      ),
      page(
        'Those who don’t look',
        `Even with a short memory, a few people stay at the old door. It helps to know who they are before you search for a mistake.`,
        parts(
          'grid',
          'Open connections=An app that’s talking to the old city doesn’t ask for the address again. It has to give up first.|Stubborn devices=Some routers and old programs remember an address longer than they’re allowed to.|Written down=A partner has typed your number into a settings file. That one needs a phone call.|Programs of your own=Some languages look up an address once, when the program starts.',
        ),
      ),
    ],
    [
      page(
        'One door for both cities',
        `There’s a second way: an address that never changes, belonging to a network of doors all over the world. Behind it, the provider leads visitors to a city that’s open. Then nobody has to look anything up. It costs more, and you depend on one more service.`,
        cheat(
          'Turning the sign',
          'Remember for: 60 seconds is a good start|Set it early: A short time only helps if it was already short|Checks: From several places, three failures in a row|Check the right thing: A real page, not only an open door|In the program: Give up after a few seconds, then look up the address again',
        ),
      ),
    ],
  ),
  1570: lesson(
    [
      page(
        'Eva’s name goes on a trip',
        `Eva lives in Vienna. Owlbook has promised that all customer data stays in Europe, and the database is in Frankfurt. All good, then?

In March, a printer runs out of paper. The program writes an error message with the whole order in it: name, city, title of the book. The service that collects the messages stands in Virginia. So Eva’s name has traveled across the ocean, because of a printer. Where data is kept is called [[data residency]], and it’s decided in a hundred small places.`,
        letter(
          'To the error service, Virginia',
          'POST /errors HTTP/1.1\nFrom: owlbook\n\n{ "problem": "no paper",\n  "order": 81,\n  "name": "Eva Novak",\n  "city": "Vienna" }',
        ),
      ),
      page(
        'Five places that nobody thinks of',
        `When a company lists where its data is, the database is always there. These five are usually missing, and all of them know Eva’s name.`,
        walk(
          'Backups=In another city, which is right. In which one, though?|Error messages=They contain what the program had in its hands at that moment.|Statistics=Page addresses with names or mail addresses in them.|Mail=The service that sends “Your book is on its way” knows everybody who has ordered.|Support=Somebody on another continent opens the customer list to help.',
          (i) => strip('Database|Backup|Errors|Statistics|Mail|Support', [i + 1]),
        ),
      ),
    ],
    [
      page(
        'Stored here, read from there',
        `A server in Frankfurt isn’t the whole story. If a night team on another continent can open the list, the data has been there as well. Law in Europe doesn’t forbid that in general. It asks for conditions: contracts, reasons, protection.

What applies to you is a question for somebody who knows the law. Your part is to be able to say where everything goes. Without a drawing, nobody can.`,
        table(
          'Question,Answer/Where is it stored?,Frankfurt/Where is it read?,Vienna and Manila/So where has it been?,in both',
        ),
      ),
      page(
        'A number instead of a name',
        `Often the simplest solution is that the other side doesn’t get a name at all. Most services don’t need one.`,
        flip(
          'Everything=Handy for the first year. After that, nobody can say who has it.',
          'Only a number=The key from number to name stays at home. If you delete it there, it’s gone everywhere. That’s called [[pseudonymization]].',
          table('Order,Name,City/81,Eva Novak,Vienna'),
          table('Order,Customer/81,c-5512'),
        ),
      ),
    ],
    [
      page(
        'Forbid it, and don’t rely on memory',
        `A rule on paper lasts until the next new colleague. Clouds have a switch for this: in this account, nothing may be created outside of these two cities. Then the wrong click ends with an error message, and not with a letter from a lawyer.`,
        cheat(
          'Data that stays at home',
          'Draw it: Where does one order go? Everywhere, not only the database|Leave out: Names in error messages and page addresses|Replace: A number for everybody who doesn’t need the name|Lock: Allow only certain cities for the whole account|Ask new services: Where do you store it, and who can read it?|Law: Ask somebody who knows it. This page can’t replace them',
        ),
      ),
    ],
  ),
  1571: lesson(
    [
      page(
        'Next door isn’t free',
        `Within a house, programs may talk as much as they like. As soon as a message crosses the street to the next house, some providers count along. It’s a cent or two for each gigabyte. Out to the internet, it’s several times that.

For a single order, that’s nothing. But modern shops consist of many small programs, and they talk all day. One page can mean 40 questions among them, and you never see any of it.`,
        lengths(
          'To the next house:2|To another city:2|To the internet:9',
          '¢ per GB',
          'Within a house, it’s free. These are typical list prices, and they differ by provider',
        ),
      ),
      page(
        'How chatty is one page?',
        `Two million pages a day, 40 kilobytes for each answer, two out of three across the street. What does it come to?`,
        dial(
          'Questions for each page',
          '1|5|*30|100',
          (n) =>
            `With {} questions for each page, ${n * 2.4 < 10 ? (n * 2.4 * 2) / 3 : Math.round((n * 2.4 * 2) / 3)} terabytes a month cross the street. That’s $${Math.round((n * 2400 * 2 * 0.02) / 3)}.`,
          (n) => columns(`A month:${Math.round((n * 2400 * 2 * 0.02) / 3)}`, ' $'),
        ),
      ),
    ],
    [
      page(
        'Ask at home first',
        `Every house has a copy of the cart program. So why ask one across the street? Because the program that hands out the questions doesn’t know about houses. It takes the next one on its list.

You can tell it: prefer a neighbor from your own house, and go across only if there’s nobody. It’s cheaper and also faster. Keep an eye on one thing. If one house has many visitors and few carts, those are overrun while the others are bored.`,
        compare(
          'Whoever’s next=Two out of three cross the street.',
          'At home first=Hardly anybody does, unless the neighbor is down.',
          wire('Page A:0:0|Cart A:1:0|Cart B:1:1', '0>1 a third|0>2 the rest', [2]),
          wire('Page A:0:0|Cart A:1:0|Cart B:1:1', '0>1 everything', [1]),
        ),
      ),
      page(
        'Some of it has to cross',
        `Not all of that traffic is a mistake. If you removed everything, you’d be back to one house. Which kinds would you miss?`,
        parts(
          'grid',
          'Copies of the data=They have to be in another house. That’s the whole point.|Balancing=If one house is full, the visitors go across. Good.|Small talk=Program A asks B, B asks C, C asks A. Every hop by chance across the street.|Logs=Five times as many words as orders, and all of them to house A.',
        ),
      ),
    ],
    [
      page(
        'Don’t move together because of it',
        `“If everything were in one house, it would cost nothing.” True. It would also be the most expensive saving of your life, on the day the light goes out. First ask who really has to talk to whom.`,
        cheat(
          'Less small talk',
          'Look: The bill has a line for traffic between zones|Ask at home first: Usually a setting, not a new program|Fewer trips: Ask for ten things at once|Smaller: Pack answers before they’re sent|Read from a copy: If it’s close by|Keep: Copies of the data in several houses',
        ),
      ),
    ],
  ),
  1572: lesson(
    [
      page(
        '10:14 am, and it’s quiet',
        `The monitor shows a flat line. No orders since 10:14. Your machines don’t answer, the provider’s console doesn’t load, and on the internet, others are asking the same question. So it isn’t you. It’s the city.

The status page says “We’re looking into increased error rates.” That can mean ten minutes or ten hours, and whoever writes it doesn’t know either. You have a small copy of the shop in Stockholm. Do you move?`,
        mock(
          'page status.cloud.example',
          'h Frankfurt\nalert Increased error rates\np 10:31 We’re looking into it.\np 10:52 We’ve found a possible cause.\nquiet Next update in 30 minutes',
        ),
      ),
      page(
        'What a move really costs',
        `Moving sounds like the brave decision. It has a price, though, and most of that comes later, when the excitement is over.`,
        walk(
          'Minutes=Until the small copy has grown and everybody has found it, 20 more minutes pass.|Orders=The last few seconds before the outage may be missing over there.|Two truths=When the old city wakes up, it has orders that the new one doesn’t know.|The way back=In a week, you’ll want to go home. That’s a second move.|People=Four of them don’t get to do anything else today.',
          (i) =>
            columns(
              'Minutes:4|Orders:1|Two truths:1.5|Way back:1.5|People:1',
              'k $',
              ['20 dark minutes', 'missing orders', 'sorting it out', 'a second move', 'a day of work'][
                i
              ],
            ),
        ),
      ),
    ],
    [
      page(
        'The old question about skis',
        `You’re going skiing and don’t know how often this winter. Renting costs $20 a day, buying $200. If you knew the future, it’d be easy. You don’t.

There’s a rule that never goes badly wrong: rent until you’ve paid as much as the skis would have cost, and then buy. In the worst case, you’ve spent twice as much as somebody who knows the future. It’s the same with the dark city. Wait until waiting has cost as much as the move.`,
        lines(
          'Waiting:0 2 4 6 8 10 12 14 16|Moving at once:9 9 9 9 9 9 9 9 9',
          'minutes in the dark',
          'cost',
        ),
      ),
      page(
        'Decide today who decides',
        `During an outage, nobody thinks well. Everybody has an opinion, and the boss is on a plane. Make the rule on a calm day, and write down three things.`,
        flip(
          'Without a rule=“Let’s wait another 10 minutes.” That sentence has been said nine times in a row.',
          'With a rule=“At 10:59, we move. Ida decides. If the light comes back before that, we stay.”',
          strip('wait|wait|wait|wait', [3], '10:20|10:40|11:00|11:20'),
          strip('wait|wait|move', [2], '10:20|10:40|10:59'),
        ),
      ),
    ],
    [
      page(
        'When the light comes back',
        `It’s 11:40, and Frankfurt answers again. Don’t switch back at once. A city that has just woken up likes to stumble a second time, because thousands of customers are starting everything at the same moment. First compare the orders in both places. Go home tomorrow, during a quiet hour.`,
        cheat(
          'The city goes quiet',
          'First: Is it us or them? Look from outside|Rule: Move when waiting has cost as much as moving|A name: One person decides, and one stands in for them|Tell people: “We’re moving, back in 20 minutes”|Afterward: Compare the orders in both cities|Home again: Later, calmly, on a quiet day',
        ),
      ),
    ],
  ),
}
