import {
  cheat,
  choose,
  code,
  compare,
  dial,
  flip,
  lanes,
  lesson,
  page,
  parts,
  runs,
  shifts,
  stage,
  steps,
  story,
  strip,
  table,
  tiles,
  versus,
  walk,
  wire,
  type Told,
} from '../../read/model.ts'

export default {
  1826: lesson(
    [
      page(
        'The question from the back seat',
        `“Are we there yet?” Everybody who has been in a car with a child knows this way of waiting. The answer is no, no, no, no, and in the end it’s yes. All the questions before were for nothing.

Programs do it as well: they look at a value again and again until it changes. It’s called [[polling]]. It’s easy to write, and sometimes there’s no other way. But it always hurts on one side. Either you ask all the time, or you notice too late.`,
        lanes('Ivo|Curtain', '0>1 up?|1>0 no|0>1 up?|1>0 no|0>1 up?|1>0 yes!'),
      ),
      page(
        'How late is late?',
        `Say Ivo looks every few minutes. When the curtain goes up right after a look, nobody notices until the next one. When it goes up right before, Ivo is lucky. On average, it’s half the gap.`,
        dial(
          'Minutes between two looks',
          '1|2|*4|6|8',
          (n) =>
            `If Ivo looks every {} ${n === 1 ? 'minute' : 'minutes'}, that’s ${Math.floor(24 / n)} looks in 24 minutes, and Ivo is **${n / 2} ${n === 2 ? 'minute' : 'minutes'}** late on average, or ${n} at worst.`,
          (n) =>
            shifts(
              `Looks:${Array.from({ length: Math.floor(24 / n) }, (_, i) => `${i * n}-${i * n + 0.4}`).join(';')}|Curtain:17-24* up`,
              'min',
              '',
              '',
              24,
            ),
        ),
      ),
    ],
    [
      page(
        'Tap me on the shoulder',
        `The better way is to turn it around. Ivo says once: “Wake me when the curtain’s up”, and goes to sleep. Bo pulls up the curtain and taps everyone who has asked for it.

Now nobody looks in vain, and nobody’s late. The simplest tool for it is an [[event]]: a small flag that’s down at first. You can wait for it, and somebody raises it once. Whoever comes later sees that it’s already up and doesn’t wait at all.`,
        code(
          'curtain = threading.Event()\n\n# Ivo\ncurtain.wait()       # sleeps until it happens\n\n# Bo\ncurtain.set()        # wakes up everybody',
          [3, 6],
        ),
      ),
      page(
        'Sometimes, asking is fine',
        `Being told is better if somebody can tell you. That’s not always the case, and sometimes you don’t even want it.`,
        choose(
          'a letterbox|a friend’s website|a value that changes all the time|the next frame of a game',
          [
            'With {}, you can only look. It has no way to call you. Once a day is enough, because the mail doesn’t come more often.',
            'With {}, asking every few minutes is fine if it doesn’t offer anything else. But be polite and don’t ask every second.',
            'With {}, being told about every change would be worse. Look whenever you need the number.',
            'With {}, you look anyway, sixty times a second. A game asks all keys once per picture, and that’s simple and quick enough.',
          ],
          (i) =>
            strip(
              [
                'look|·|·|·|·|·|look',
                'look|·|·|look|·|·|look',
                '3|8|5|look|9|4|look',
                'look|draw|look|draw|look|draw|look',
              ][i],
              [
                [0, 6],
                [0, 3, 6],
                [3, 6],
                [0, 2, 4, 6],
              ][i],
            ),
        ),
        1,
      ),
    ],
    [
      page(
        'Everything on your phone works this way',
        `Your phone would be empty by noon if every app asked its server once a second. Instead, one single connection stays open for all of them, and messages come in on their own. The processor sleeps until something happens.

It’s the same all the way down. The network card doesn’t get asked whether data has arrived, it raises its hand. Whenever you write a loop with a short nap inside, stop for a moment and ask yourself: is there somebody who could tell me?`,
        versus(
          'Asking: easy to write; most answers are “no”; late by half a gap',
          'Being told: somebody has to know who waits; no work in between; right on time',
        ),
      ),
    ],
  ),
  1827: lesson(
    [
      page(
        'A waiting room with a bell',
        `Ivo needs a moon, and the box is empty. An event would only say that something has happened once. But moons come and go all evening. So we need something that fits any question: “Wait until there’s a moon in the box.”

That’s what a [[condition variable]] is for. The name is a bit unlucky: it doesn’t contain a condition, only a waiting room and a bell. You look for yourself. If you don’t like what you see, you sit down and wait for the bell.`,
        wire(
          'Crown:0:0|Box:1:0|Waiting room:1:1',
          '0>1 look inside|1>2 it’s empty|2>0 the bell rings',
          [1],
        ),
      ),
      page(
        'What “wait” really does',
        `Between looking and sleeping, nobody may change the box. That’s why you look with the crown on. But you can’t sleep with the crown on, or nobody could ever put a moon into the box.`,
        walk(
          'Crown on, look=Ivo takes the crown and looks into the box. It’s empty.|Wait=In one single move, Ivo gives back the crown and goes to sleep. Nobody can get in between.|Bo brings a moon=The crown is free, so Bo can take it, put in a moon, and ring the bell.|Crown back on=Ivo wakes up, but “wait” only ends when Ivo has the crown again. For that, Bo has to be done.',
          (i) =>
            shifts(
              [
                'Ivo:0-1* looks|Bo:',
                'Ivo:0-1* looks;1-2? asleep|Bo:',
                'Ivo:0-1* looks;1-3.5? asleep|Bo:2-4* brings a moon',
                'Ivo:0-1* looks;1-4? asleep;4-5* takes it|Bo:2-4* brings a moon',
              ][i],
              '',
              i > 1 ? '3.5 Bell' : '',
              '',
              5,
            ),
        ),
      ),
    ],
    [
      page(
        'Called, but not the first one there',
        `The bell rings, Ivo opens one eye and reaches for the crown. At this very moment, Mara comes through the door, takes the crown, sees the moon and takes it. When Ivo finally gets the crown, the box is empty again.

Nobody did anything wrong. The call was true when it was made. But a call is a hint, not a promise. The only thing that counts is what’s in the box when you have the crown on your head.`,
        lanes(
          'Ivo|Box|Mara',
          '0>1 a moon?|1>0 no, sleep|1>0 bell!|2>1 a moon?|1>2 yes|0>1 a moon?|1>0 no, sleep',
        ),
      ),
      page(
        'Look again, every time',
        `So the rule is short, and it holds in every language: wait in a loop. After every call, ask the same question once more.`,
        flip(
          'With if=“I’ve been called, so there’s a moon.” That’s right in most cases, and that’s the problem.',
          'With while=“I’ve been called, so let’s have a look.” If it’s empty, back to sleep. Nothing can go wrong.',
          code('with bell:\n    if box.empty():\n        bell.wait()\n    moon = box.take()', [1]),
          code('with bell:\n    while box.empty():\n        bell.wait()\n    moon = box.take()', [1]),
        ),
        1,
      ),
    ],
    [
      page(
        'Even without a call',
        `There’s one more reason for the loop, and it sounds like a joke. The rules for threads on Unix systems allow you to wake up although nobody has called. It’s rare, and it’s called a [[spurious wakeup]]. If systems had to rule it out completely, every single wait would get slower.

With the loop, you don’t even notice: you look, find nothing, and go back to sleep. In 1980, Butler Lampson and David Redell had already written it down that way for a language called Mesa: a call only means that it might be worth looking.`,
        story(
          '1974=Tony Hoare describes the waiting room. Whoever is called goes first, and nobody gets in between.|1980=In Mesa, a call is only a hint. That’s easier to build, and the loop makes up for it.|Today=Nearly every language does it like Mesa, so you always write “while”.',
        ),
      ),
    ],
  ),
  1828: lesson(
    [
      page(
        'Nobody was asleep yet',
        `Bo is quick today. The scenery is ready, so Bo rings the bell and goes to get coffee. Ten seconds later, Ivo comes in, sits down in the waiting room and waits for the bell. And waits.

A bell doesn’t leave a note. If nobody’s in the waiting room, the sound just fades away. In a program, it’s the same: a call for a condition only reaches those who are asleep at that very moment. It’s called a [[lost wakeup]], and the program stops without any error.`,
        stage('fox:Ivo:zzz', 'The bell rang ten seconds ago', 0, true),
      ),
      page(
        'Two things that look the same',
        `Some calls leave something behind, and others don’t. It’s worth knowing which kind you’re using before you go to sleep.`,
        choose(
          'a condition|an event|a semaphore|a queue',
          [
            'If you call with {}, it only reaches those who are asleep right now. Whoever comes later has to look for themselves.',
            'If you call with {}, a flag goes up and stays up. Whoever comes later doesn’t have to wait.',
            'If you call with {}, one more lantern lies in the bowl. Whoever comes later takes it.',
            'If you call with {}, a letter lies in the box. Whoever comes later opens it.',
          ],
          (i) =>
            strip(
              [
                'bell|…|…|nothing left',
                'flag up|up|up|still up',
                '+1|1|1|still 1',
                'letter|letter|letter|still there',
              ][i],
              [3],
              'Bo calls|||Ivo comes',
            ),
        ),
      ),
    ],
    [
      page(
        'Write it down, then call',
        `The remedy has three parts, and you need all of them. First: whatever you’re waiting for has to be written somewhere, like “ready” on a board. Second: whoever calls writes first and calls afterward. Third: whoever waits reads the board first and only sleeps if it isn’t there yet.

And all of that happens with the crown on. Otherwise, there’s a tiny gap between reading and sleeping, and a call fits right into it.`,
        steps(
          'Crown on|Read the board|Not ready? Sleep and give back the crown, in one move|Woken up? Read it again|Crown off',
        ),
      ),
      page(
        'The gap, under a magnifying glass',
        `Ivo reads the board, and it’s empty. On the way to the bench, it takes a moment. What if Bo comes right then?`,
        flip(
          'Without the crown=Bo writes “ready” and rings while Ivo is on the way to the bench. Ivo has read the old board and sleeps through everything that comes.',
          'With the crown=Ivo has the crown until falling asleep. Bo can’t write before that, and when Bo rings, Ivo’s asleep for sure.',
          shifts('Ivo:0-1 reads;1-2! on the way;2-6? asleep forever|Bo:1.2-1.8* rings'),
          shifts(
            'Ivo:0-2* reads and lies down;2-3.4? asleep;3.4-6 plays|Bo:1.2-2? waits;2-3.4* writes, rings',
          ),
        ),
        1,
      ),
    ],
    [
      page(
        'One bell or all bells?',
        `If you call, you can wake up one or everybody. Waking one is quicker, and it’s right if any of them can do the job and one is enough. If they wait for different things, it’s a trap: you wake Pim, who’s waiting for the sword, and tell them about a moon. Pim goes back to sleep, and Ivo never hears of it.

If you’re not sure, wake everybody. With a loop, that can’t do any harm. It only costs a few extra looks. Even better is one waiting room for each question.`,
        table(
          'Situation,Wake/Ten workers and one new job,one/The curtain goes up for everyone,all!!/Some wait for a moon and some for the sword,all or two waiting rooms!!/You don’t know who is waiting,all!!',
        ),
      ),
    ],
  ),
  1829: lesson(
    [
      page(
        'A bowl with three lanterns',
        `Act three takes place in a cave. There’s room for three people on the dark stage, and there are three lanterns in a bowl at the entrance. The rule is: no lantern, no entry. On the way out, you put yours back.

Nobody has to count who’s inside. The bowl does it: it always holds exactly as many lanterns as there are free places. If it’s empty, you wait until one comes back. In programs, it’s called a [[semaphore]].`,
        stage(
          'fox:Ivo:Light!|king:Mara:Light!|dragon:Pim:Light!',
          'Three lanterns, three people, and an empty bowl',
          0,
          true,
        ),
      ),
      page(
        'Where do three things fit?',
        `A semaphore is a number with two moves: take one away, or add one. If the number is zero, whoever wants to take has to wait. It fits wherever there are several of the same kind.`,
        choose(
          'connections to a database|downloads|tables in a restaurant|one single bathroom key',
          [
            'With {}, there might be 20. The 21st request waits, and the database doesn’t collapse.',
            'With {}, a browser opens only a handful to the same server at once. The other pictures wait their turn.',
            'With {}, it’s not important which one you get, as long as it’s free. That’s when a number is enough.',
            'With {}, the number is one. Then a semaphore nearly works like a lock.',
          ],
          (i) =>
            strip(['20|19|18|…|0|wait', '6|5|4|…|0|wait', '12|11|10|…|0|wait', '1|0|wait'][i], [
              i === 3 ? 2 : 5,
            ]),
        ),
      ),
    ],
    [
      page(
        'A lock has an owner, a bowl doesn’t',
        `The crown belongs to the one who’s wearing it, and only that person can put it back. A lantern is just a lantern. Mara can take one and Pim can put it back, or somebody brings one from home. The bowl doesn’t ask.

That’s a weakness and a strength. It’s a weakness because you can make mistakes that nobody notices, as you’ve just seen. It’s a strength because one person can wait while another one gives the sign. An empty bowl into which somebody throws a lantern is a wonderful cue.`,
        compare(
          'Lock=Only the owner can give it back. A second one is impossible.',
          'Semaphore=Anyone can add one. It only counts.',
          code('crown.acquire()   # Ivo\ncrown.release()   # must be Ivo', [1]),
          code('ready.acquire()   # Ivo waits\nready.release()   # Bo gives the sign', [1]),
        ),
      ),
      page(
        'More at once, or more in a row?',
        `Six people need the light for two minutes each. How long does it take until all of them are done?`,
        dial(
          'Lanterns',
          '1|2|*3|6|10',
          (n) => {
            const rounds = Math.ceil(6 / n)
            return `With {} ${n === 1 ? 'lantern' : 'lanterns'}, it takes ${rounds} ${rounds === 1 ? 'round' : 'rounds'}, so **${rounds * 2} minutes**.${n === 10 ? ' Four of the lanterns are never needed.' : n === 1 ? ' That’s how a lock would do it.' : ''}`
          },
          (n) => {
            const names = ['Ivo', 'Mara', 'Pim', 'Bo', 'Ada', 'Ben']
            return shifts(
              names
                .map((x, i) => {
                  const at = Math.floor(i / n) * 2
                  return `${x}:${at ? `0-${at}? ;` : ''}${at}-${at + 2}* light`
                })
                .join('|'),
              'min',
              '',
              '',
              12,
            )
          },
        ),
        1,
      ),
    ],
    [
      page(
        'An invention with rails',
        `Edsger Dijkstra came up with semaphores in the early sixties in Eindhoven, for one of the first operating systems that could run several programs at once. The word comes from the railway: it’s the arm on a pole that says whether the track ahead is free.

In old books and in some systems, the two moves are still called P and V. They’re from Dutch words, and even experts argue about which ones exactly. Everybody else says “acquire” and “release”, or “wait” and “signal”.`,
        table(
          'In Python,In old books,In C,What happens/acquire,P,sem_wait,take one or wait/release,V,sem_post,put one back and wake somebody',
        ),
      ),
    ],
  ),
  1830: lesson(
    [
      page(
        'Too quick, too slow',
        `The workshop builds puppets, and the stage needs them. Sometimes a dragon takes an hour, and sometimes three foxes are done in ten minutes. If the workshop had to carry every puppet straight to the stage, one side would always be standing around with empty hands.

So there’s a shelf between the two rooms. The workshop puts things down, the stage takes them, and neither has to know what the other one’s doing. It’s called a [[bounded buffer]], and you’ll find one in nearly every busy program.`,
        steps('Workshop builds|Shelf with 5 places|Stage plays'),
      ),
      page(
        'Two reasons to wait',
        `The shelf only needs two rules, and each of them is a question you already know how to wait for.`,
        parts(
          'row',
          'Workshop=If the shelf is full, the workshop waits until somebody takes something. It doesn’t throw anything away, and it doesn’t pile things up on the floor.|Shelf=It’s protected by a crown, and it has two waiting rooms: “there’s room again” and “there’s something here”.|Stage=If the shelf is empty, the stage waits until something comes. It doesn’t ask every second.',
        ),
      ),
    ],
    [
      page(
        'Why not just make it endless?',
        `A shelf without an end never makes the workshop wait. That sounds good, until the workshop is quicker than the stage for a whole day. Then more and more puppets are lying around. A program runs out of memory at some point, and long before that, everything on the shelf is old news.

A full shelf is a message: “Slow down, we can’t keep up.” It travels back from room to room, up to the front door. It’s called [[back pressure]], and it’s one of the best ideas for keeping a busy system alive.`,
        compare(
          'Endless shelf=Nobody notices anything. Until everything falls over.',
          'Five places=The workshop waits. That’s annoying, but it’s honest.',
          {
            art: 'columns',
            unit: '',
            say: 'On the shelf after 1, 2, 3 and 4 hours',
            bars: [
              ['1', '40'],
              ['2', '80'],
              ['3', '120'],
              ['4', '160'],
            ],
          },
          {
            art: 'columns',
            unit: '',
            say: 'On the shelf after 1, 2, 3 and 4 hours',
            bars: [
              ['1', '5'],
              ['2', '5'],
              ['3', '5'],
              ['4', '5'],
            ],
          },
        ),
      ),
      page(
        'What to do when it’s full',
        `Letting somebody wait is only one of several answers. Which one is right depends on what’s lying on the shelf.`,
        choose(
          'orders|sensor values|video frames|visitors to a website',
          [
            'With {}, let the sender wait. None of them may get lost.',
            'With {}, throw away the oldest one. Nobody wants to know how warm it was an hour ago.',
            'With {}, skip some. A stutter is better than a picture that’s ten seconds late.',
            'With {}, say no right away: “Please come back in a minute.” That’s kinder than letting them wait for five minutes and then giving up.',
          ],
          (i) =>
            strip(
              ['7|6|5|4|3|8 waits', '8|7|6|5|4|3 out', '8|6|4|2|·|half', '7|6|5|4|3|8 not today'][i],
              [5],
            ),
        ),
        1,
      ),
    ],
    [
      page(
        'How do you close up?',
        `One question is easy to forget: how does the stage know that nothing will ever come again? If the workshop simply goes home, the stage waits in front of an empty shelf forever.

The old trick is a special puppet that means “that’s all”. One for everyone who takes from the shelf, or somebody won’t hear about it. Newer libraries let you close the shelf itself: whoever still wants something gets the rest first, and then a clear message.`,
        code(
          'for puppet in puppets:\n    shelf.put(puppet)\nfor person in crew:\n    shelf.put(None)          # that’s all, one for each\n\nwhile (puppet := shelf.get()) is not None:\n    play(puppet)',
          [3, 5],
        ),
      ),
    ],
  ),
  1831: lesson(
    [
      page(
        'Is everybody ready?',
        `Before act two, the whole stage has to be empty. Ivo has been done for ages, Pim is just carrying out the last tree, and Mara is still looking for a shoe. The curtain opens as soon as the last one says “ready”. It doesn’t matter who that is.

It’s called a [[barrier]]. Everybody walks up to it and stops. When all of them are there, it opens for all of them at once. And then it closes again, for the next break.`,
        shifts(
          'Ivo:0-2 act 1;2-6? waits;6-9* act 2|Mara:0-6 act 1;6-9* act 2|Pim:0-5 act 1;5-6? ;6-9* act 2',
          'min',
          '6 Curtain',
        ),
      ),
      page(
        'The more people, the longer the wait',
        `Say everybody needs between one and eleven minutes, and it’s a matter of luck. One person takes six on average. But the barrier waits for the slowest.`,
        dial(
          'People',
          '1|2|*4|9|49|99',
          (n) => {
            const last = 1 + (10 * n) / (n + 1)
            return `With {} ${n === 1 ? 'person' : 'people'}, the curtain opens after **${+last.toFixed(1)} minutes** on average.${n >= 49 ? ' There’s nearly always one who takes the full eleven.' : n === 1 ? '' : ' Most of them have been done for a while.'}`
          },
          (n) => ({
            art: 'columns' as const,
            unit: ' min',
            say: 'On average',
            bars: [
              ['One person', '6'],
              ['The slowest', String(+(1 + (10 * n) / (n + 1)).toFixed(1))],
              ['At most', '11'],
            ],
          }),
        ),
      ),
    ],
    [
      page(
        'Rounds, one after another',
        `Barriers are at home where many people work in rounds. A weather model divides the map among 1,000 processors. Each one calculates its patch for the next ten minutes. Then they swap what happened at the edges, and only when everybody has it does the next round begin.

It’s like that with training large neural networks, too: many machines calculate, all of them wait for the common result, and then the next step comes. If one machine is slow, all of them are.`,
        runs(
          'A:calc calc swap calc calc swap|B:calc wait swap calc wait swap|C:calc calc swap calc wait swap',
          [],
          true,
        ),
      ),
      page(
        'Making the wait shorter',
        `You can’t do much about the barrier itself. But you can do quite a lot about what happens before it.`,
        parts(
          'grid',
          'Share fairly=Give everyone about the same amount of work, and not just the same number of jobs.|Cut smaller=Many small jobs are easier to share than a few big ones. Whoever’s done early takes another one.|Meet less often=Do you really need to meet after every step? Every second one might be enough.|Don’t wait for everybody=Sometimes 95 out of 100 will do, and the last five are added later.',
        ),
        1,
      ),
    ],
    [
      page(
        'Everyone, or just the end?',
        `There’s a smaller sibling. With a barrier, everybody waits for everybody. Often it’s enough if one waits for all the others: Bo wants to lock the door when the last one has left. That’s a countdown, or a latch. Everyone says “I’m gone”, and at zero, Bo turns the key.

The simplest version of all is one you’ve used since the first lesson: \`join\`. It means “wait until this thread is done”.`,
        cheat(
          'Who waits for whom?',
          'join: One waits until another one is done|Latch: One waits until all the others are done|Barrier: Everybody waits for everybody, again and again|Event: Everybody waits for one sign',
        ),
      ),
    ],
  ),
  1832: lesson(
    [
      page(
        'Lights off, thirty seconds',
        `Between forest and castle, it’s dark for thirty seconds. The trees have to go, the castle comes down on ropes, the throne rolls in, and the king needs a different costume. Four people work at the same time, and nobody can see much.

If everyone did it one after the other, it would take 43 seconds. If everyone just started, the castle would land on the trees. The answer is in between: a few cues, and only where they’re needed.`,
        {
          art: 'columns',
          unit: ' s',
          say: 'Every job on its own',
          bars: [
            ['Forest', '8'],
            ['Castle', '6'],
            ['Throne', '5'],
            ['Costume', '14'],
            ['King', '4'],
            ['Lanterns', '6'],
          ],
        },
      ),
      page(
        'What does a cue cost?',
        `A cue is an arrow: this job before that one. Every arrow takes away a bit of freedom, and sometimes a lot of time.`,
        flip(
          'Too few=The throne may roll in before the castle is down. It went well in rehearsal, because Mara was quick that day.',
          'Too many=The lanterns come first, then the costume, then the king. All of that is safe, and it takes far too long.',
          shifts('Mara:0-6 castle|Ivo:3-8! throne', 's', '', '', 24),
          shifts(
            'Mara:0-6 lanterns|Pim:0-6? waits;6-20 costume|Bo:0-20? waits;20-24 king',
            's',
            '',
            '',
            24,
          ),
        ),
      ),
    ],
    [
      page(
        'It went well in rehearsal',
        `In the model, there was a trap: with three of the four right cues, everything looks perfect. The king’s costume is simply done before the throne is there. Every time, until one day a button gets stuck.

Such luck is worse than a crash. A crash shows you the mistake right away. Luck hides it until opening night. So don’t ask “did it work?” but “what makes sure that it works?” If the answer is “it’s usually quicker”, an arrow is missing.`,
        tiles(
          'It was usually quicker=A guess about time. It breaks on a slow day.|There was a nap in between=Also a guess, only longer.|Somebody gave a cue=That’s a reason. It holds on every day.',
        ),
      ),
      page(
        'Find the cues in your own code',
        `The same four questions help with every program in which several things happen at once. Ask them before you write any code.`,
        parts(
          'stack',
          'What must be done before what?=Write it down as arrows, only the ones that are really needed.|Who gives the cue?=The one who’s done, right after the last step, and not somebody who guesses.|Does the cue leave something behind?=If somebody could come later, use an event, a queue or a board, and not just a bell.|Do the arrows make a circle?=Then nobody will ever start. You know that from unit 3.',
        ),
        1,
      ),
    ],
    [
      page(
        'Which tool for which wait?',
        `Everything in this unit answers the same question: how do I wait without asking all the time and without sleeping through it? If you’re not sure, take the one from the top of the card that fits. Queues and events are harder to get wrong than conditions.

All of these people slept while they waited, and each of them needed a place to do that. What if there are ten thousand of them? Next comes somebody who holds all the strings alone.`,
        cheat(
          'Waiting without looking',
          'Something is handed over: A queue with a limit|Something happens once: An event|At most n at the same time: A semaphore|All in step: A barrier|Any other question: A condition, with a loop and a lock',
        ),
      ),
    ],
  ),
} as Record<number, Told>
