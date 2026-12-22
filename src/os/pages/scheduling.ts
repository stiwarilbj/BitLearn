import { bars, fmt } from '../../llm/model.ts'
import {
  balance,
  cards,
  choose,
  dial,
  flip,
  guess,
  lesson,
  lines,
  loop,
  note,
  page,
  parts,
  ruler,
  runs,
  stack,
  steps,
  strip,
  table,
  versus,
  waffle,
  walk,
} from '../../read/model.ts'

export const scheduling = [
  lesson(
    [
      page(
        'At the restaurant',
        `You sit down at seven. The waiter comes at ten past. At half past, your food is there. How good was the service?

It depends on your question. How long until somebody noticed me? How long until I had my food? And how long did the kitchen really cook? Three clocks for one dinner.`,
        ruler('0:You sit down|10:The waiter|30:The food', 'minutes'),
      ),
      page(
        'Names for the clocks',
        `For jobs on a computer, there are fixed names. They’re used in every discussion about scheduling, so it’s worth learning them.

Waiting is what’s left when you subtract the running time from the [[turnaround|turnaround time]].`,
        parts(
          'row',
          'Response=From arrival to the first turn. How long until something happens?|Running=The time in which it really has the core.|Turnaround=From arrival to the finish. How long until I have the result?',
        ),
      ),
    ],
    [
      page(
        'Which one annoys you?',
        `Different people suffer from different delays. A good [[scheduler]] knows whom it’s working for.

If somebody says *the system is slow*, first ask: which clock?`,
        cards(
          'You press a key=**Response.** The letter should appear at once.|A film is being converted=**Turnaround.** You go for a coffee and want it done when you’re back.|A data center pays for its machines=**Use.** An idle processor costs money.',
        ),
      ),
      page(
        'Shift the start',
        `A job arrives at 0 and needs 5 ticks. The later it starts, the later it’s done.

The running time never changes. Schedulers can’t make a job shorter. They only decide who waits.`,
        dial(
          'Start',
          [0, 10, 2],
          (n) =>
            'If it starts at {}, its response is ' + n + ' and its turnaround is **' + (n + 5) + '**.',
          (n) => runs('Job:' + '- '.repeat(n) + 'J J J J J'),
        ),
      ),
    ],
    [],
    [
      '',
      'Turnaround runs from the arrival to the end. So add the running time to the moment of the start.',
    ],
    [
      'The same job can have a short response and a long turnaround, or the other way around.',
      'Every tick a job waits before its start is added in full to its turnaround.',
    ],
    'From arrival to the first turn.|The time in which it really works.|From arrival to the finish.',
  ),
  lesson(
    [
      page(
        'Only one item',
        `You’re at the supermarket with a bottle of water. In front of you is somebody with a full cart for the whole month. You’ll be there for ten minutes.

You both got in line fairly, one after the other. Nobody did anything wrong. And yet it feels wrong. It’s called the *convoy effect*: many quick cars behind one tractor.`,
        runs('Cart:C C C C C C C -|You:- - - - - - - Y'),
      ),
      page(
        'Who pays for the order?',
        `Three jobs of 8, 2 and 2 ticks. Try both orders and add up the waiting.

The core works for 12 ticks both times. It isn’t about speed. It’s about who has to look at whose back.`,
        flip(
          'Long one first=Waiting: 0, 8 and 10. That’s 18 ticks altogether.',
          'Long one last=Waiting: 0, 2 and 4. That’s 6 ticks altogether.',
          strip('A|A|A|A|A|A|A|A|B|B|C|C'),
          strip('B|B|C|C|A|A|A|A|A|A|A|A'),
        ),
      ),
    ],
    [
      page(
        'It happens in the real world',
        `A convoy doesn’t need a supermarket. A program that calculates for a long time and one that often waits for the disk are enough.

In between, the disk is idle, although there’s plenty for it to do. Two devices take turns being bored.`,
        walk(
          'The big one=It has the core and calculates for 100 ms.|The small ones=They need only 1 ms each, just enough to give the disk its next job.|The disk=It finished long ago. But nobody gives it something new to do.|At last=The big one is done. Three small ones rush through, and the disk gets busy again.',
        ),
      ),
      page(
        'But it has one virtue',
        `First come, first served is still used, and not only because it’s simple.

Nobody can be forgotten. Whoever stands in line gets their turn at some point, guaranteed. Keep that in mind, because the next method is faster and gives up exactly this promise.`,
        versus(
          'Advantages: Simple; Nobody is forgotten; Few switches',
          'Disadvantages: Short jobs wait for long ones; Bad for people at a screen',
        ),
      ),
    ],
    [],
    [
      '',
      'The two short jobs need one tick each. When must the long one start so that both are done by time 2?',
    ],
    [
      'One long job at the front makes everybody behind it pay.',
      'The order changes nothing about the total work, but a lot about the waiting.',
    ],
  ),
  lesson(
    [
      page(
        'Let me go first, I’ve only got one',
        `At the copy machine, someone with a single page asks: *May I?* You have two hundred pages. Of course they may. It costs you five seconds, and it saves them ten minutes.

If everybody did that, the shortest job would always go first. And the average wait would be as small as it can be.`,
        balance('+ 5 seconds', '− 10 minutes', 3),
      ),
      page(
        'Why it can’t be beaten',
        `Let’s take three jobs of 3, 5 and 10. Whatever comes first is counted for everyone behind it.

Swap two neighbors of which the longer one stands in front. The average always gets better. Repeat that until there’s nothing left to swap, and they’re sorted.`,
        choose('3, 5, 10|5, 3, 10|10, 5, 3', [
          'In the order {}, they wait 0, 3 and 8. **11 altogether.**',
          'In the order {}, they wait 0, 5 and 8. **13 altogether.**',
          'In the order {}, they wait 0, 10 and 15. **25 altogether.**',
        ]),
      ),
    ],
    [
      page(
        'There’s a catch',
        `It’s provably the best. So why doesn’t your computer do it?

Often the past is a decent guide. If a program has only needed short moments so far, it’ll probably stay that way.`,
        guess(
          'What’s missing in practice?',
          'The sorting takes too long=Sorting a few dozen jobs is nothing.|*Nobody knows how long a job will take=Exactly. A program doesn’t announce when it’ll be done. You have to guess.|It wastes processor time=It wastes none. The core is always busy.',
        ),
      ),
      page(
        'The long one that never gets a turn',
        `There’s a second catch, and it’s worse. Imagine that a new short job arrives every few seconds.

The long one is always put last. It isn’t slow, it isn’t broken. It simply never gets its turn. That’s [[starvation]], and we’ll have to do something about it.`,
        runs('Short jobs:a a b b c c d d|Long job:- - - - - - - -'),
      ),
    ],
    [],
    [
      '',
      'Put the shortest one at the front, then the next shortest. Check with the end times: 2, then 5, and so on.',
    ],
    [
      'Whoever is first makes everybody else wait. So the first should be quick.',
      'Sorting by length gives the smallest average, whatever numbers you start with.',
    ],
    'Three others wait for it, so it should be short.|Two are still waiting.|One is waiting.|Nobody waits for the last one.',
  ),
  lesson(
    [
      page(
        'Changing your mind',
        `You’re copying two hundred pages. After ten, somebody comes with one page. Do you say *I started first*? Or do you press pause?

Pressing pause is called [[preemption]]. The core is taken away from a task, although it isn’t finished. Without it, a good decision can’t be corrected when something new comes up.`,
        runs('You:Y Y - Y Y Y Y|Quick copy:- - Q - - - -'),
      ),
      page(
        'What’s still left?',
        `When a new job arrives, the rule compares two numbers: what the current one *still* needs, and what the new one needs.

The running job started with 8 ticks. The closer it gets to its end, the more reasonable it is to let it finish.`,
        dial(
          'Ticks done',
          [0, 7, 2],
          (n) =>
            'After {} tick' +
            (n === 1 ? '' : 's') +
            ', it still needs ' +
            (8 - n) +
            '. A new job of 4 ' +
            (8 - n > 4
              ? '**takes over**.'
              : 8 - n === 4
                ? 'is a tie, so it **goes on**.'
                : '**has to wait**.'),
        ),
      ),
    ],
    [
      page(
        'Step by step',
        `Job A needs 5 ticks and is alone at first. At time 1 comes B with 2, and at time 2 comes C with 1.

A was first and is last. The average is excellent, and still you wouldn’t want to be A.`,
        walk(
          'Time 0=Only A is there. It runs.|Time 1=A needs 4 more, B needs 2. B takes over.|Time 2=B needs 1 more, C needs 1. A tie, so B goes on.|Time 3=C needs 1, A needs 4. C runs.|Time 4=Only A is left. It finishes at 8.',
          (i) =>
            runs(
              [
                'A:A|B:-|C:-',
                'A:A -|B:- B|C:- -',
                'A:A - -|B:- B B|C:- - -',
                'A:A - - -|B:- B B -|C:- - - C',
                'A:A - - - A A A A|B:- B B - - - - -|C:- - - C - - - -',
              ][i],
            ),
        ),
      ),
      page(
        'It isn’t free',
        `Each interruption is a [[context switch]], and those cost time. A rule that reacts to every small arrival could spend all day switching.

That’s why real systems don’t interrupt for tiny differences. A task gets a minimum time, and only after that may someone else push in.`,
        balance('Better order', 'More switches', 0),
      ),
    ],
    [
      page(
        'Who gets hurt?',
        `You’ve now seen three rules that prefer short jobs. They share one weakness.

In the next lessons, we’ll look for a rule that forgets nobody.`,
        guess(
          'Short jobs keep arriving. What happens to a long one?',
          'It slowly moves up=In this rule, waiting doesn’t count.|*It may wait forever=Yes. There’s always somebody with less left to do.|It gets the second core=Perhaps, if there is one. But the rule doesn’t promise it.',
        ),
      ),
    ],
    [
      'Compare what’s *left* of A with what B needs in total. The rule only looks at the remaining ticks.',
      'A needs 6 ticks altogether. Try different moments for B’s arrival and compare what’s left of A each time.',
    ],
    [
      'What counts is how much is left, not who came first or who’s longer in total.',
      'The longer a job has been running, the harder it is to push aside.',
    ],
  ),
  lesson(
    [
      page(
        'Everybody gets a piece',
        `Children know this rule. One turn on the swing each, then to the back of the line. Nobody has to know how long anyone would like to swing.

For tasks it’s called [[round robin]]. Each one gets a [[time slice]]. If it isn’t finished by then, it goes to the back of the queue.`,
        loop('Anna swings|Ben swings|Cleo swings'),
      ),
      page(
        'Watch the circle',
        `Three jobs: A needs 3 slices, B needs 1, C needs 2.

Everybody was served within three slices, even the last one. Compare that with the person behind the full shopping cart.`,
        walk(
          '1=A gets the first slice and goes to the back.|2=B gets one and is done.|3=C gets its first.|4=A is at the front again.|5=C gets its second and is done.|6=A is alone and finishes.',
          (i) =>
            strip(
              'A|B|C|A|C|A'
                .split('|')
                .map((x, k) => (k <= i ? x : '-'))
                .join('|'),
              [i],
            ),
        ),
      ),
    ],
    [
      page(
        'The size of the slice',
        `The rule has a single knob: how long is a slice? Turn it, and the character changes completely.

Both ends are bad. In between lies the range that real systems use.`,
        choose('tiny|medium|huge', [
          'With a {} slice, everyone reacts at once, but the core is **busy switching**.',
          'With a {} slice, you get quick reactions and **little waste**.',
          'With a {} slice, most jobs finish in one go. It’s **first come, first served** again.',
        ]),
      ),
      page(
        'Good for the first turn, bad for the last',
        `Three jobs need 4 ticks each. One after the other, they finish at 4, 8 and 12. The average is 8.

If they take turns tick by tick, they finish at 10, 11 and 12. The average is 11. So everyone *starts* sooner and *finishes* later. There’s no rule that wins both.`,
        runs('In a row:A A A A B B B B C C C C|In turns:A B C A B C A B C A B C'),
      ),
    ],
    [],
    [
      'Round robin gives everyone a short turn and then starts again at the front. With three jobs, the same letter returns at a fixed rhythm.',
      'Before C’s first turn, A and B each get one full slice. So two slices have to fit into six ticks.',
    ],
    [
      'With three jobs, everyone gets every third tick. The rhythm is fixed.',
      'The first turn comes after one slice for each of those in front, so shorter slices mean a quicker response.',
    ],
  ),
  lesson(
    [
      page(
        'Learn from what you see',
        `We want short jobs first, but nobody tells us which ones are short. A good waiter can’t know either who only wants a coffee. But after half an hour, it’s obvious.

So start by treating everyone as if they were quick. Whoever turns out to be a long job moves down.`,
        stack('High: short turns|Middle: longer turns|Low: long turns', 0),
      ),
      page(
        'A journey downward',
        `A newcomer starts in the top queue. If it uses up its time there, it drops one level.

An editor stays at the top, as it always finishes within a moment. A long calculation sinks, and nobody had to say what it was.`,
        walk(
          'Arrival=The job is new. It gets the benefit of the doubt and starts at the top.|Used up=It took its full time. So it isn’t that quick: one level down.|Used up again=Down to the lowest level, with the other long ones.|Up again=After a while, everyone is lifted to the top. A new chance for all.',
          (i) => stack('High|Middle|Low', [0, 1, 2, 0][i]),
        ),
      ),
    ],
    [
      page(
        'Somebody will cheat',
        `Suppose the rule were: *whoever uses the full slice drops*. A clever programmer stops at 99% of the slice, does something tiny, and stays at the top forever.

Rules for schedulers are like rules for people. Whatever you reward, you’ll get.`,
        guess(
          'How do you close the gap?',
          'Forbid breaks=Breaks are useful. Everybody who waits for a key takes one.|*Add up all the time used at a level=Yes. Three times 33% is a full slice, too.|Make the slices secret=Somebody would measure them.',
        ),
      ),
      page(
        'Why does everyone go back up?',
        `Two things would go wrong without this regular lift. Jobs at the bottom could [[starve|starvation]] if there’s always something new at the top.

And jobs change. A program that calculates for ten minutes and then waits for your input would be stuck at the bottom, although now it needs quick reactions.`,
        lines('Level of one job:3 2 1 1 3 2 1 1 3', 'Time', 'Level'),
      ),
    ],
    [
      page(
        'In real life',
        `Older versions of Windows and macOS were built on this idea, and you can still find traces of it.

What’s remarkable is that this scheme guesses the length of jobs without ever being told, and that it’s right most of the time.`,
        cards(
          'What does it reward?=Tasks that give the core back early, mostly those that deal with people.|What does it punish?=Tasks that calculate for a long time. But mildly: they get longer slices, only less often.|What does it need to know?=Nothing in advance. It only watches.',
        ),
      ),
    ],
    [
      'The kernel can’t see into the future, but it has seen something: this job used up its time again and again. What does that suggest?',
      'Add up all ticks, also those before a voluntary break. High allows two ticks, and Middle allows two more.',
    ],
    [
      'Behavior in the past is the best hint about what a task will do next.',
      'Because all used time counts, a short break before the end doesn’t help anyone to cheat.',
    ],
  ),
  lesson(
    [
      page(
        'Cutting the pizza',
        `Up to now, everyone was equal. But a backup in the background shouldn’t get as much as your video call.

So we give out *weights*. If you pay for two of four parts, you get two of four slices. It says nothing about when you get them, only how much it’ll be in the end.`,
        waffle('Video call:60|Editor:30|Backup:10'),
      ),
      page(
        'When someone else arrives',
        `You have weight 2, and somebody else has weight 2 as well. Half and half. Then others join.

Your weight never changed, and you still got less. A weight is a promise in comparison with others, not a guarantee.`,
        dial(
          'Others',
          [1, 9, 1],
          (n) =>
            'With {} other' +
            (n > 1 ? 's' : '') +
            ' of weight 2, your share is **' +
            fmt(100 / (n + 1)) +
            '%**.',
        ),
      ),
    ],
    [
      page(
        'A lottery',
        `There’s a charming way to do this. Each task gets tickets, and before each turn the kernel draws one. Whoever has more tickets wins more often.

It needs no bookkeeping at all. But chance is moody. After ten draws, it can look quite unfair. After ten thousand, it’s nearly exact.`,
        lines('Share of a 75% task:100 50 67 75 80 67 71 75 78 76 74 75 75', 'Draws', '%'),
      ),
      page(
        'Counting instead of drawing',
        `Linux does it without luck. It notes for each task how much time it has had, and whoever has had the least goes next.

And the weight? A heavy task’s clock simply runs more slowly. It looks as if it had received little, so it’s chosen again soon.`,
        walk(
          'Start=Both clocks are at 0. A has weight 1, B has weight 2.|A runs=A’s clock goes up by 2.|B runs=B’s clock goes up only by 1. It’s still behind A.|B again=B is at 2. Now both are equal.|Result=B has had two turns and A one. Exactly 2 to 1.',
          (i) => note('Clocks', ['A: 0|B: 0', 'A: 2|B: 0', 'A: 2|B: 1', 'A: 2|B: 2', 'A: 2|B: 2'][i]),
        ),
      ),
    ],
    [],
    [
      'With weighted sharing, everybody gets a slice in proportion to their weight. Add up all the weights before you look at a single one.',
      'A share is your tickets divided by *all* tickets. A keeps its two, so think about what total gives B three quarters.',
    ],
    [
      'A share isn’t a fixed amount. It depends on how many others are there and how heavy they are.',
      'To get three quarters, B needs three times as many tickets as everybody else together.',
    ],
  ),
  lesson(
    [
      page(
        'There’s no best',
        `You’ve met six rules in this unit. Which one is the best? That’s like asking for the best shoes.

Before you choose, say what you want: quick reactions, a small average, no one forgotten, or as little switching as possible. Each rule is good at something and pays for it somewhere else.`,
        table(
          'Rule,Good at,Bad at/First come,Simplicity,Long jobs in front/Shortest first,Average,Needs a crystal ball/Round robin,First reaction,Late finish/Queues with levels,Learning,Many knobs',
        ),
      ),
      page(
        'Whom do you serve?',
        `Three customers come to you. Which rule do you recommend?

If you know the goal, the choice is often surprisingly easy. The hard part is to get people to agree on one.`,
        cards(
          'A laptop with twenty windows=Short turns and a preference for tasks that wait for you: **queues with levels**.|A night full of reports=Nobody’s watching. Long turns and **the short ones first**.|A shared server, three departments=Everyone wants what they paid for: **weighted shares**.',
        ),
      ),
    ],
    [
      page(
        'Measure both sides',
        `Four jobs of 2 ticks each arrive together. Try different slices.

When you make one number better, look at what the other one is doing.`,
        choose(
          'one tick|two ticks',
          [
            'With slices of {}, the last job starts at **3**, and the core switches seven times.',
            'With slices of {}, the last job starts at **6**, and the core switches three times.',
          ],
          (i) => strip(['A|B|C|D|A|B|C|D', 'A|A|B|B|C|C|D|D'][i], [[3], [6]][i]),
        ),
      ),
      page(
        'The average hides people',
        `Ten people wait at a counter. Nine wait 1 minute, and one waits 41. The average is 5 minutes, which sounds fine.

Nobody waited 5 minutes, though. If you compare schedulers, look at the worst case too, or at the slowest five percent. That’s where people get angry.`,
        bars('1|2|3|4|5|6|7|8|9|10', [1, 1, 1, 1, 1, 1, 1, 1, 1, 41], 'Minutes of waiting per person'),
      ),
    ],
    [
      page(
        'What you’ll take along',
        `Real schedulers mix these ideas. They give weights, prefer those who wait for people, watch out for the forgotten and avoid needless switching.

But so far we’ve had only one core. Your computer has eight or more. That makes many things faster and some things much stranger.`,
        steps('Say what matters|Choose the clock you measure|Pick a rule|Check the worst case'),
      ),
    ],
    [
      'The person at the keyboard wants to see that something happens. Which clock stops at that moment?',
      'Two limits have to hold together. Count when C starts, and count how often the core changes hands.',
    ],
    [
      'For somebody at a screen, the time until the first reaction counts.',
      'Neither the shortest nor the longest slices win. The goal decides which one fits.',
    ],
  ),
]
