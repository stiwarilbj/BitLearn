import {
  cheat,
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  ladder,
  lengths,
  lesson,
  lines,
  logs,
  page,
  parts,
  race,
  shifts,
  steps,
  story,
  table,
  tiles,
  topo,
  walk,
} from '../../read/model.ts'
import { js, python } from '../../run/model.ts'

export default {
  2110: lesson(
    [
      page(
        'There’s no moment in between',
        `You have a new version. In your head, it goes like this: before, everything’s old, and after, everything’s new. But there are ten servers in Palma alone, and they’re replaced one by one, because somebody has to keep answering. That takes half an hour. Over all five mountains, it’s a week.

So for a week, old and new are working side by side. They talk to each other, and they read the same table.`,
        logs(
          'Monday:new+ old old old old|Wednesday:new+ new+ old old old|Friday:new+ new+ new+ new+ old',
          'Five mountains, one week',
        ),
      ),
      page(
        'Who understands whom?',
        `There are four conversations, not one. New writes, new reads: easy. Old writes, new reads: the new one has to know the old format. New writes, old reads: here it gets dangerous, because the old one was finished *before* the new format existed.

And then there’s the way back. If you have to put the old version in again tomorrow, it’ll find messages from today.`,
        table(
          '|Old reads|New reads\nOld writes|fine|must still know the old format\nNew writes|can’t know it!!|fine',
        ),
      ),
    ],
    [
      page(
        'Two steps, not one',
        `So separate two things that seem to belong together: being *able* to do something, and *doing* it. In the first step, all servers get a version that can read both formats, but still writes the old one. If something goes wrong, you can go back at any time.

Only when really everyone can read it do you throw the switch, and the new format is written. That’s why big changes often consist of three small versions.`,
        flip(
          'In one step=New servers write something that old ones can’t read. For half an hour, one message in four is lost.',
          'In two steps=First everybody learns to read it. Then somebody begins to write it.',
          shifts(
            'Old servers:0-10! can’t read it|New servers:0-10 write the new format',
            'h',
            '',
            '',
            20,
          ),
          shifts(
            'Reading both:0-10 everyone learns;10-20 everyone can|Writing the new one:10-20* only now',
            'h',
            '10 the switch',
            '',
            20,
          ),
        ),
      ),
      page(
        'The switch is not a version',
        `The switch itself should be a setting that you can change within seconds, without a new version: a [[feature flag]]. If the new format causes trouble at 10:14, it’s off again at 10:15.

And throw the old way out only weeks later. The last step, tidying up, is often forgotten, and then every program carries five old formats around. So write a date on every switch.`,
        story(
          ':copy: Monday=Version 2 on all servers. It can read both and writes the old format.|:swap: Thursday=The switch: version 2 writes the new format.|:undo: 10:15=Something’s strange. Switch back, look, repair, switch on again.|:trash: In March=Nobody has written the old format for a month. It’s removed.',
        ),
      ),
    ],
    [
      page(
        'Can you go back?',
        `Before each step, ask: “If it goes wrong in an hour, how do I get back?” If the answer is “just put the old version in”, you may go. If it’s “well, then we’d have to repair the table by hand”, the step is too large. Cut it in two.

In an interview, almost nobody says this by themselves. Draw the week when old and new sit at one table, and you’ll have shown that you’ve done it before.`,
        dial(
          'Step',
          '1|2|*3|4',
          (n) =>
            `Step {} is “${['read both formats', 'write the new one', 'stop reading the old one', 'delete the old data'][n - 1]}”. The way back: **${['put the old version in', 'throw the switch', 'put the old version in', 'there is none'][n - 1]}**.`,
          (n) =>
            logs(
              `Steps:read_both${n > 1 ? '#c' : '#b'} write_new${n > 2 ? '#c' : n === 2 ? '#b' : '~'} stop_old${n > 3 ? '#c' : n === 3 ? '#b' : '~'} delete${n === 4 ? '!' : '~'}`,
            ),
        ),
      ),
    ],
  ),
  2111: lesson(
    [
      page(
        'What’s in a message?',
        `“Mira; 9.1; red; Pilar.” Four values, one after the other. As long as both sides know the order, that’s enough. Then you take the color out, because nobody needs it, and add the sky in the end. The old program now reads “Pilar” as the color and “clear” as the person.

It doesn’t report an error. That’s the worst thing about it. It just writes nonsense into the catalog.`,
        logs(
          'Written:Mira#a 9.1#a Pilar#b clear#c|The old one reads:star=Mira#a mag=9.1#a color=Pilar! who=clear!',
          'The same values, in the wrong places',
        ),
      ),
      page(
        'Every field has a number',
        `So write a small number in front of each value: 1=Mira, 2=9.1, 4=Pilar, 5=clear. Now the order doesn’t matter, and something may be missing. Whoever finds a number that they don’t know *skips* it.

Google’s Protocol Buffers do it this way, and so does Thrift. The names of the fields aren’t in the message at all. That makes it small, and you can even rename a field without anyone noticing.`,
        python(
          `message = "1=Mira;2=9.1;4=Pilar;5=clear"
old_fields = {1: "star", 2: "brightness",
              3: "color", 4: "seen by"}
skip_unknown = False             # try True

star = {}
for part in message.split(";"):
    number, value = part.split("=")
    name = old_fields.get(int(number))
    if name is None:
        if skip_unknown:
            continue
        print("What's number", number + "? I give up.")
        star = None
        break
    star[name] = value

print("the old program reads:", star)`,
          'Let the old program skip what it doesn’t know. Set `skip_unknown` to `True`.',
          'skip_unknown = False             # try True ~> skip_unknown = True',
          "the old program reads: {'star': 'Mira', 'brightness': '9.1', 'seen by': 'Pilar'}",
        ),
      ),
    ],
    [
      page(
        'A number is burned forever',
        `The color had number 3. It’s gone now, so number 3 is free again, isn’t it? No. Somewhere, there’s still a message from last year in the log: “3=red”. If the sky gets number 3, this old star has a red sky from now on.

So write it into the plan: “3 is burned, it used to be the color.” Numbers are free. An honest gap is cheaper than a clever reuse.`,
        code(
          `message Star {
  string name       = 1;
  double brightness = 2;
  reserved 3;            // used to be "color"
  string seen_by    = 4;
  string sky        = 5;
}`,
          [3],
          'The format makes sure that nobody takes 3 again',
        ),
      ),
      page(
        'Never “required”',
        `You add the sky and mark it as required: every star has to have one. That sounds tidy. But all the messages from before don’t have it, and now your program refuses three years of stars.

In the other direction, it’s the same: if you ever want to remove a required field, all the old programs refuse. That’s why the current version of Protocol Buffers doesn’t even have the word anymore. Check it in the program that needs it, not in the format.`,
        flip(
          'Required=An old message without a sky: “invalid”. Refused, forty billion times.',
          'May be missing=An old message without a sky: “not known”. The page shows a dash.',
          table('Star|Sky|\nMira, 2023|–|refused!!\nVega, 2026|clear|fine'),
          table('Star|Sky|\nMira, 2023|–|fine\nVega, 2026|clear|fine'),
        ),
      ),
    ],
    [
      page(
        'And with JSON?',
        `With JSON, the names take the place of the numbers: {"star": "Mira"}. That’s easier to read, and the same rules apply. Ignore what you don’t know. Never change the *meaning* of a name: if “brightness” was in one unit and now it’s in another, it needs a new name. And never use an old name for something new.

Four rules, for every format in the world. Put them on the wall.`,
        tiles(
          ':plus: Adding=Always allowed. It may be missing.|:eye: Not known=Skip it, don’t complain. And pass it on.|:trash: Removing=Allowed, but the number or name is burned.|:x: Changing the meaning=Never. Take a new field.',
        ),
      ),
    ],
  ),
  2112: lesson(
    [
      page(
        'The furniture has to go, the shop stays open',
        `The catalog is to move into a new store. Forty billion rows, and the copying takes three days. The simplest plan: put up a sign, “closed until Thursday”, copy, open again. For a small shop, that’s absolutely fine, and you should say so.

Night Watch can’t close. 2,800 flashes a second are looked up in it. So you have to move while people are walking in and out.`,
        compare(
          ':home: Closed for three days=One script, one weekend, hardly any risk. If you may, do it.',
          ':swap: Move while it’s open=Five steps, several weeks. And in return, nobody notices.',
        ),
      ),
      page(
        'Copying first is the obvious mistake',
        `You begin copying on Monday. On Thursday, it’s done. But on Tuesday, Kai changed a star whose row had been copied on Monday. The new store has Monday’s value. And you wouldn’t notice, because the number of rows is right.

So first, make sure that everything *new* arrives in both places. Only then copy what’s old. The order decides, not the amount of work.`,
        shifts(
          'Copy first:0-3 copy;3-6 write to both|Changes:0-3! lost;3-6 arrive',
          'days',
          '3 the gap ends',
          'What’s changed during the copying is missing in the new store',
        ),
      ),
    ],
    [
      page(
        'Five steps',
        `This is the recipe, and it’s always the same one. Each step can be undone, except for the last. Read it twice, and then try to explain it to someone. You’ll need it in every third interview.

By the way: when copying, don’t overwrite something that’s newer. If the new store already has a row with a larger version number, the copy leaves it alone.`,
        walk(
          ':copy: Write to both=Every change goes to the old and the new store. The old one is still the truth.|:folder: Copy=Bring in what’s old, piece by piece, for days. Never overwrite anything newer.|:search: Compare=Row by row. Find out why something’s different, and repair it.|:swap: Read from the new one=First for one of a hundred questions, then for all.|:trash: Stop=Nothing goes to the old one anymore. After this, there’s no way back.',
        ),
      ),
      page(
        'Writing to both can go wrong as well',
        `Your program writes to the old store, and then its power goes out. The new store has never heard of the change. Two places, one program: you’ve met this gap several times now.

And you know the way out. Write *once*, into the log, and let both stores read from it. Then they can’t miss anything. Or the old store passes on its own changes, with the change data capture from unit 10.`,
        flip(
          'Write twice=The program dies in the middle. The two stores are different, forever.',
          'One log, two readers=The program writes once. Both stores catch up from their bookmark.',
          topo(
            'worker Program:0:0.6x|database Old:2:0*|database New:2:1.2',
            'Program>Old:88|Program>New:88x',
          ),
          topo(
            'worker Program:0:0.6|log Log:1.4:0.6*|database Old:3:0|database New:3:1.2',
            'Program>Log:88|Log>Old:88|Log>New:88',
          ),
        ),
      ),
    ],
    [
      page(
        'How do you turn the sign?',
        `Not for everyone at once. First, one question out of a hundred goes to the new store, then ten, then half. If the answers get slower or errors come up, you turn the slider back, and it takes a second.

Leave it at a hundred percent for a week, *with* the old store still being filled. That’s your life insurance. It’s expensive to run two stores for a month. It’s more expensive to have none.`,
        lines(
          'Reads from the new store:0 0 1 10 50 100 100 100|Still written to the old one:100 100 100 100 100 100 100 0',
          'eight weeks',
          '%',
        ),
      ),
    ],
  ),
  2113: lesson(
    [
      page(
        'It’s right on your desk',
        `The new search is finished. All 400 tests pass. But real people ask questions that nobody has thought of: names with accents, stars at the edge of the sky, thirty words in one line. You’ll only find out in real life, and by then it’s embarrassing.

Unless you use real life beforehand, without anyone noticing.`,
        lengths(
          'Questions in your tests:400|Questions in one hour of real life:10800000',
          '',
          'Who’s going to find the rare mistakes?',
        ),
      ),
      page(
        'Ask both, show one',
        `Somebody searches for “Mira”. The question goes to the old search, and its answer is shown, as always. *In addition*, a copy of the question goes to the new one. Its answer isn’t shown. It’s compared with the old one, and if they’re different, there’s a note about it.

That’s called [[shadow traffic]]. The new system lives a real life with real questions, but it has no influence.`,
        ladder(
          'Visitor|Old|New',
          '0>1:4:16:Mira?|1>0:24:36:12 entries!|1>2:24:38:Mira?|2>1:56:70:11 entries',
          '1:80:note: not equal!',
        ),
      ),
    ],
    [
      page(
        'Make the comparison useful',
        `After an hour, there are a million differences. You look at the first ten: the same stars, only in another order. Then the time stamp, which is always different. That’s noise, and the three real mistakes drown in it.

So before you compare, make both answers alike: sort them, leave out the time stamp, round the numbers. And group what’s left, so that a mistake that happens 9,000 times is only *one* line in the list.`,
        js(
          `const old = [
  { stars: ["Vega", "Mira"], at: "22:00:01" },
  { stars: ["Müller 7"], at: "22:00:03" },
]
const fresh = [
  { stars: ["Mira", "Vega"], at: "22:00:04" },
  { stars: [], at: "22:00:06" },
]
const tidy = false                 // try true

const plain = answer => tidy
  ? JSON.stringify([...answer.stars].sort())
  : JSON.stringify(answer)

let different = 0
old.forEach((answer, i) => {
  if (plain(answer) === plain(fresh[i])) return
  different += 1
  console.log("not equal:", answer.stars, fresh[i].stars)
})
console.log(different, "of", old.length, "are different")`,
          'Sort the stars and leave out the time before comparing. Set `tidy` to `true`.',
          'const tidy = false                 // try true ~> const tidy = true',
          '1 of 2 are different',
        ),
      ),
      page(
        'Careful with everything that writes',
        `Reading twice is harmless. *Writing* twice isn’t. If the new booking system also gets a copy of each booking, it might send a second mail, or reserve the telescope a second time. For everything that has an effect, the new one needs a world of its own: its own table, and a mailbox that nobody receives.

And think of the load. If you send everything twice, the machines behind it have twice the work. Begin with one percent.`,
        parts(
          'row',
          ':search: Searching=May be asked twice. Nothing happens.|:pin: Booking=Only into a table of its own.|:mail: Sending mail=Never for real. Write down what would have been sent.|:database: The catalog behind it=Is asked twice. Watch its load.',
        ),
      ),
    ],
    [
      page(
        'Sometimes the old one is wrong',
        `You’re looking at the list of differences, and one of them is strange: the new search finds a star, and the old one doesn’t. For four years, nobody noticed that stars without a name can’t be found.

That happens almost every time. So don’t simply assume that “different” means “the new one is broken”. And decide consciously whether the new one should copy the old mistake. Sometimes there’s a program out there that relies on it.`,
        table(
          'Difference|Who’s right?|What to do\n“Müller 7” is missing|the old one|repair the new one!!\nA star without a name|the new one|leave it, tell people\nAnother order|both|ignore it',
        ),
      ),
    ],
  ),
  2114: lesson(
    [
      page(
        'The best test is one mountain',
        `You’ve tested, compared, and looked at everything. And still, there’s something you don’t know. So don’t give the new version to everybody at once. Give it to one mountain, and look.

If it’s broken, one of five has a bad night, and the four others take over. If you’d given it to all of them, there’d be no sky tonight. The group that would be hit by a mistake is called the [[blast radius]], and you’re the one who decides how large it is.`,
        topo(
          'dome Andes:0:0.6x|dome Cape:1:0*|dome Hilo:2:0*|dome Palma:1:1.2*|dome Alice:2:1.2*',
          'Cape-Hilo|Palma-Alice|Cape-Palma|Hilo-Alice',
        ),
      ),
      page(
        'Some mistakes need time',
        `A version that crashes shows itself within a minute. But one that never quite gives back its memory runs well for 30 hours, and then it dies. And another one only miscounts when the date changes, or on Sunday, or when the moon is full.

So the question isn’t “has it been looking good for ten minutes?”, but “has it been through everything that happens here in a week?”`,
        lines('Memory:10 22 35 47 60 73 86 100|Errors:0 0 0 0 0 0 1 90', '30 hours', '%'),
      ),
    ],
    [
      page(
        'Wave by wave',
        `First one server, then one mountain, then two, then the rest. In between, wait, and wait for longer than feels right. Amazon calls this “bake time”: the new version is in the oven, and nobody opens the door.

The waves may get larger, because your trust grows as well. But the first one is always as small as possible, and it never hits the most important place. And not on a Friday.`,
        walk(
          ':server: One server=In Alice, at noon. An hour.|:telescope: One mountain=Alice, for two nights.|:users: Two more=The Cape and Hilo, for two nights.|:globe: The rest=The Andes and Palma. Now everybody has it.',
        ),
      ),
      page(
        'Compare it with the others, not with yesterday',
        `How do you see whether the new version is worse? If the errors go up tonight, it might be the weather. So don’t compare Alice today with Alice yesterday. Compare it with the Cape, *at the same time*, which still has the old version.

If both get worse, it’s the weather. If only Alice does, it’s you. A program can do this by itself and take the version back without waking anyone.`,
        choose(
          'Alice 4%, Cape 0.1%|Alice 4%, Cape 4%|Alice 0.1%, Cape 0.1%',
          [
            'Errors: {}. **It’s the new version.** Take it back, right away.',
            'Errors: {}. It’s **something else**: the line, the weather, Palma.',
            'Errors: {}. **Go on waiting**, and then the next wave.',
          ],
          (i) =>
            columns(
              ['Alice, new:4|Cape, old:0.1', 'Alice, new:4|Cape, old:4', 'Alice, new:0.1|Cape, old:0.1'][
                i
              ],
              '%',
            ),
        ),
      ),
    ],
    [
      page(
        'Settings are versions, too',
        `Some of the biggest outages in the world weren’t caused by a new program, but by a new *setting*: one line in a file that went to all the machines in the world within seconds. No waves, because “it’s only a setting”.

A wrong number breaks just as much as a wrong program. So send settings the same way: checked, one mountain first, and with a way back. It’s one of the most expensive lessons of the last twenty years, and you’re getting it for free.`,
        race('A program:604800|A setting:8', 's', 'How long until a mistake is everywhere'),
      ),
    ],
  ),
  2115: lesson(
    [
      page(
        'The range is overflowing',
        `The range from Ma to Mi has 512 GB on one machine, and the disk is full in two days. It has to be cut, and one half has to move to another machine. In unit 9, that was one sentence: “then half of it moves, quietly.”

But how do you move 256 GB while 50 MB of new things arrive every second? When you’re done copying the end, the beginning is already out of date.`,
        columns('To carry away:256|New per hour:180', ' GB', 'It fills up while you’re carrying'),
      ),
      page(
        'First the photo, then the news',
        `Take a photo: everything as it is at this moment, together with the bookmark in the log. Carry the photo over. That takes an hour, and in this hour, 180 GB of news have come in. So carry these over as well, read from the bookmark on. That takes less time, so there’s less news. And so on.

Each round is shorter than the one before, *if* you’re carrying faster than the others are writing. If you aren’t, you’ll never arrive.`,
        dial(
          'Copy speed',
          '40|*100|200',
          (n) =>
            `With {} MB a second against 50 MB of news, ${n < 50 ? 'you’ll **never** catch up' : `the copy arrives after **${n === 100 ? '1.4 hours' : '28 minutes'}**`}.`,
          (n) =>
            shifts(
              n < 50
                ? 'Photo:0-6.4! 256 GB|News:6.4-12! still more'
                : n === 100
                  ? 'Photo:0-2.6 256 GB|News:2.6-3.9 128 GB;3.9-4.5;4.5-4.8;4.8-5* done'
                  : 'Photo:0-1.3 256 GB|News:1.3-1.6;1.6-1.7* done',
              '',
              '',
              '',
              12,
            ),
        ),
      ),
    ],
    [
      page(
        'The last few megabytes',
        `You’ll never be completely equal, because there’s always something new. So in the end, there has to be a short moment in which nobody writes. Wait until there are only 5 MB left, stop the writers, carry over the rest, change the sign on the map, and go.

That’s 90 ms. The programs try again by themselves, and nobody notices. If you’d stopped at 50 GB, it would have been eight minutes.`,
        flip(
          'Stop early=50 GB left. Nobody can write for eight minutes.',
          'Stop late=5 MB left. Nobody can write for 90 ms.',
          shifts('Copy:0-30 photo;30-40 news|Writing:0-40 goes on;40-60! closed;60-70 goes on', ''),
          shifts(
            'Copy:0-30 photo;30-48 news;48-54 more news|Writing:0-54 goes on;54-54.6!;54.6-70 goes on',
            '',
          ),
        ),
      ),
      page(
        'Who still has the old map?',
        `The sign has been changed, but a few programs still have the old map in their heads. They go to the old machine and want to write “Mira” there. If it simply accepts that, Mira’s change is lost.

So the old machine has to know that it’s no longer responsible: “Moved. Look at the map again.” And to be on the safe side, each range has a number that goes up with every move. Whoever comes with the old number is sent away. It’s the fence from unit 5 again.`,
        ladder(
          'Program|Old|New',
          '0>1:6:18:Mira, map 7|1>0:24:36:moved! map 8|0>2:50:64:Mira, map 8|2>0:72:84:done',
        ),
      ),
    ],
    [
      page(
        'Slowly, on purpose',
        `You could copy with 300 MB a second. The disk can do it. But then it has nothing left for the people who are waiting for an answer, and the reason for the move, that the machine is overloaded, gets worse because of the move.

So copying always gets a speed limit. And begin early: at 70 percent, not at 95. If you begin when the house is on fire, you’re carrying boxes through the flames.`,
        compare(
          ':clock: Begin at 70 percent=Two weeks of time. 60 MB a second, and nobody notices.',
          ':flame: Begin at 95 percent=Two days of time. Full speed, and everybody notices.',
        ),
      ),
    ],
  ),
  2116: lesson(
    [
      page(
        'The new one is finished. The old one lives on',
        `For a year, there’s been a new way of asking the catalog. It’s quicker and tidier. But the old one is still running, because “somebody might still be using it”. It needs a server, someone has to update it, and each change has to be made twice.

Almost every company has a dozen such ghosts. Building something new is only half of the work. The other half is to switch the old one off.`,
        lines(
          'Work for the new one:2 5 6 6 6 6 6|Work for the old one:6 5 5 5 5 5 5',
          'one year',
          'days a month',
        ),
      ),
      page(
        'Who’s still there?',
        `First, you need to know who’s still using it. Not roughly, but with names. Every call carries the key of its university, so count: who, how often, and when last. Then “somebody” becomes a list with 48 lines, and a list can be dealt with.

Look at a whole year, if you can. There are programs that only run on December 31.`,
        table(
          'University|Calls per day|Last seen\nLyon|40,000|now\nKyoto|12|this morning\nBogotá|1|Dec 31!!\nLeeds|0|2 years ago',
        ),
      ),
    ],
    [
      page(
        'A mail to everyone reaches no one',
        `“The old interface will be switched off on June 30.” You write that on your website and send it to all. Four people read it. On July 1, forty call.

Write to each one personally, with *their* number: “Your program ‘night-report’ still makes 12 calls a day.” Enclose an example of how it’s done now, with their own question. The less work they have with it, the sooner they’ll do it.`,
        flip(
          'To everyone=“Dear users, please note the changes to our interface.”',
          'To one person=“Hello Kenji, ‘night-report’ in Kyoto still asks the old way, 12 times a day. This is the new line.”',
          columns('Have changed it:4|Haven’t:44', ''),
          columns('Have changed it:31|Haven’t:17', ''),
        ),
      ),
      page(
        'A rehearsal',
        `Some still won’t react. Nobody knows who wrote the program anymore, and the mails go to someone who’s left. These people only notice something when it *stops working*.

So announce a rehearsal: on Tuesday from 10 to 11, the old way is off. Then it comes back. For one hour, there are a few angry calls, and now you have names. Two weeks later, for half a day. That’s kinder than it sounds. A loud hour in May is better than a dead system in July.`,
        shifts(
          'Old way:0-30 on;30-33!;33-44 on;44-50! off;50-60 on;60-75? gone',
          'days',
          '60 switched off',
          '',
          75,
        ),
      ),
    ],
    [
      page(
        'Then really do it',
        `On the day, switch it off, but don’t delete it yet. Leave it lying there for two weeks. If somebody turns up after all, you can switch it on again within a minute.

After that, remove everything: the server, the code, the tables, the alarms, the page in the handbook. What’s left will confuse someone in three years. And then celebrate it. Whoever removes 40,000 lines has done more for the system than someone who’s added 4,000.`,
        steps(
          'Count by name who’s using it|Write to them personally, with an example|Rehearse: off for an hour, then half a day|Switch it off, but don’t delete it yet|Two weeks later, clear everything away',
        ),
      ),
    ],
  ),
  2117: lesson(
    [
      page(
        'Twelve weeks until spring',
        `The catalog is getting a new format and a new store. Forty billion entries in 8,000 ranges. Every night, 2,800 flashes a second at peak, 48 universities are connected, and Pilar has just come out of the snow. It has to be ready in twelve weeks, before the best observing time.

You have all the tools for it. Now they have to be put into an *order*.`,
        shifts(
          'Read both:0-2 learn|Write both:2-10 from here on|Copy:3-8 in waves|Compare:3-10 all the time|Read the new one:8-10* go|Old one off:10-12?',
          '',
          '',
          'Weeks until spring',
          12,
        ),
      ),
      page(
        'Say what the way back is',
        `Put one more column next to your plan: “how do we get back from here?” If something is written there for every line, you’ll sleep well. There’s exactly one line where nothing is: the moment when the old store no longer gets anything new.

Put this line as late as possible, and don’t cross it because the calendar says so, but because the numbers do: a week without a single difference.`,
        table(
          'Step|Way back\nLearn to read both|old version\nWrite both|switch off\nCopy|delete the copy\nRead the new one|slider to 0\nStop the old one|none!!',
        ),
      ),
    ],
    [
      page(
        'The peculiarity that nobody remembers',
        `One of forty ranges is different. Eleven years ago, somebody entered brightness with a comma in place of a point, only in the south, only for two months. It isn’t written down anywhere, and the person who did it has a bakery in Porto now.

In every old system, there’s something like this. You can’t know it, but you can plan for it: with a small first wave, and a comparison that shouts right away.`,
        python(
          `ranges = {n: "9.1" for n in range(1, 41)}
ranges[31] = "9,1"               # from the year 2015
first_wave = 40                  # try 5

def move(text):
    return float(text) if "." in text else None

broken, moved, wave = 0, 0, first_wave
todo = list(ranges)
while todo:
    now, todo = todo[:wave], todo[wave:]
    bad = [n for n in now if move(ranges[n]) is None]
    moved += len(now)
    print(f"wave of {len(now):2}: {len(bad)} went wrong")
    if bad:
        broken = len(now)
        print("stop! look at range", bad[0])
        break
    wave = min(wave * 2, 10)
print("ranges to check again:", broken)`,
          'Begin with a small wave. Set `first_wave` to `5`.',
          'first_wave = 40                  # try 5 ~> first_wave = 5',
          'ranges to check again: 10',
        ),
      ),
      page(
        'Slices, not layers',
        `You could first convert *all* ranges, then compare *all* of them, then switch *all* of them over. Then after ten weeks, you still don’t know if the whole thing works. Do it the other way around: take one range *all the way through* all the steps, then ten, then a hundred.

After the first week, there’s already one star that’s read from the new store, by real people. From then on, it’s only repetition. And if the project is stopped, everything that’s done is done.`,
        flip(
          'In layers=For ten weeks, there’s a lot of work and nothing that anyone can use.',
          'In slices=After one week, one range is completely finished.',
          shifts('Copy:0-4 all|Compare:4-8 all|Switch:8-12* all', 'weeks', '', '', 12),
          shifts(
            'One range:0-1* done|Ten:1-2* done|Hundreds:2-5* done|The rest:5-10* done',
            'weeks',
            '',
            '',
            12,
          ),
        ),
      ),
    ],
    [
      page(
        'What goes with you from the move',
        `Old and new always live together for a while. So first learn to read it, then write it. Fields come and go, but their numbers stay burned. Write to both, copy, compare, turn the sign, and only then stop. One mountain first. And say goodbye to the old things properly.

It’s spring. Everything’s running, and it looks good. But does it also hold when it matters? There’s only one night on which you can find out in advance.`,
        cheat(
          'Change it while it runs',
          'Versions: First everyone can read it, then somebody writes it|Fields: Add, skip, burn, never “required”|Moving: Both, copy, compare, read, stop|Dark: Ask both, show the old answer|Waves: One mountain, wait, then twice as many|Splitting: Photo, news, and a very short stop|Goodbye: Names, a personal mail, a rehearsal|Plan: Slices, with a way back in each line',
        ),
      ),
    ],
  ),
}
