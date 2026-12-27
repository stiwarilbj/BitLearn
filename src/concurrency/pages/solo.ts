import {
  anatomy,
  cheat,
  choose,
  code,
  compare,
  dial,
  flip,
  lanes,
  lesson,
  loop,
  page,
  parts,
  runs,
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
  type Told,
} from '../../read/model.ts'

export default {
  1833: lesson(
    [
      page(
        'Watching glue dry',
        `Pim glues the fox’s ear. Now it has to dry for ten minutes. Pim could hold the fox and look at it the whole time, of course. But the glue doesn’t care whether anybody’s watching.

Most programs do exactly that. They ask a database something and stand there until the answer comes. Compared to a calculation, that’s an eternity, and during all that time, a thread has its hands full with nothing. The question of this unit is: what if one person did all of it, and simply never stood around?`,
        shifts('Pim:0-2 glue;2-12! stares;12-15* paint', 'min', '', '', 15),
      ),
      page(
        'How much of it is waiting?',
        `Say a puppet needs five minutes of work and some time to dry. The longer it dries, the more puppets fit into the gap.`,
        dial(
          'Minutes to dry',
          '0|5|*10|45|495',
          (n) =>
            `With {} minutes of drying, Pim can look after **${(5 + n) / 5} ${n ? 'puppets' : 'puppet'}** at the same time without ever getting stressed.${n === 495 ? ' That’s what a server is like: a tiny bit of work, and then a long wait for others.' : n === 0 ? ' It’s all work, so there’s nothing to gain.' : ''}`,
          (n) =>
            shifts(
              `Work:0-${(500 / (5 + n)).toFixed(1)} |Waiting:${(500 / (5 + n)).toFixed(1)}-100?`,
              '%',
              '',
              '',
              100,
            ),
        ),
      ),
    ],
    [
      page(
        'What a waiting thread costs',
        `You could also hire more people. One thread for each puppet, and each of them stares at their own glue. That’s easy to write, and for a few hundred it works well.

But a thread is a real employee. The operating system reserves a place for its notes, puts it on its lists, and has to swap it in and out. With 10,000 of them, you pay for 10,000 people who are doing nothing. A puppet that dries on a shelf only needs a little label: “Dry at 12 past, then paint.”`,
        compare(
          'One person for each puppet=Easy to write. Everyone waits on their own.',
          'One person, many labels=Hardly any memory. But this one person mustn’t stop anywhere.',
          stage('fox:Ivo:zzz|king:Mara:zzz|dragon:Pim:zzz', '', 0, true),
          stage('fox:Pim:Next, please!', '', 0, true),
        ),
      ),
      page(
        'A function that takes a break',
        `For one person to do all of it, a function must be able to stop in the middle and go on later.`,
        walk(
          'Start=The function runs like any other: it glues the fox.|await=“I need ten minutes, and I don’t need any hands for that.” The function puts down its notes and steps aside.|Meanwhile=The loop looks for somebody else who can go on. It glues the king and the owl.|Continue=The ten minutes are over. The function picks up its notes and goes on in the next line, as if nothing had happened.',
          (i) =>
            code(
              'async def fox():\n    glue("ear")\n    await dry(10)\n    paint("ear")',
              [[1], [2], [], [3]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'What it’s called',
        `Such a function is a [[coroutine]], and the place where it steps aside is marked with \`await\`. The one who goes around and asks “who can go on?” is the [[event loop]].

This has a lovely side effect. Two coroutines can only swap at an \`await\`. Between two of them, nobody gets in between. Compare that with threads, where it could happen after every little step. You can see all the dangerous places with your own eyes, because they have a name.`,
        anatomy(
          'async:may take breaks|def fox:the name|():a call only prepares it, and the loop picks it up',
        ),
      ),
    ],
  ),
  1834: lesson(
    [
      page(
        'Three lines, one surprise',
        `Read these three lines and imagine what they print. Most people say “1, 2, 3” the first time. But it’s “1, 3, 2”, on every computer in the world, every time.

This isn’t a [[race|race condition]]. There’s only one person, and that person follows strict rules. The zero only says that the second line may go into the waiting room without any delay. But nobody looks into the waiting room before the script is done.`,
        code('console.log(1)\nsetTimeout(() => console.log(2), 0)\nconsole.log(3)', [1]),
      ),
      page(
        'Two waiting rooms',
        `When the script is done, the loop picks the next one. In JavaScript, there are two waiting rooms, and one of them has priority.`,
        parts(
          'grid',
          'Now=The script that’s running. It always runs to its end. Nobody can interrupt it, not even a click.|Next=The front desk. Whoever comes after an await or a “then” sits here. It’s emptied completely before anything else happens.|Later=The back room. Timers, clicks and answers from the network sit here. The loop takes one of them, and then checks the front desk again.|Picture=Between two of them, the browser may paint the screen.',
        ),
      ),
    ],
    [
      page(
        'Round and round',
        `You can think of the loop as a very patient person with a very simple job. Take one thing from the back room and do it. Then empty the front desk. Paint a picture if it’s time for one. Start again.

It does that all day. Your click on “Buy” is one such thing, and so is the end of a download. The word for the front desk is [[microtask]], and the ones from the back room are simply called tasks.`,
        loop('Take one task|Empty the front desk|Paint if it’s time'),
      ),
      page(
        'Cutting in line',
        `The front desk is emptied completely, including everyone who comes in the meantime. That’s practical, and also a bit dangerous.`,
        flip(
          'Three at the front desk=Next, next, next, and then the click from the back room gets its turn. Nobody even notices.',
          'One that always calls another=Whoever’s done calls the next one, and that one calls another. The back room never gets a turn, and the page freezes, although no loop is in sight.',
          runs('Front:N N N · ·|Back:· · · C ·|Screen:· · · · P', [3, 4], true),
          runs('Front:N N N N N|Back:· · · · ·|Screen:· · · · ·', [], true),
        ),
        1,
      ),
    ],
    [
      page(
        'Read it like a script',
        `With three questions, you can work out the order of any script. What runs right away? Write it down from top to bottom, and don’t forget: inside an async function, everything up to the first \`await\` also runs right away.

Then: who’s at the front desk? And last: who’s in the back room, and how long must they wait? In interviews, people like to ask exactly this. But it’s more useful at your desk, when a value isn’t there yet although the line above it has “already run”.`,
        table(
          'What you write,When it runs/An ordinary line,now/Up to the first await,now/After an await or in a then,next!!/setTimeout or a click,later!!/An answer from the network,later!!',
        ),
      ),
    ],
  ),
  1835: lesson(
    [
      page(
        'Three times in line, or three lines?',
        `You need bread, stamps and a haircut. With the bread, you just stand there until it’s done. But at the post office, you can take a number, and at the hairdresser’s, you can say “I’ll be back at three”. Whoever asks everywhere first and waits afterward is home by lunch.

In code, it’s one small word. \`await\` means: “I’m not going on before this is here.” If you put it in front of every call, you’ve built a line where nobody asked for one.`,
        shifts('Bread:0-2|Stamps:2-3.5|Haircut:3.5-6.5', 'h', '6.5 Home', '', 7),
      ),
      page(
        'Sum or longest?',
        `Say a page sends several requests, and each of them takes 200 milliseconds. How long until all of them are here?`,
        dial(
          'Requests',
          '1|3|*5|10|20',
          (n) =>
            `With {} ${n === 1 ? 'request' : 'requests'}, it’s **${(n * 0.2).toFixed(1)} s** in a row, and **0.2 s** all at once.${n === 20 ? ' People leave a page over four seconds.' : ''}`,
          (n) => ({
            art: 'columns' as const,
            unit: ' s',
            say: 'Until all answers are here',
            bars: [
              ['In a row', (n * 0.2).toFixed(1)],
              ['At once', '0.2'],
            ],
          }),
        ),
      ),
    ],
    [
      page(
        'What really has to wait',
        `Of course, you can’t start everything at once. To get the photo of the person who plays the king, you first have to know who that is. That’s a real reason, and an \`await\` belongs there.

So the question for each line isn’t “does it take long?” but “does it need something from the line above?” If so, wait. If not, start it right away. You may already know that picture from the scenery in unit 4: only the arrows that are really needed.`,
        lanes('Page|Server', '0>1 who’s the king?|0>1 weather?|0>1 seats?|1>0 Mara|0>1 photo of Mara?'),
      ),
      page(
        'All, or the first, or as many as possible',
        `When several requests are on their way, you have to say what you’re waiting for. There are four usual answers.`,
        choose(
          'all|allSettled|any|race',
          [
            'With Promise.{}, you wait until all of them are here. If one fails, you hear about it right away, and the rest is ignored.',
            'With Promise.{}, you also wait for all of them, but you get a list: this one worked, that one didn’t.',
            'With Promise.{}, the first good answer is enough. Handy if you ask the same thing in three places.',
            'With Promise.{}, whoever comes first decides, no matter whether it’s good or bad. That’s how you build a time limit.',
          ],
          (i) =>
            shifts(
              [
                'A:0-2|B:0-5|C:0-3.5|You:5-6* go on',
                'A:0-2|B:0-5! fails|C:0-3.5|You:5-6* go on',
                'A:0-2! fails|B:0-5|C:0-3.5|You:3.5-6* go on',
                'A:0-2|B:0-5|C:0-3.5|You:2-6* go on',
              ][i],
              's',
              '',
              '',
              6,
            ),
        ),
        1,
      ),
    ],
    [
      page(
        'The waterfall in the browser',
        `There’s a picture for this mistake, and your browser draws it for you. Open the developer tools, go to the network tab and reload a page. If the bars form a staircase, one waits for the other. If they start at the same height, they run at the same time.

Look for a staircase where nobody needs anything from the one before. In most cases, it’s a loop with an \`await\` inside. It’s one of the cheapest ways to make a page twice as quick, and often it’s just two lines.`,
        code(
          'for (const id of ids)\n  posters.push(await load(id))     // a staircase\n\nconst posters = await Promise.all(ids.map(load))',
          [1, 3],
        ),
      ),
    ],
  ),
  1836: lesson(
    [
      page(
        'One person has to be polite',
        `The king holds a speech. It’s an important speech, and it’s long. Pim holds the king with one hand and the text with the other. In the meantime, the dragon hangs in the air, frozen in mid-flight. The audience claps, and nobody bows.

With threads, the operating system would step in and say: “Now it’s somebody else’s turn.” An event loop has no such boss. Whoever has the stage keeps it until they give it back. It’s called [[cooperative|cooperative scheduling]], and it only works if everyone cooperates.`,
        stage(
          'king:King:…and seventhly…|dragon:Dragon:?',
          'The dragon has been hanging there for a while',
          0,
          true,
        ),
      ),
      page(
        'What’s too long?',
        `Long is relative. For one person with many jobs, what counts is how long you hold the stage in one go.`,
        choose(
          '5 ms|50 ms|500 ms|5 s',
          [
            'With {} in one go, nobody notices anything. Even an animation with 60 pictures per second goes on smoothly.',
            'With {}, an animation stutters for a moment, but a click still feels as if it’s answered right away. Browsers call everything above that a long task.',
            'With {}, a click feels sticky. People tap again because they think it hasn’t worked.',
            'With {}, people close the tab. And on a server, all other guests have been waiting for five seconds too.',
          ],
          (i) =>
            shifts(
              `Work:0-${[5, 50, 500, 5000][i]}${i > 1 ? '!' : '*'} |Click:${[1, 10, 100, 1000][i]}-${[5, 50, 500, 5000][i]}? waits`,
              'ms',
              '',
              '',
              [100, 100, 600, 6000][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Break, or a second person',
        `There are two ways out. You can cut the speech into pieces and take a breath after each one. In the breath, the loop looks around: did anybody click? Does the dragon have to move? Then the speech goes on. It takes a tiny bit longer, but nobody notices.

Or you hire somebody. In the browser, it’s a web worker, and on a server, a second process or a thread. They calculate somewhere else and send a letter when they’re done. That’s better if the work is long and can’t be cut well.`,
        versus(
          'Pieces: stays with one person; needs places to cut; costs a few percent',
          'A second person: really runs at the same time; data has to be sent over; more to set up',
        ),
      ),
      page(
        'Hidden speeches',
        `You rarely write a loop that runs for a second on purpose. Tap the parts of this small server and see where it hides.`,
        parts(
          'stack',
          'Read a huge JSON file=Reading 80 megabytes from the disk is fine, that’s waiting. Turning them into objects is work, and it happens in one go.|Check a password=A good password check is slow on purpose. It belongs with a second person.|Sort all orders=It was quick with 1,000 orders. With a million, everybody else waits.|A function without “await”=A call that waits in the old way, like time.sleep or an old database library, stops the whole loop.',
        ),
        1,
      ),
    ],
    [
      page(
        'Colors that don’t mix',
        `Async functions have one annoying habit: they spread. Only an async function may write \`await\`. So whoever calls one has to become async too, and so does whoever calls that one, all the way up. It’s as if functions had two colors, and you could only call one color from the other with a trick.

Some languages took a different path. In Go, and in Java since version 21, you write ordinary code that seems to wait in the old way. Underneath, many small threads share a few real ones, and somebody else does the letting go for you.`,
        compare(
          'Two colors=You see every place where somebody may get in between. But the word spreads everywhere.',
          'Small threads=Code looks as it always did. But somebody can get in between anywhere, so you need locks again.',
          code('async def page():\n    data = await load()', [1]),
          code('void page() {\n  var data = load();', [1]),
        ),
      ),
    ],
  ),
  1837: lesson(
    [
      page(
        'The slowest one wins',
        `You type “f”, “o”, “x”. After each letter, the page asks the server. “fox” is rare, so the answer comes quickly. “f” matches half of the catalog, so it takes a while. In the end, the search box says “fox”, and below it are 61 puppets that start with an “f”.

There’s only one thread here, and nothing runs at the same time. It’s a [[race|race condition]] anyway: the result depends on who’s done first. One person isn’t enough to be safe. As soon as you wait for something, the order is open.`,
        lanes('Page|Server', '0>1 f?|0>1 fox?|1>0 12 for fox|1>0 61 for f'),
      ),
      page(
        'The world after an await',
        `Before the \`await\`, you knew something for sure. Then others had their turn, and time has passed. Is it still true afterward?`,
        flip(
          'Trusting=“There’s one seat left, I’ve just looked.” Then came the payment, and it took three seconds. In the meantime, somebody else bought it.',
          'Asking again=“Is the seat still free?” It takes one more line after the await. Or you reserve the seat before you wait for the payment.',
          code('if seats > 0:\n    await pay()\n    seats -= 1', [1]),
          code('if seats > 0:\n    seats -= 1          # reserve first\n    await pay()', [1]),
        ),
      ),
    ],
    [
      page(
        'Three polite solutions',
        `The first one is the ticket from the bakery. Every request gets a number, and an answer only counts if its number is still the newest. It’s one line, and it always works.

The second one is to call off the old request. In the browser, there’s an AbortController for it. That also saves work, because nobody downloads something that nobody wants. The third one is waiting for a small pause in typing. That’s good against too many requests, but on its own, it’s no protection: two searches can still overtake each other.`,
        table(
          'What you do,Never shows an old answer,Fewer requests/Take a number,yes!!,no/Call off the old one,yes!!,a little/Wait for a pause,no,yes!!',
        ),
      ),
      page(
        'Where else it happens',
        `The search box is only the best-known case. You’ll find the same mistake wherever people can click twice in a row.`,
        choose(
          'tabs|a slider|a “Save” button|a map',
          [
            'With {}: you open “Orders” and then “Profile”, and the orders come later. Now they’re under the headline “Profile”.',
            'With {}: you drag the price from 10 to 50, and at each step, a request goes out. The one for 10 comes last.',
            'With {}: you save twice in a row. The first version arrives at the server after the second one and overwrites it.',
            'With {}: you move from Rome to Oslo, and the restaurants from Rome come in over the fjord.',
          ],
          (i) =>
            strip(
              [
                'Orders?|Profile?|Profile!|Orders!',
                '10?|50?|50!|10!',
                'Version 1|Version 2|2 saved|1 saved',
                'Rome?|Oslo?|Oslo!|Rome!',
              ][i],
              [3],
            ),
        ),
        1,
      ),
    ],
    [
      page(
        'Same check, other side',
        `With the “Save” button, a number in the browser isn’t enough, because the mix-up happens at the server. But the idea stays the same. You send along which version you’ve seen: “I’ve changed version 7.” If the server is already at 8, it says no, and nobody’s work disappears.

That’s what you did in unit 1 with the swap: only change it if it’s still what I’ve seen. It keeps coming back, at every size, from a search box to a database across three continents.`,
        talk(
          'you: Save this. I started from version 7.|Server: We’re at version 8 now. Do you want to have a look first?|you: Oh. Yes, please.',
        ),
      ),
    ],
  ),
  1838: lesson(
    [
      page(
        'A thousand at once',
        `You’ve learned to start everything at once. So you take the list with a thousand posters, write one line, and send a thousand requests in the same second. For the printer at the other end, it’s like a thousand people coming through the door at once.

It refuses most of them, or it breaks down, or it blocks you for the rest of the day. “At once” is only good if the other side can take it. So we need something between one and all.`,
        tiles(
          'One after the other=Polite, and endlessly slow|All at once=Quick, until the other side gives up|Ten at a time=Nearly as quick, and nobody complains',
        ),
      ),
      page(
        'How many is right?',
        `There’s a simple rule for it: how many come out per second, and how long does one take? Multiply the two.`,
        dial(
          'Seconds per poster',
          '1|2|*4|8',
          (n) =>
            `If the printer can print five per second and one takes {} ${n === 1 ? 'second' : 'seconds'}, there are **${n * 5}** of them in it at the same time. More on top of that only stand in line.`,
          (n) =>
            shifts(
              Array.from({ length: 4 }, (_, i) => `Second ${i}:${i}-${i + n} 5 posters`).join('|'),
              's',
              '',
              '',
              12,
            ),
        ),
      ),
    ],
    [
      page(
        'Groups have a gap',
        `The first idea is usually: ten, wait, the next ten, wait. It’s better than nothing. But each group waits for its slowest poster, and nine slots stand empty in the meantime.

It’s better to have ten helpers and one pile. Whoever’s done takes the next one, and nobody waits for anybody. In the model, it was 14 seconds instead of 24, with exactly the same number of slots. It’s one of the rare cases in which the better solution is also shorter.`,
        compare(
          'In groups=Everyone waits for the slowest one.',
          'A pile and helpers=Whoever’s done goes on.',
          shifts('A:0-1;5-7|B:0-2;5-6|C:0-5;5-8', 's', '', '', 8),
          shifts('A:0-1;1-3;5-6|B:0-2;2-3;3-6|C:0-5', 's', '', '', 8),
        ),
      ),
      page(
        'Who has to say “stop”?',
        `A limit can sit in many places along the way. Tap them to see what each one is good for.`,
        parts(
          'row',
          'You=You know your own number. But you don’t know how many others there are.|Your team=A common limit for all your servers, for example for one database.|The other side=It knows best what it can take, and says “too many” with an answer like 429. Then you wait a moment and try again, a bit later each time.',
        ),
        1,
      ),
    ],
    [
      page(
        'Every pool needs a limit',
        `Have a look at your own code for places without a number. A loop that starts a task for each line of a file. A list of requests as long as the user wants it. Everything’s fine in a test with twenty lines, and then somebody uploads a file with two million.

A good default is small and has a name, like \`AT_ONCE = 10\`. If it’s too slow, you measure and turn it up. That’s much easier than finding out at three in the morning that there was no number at all.`,
        cheat(
          'Not too many at once',
          'In JavaScript: Helpers with one pile, or a small library|In Python: A semaphore or a pool with max_workers|In Go: A channel with n places|How many: Per second × seconds each|When it’s too many: Wait longer each time and mix in some luck',
        ),
      ),
    ],
  ),
  1839: lesson(
    [
      page(
        'A string that nobody holds',
        `Bo starts the show. The show starts the music, and the music starts a small lamp. Then somebody trips over the king, and the show is canceled. Everybody goes home. The next morning, the lamp is still on, and the music has been playing for nine hours.

Tasks that you start and forget behave the same way. If they fail, nobody hears it. If they’re not needed anymore, nobody tells them. They’re strings that hang down somewhere, and nobody knows what’s at the other end.`,
        stage('king:King::gone|fox:Music:La la la', 'It’s seven in the morning', 0, true),
      ),
      page(
        'A frame with an end',
        `The remedy is a rule that sounds almost too simple: whoever starts something waits for it. In code, it’s a frame. Whatever starts inside has to end inside.`,
        flip(
          'Without a frame=The function comes back, but part of its work is still running somewhere. “Done” doesn’t mean done.',
          'With a frame=The function only comes back when everything’s finished. “Done” means done.',
          shifts('Function:0-3* |Music:1-8! |Lamp:2-9! ', 'h', '3 “Done!”', '', 9),
          shifts('Function:0-6* |Music:1-5 |Lamp:2-6 ', 'h', '6 “Done!”', '', 9),
        ),
      ),
    ],
    [
      page(
        'When one of them falls',
        `A frame also answers the question of what happens to an error. If one of them fails, all others in the frame are asked to stop. When they have, the error goes up to whoever built the frame. It can’t get lost, and nobody goes on working for a show that’s been canceled.

This idea is called [[structured concurrency]]. Nathaniel Smith described it in 2018 by comparing loose tasks to the old “goto”: a jump to somewhere, without a way back. Since then, it has been built into many languages, and into Python in version 3.11.`,
        steps(
          'The fox trips|The king gets a sign and stops|The frame waits until both are done|The error goes up to Bo',
        ),
      ),
      page(
        'How do you stop something?',
        `You can’t just pull the plug on a task. It could be holding a lock, or a half-written file. So you ask it.`,
        walk(
          'Ask=The task gets a sign: “Please stop.” At first, nothing else happens.|Next await=At its next await, the task notices. Whoever never awaits never notices either.|Clean up=It closes the file, gives back the lock, and puts away its tools. That’s what “finally” is for.|Report=Only now does it say “I’m done”. Whoever asked has waited for exactly that.',
          (i) =>
            code(
              'try:\n    await sew(costume)\nfinally:\n    put_away(needle)',
              [[], [1], [2, 3], []][i],
            ),
        ),
        1,
      ),
    ],
    [
      page(
        'One person, and still careful',
        `One thread with an event loop saves you a lot of trouble. Nobody gets in between two ordinary lines, and a thousand waits cost next to nothing. But the three big questions are still there: who may change what, who waits for whom, and what happens if something goes wrong?

They’ve only become easier to see, because each dangerous place has a name: \`await\`. Now the opposite: several people who really work at the same time, but don’t share anything. They write letters to each other.`,
        cheat(
          'Async in one minute',
          'await: Others may go on here|Before you use an old value: Check it again after the await|Independent things: Start them together, then wait|Long calculations: Pieces, or a second person|Many requests: Always with a number|Every task: Has somebody who waits for it',
        ),
      ),
    ],
  ),
} as Record<number, Told>
