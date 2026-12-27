import {
  cheat,
  choose,
  code,
  compare,
  dial,
  flip,
  knots,
  lanes,
  lesson,
  loop,
  page,
  parts,
  shifts,
  stage,
  steps,
  story,
  strip,
  table,
  talk,
  tiles,
  versus,
  walk,
  wire,
  type Told,
} from '../../read/model.ts'

export default {
  1840: lesson(
    [
      page(
        'Who is holding the puppet?',
        `Until now, the puppets lay on a table, and everybody reached for them. That’s why we needed crowns, rules and cues. But look at how it works in a real theater: Mara finishes the fox and puts it into Ivo’s hands. From then on, it’s Ivo’s fox. Mara doesn’t reach over to fix an ear.

There’s only one fox, and at any time, only one person has it. Nobody has to lock anything, because there’s nobody else who could get in the way. This is called [[ownership]], and it’s the main idea of this unit.`,
        stage('fox:Mara:Here!|king:Ivo:Thanks!', '', 0, true),
      ),
      page(
        'What gets handed over?',
        `In a program, you rarely hand over the thing itself. You hand over a note that says where it lies.`,
        flip(
          'A note=Mara gives Ivo a note: “It’s in drawer 7.” But Mara still remembers the number and can open drawer 7 at any time. Both work on the same thing.',
          'A note, and then forget it=Mara gives Ivo the note and crosses out the number in their own notebook. Now only Ivo knows the way.',
          knots('Mara|Ivo|Drawer', 'Mara>Drawer! still knows|Ivo>Drawer knows'),
          knots('Mara|Ivo|Drawer', 'Ivo>Drawer knows'),
        ),
      ),
    ],
    [
      page(
        'Three ways that need no lock',
        `If you look closely, two people only get in each other’s way if both have the same thing and at least one of them changes it. Take away one of the two, and the problem is gone.

So you can give it away, and then only one person has it. You can copy it, and then everybody has their own. Or you can agree that nobody ever changes it, and then all of them may look at it as long as they like. Most locks in a program can be avoided with one of these three.`,
        table(
          'Way,Who has it,May it change?,What it costs/Give it away,one,yes!!,nothing!!/Copy it,everyone their own,yes!!,time and memory/Never change it,everyone!!,no,nothing!!',
        ),
      ),
      page(
        'What does a copy cost?',
        `A copy is the safest way, and often it’s cheaper than you think. It depends on how much there is.`,
        dial(
          'Megabytes',
          '0.001|1|*100|1000',
          (n) =>
            `Copying {} MB takes about **${n < 1 ? 'a ten-thousandth of a millisecond' : n < 10 ? '0.1 milliseconds' : `${n / 10} milliseconds`}**. ${
              n < 1
                ? 'Don’t even think about it.'
                : n === 1
                  ? 'You’d only notice it in a loop.'
                  : n === 100
                    ? 'In a game, that’s more than half a picture.'
                    : 'And you need the memory twice. Better give it away.'
            }`,
          (n) => ({
            art: 'columns' as const,
            unit: ' ms',
            say: 'At about 10 GB per second',
            bars: [
              ['Copy it', String(n / 10)],
              ['Give it away', '0.0001'],
            ],
          }),
        ),
        1,
      ),
    ],
    [
      page(
        'A compiler that watches',
        `In most languages, “give it away” is only a promise. You can hand over a list and change it anyway, as you’ve just seen. Rust turns the promise into a rule. Every thing has exactly one owner. If you send it to another thread, it’s gone for you, and the next line that touches it doesn’t compile.

Many teams without Rust write the same rule into their style guide: whatever you’ve put into a queue isn’t yours anymore. It costs nothing, and it saves a lot of locks.`,
        code(
          'let bag = vec!["sword", "crown"];\npost.send(bag);\nbag.clear();      // error: value used after move',
          [2],
        ),
      ),
    ],
  ),
  1841: lesson(
    [
      page(
        'Knock, knock, are you there?',
        `There are two ways to give somebody a letter. You can ring the bell, wait until they come to the door, and hand it over. Then you know they have it. Or you put it in the mailbox and walk on. That’s quicker, but you don’t know when they’ll open it, or if they ever will.

Languages like Go have a tool for it called a [[channel]]. You choose how many letters fit in. Zero means hand to hand. Any other number is a shelf, and only when it’s full do you have to wait.`,
        code(
          'post := make(chan string)       // hand to hand\nshelf := make(chan string, 3)   // three places',
          [0, 1],
        ),
      ),
      page(
        'Two people meet at a door',
        `Without a shelf, both always leave the door at the same moment. It’s more than a delivery. It’s also a cue.`,
        choose(
          'Mara comes first|Ivo comes first|both at the same time',
          [
            'If {}, Mara stands there with the letter until Ivo comes. Then both go on.',
            'If {}, Ivo waits at the empty door until Mara brings the letter. Then both go on.',
            'If {}, nobody waits. That’s rare, but nice.',
          ],
          (i) =>
            shifts(
              [
                'Mara:0-2 writes;2-5? waits;5-8* goes on|Ivo:0-5 paints;5-8* reads',
                'Mara:0-5 writes;5-8* goes on|Ivo:0-2 paints;2-5? waits;5-8* reads',
                'Mara:0-4 writes;4-8* goes on|Ivo:0-4 paints;4-8* reads',
              ][i],
              'min',
              ['5 Letter', '5 Letter', '4 Letter'][i],
              '',
              8,
            ),
        ),
      ),
    ],
    [
      page(
        'What does “sent” mean?',
        `When Mara goes on, four different things may have happened. The letter lies on the shelf. Or Ivo has taken it. Or Ivo has read it. Or Ivo has done what it says. The word “sent” is used for all of them, and that’s where many mistakes come from.

A shelf makes things quicker, but it also hides something: the letters on it belong to nobody. If the power fails now, Mara thinks they’ve arrived, and Ivo has never seen them. If it matters, let Ivo send an answer back.`,
        steps('It’s on the shelf|Ivo has it|Ivo has read it|Ivo is done with it'),
      ),
      page(
        'How many places?',
        `A shelf isn’t there to make the slower one of the two any quicker. It only evens out small ups and downs.`,
        parts(
          'grid',
          'None=Both walk in step. Good if you want to know that it’s arrived, and for your first draft.|One=The latest news. If there’s already something in it, replace it.|A few=As many as you need for a short rush. In unit 4, eight were enough.|A thousand=Often a sign that somebody wanted to hide a slow station. It only shows up later.|No limit=Sooner or later, it runs over. Please don’t.',
        ),
        1,
      ),
    ],
    [
      page(
        'Where the idea comes from',
        `Tony Hoare described programs like this in 1978: many small workers that share nothing and only pass each other messages. The title was “Communicating Sequential Processes”, and many languages have built on it since then.

The people behind Go turned it into a sentence that’s easy to remember: “Do not communicate by sharing memory; instead, share memory by communicating.” In our words: don’t leave the fox on the table and argue about it. Give it to whoever needs it next.`,
        story(
          '1973=Carl Hewitt and others describe actors: everyone has a mailbox.|1978=Tony Hoare describes workers that only talk to each other.|1985=In Hoare’s book, the channels get names of their own.|2009=Go is introduced, with channels built into the language.',
        ),
      ),
    ],
  ),
  1842: lesson(
    [
      page(
        'Standing at the wrong door',
        `The theater has two doors. Ivo stands at the front door and waits for the flowers. At the back door, the pizza driver rings, and rings again, and drives away. Ivo is a good listener. But you can only stand at one door.

It’s the same with a line of code that takes something from a queue. It waits there, and as long as it’s waiting, it’s deaf to everything else: other queues, the closing bell, the fire alarm.`,
        lanes('Front|Ivo|Back', '1>0 waits|2>1x pizza!|2>1x hello?|0>1 flowers'),
      ),
      page(
        'One wait for all of them',
        `So we need a wait that’s open on several sides: “Wake me when anything happens, and tell me what it was.”`,
        parts(
          'stack',
          'A letter at the front door=Then Ivo does what’s needed for flowers.|A letter at the back door=Then Ivo takes the pizza.|The closing bell=Then Ivo stops waiting and goes home. Without this case, a thread like that never ends.|Five minutes of silence=Then Ivo checks whether anything’s wrong. That’s a time limit, and it’s just another door.',
        ),
      ),
    ],
    [
      page(
        'Select, race, wait',
        `In Go, this wait is called [[select]]. It lists all cases and takes the first one that’s possible. In JavaScript, you’ve already met it as \`Promise.race\`, and in Python’s asyncio, it’s \`asyncio.wait\`. Even the operating system has one for thousands of connections at once, and every web server is built on it.

It looks different everywhere, but it’s always the same question: which of these things happens first? And you may add as many as you like.`,
        code(
          'select {\ncase letter := <-front:\n    open(letter)\ncase pizza := <-back:\n    eat(pizza)\ncase <-closing:\n    return\ncase <-time.After(5 * time.Minute):\n    look()\n}',
          [0],
        ),
      ),
      page(
        'What if both ring at once?',
        `It sounds like a small detail. But whoever decides this also decides whether the back door ever gets its turn.`,
        flip(
          'Always the front door first=As long as there’s a line in front, nobody opens the back door. With enough letters, that’s forever. You know it as starvation from unit 2.',
          'Toss a coin=Go picks one at random if several are ready. So everybody gets their turn sooner or later, without anybody keeping a list.',
          strip('F|F|F|F|F|F|F|B?', [7]),
          strip('F|B|F|F|B|F|F|B', [1, 4, 7]),
        ),
        1,
      ),
    ],
    [
      page(
        'Always leave a way out',
        `Every wait needs a way to end, even when nothing ever comes. That’s the case that’s missing in most programs, because everything works without it in a test. Only later do you wonder why the program doesn’t stop, or why there are 40,000 sleeping workers after a week.

So make it a habit: whenever you write a wait, write down the closing bell too. It’s one more line, and it’s the difference between “stops cleanly” and “has to be shot down”.`,
        versus(
          'Without a way out: waits forever; nobody notices; more of them every day',
          'With a closing bell: ends when you say so; cleans up; easy to test',
        ),
      ),
    ],
  ),
  1843: lesson(
    [
      page(
        'Everybody has their own room',
        `Imagine a house in which each person has a room with a door that only opens from inside. On the door, there’s a mailbox. If you want something, you write a letter. The person inside opens the letters one by one, does what they say, and perhaps writes back.

Nobody ever stands in somebody else’s room. So there’s never any mess that two people have made together. Such a person is called an [[actor]]: a bit of memory, a mailbox, and a rule for each kind of letter.`,
        loop('Open one letter|Change my own notes|Write letters'),
      ),
      page(
        'What happens to a letter',
        `An actor does one thing after the other, and that’s its superpower. Follow a letter from the slot to the answer.`,
        walk(
          'It arrives=“Give me 80 from the cash box.” Several people may write at the same moment. The mailbox puts the letters in a line.|One at a time=The cash box opens this one. All others wait outside, so nothing can change in the meantime.|Look and change=There are 100 in it, that’s enough. Now there are 20. No lock, because nobody else has a key.|Answer=“Here are your 80.” Then it opens the next letter: “Give me 50.” Sorry, only 20 left.',
          (i) =>
            wire(
              'Ivo:0:0|Mara:0:1|Cash box:1:0',
              [
                '0>2 80, please|1>2 50, please',
                '0>2 80, please',
                '0>2 80, please',
                '2>0 here you are|2>1 sorry',
              ][i],
              [i === 0 ? 0 : 2],
            ),
        ),
      ),
    ],
    [
      page(
        'Let it fall',
        `What if a letter contains nonsense, and the actor falls over? In a program with shared memory, that’s dangerous, because nobody knows what it has left half-finished. Here, only its own room is in a mess. So somebody clears it out, puts a fresh actor in, and the letters in the mailbox are still there.

In Erlang, a language made for telephone systems, that’s the plan and not an accident. Some actors do nothing but watch others and start them again. They call it “let it crash”.`,
        stage(
          'dragon:Pim::down|king:Boss:Next one!',
          'Pim falls over, and the boss sends in a new Pim',
          0,
          true,
        ),
      ),
      page(
        'How many fit into one house?',
        `An actor is tiny as long as it has nothing to do: a few notes and an empty mailbox. So you can have a lot of them.`,
        dial(
          'Thousands of actors',
          '1|10|*1000|2000',
          (n) =>
            `With {} thousand actors and 3 KB each, you need about **${n < 1000 ? n * 3 + ' MB' : (n * 3) / 1000 + ' GB'}**. ${
              n === 1
                ? 'You could even use ordinary threads for that.'
                : n === 10
                  ? 'Ordinary threads get heavy here. Actors don’t.'
                  : n === 1000
                    ? 'That’s a million, and it fits into a laptop.'
                    : 'That’s where WhatsApp was in January 2012: over two million people connected to a single server, built with Erlang.'
            }`,
          (n) => ({
            art: 'columns' as const,
            unit: ' MB',
            say: 'Memory at about 3 KB for each actor',
            bars: [
              ['Actors', String(n * 3)],
              ['A laptop has', '16000'],
            ],
          }),
        ),
        1,
      ),
    ],
    [
      page(
        'Not everything gets easier',
        `Two actors can wait for each other too. If the cashier asks the one with the seating plan something and stands there until the answer comes, and the other one does the same, you have a deadlock with letters. So actors usually don’t wait. They write down what they were doing and open the next letter.

And a mailbox can fill up. If one actor gets more letters than it can open, the line grows longer and longer. Then you need more actors, or a limit on the door.`,
        knots('Cashier|Seats', 'Cashier>Seats? waits|Seats>Cashier? waits'),
      ),
    ],
  ),
  1844: lesson(
    [
      page(
        'Carve, paint, dress',
        `One person can carve a puppet, paint it and sew its clothes. But they’d change tools all the time. If three people sit in a row, each one does the same thing over and over, and hands the puppet on. While Mara paints the first, Pim is already carving the second.

It’s called a [[pipeline]]. Each station has its own thread and its own tools, and between them, there are queues. Nobody shares anything, and nobody has to know who comes before or after them.`,
        wire('Carve:0:0|Paint:1:0|Dress:2:0', '0>1 queue|1>2 queue'),
      ),
      page(
        'As quick as the slowest',
        `Say carving takes two minutes and dressing takes two. What happens to the whole line if painting takes longer than that?`,
        dial(
          'Minutes for painting',
          '1|*2|4|8',
          (n) =>
            `If painting takes {}, a puppet comes out every **${Math.max(2, n)} minutes**.${n === 1 ? ' The painter could be even quicker. It wouldn’t help anybody.' : n === 2 ? ' All stations are equally quick, and nobody waits.' : ' In front of the painter, the pile grows.'}`,
          (n) => {
            const each = [2, n, 2],
              free = [0, 0, 0],
              rows: string[] = []
            for (let p = 0; p < 4; p++) {
              let at = 0
              const bars = each.map((d, k) => {
                const from = Math.max(at, free[k])
                at = free[k] = from + d
                return `${from}-${at}${['', '*', ''][k]} `
              })
              rows.push(`${p + 1}:${bars.join(';')}`)
            }
            return shifts(rows.join('|'), 'min', '', '', 38)
          },
        ),
      ),
    ],
    [
      page(
        'Two numbers that people mix up',
        `How long does one puppet take, and how often does one come out? In a line, those are two different things. The first one is the way through all stations: twelve minutes in the model. The second one is only the slowest station: two minutes.

More people help the second number, but not the first. If a guest is waiting for exactly one puppet, a line doesn’t make it any quicker. If a thousand guests are waiting, it’s the best thing that can happen.`,
        compare(
          'Time through the line=All stations added up. That’s what one guest feels.',
          'One every …=Only the slowest station. That’s what the theater feels.',
          {
            art: 'columns',
            unit: ' min',
            say: 'Carve, paint, dress',
            bars: [
              ['Carve', '4'],
              ['Paint', '2'],
              ['Dress', '6'],
            ],
          },
          {
            art: 'columns',
            unit: ' min',
            say: 'With 2, 1 and 3 people',
            bars: [
              ['Carve', '2'],
              ['Paint', '2'],
              ['Dress', '2'],
            ],
          },
        ),
      ),
      page(
        'How to help the slowest',
        `Find the station with the pile in front of it. That’s the slowest one, without any measuring. And what do you do then?`,
        choose(
          'more people|a cut in the middle|a quicker tool|nothing',
          [
            'Add {} at this station. They all take from the same pile. The puppets may come out in a different order, though.',
            'Make {}: painting becomes “first coat” and “second coat”, with a person each.',
            'Give them {}. If painting gets twice as quick, so does the whole line, until the next station is the slowest.',
            'Do {}, if it’s quick enough. Every other station would only make the pile grow quicker.',
          ],
          (i) =>
            strip(
              [
                'Carve|Paint ×3|Dress',
                'Carve|First coat|Second coat|Dress',
                'Carve|Spray|Dress',
                'Carve|Paint|Dress',
              ][i],
              [[1], [1, 2], [1], []][i],
            ),
        ),
        1,
      ),
    ],
    [
      page(
        'You’ve used one today',
        `When you write \`cat visitors.txt | sort | uniq\` in a terminal, you build a pipeline. Three programs run at the same time, and the system puts a small queue between them. If the last one is slow, the first one has to wait, so the memory never overflows. It’s back pressure, and it comes for free.

A processor works the same way inside, and so does a video on your phone: load, decode, show. Whenever something goes through several steps, a line is worth a thought.`,
        code('cat visitors.txt | sort | uniq | wc -l', [0]),
      ),
    ],
  ),
  1845: lesson(
    [
      page(
        'The plan on the wall',
        `The seating plan hangs on the wall, and thirty people look at it all day. Once an hour, Bo changes something. If you lock it, thirty people wait for one. If you don’t, somebody will look right at the moment when half of it is new.

Here’s a third way. Bo doesn’t touch the plan on the wall. Bo draws a new one in the office, and when it’s finished, hangs it over the old one in a single move. Whoever was still reading the old one keeps it in their hand and finishes reading.`,
        stage('king:Bo:New plan!|fox:Ivo:One moment', '', 0, true),
      ),
      page(
        'Old, but never wrong',
        `Before the change and after it, there’s a complete plan on the wall. What nobody should ever see is something in between.`,
        flip(
          'Changing it on the wall=Pim reads row 1, Bo changes rows 1 and 2, Pim reads row 2. Pim’s plan has never existed.',
          'Hanging up a new one=Pim reads rows 1 and 2 of the old plan. It’s a few seconds old, but it fits together.',
          strip('Row 1 old|Bo changes 1|Bo changes 2|Row 2 new', [0, 3]),
          strip('Row 1 old|New plan|Row 2 old', [0, 2]),
        ),
      ),
    ],
    [
      page(
        'Copy only what’s new',
        `Drawing the whole plan again for one seat sounds expensive. That’s why clever plans are made of pieces, like a tree. If one leaf changes, you need a new leaf, and a new branch that points to it, and so on up to the top. Everything else stays where it is, and both versions use it together.

They can do that because no piece is ever changed. It’s called an [[immutable]] structure. With a million entries, a change needs 21 new pieces instead of a million.`,
        {
          art: 'columns',
          unit: '',
          say: 'New pieces for one change',
          bars: [
            ['8 seats', '4'],
            ['1,000 seats', '11'],
            ['1 million', '21'],
          ],
        },
      ),
      page(
        'Where you’ve seen it before',
        `Once you know the trick, you find it everywhere: something new is made, and the old version stays as long as somebody needs it.`,
        choose(
          'Git|databases|React|the Linux kernel',
          [
            'In {}, every commit is a complete picture of all files. What hasn’t changed is only stored once.',
            'In many {}, a long report sees the data as it was at the start, while others go on writing.',
            'In {}, you never change the state. You make a new one, and by comparing two notes, the page sees what’s different.',
            'In {}, lists that are read all the time are changed this way. The old piece is thrown away when the last reader is gone.',
          ],
          (i) =>
            steps(
              [
                'Commit 1|Commit 2 shares most of it',
                'Report starts|Others write|Report still sees the old state',
                'Old state|New state|Only the difference is drawn',
                'Readers on the old one|Swap|Wait for them|Throw it away',
              ][i],
            ),
        ),
        1,
      ),
    ],
    [
      page(
        'What it can’t do',
        `Two people who draw a new plan at the same time still have a problem. Both start from version 7, both make a version 8, and the second one covers up the first. So before you hang it up, you have to check: is version 7 still on the wall? If not, start again with the new one.

And old pieces have to be cleared away at some point, when nobody’s reading them anymore. In languages with a garbage collector, that happens on its own. In others, it’s the hard part.`,
        talk(
          'Ivo: I’m hanging up version 8, made from 7.|Bo: Wait, we already have an 8.|Ivo: Okay, then I’ll make a 9 from it.',
        ),
      ),
    ],
  ),
  1846: lesson(
    [
      page(
        'Four windows, one plan',
        `It’s ten in the morning, and the tickets for the new play go on sale. There are 200 seats, four windows, and a line around the block. In unit 1, we would have given everybody the same plan, and somebody would have sat on somebody’s lap. In unit 2, we’d have put a crown on it.

Now we do it differently. Only one person has the plan. The windows write little letters, push them through a slot, and get an answer. The plan never leaves its room.`,
        wire(
          'Window 1:0:0|Window 2:0:1|Window 3:0:2|Slot:1:1|Plan:2:1',
          '0>3 seat?|1>3 seat?|2>3 seat?|3>4 one by one',
          [4],
        ),
      ),
      page(
        'Keep the room free',
        `The one with the plan does everything one after the other. So it only works if every single letter is quick.`,
        dial(
          'Milliseconds per letter',
          '0.01|1|*50|12000',
          (n) => {
            const per = 1000 / n
            return `With {} ms per letter, one person can answer **${per >= 1 ? Math.round(per).toLocaleString('en-US') : 'less than one'}** ${per >= 1 ? 'per second' : 'every ten seconds'}.${n === 12000 ? ' That’s what happens if they wait for each payment themselves.' : n === 0.01 ? ' That’s plenty for nearly every theater in the world.' : ''}`
          },
          (n) => ({
            art: 'columns' as const,
            unit: ' ms',
            say: 'One letter, and four windows waiting in line',
            bars: [
              ['One letter', String(n)],
              ['The last in line', String(n * 4)],
            ],
          }),
        ),
      ),
    ],
    [
      page(
        'What belongs in the letter',
        `A good letter contains everything that’s needed to handle it, even if it comes late, or twice. What do you want? Who are you, so that the answer finds its way back? And which wish is it, so that the second copy of a letter isn’t taken for a new wish?

The other half is just as important: what doesn’t belong in the room with the plan. Waiting for money, sending emails, printing. All of that can happen outside, before or after.`,
        table(
          'In the letter,What for/The seat,that’s the wish/Where to answer,so that nobody else gets it!!/A number,so that twice doesn’t count twice!!/A time limit,so that nobody waits forever',
        ),
      ),
      page(
        'One room is full. What now?',
        `If one person really isn’t enough, you still don’t need a lock. You need less work in the room, or a second plan.`,
        parts(
          'row',
          'Split it=One room for the stalls, one for the balcony. Letters go to the room that knows the seat. That works as long as nobody wants seats in both.|Take a stack=Open 100 letters at once, decide them all, and answer them all. It’s often ten times as quick.|Ask a copy=Questions like “what’s free?” go to a photo that’s a second old. Only buying goes through the slot.',
        ),
        1,
      ),
    ],
    [
      page(
        'Crown or letters?',
        `Neither of them is better. A lock is good if the thing is small and the work is over in no time, like a counter. Letters are good if somebody has to take care of something for longer, if things go through several steps, or if the others are sitting in a different computer.

You’ll meet both in every larger program. But whatever you choose, one thing stays hidden so far: how do two processors actually see what the other one has written? For that, we have to go below the stage.`,
        cheat(
          'Letters in one minute',
          'One owner: Whoever has it may change it|Handed over: Not yours anymore|No shelf: You know that it arrived|A shelf: Quicker, but you don’t|Several doors: One wait for all, with a way out|Read a lot, change rarely: Hang up a new version',
        ),
      ),
    ],
  ),
} as Record<number, Told>
