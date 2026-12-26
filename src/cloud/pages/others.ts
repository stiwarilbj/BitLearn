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
  strip,
  runs,
  wire,
  table,
  tiles,
  story,
  code,
  race,
  note,
  nest,
  stack,
  lengths,
  labels,
  loop,
} from '../../read/model.ts'

export default {
  1619: lesson(
    [
      page(
        'Every performance, backstage',
        `In a theater, somebody sits backstage every night and knows the main role by heart. The audience never sees them. If the lead gets sick in the second act, the understudy walks on and goes on with the next sentence.

If you rent a database, you can get one of these as well. It’s in another house, and it hears every sentence. An order only counts as saved when both have written it down. That’s a [[standby]]. It costs as much as the main one and does nothing all year. You pay for the one evening on which it walks on.`,
        wire('Shop:0:0|Main:1:0|Understudy:2:0', '0>1 save this|1>2 you, too', [2]),
      ),
      page(
        'What “managed” means',
        `If somebody else runs the database, a lot of work disappears. Not all of it, though, and some things are no longer possible.`,
        parts(
          'grid',
          'They do=Install, update, make backups, replace a broken disk, send in the understudy.|You do=Tables, indexes, slow queries, who’s allowed in, how long backups are kept.|You can’t=Get into the machine, install extras, choose the minute of an update.',
        ),
      ),
    ],
    [
      page(
        'Two kinds of second databases',
        `There’s the understudy, and there’s the copy for readers. They sound alike, and they get mixed up all the time.

The copy for readers takes over questions, such as Ida’s reports. It gets everything a moment later, usually under a second, sometimes ten. That’s fine for reading. But if it had to step in, the last few seconds would be missing. The understudy is exactly up to date, and in return, you often can’t ask it anything. One is there for safety and the other for speed. If you need both, you need both.`,
        table(
          'For,Understudy,Reader’s copy/Up to date,always,a bit late/May be asked,often not,yes/Can step in,at once,with gaps',
        ),
      ),
      page(
        'What happens in these 50 seconds?',
        `The change of roles isn’t magic. It’s a short list, and most of the time goes into two of the points.`,
        walk(
          'Silence=The main database doesn’t answer. Is it really gone, or was it just a hiccup? Better to ask a few more times.|Decision=After 20 seconds, it’s official.|Entrance=The understudy finishes the last few entries and accepts new ones.|New address=The name now points to the understudy.|The shop=It has to let go of the old line and dial again.',
          (i) => columns(`Seconds gone:${[5, 20, 40, 45, 50][i]}`, ' s'),
        ),
      ),
    ],
    [
      page(
        'The shop has to play along',
        `Most of the longest outages after such a change were made at home. The shop remembers the old address forever, or it doesn’t try again when a line goes dead. So look up the name often, close old lines, and try again after a short pause. And press the “switch over now” button twice a year, on a quiet morning.`,
        cheat(
          'The understudy',
          'Standby: In another house, always up to date|Reader’s copy: For questions, a bit behind|Managed: Updates and backups are theirs|Yours: Tables, queries, rights|Name: Look it up often, don’t write it down|Line dead: Close it, wait briefly, dial again|Rehearsal: Switch over on purpose twice a year',
        ),
      ),
    ],
  ),
  1620: lesson(
    [
      page(
        'A kitchen with its own pantry',
        `An ordinary database is a machine with a disk. Computing and storing are in the same box. If you need more computing power, you buy a larger box, and move all the data into it.

Imagine a restaurant where every stove has its own pantry with the complete supply. A second stove for the evening? Then first carry over two tons of potatoes. That’s how it feels when a database with 2,000 GB is supposed to get a helper. By the time it’s ready, the guests have gone home.`,
        compare(
          'Everything in one box=A new stove brings its own pantry, and it has to be filled first.',
          'Apart=All stoves cook from the same pantry.',
          stack('compute|data', 0),
          stack('compute|compute|compute|shared data', 3),
        ),
      ),
      page(
        'How long does carrying take?',
        `A machine with its own disk has to copy everything before it’s any use. The more there is, the longer it takes.`,
        dial(
          'Gigabytes',
          '100|500|*2000|8000',
          (n) =>
            `With {} GB, a new helper is ready after ${n < 500 ? '12 minutes' : n === 500 ? 'an hour' : n / 500 + ' hours'}. With a shared pantry, it’s about a minute, no matter how much data there is.`,
          (n) => columns(`Own disk:${Math.round((n / 500) * 60)}|Shared:1`, ' min'),
        ),
      ),
    ],
    [
      page(
        'Only the diary goes over the wire',
        `If the pantry is somewhere else, doesn’t everything get slower? It would, if the database kept sending whole pages back and forth. So the newer ones do something clever. They only send the diary: “line 7, price is now 24”. The storage works out the pages from it, all by itself.

And it keeps six copies in three houses. It doesn’t wait for all of them, only for four. If a disk is slow today, nobody notices. Even if a whole house goes dark, four are left, and writing goes on.`,
        runs('House A:1 2|House B:3 4|House C:5 6', [], true),
      ),
      page(
        'Turn the stove off at night',
        `Once computing and storing are apart, one of them can sleep. The data stays where it is, and nothing gets lost.`,
        flip(
          'At noon=Six stoves are on. The pantry has 2,000 GB.',
          'At 3 am=No stoves, no cost for them. The pantry still has 2,000 GB, and you pay for that. The first guest in the morning waits a few seconds until a stove is hot.',
          stack('6 stoves|2000 GB', 0),
          stack('0 stoves|2000 GB', 1),
        ),
      ),
    ],
    [
      page(
        'When is one box enough?',
        `Most of the time! If your data is small and the evenings are quiet, one box with an understudy is simpler and often cheaper. Taking it apart pays off when the demand jumps, when there’s a lot of data, or when many different kitchens want to cook with the same supplies.`,
        cheat(
          'The stove and the pantry',
          'One box: Computing and storing together|Apart: Many stoves, one shared supply|New helper: A minute instead of hours|Six copies: Wait for four|Over the wire: Only the diary, not whole pages|At night: Stoves off, the supplies stay|One box is enough: Little data, a steady day',
        ),
      ),
    ],
  ),
  1621: lesson(
    [
      page(
        'You pay for looking',
        `There’s a kind of rented database where you don’t rent a machine at all. You put your files down, ask a question, and pay for what’s read to answer it. Five dollars for each terabyte. That sounds like nothing.

Ida asks: “How much did we sell in Vienna in March?” The answer is one number. To find it, the service read all six terabytes, including every greeting text and every small picture. That made $30. Then the question ended up on a screen in the hallway, where it’s asked again every hour.`,
        lengths('Needed:30|Read:6000', ' GB', 'one question about March'),
      ),
      page(
        'Row by row or column by column?',
        `The same table can be put on the shelf in two ways. It decides what you have to pick up.`,
        flip(
          'Row by row=Order 1 complete, order 2 complete. Great if you want to see one whole order. For the sum of all prices, you have to touch every one of them.',
          'Column by column=First all dates, then all cities, then all prices. For the sum, you only pick up the prices. The texts and photos stay on the shelf.',
          strip('Mar|Oslo|24|Mar|Rome|38', [2, 5]),
          strip('Mar|Mar|Oslo|Rome|24|38', [4, 5]),
        ),
      ),
    ],
    [
      page(
        'Folders you don’t open',
        `Columns help with “which piece of information?” What’s missing is “from when?” So put each month into a folder of its own and write it on the front: “month 3”. If somebody asks about March, the other eleven don’t even get opened. That’s a [[partition]].

Choose what almost every question asks for anyway, usually the time. But don’t overdo it. A folder for each customer and each hour makes millions of tiny files, and then opening them takes longer than reading them.`,
        runs('Jan:- - -|Feb:- - -|Mar:date city price|Apr:- - -', [], true),
      ),
      page(
        'From $30 to 17 cents',
        `Three steps, and the answer never changes. Only the amount that’s read for it does, and with it the price.`,
        walk(
          'Everything=6 TB for one number: $30.|Three columns=The texts and photos stay on the shelf: $2.10.|Only March=Eleven folders stay shut: 17 cents.|Remember it=On the hallway screen, last hour’s answer is good enough: nothing.',
          (i) => columns(`Cents:${[3000, 210, 17, 0][i]}`),
        ),
      ),
    ],
    [
      page(
        'Ask what it costs first',
        `Before a question runs, the service can tell you how much it’s going to read. Look at that. It takes a second. And set a limit: “no question over one terabyte”. By the way, asking for only ten rows doesn’t help. It shortens the answer, but often everything has been read by then.`,
        cheat(
          'Read less, pay less',
          'Price: For what’s read, not for the answer|Star: Fetches everything, usually too much|Columns: Only touch what’s asked for|Folders: By time, not too small|Only ten rows: Shortens the answer, not the reading|Before: Let it estimate how much is read|Hallway screen: Remember the answer',
        ),
      ),
    ],
  ),
  1622: lesson(
    [
      page(
        'A wall full of drawers',
        `At an old pharmacy, there’s a wall with a thousand drawers. Each has a label. If you know what’s on it, you need one step, no matter how many drawers there are. If you only know “it was something against a cough”, you’ll be there until tonight.

There are databases that work like this. They’re called [[key-value store]]s. You name the label, and get what’s inside within a few milliseconds, with a hundred customers or a hundred million. In return, you have to decide beforehand what goes on the label. And that’s the only really important decision.`,
        labels('grid', 'Eva=4 orders|Ben=9 orders|Noor=2 orders|Mina=6 orders|Theo=1 order'),
      ),
      page(
        'Two parts of a label',
        `One part decides which drawer it is. The other sorts what’s inside. Whatever isn’t on the label can’t be searched.`,
        parts(
          'stack',
          'Eva=The first part. It decides on the drawer. You have to know it exactly.|2026-03-14=The second part. It keeps the cards in the drawer in order. You can ask for “the last three” or “all from March”.|Vienna, $38, …=The contents. You can’t search by that, unless you build a second wall for it.',
        ),
      ),
    ],
    [
      page(
        'The drawer everybody runs to',
        `“Let’s sort by day, that’s tidy.” It is tidy. But today, everybody’s ordering today. A thousand people crowd around one drawer, and on the rest of the wall, there’s dust. Behind each group of drawers is a machine that can only do so much each second. If it’s too much, it says: “Come back later.”

That’s a [[hot partition]]. More money doesn’t help, because the other machines have nothing to do anyway. What helps is a better label: one that’s different for many people. The customer. The order. Almost never the day, the country, or “yes or no”.`,
        columns('Mon:0|Tue:0|Wed:0|Today:1000', '', 'orders in each drawer this minute'),
      ),
      page(
        'First the questions, then the labels',
        `In an ordinary database, you first draw the tables and ask questions later. Here, it’s the other way round, so write the questions down first.`,
        choose(
          'Show Eva’s last orders|Where’s order 4711?|What did Vienna buy?',
          [
            '“{}” gets the label: customer, then day. One drawer, sorted by time.',
            '“{}” gets a second wall with only the order number on the label. The service keeps both walls in step.',
            '“{}” doesn’t belong here at all. That’s a question for columns and folders, once a night.',
          ],
          (i) => strip(['Eva|day', '4711', 'files|columns'][i], [0]),
        ),
      ),
    ],
    [
      page(
        'What if one customer is huge?',
        `A photo agency orders ten thousand books a day. Its drawer is always too full. Then write a number from 0 to 9 after the name: “agency-7”. Now there are ten drawers, and the crowd spreads out. Whoever wants to see everything has to open all ten. That’s the price, so only do it for the one giant.`,
        cheat(
          'A drawer with a good name',
          'First part: Which drawer, must be known exactly|Second part: Sorted inside the drawer|Good label: Many different values, often asked for|Bad label: The day, the country, yes or no|Hot: Everybody at one drawer, the rest idle|One giant: Spread it over ten drawers|Other question: A second wall, or a report at night',
        ),
      ),
    ],
  ),
  1623: lesson(
    [
      page(
        'The elevator says 630 kg',
        `There’s a small sign in every elevator. You’ve never read it, because you’ve never needed to. On moving day, it suddenly becomes important, and you’re standing there with a piano.

In the cloud, there are hundreds of such signs. So many machines, so many helpers at once, so many addresses, so many emails a day. Each is a [[quota]]. They protect you from yourself, for example from a program that starts machines in an endless loop. And they protect the others in the house. Usually, they’re far above what you need. Until they aren’t.`,
        table(
          'What,Allowed,Normal day/Machines,20 at once,4/Helpers,1000 at once,180/Emails,50000 a day,9000',
        ),
      ),
      page(
        'Three kinds of limits',
        `They look the same in the list. But each one needs a different plan, so find out which kind it is.`,
        parts(
          'stack',
          'Can be raised=You write a request, and after minutes or days, somebody says yes. Machines and helpers are like that.|Fixed=Nobody says yes, for any money in the world. You have to build it differently, or divide it.|Refills=So many calls each second. If you wait, there’s more. Slow down and try again.',
        ),
      ),
    ],
    [
      page(
        'The sale on Friday',
        `Everything had been tested. The machines grow by themselves when many people come. On Friday at 10, they started growing, 12, 16, 20, and then nothing more. “Limit reached.” The request for more took until Monday.

The annoying part is that the limit had been known for three years. It was on a page that nobody had ever opened. Automatic growth only works up to the next sign. So before any big day, go through the list once: what do we need at eight times as many visitors, and what does it say there?`,
        columns('9 am:4|10 am:12|11 am:20|Noon:20|Needed:32', '', 'machines on the day of the sale'),
      ),
      page(
        'If the limit is fixed',
        `The database takes 500 lines and no more. At eight times the visitors, 720 are needed. Asking won’t help, but sharing will.`,
        dial(
          'Boxes that share a line',
          '*1|2|4|8',
          (n) =>
            `If {} ${n === 1 ? 'box uses a line' : 'boxes share a line'}, ${720 / n} lines are needed. ${n === 1 ? 'That’s 220 too many.' : n === 2 ? 'It fits, with a bit of air.' : 'That fits easily. Most lines were just sitting there waiting anyway.'}`,
          (n) => columns(`Needed:${720 / n}|Allowed:500`, ' lines'),
        ),
      ),
    ],
    [
      page(
        'An alarm at 80%',
        `Don’t wait until you hit it. A small program looks at all limits once a day and gets in touch at 80%. Then there’s time for a request. And check whether somebody else in the same account is using up the same limit: a test in the playground can block the shop. That’s one more reason for separate accounts.`,
        cheat(
          'The limit nobody read',
          'Can be raised: Ask, days ahead|Fixed: Build it differently or divide it|Refills: Slow down, then try again|Before a big day: Multiply by eight, compare|Alarm: At 80%, not at 100%|Growing by itself: Only up to the limit|Shared: The playground can block the shop',
        ),
      ),
    ],
  ),
  1624: lesson(
    [
      page(
        'The lights stay on',
        `In every power plant, there’s a control room. That’s where switches are flipped and new lines are connected. If the control room burns down, nobody can switch anything anymore. But the lights in the city stay on, because the electricity doesn’t flow through the control room.

It’s the same in the cloud. Starting machines, changing addresses, creating databases: that’s the [[control plane]]. Answering visitors, reading files, saving orders: that’s the [[data plane]]. The first is complicated and fails more often. The second is simple, and built to keep going.`,
        compare(
          'Control plane=Start, change, delete. Dark? Then nothing changes.',
          'Data plane=Read, save, answer. It keeps going.',
          strip('start|change|delete'),
          strip('read|save|answer', [0, 1, 2]),
        ),
      ),
      page(
        'Which of the two is it?',
        `With each step in your emergency plan, ask yourself this question. If the answer’s “control”, the step may fail on a bad day.`,
        choose(
          'Starting ten machines|Reading a photo|Changing an address',
          [
            '{} is something the control room does. If it’s dark, you get an error and no machines.',
            '{} needs no control room. The bucket keeps answering, even if nobody can create a new one.',
            '{} is control room again. A switch that was set up beforehand and checks by itself which house is alive isn’t.',
          ],
          (i) => strip('control|data', [[0, 1, 0][i]]),
        ),
      ),
    ],
    [
      page(
        'The emergency plan that needed the control room',
        `Owlbook’s plan was one line long: “If a house fails, we start new machines in the other one.” That had been tested and worked in three minutes.

But when a whole house fails, you’re not the only one with that idea. Thousands of companies press the same button at the same moment. The control room gets swamped, or it’s hit by the same fault. So the button that’s meant to save you is the least reliable one on exactly that day. A better plan has no button at all.`,
        story(
          '3:00=House A goes dark|3:01=Thousands press “start new machines”|3:02=The control room is overloaded|3:40=Nobody has gotten one yet',
        ),
      ),
      page(
        'What’s needed is already running',
        `If you want to survive the loss of a house without starting anything, the rest have to be enough. Three houses do that cheaper than two.`,
        dial(
          'Houses',
          '*2|3|4|7',
          (n) =>
            `With {} houses, each needs ${6 / (n - 1)} ${n === 7 ? 'machine' : 'machines'}, so that six are left if one goes dark. That’s ${(6 / (n - 1)) * n} in total, ${Math.round((n / (n - 1) - 1) * 100)}% more than you need.`,
          (n) => columns(`Needed:6|Running:${(6 / (n - 1)) * n}`, ' machines'),
        ),
      ),
    ],
    [
      page(
        'As boring as possible',
        `This way of building is called [[static stability]]. When something breaks, the system does the same as before, just with less. Nothing is started, nothing’s changed, nobody decides anything. It costs a few machines that seem to be left over. On a good day, they’re a waste. On a bad one, they’re why you can finish your coffee.`,
        cheat(
          'When the control room goes dark',
          'Control plane: Start, change, delete. More complex|Data plane: Read, save, answer. Simpler|Emergency plan: Only use the data plane|Enough: Even if one house is missing|Three houses: 50% extra instead of 100%|Detour: Set up beforehand, checks by itself|Test: Turn off a house, start nothing',
        ),
      ),
    ],
  ),
  1625: lesson(
    [
      page(
        'Nothing was ever thrown away',
        `The first Owlbook order is from ten years ago: a book about a cat. It’s still in the main database, next to those from this morning. So are 40 million others. Every backup copies the cat along, and every update has to get around it.

Is that bad? It costs $400 a month, reports take 40 minutes, and while they’re running, the shop stutters. On the other hand, everybody needs something from it. The shop, Eva, Ida, and once in ten years, the tax office. So the question isn’t “what can go?” It’s “who’s asking, and how long may it take?”`,
        lengths('This year:120|Years 2 and 3:200|Years 4 to 10:680', ' GB', '40 million orders'),
      ),
      page(
        'Four places you’ve gotten to know',
        `Each of them is brilliant at one thing. And each is a bad idea for the other three. Tap one for the price.`,
        parts(
          'grid',
          'Main database=New orders, changes, everything that has to be exactly right. 40 cents for each GB.|Drawers=“Give me this one”, within milliseconds. 25 cents.|Columns=“Add up everything”, in seconds. 2 cents.|Deep shelf=“Just in case”, back by tomorrow. A fifth of a cent.',
        ),
      ),
    ],
    [
      page(
        'Twice isn’t wrong',
        `It feels untidy to keep the same order in two places. But the shop wants it in rows and quickly, and Ida wants it in columns and complete. No single place can do both well.

The columns cost a twentieth as much. So the second copy of this year’s orders is less than $3 a month. What matters is that there’s one place that’s right. The main database is the truth, and the columns are a copy that’s made anew every night. If the two disagree, everybody knows whom to believe.`,
        wire(
          'Shop:0:0|Main database:1:0|Columns:1:1|Ida:0:1',
          '0>1 orders|1>2 every night|3>2 asks',
          [2],
        ),
      ),
      page(
        'Moving house while people live there',
        `Forty million orders can’t be moved in one go. And the shop stays open while it happens, so it goes in five steps.`,
        walk(
          'Copy=The old years go into the new places, month by month, at night.|Compare=Count and add up: do both sides have the same sum for each month?|Read=The shop first looks in the new place, and in the old one if it’s not there.|Wait=Two weeks without a single “it’s not there”.|Delete=Only now does the main database become small.',
          (i) =>
            strip(
              ['old|copy', 'old|=|new', 'new|old?', 'new|…', 'new'][i],
              [[1], [1], [0], [1], [0]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'May you keep it at all?',
        `There’s one question left, and it isn’t a technical one. Bills have to be kept for years, depending on the country. But the greeting on the first page of the cat book? Eva’s old address? What you no longer need for anything, you’re often not allowed to keep. So decide for each column when it goes, and let the shelf do it by itself. The cheapest gigabyte is still the one you don’t have.`,
        cheat(
          'Ten years of orders',
          'First: Who’s asking, and how long may it take?|New orders: Main database|“This one”: Drawers|“All of them”: Columns, in folders by month|“Just in case”: Deep shelf|Twice: Fine, if one of them is the truth|Move: Copy, compare, read, wait, delete',
        ),
      ),
    ],
  ),
}
