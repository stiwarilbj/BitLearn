import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  race,
  parts,
  sim,
  versus,
  branch,
  cheat,
  thread,
  wire,
  note,
  code,
  cloud,
  lines,
  columns,
  waffle,
  tiles,
  compare,
  story,
  lengths,
  labels,
  chips,
  steps,
} from '../../read/model.ts'
import { python } from '../../run/model.ts'

export default {
  1025: lesson(
    [
      page(
        'Paper and pencil',
        `What's 38 times 47? You could blurt out a number, and it would probably be wrong. With paper and a pencil, it's easy: 30 times 47, then 8 times 47, then add.

A language model has the same problem. It writes its answer one piece at a time, and it can only do a small amount of work per piece. If the first thing it writes has to be the final answer, there's no room for the work. Let it write down steps, and there is. This is called [[chain of thought]].`,
        note('38 × 47', '30 × 47: 1,410|8 × 47: 376|together: 1,786'),
      ),
      page(
        'Every line becomes something to read',
        `Why does writing help a machine? Because a model reads everything again before it writes the next word, including its own words. A result on paper is a result it can use. A result that was never written down is gone.`,
        flip(
          'Straight to the answer=All the work has to happen in one go, and nothing is kept in between.',
          'Step by step=Each line is a small, easy job. The next one builds on it.',
          chips('Lamp $40, two bulbs $3 each, 10% off|→|$38.70', [2]),
          chips('$40 + $6|→|$46|→|minus $4.60|→|$41.40', [2, 4, 6]),
        ),
      ),
    ],
    [
      page(
        'The longer the chain, the weaker',
        `Steps help, but each one can go wrong. If a single step is right 97 times out of 100, ten steps in a row are right only about 74 times.

That's why long chains need a check somewhere in the middle. An early mistake is carried along otherwise, and everything built on top of it looks perfectly reasonable.`,
        lines('Whole chain is right:100 86 74 63 54 47 40', 'Steps, five at a time', 'Percent'),
      ),
      page(
        'Built in or asked for',
        `Some years ago, people added “let's think step by step” to their prompts, and the answers got better. Many current models do this on their own. They think first, in a part of the text that the user doesn't see or only sees as a summary, and then answer.

For an agent, this happens between two actions, too. You can often set how much of it you want.`,
        walk(
          'Early models=They answered right away. Anyone who wanted steps had to ask for them.|Reasoning models=They were trained to write a longer line of thought before the answer.|In an agent=After each tool result, the model can think again before it takes the next step.',
        ),
      ),
    ],
    [
      page(
        'When thinking is a waste',
        `“What's the capital of France?” doesn't need ten lines of thought. Neither does copying a date into a form. The model either knows it or it doesn't, and more words won't change that.

Steps pay off when something has to be worked out: several conditions at once, numbers, a plan with parts that depend on each other. As a rule of thumb, if you'd reach for a pencil yourself, let the model have one.`,
        versus(
          'Worth it: Several conditions; Numbers and dates; A plan with parts',
          'Not worth it: A simple fact; Copying a value; Yes-or-no lookups',
        ),
      ),
    ],
  ),
  1026: lesson(
    [
      page(
        'Lost in the hedge maze',
        `In a maze, you pick the path that looks best. Three turns later, it's a dead end. If you've left a mark at the last crossing, you go back and try the other way. If you haven't, you're stuck with your first choice.

A single line of thought has no crossings. Whatever the model wrote first, it has to live with. So let it keep a few ideas going at the same time and drop the bad ones along the way. This is known as a [[tree of thoughts]].`,
        branch('Start{A~Looks great{~Dead end};B~Looks okay{~The way out};C~Looks bad}'),
      ),
      page(
        'Make 24 out of four numbers',
        `Take 2, 9, 10 and 12, and make 24 out of them. You may add, subtract, multiply and divide, and each number has to be used once. After each step, there's one number less.

This puzzle is easy enough that the most promising idea leads straight to the goal. Run it and follow the green line.`,
        sim(
          'ideas',
          { numbers: [2, 9, 10, 12], width: 1 },
          'Think it through with a single idea per step.',
          'solved=1 width=1',
        ),
      ),
    ],
    [
      page(
        'Who decides what looks promising?',
        `The whole trick depends on judging half-finished ideas. In a puzzle, a small formula can do that. For a text or a plan, the model itself often gives a grade, or you check something that can be measured.

The grade doesn't have to be perfect. It only has to be good enough that the right idea stays among the few you keep.`,
        cloud(
          '1 9 a|2 8 a|3 6 a|5 7 b|6 5 b|7 8 b|8 3 b|9 2 b',
          [[0, 5.5, 10, 5.5]],
          'Ideas',
          'How promising it looks',
        ),
      ),
      page(
        'What more ideas cost',
        `Each idea you keep has to be thought further, and each of those leads to new ones. Doubling the number of ideas roughly doubles the work. The time doesn't have to double, though, because the ideas can be worked on side by side.`,
        dial(
          'Ideas kept per step',
          [1, 6, 1],
          (n) =>
            `With {} per step, the model has to judge ideas in **${1 + 2 * n} calls** for this puzzle. Side by side, that still takes only **3 rounds**.`,
        ),
      ),
    ],
    [
      page(
        'Rarely needed, sometimes brilliant',
        `In the study that introduced the idea, a model solved 4% of such puzzles with a single line of thought and 74% with a tree. That's a huge gap, and it comes from the kind of task: one wrong first step ruins everything, and it's easy to see whether you've won.

Most office work isn't like that. There, a tree mostly makes things slower. Keep it for problems with many dead ends and a clear finish.`,
        waffle('With a tree:74|Not solved:26'),
      ),
    ],
  ),
  1027: lesson(
    [
      page(
        'Ask three friends',
        `You've forgotten when the film starts. One friend says eight, another says eight, and the third says half past seven. You'll go for eight.

A model can be its own three friends. Ask it the same thing several times, with a bit of chance in the way it writes, and count the answers. The right one tends to come up again and again, while the mistakes scatter. In research papers, this is called *self-consistency*.`,
        thread(
          'user: 17 boxes with 6 mugs each, 5 are broken. How many are left?|model: 97|model: 97|model: 102|model: 97',
        ),
      ),
      page(
        'How much does a vote bring?',
        `If a single try is right six times out of ten, a vote among several is right more often. Move the slider, and you'll see that the first few extra tries help most. After that, it gets expensive for little gain.`,
        dial(
          'Number of tries',
          [1, 15, 1, 2],
          (n) =>
            `Number of tries: {}. The majority is right in **${Math.round(100 * majority(0.6, n))}%** of cases, and you pay for **${n} ${n === 1 ? 'answer' : 'answers'}**.`,
          (n) =>
            columns(
              [1, 3, 5, 7, 9, 11, 13, 15]
                .filter((k) => k <= n)
                .map((k) => k + ':' + Math.round(100 * majority(0.6, k)))
                .join('|'),
              '%',
              'Right answers by number of tries',
            ),
        ),
      ),
    ],
    [
      page(
        'When all of them are wrong',
        `Three friends who read the same wrong poster will agree with each other. A vote only helps against mistakes that happen by chance. If the model misunderstands the question, it does so every time, and the vote makes the wrong answer look solid.

You can shake things up a bit: phrase the question in different ways, use another model, or give each try a different source.`,
        compare(
          'By chance=The mistakes point in all directions, and the right answer stands out.',
          'By habit=All tries fall for the same trap. The majority is wrong.',
          waffle('Right:6|Wrong A:2|Wrong B:1|Wrong C:1'),
          waffle('Right:2|The same trap:8'),
        ),
      ),
      page(
        'What can you count?',
        `Counting works if answers can be compared. That's easy for a number, a date or a choice from a list. Two essays are never the same, so there's nothing to count.

For longer texts, take the part that matters and vote on that.`,
        choose('a total amount|a category|a whole report', [
          'For {}, just count. **Equal numbers are equal votes.**',
          'For {}, counting works well, as long as the model has to pick from **a fixed list**.',
          'For {}, a vote makes no sense. Vote on **the figures in it**, or have the drafts compared.',
        ]),
      ),
    ],
    [
      page(
        'Disagreement is a signal',
        `The vote gives you something extra, and it may be the best part. If nine out of nine tries agree, the case is probably easy. If it's five to four, the model isn't sure, whatever tone it uses.

You can act on that. Clear votes go through, and close ones go to a person or to a stronger model. That way, you spend the expensive attention where it's needed.`,
        cheat(
          'Asking several times',
          'Good for: Numbers, choices and short facts|Not for: Long texts and creative work|How many: Three to five is a sensible start|Close vote: Hand it to a person or a stronger model|Limits: A shared misunderstanding survives every vote',
        ),
      ),
    ],
  ),
  1028: lesson(
    [
      page(
        'Two ways to pack for a trip',
        `One person writes a list on Sunday and works through it on Friday. The other opens the closet on Friday and starts with whatever is in front of them. Both arrive with socks.

Agents come in these two styles as well. *Plan first* writes all the steps down before it starts. *Look first* decides after every step, which is the ReAct pattern you already know. Neither is better in general. It depends on how many surprises you expect.`,
        versus(
          'Plan first: One big thought, then work; Easy to check and approve; Blind to surprises',
          'Look first: A thought before every step; Hard to predict; Notices surprises',
        ),
      ),
      page(
        'Count the calls to the model',
        `A plan needs one long thought at the beginning and perhaps one at the end. Looking at every step needs a thought each time. For a job with many steps, that makes a big difference in time and money.`,
        dial(
          'Steps in the job',
          [2, 20, 8, 2],
          (n) =>
            `With {} steps, planning first takes **2 calls** to the model, and looking first takes **${n + 1}**. At three seconds each, that's **${3 * (n + 1) - 6} seconds** more.`,
        ),
      ),
    ],
    [
      page(
        'A plan that knows about gaps',
        `A good plan doesn't pretend to know everything. It leaves gaps for what isn't known yet, and it uses names for them: *take the order number from step 1 and scan it in step 2*. The steps are fixed, and only the values are filled in on the way.

That has another advantage. You can read the entire plan before anything happens, and so can a person who has to approve it.`,
        code(
          `order   = find_order(name="Lind")
status  = live_scan(order=order.id)
reply   = write_message(status=status.text)
approve(reply)   # a person looks at it
send(reply)`,
          [3],
          'Every step is known before the first one runs.',
        ),
      ),
      page(
        'Both at once',
        `Most systems that work well are somewhere in the middle. They make a plan, work through it, and stop only when something doesn't fit. Then they plan again, from where they are.`,
        walk(
          'Plan=Three to seven steps, each with a way to tell that it’s done.|Work=The program runs the steps. The model isn’t needed for that.|Compare=Does the result look the way the plan expected?|Plan again=If it doesn’t, the model gets the rest of the plan and the surprise.',
        ),
      ),
    ],
    [
      page(
        'Which one do you take?',
        `Ask yourself what usually goes wrong. If a job runs the same way nine times out of ten, a plan saves time, and the tenth case goes to a second look. If every case is different from the start, a plan would only be fiction.

There's a security side to it as well. A plan that's fixed before the agent reads anything from outside can't be changed by what it reads. You'll come back to that in the unit on prompt injection.`,
        branch(
          'Are the steps known?{mostly~Plan first;hardly~Look first;partly~Plan, and replan on surprises}',
        ),
      ),
    ],
  ),
  1029: lesson(
    [
      page(
        'Everyone uses a calculator',
        `You wouldn't add up 200 receipts in your head, and nobody would think less of you for that. A language model that does it “in its head” writes down a number that looks right. It often isn't.

But the same model can write a program that adds them up, and a computer runs it without a single mistake. The model does what it's good at, which is understanding the question. The counting is done by something that can count.`,
        thread(
          'user: What did we spend on taxis in May?|call: run_python("sum(r.amount for r in receipts if r.type == \'taxi\')")|result: 214.5|model: You spent $214.50 on taxis in May.',
        ),
      ),
      page(
        'Dates are full of traps',
        `Weekdays, leap years, months of different lengths: calendars are hard for a model and trivial for a program. Change the date, and the answer is still right. You couldn't say that of a guess.`,
        python(
          `day, month, year = 24, 12, 2026
names = ["Monday", "Tuesday", "Wednesday", "Thursday",
         "Friday", "Saturday", "Sunday"]

# A well-known formula: January and February belong to the old year.
shift = [0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4]
y = year - (month < 3)
number = (y + y // 4 - y // 100 + y // 400 + shift[month - 1] + day) % 7

print(names[number - 1])`,
          'What day of the week is February 29, 2028? Set `29, 2, 2028`.',
          'day, month, year = 24, 12, 2026 ~> day, month, year = 29, 2, 2028',
          'Tuesday',
        ),
      ),
    ],
    [
      page(
        'Send the program to the data',
        `A table with 50,000 rows doesn't fit into any prompt, and it doesn't have to. The model only needs to know what the columns are called. It writes a query, the database runs it, and one line comes back.

This saves an enormous amount of reading. It also keeps private rows out of the conversation, because the model only sees the result.`,
        lengths(
          'All 50,000 rows:500|Only the answer:1',
          'pages',
          'If you printed it all out, at 100 rows per page',
        ),
      ),
      page(
        'Several tools in one go',
        `Programs can do more than math. If an agent has to look at 30 orders, it could call a tool 30 times and read every answer. Or it writes a short program that calls the tool in a loop and returns only the two orders that are late.`,
        race(
          'One call at a time:90|One short program:9',
          's',
          'Rough values for 30 orders: 30 calls to the model, or two of them and a loop.',
        ),
        compare(
          'Call by call=The model reads 30 results, although 28 of them don’t matter.',
          'One program=The loop runs outside of the model, and it only sees the two late orders.',
        ),
      ),
    ],
    [
      page(
        'The program can still be wrong',
        `Code that runs isn't automatically code that answers the question. If somebody asks for “sales in May” and the program counts canceled orders too, the computer will add up the wrong rows very precisely.

So show the program or at least its rules along with the answer: *May 1 to 31, without canceled orders*. Then the person can spot the misunderstanding. And let such programs run in a closed-off place, since the model wrote them. That's what the unit on sandboxes is about.`,
        labels(
          'stack',
          'Question=“What did we sell in May?”|Program=Counts every order with a date in May|Result=1,204, calculated perfectly|Hidden mistake=38 of them were canceled',
        ),
      ),
    ],
  ),
  1030: lesson(
    [
      page(
        'Reading your own email twice',
        `You read your email again before you send it, and you still miss the typo. You see what you meant to write. A colleague finds it in two seconds.

A model that checks its own text has the same blind spot. It wrote the mistake because it seemed right, and on a second look it still seems right. Looking again only helps if there's something new to look at.`,
        compare(
          'The same look twice=“Are you sure?” “Yes, I’m sure.”',
          'A new look=“The test failed in line 3.” “Oh, I forgot the empty list.”',
        ),
      ),
      page(
        'Something new to look at',
        `The checks that work bring a fact from outside. A program is run. A quote is searched for in the source. A number is put back into the equation. After that, the model isn't thinking about its opinion anymore. It's looking at a result.`,
        parts(
          'grid',
          'Run it=For code. An error message tells you where to look.|Look it up=For claims. Is the sentence really in the source?|Work backward=For math. Put the result in and see whether it fits.|Second reader=For texts. Someone who only gets the result and a list of requirements.',
        ),
      ),
    ],
    [
      page(
        'Write, criticize, improve',
        `For texts, a small loop has proven itself. One call writes a draft. Another reads it with a list of requirements in hand and says what's missing. The first one gets that list and tries again.

Two rounds are usually enough. After that, the text only changes, and it doesn't get better.`,
        steps('Draft|Check against a list|Improve'),
      ),
      page(
        '“Are you sure?” can do damage',
        `Ask a model whether it's sure, and it'll often apologize and change its answer, even if it was right. It has learned to be polite. So the question costs you some of the good answers, and you don't even notice.`,
        dial('Chance that it gives in when asked, in percent', [0, 40, 20, 5], (n) => {
          const lost = Math.round((80 * n) / 100),
            won = Math.round((20 * n) / 100 / 2)
          return `If it gives in {}% of the time, 80 right answers become **${80 - lost + won}**. ${n ? `It spoils ${lost} and repairs only ${won}.` : 'Nothing is spoiled and nothing is repaired.'}`
        }),
      ),
    ],
    [
      page(
        'How to set up a useful check',
        `Give the checker less than the writer had. If it doesn't know how the answer came about, it can't talk itself into it. And ask for something concrete: “Name the sentence in the source” is a better task than “Is this good?”`,
        cheat(
          'A check that finds something',
          'Fresh eyes: A new call that doesn’t see the first line of thought|A list: Requirements that can be answered with yes or no|A fact: Test result, source or calculation|A limit: Two rounds, and then a person decides',
        ),
      ),
    ],
  ),
  1031: lesson(
    [
      page(
        'The perfect birthday present',
        `You could think about a present for five minutes or for five weeks. After ten minutes, you'll have a good idea. After an hour, you may have a slightly better one. After that, you're just tired.

Thinking gets a model further in the same way, quickly at first and then hardly at all, as in this sketch. Since every word of it costs time and money, somebody has to say when it's enough.`,
        lines('Right:52 68 77 82 85 86 86 87', 'Thinking', 'Percent'),
      ),
      page(
        'Match the effort to the job',
        `Many models let you choose how hard they should think, and an agent can choose anew at every step. Naming a file doesn't need much. Deciding which of twelve suspicious files holds the bug does.`,
        choose('Copy an address|Sort a support mail|Find the cause of a bug', [
          '{}: **no thinking needed**. The answer is already in the text.',
          '{}: **a little**. One or two sentences on why it belongs in this folder.',
          '{}: **a lot**. Several suspects, and each has to be compared with the facts.',
        ]),
      ),
    ],
    [
      page(
        'Go up in steps',
        `You often don't know in advance how hard a case is. So start cheap. A quick try comes first, then a check, and only if that fails do you invest more. Most cases never get past the first step, so the average stays low.

This only works with a check you can trust. Without one, a wrong quick answer goes straight through.`,
        story(
          'Quick try=Two seconds. Good enough for 70 of 100 cases.|Check=Does it meet the requirements?|Think longer=Twenty seconds for the other 30.|Person=For the 5 that are still open.',
        ),
      ),
      page(
        'Wide or deep?',
        `There are two ways to spend a budget. Go *deep* and follow one idea for a long time, or go *wide* and follow several for a short time. This puzzle needs a few ideas side by side, and thinking longer about the first one wouldn't help.`,
        sim(
          'ideas',
          { numbers: [4, 7, 8, 8], width: 2 },
          'Find the smallest number of ideas per step that gets to 24.',
          'solved=1 width<=4',
        ),
      ),
    ],
    [
      page(
        'Signs that it’s time to stop',
        `Good agents don't think until the budget is gone. They stop when more thinking wouldn't change anything. Your program can watch for these signs, since all of them can be seen from the outside.`,
        tiles(
          'It’s proven=A check has passed. There’s nothing left to improve.|They all agree=Three tries came to the same result.|It’s going in circles=The last two rounds brought nothing new.|A fact is missing=No amount of thinking replaces a phone call.',
        ),
      ),
    ],
  ),
  1032: lesson(
    [
      page(
        'The brief: answers with sources',
        `“Build something that answers questions like *Which heat pump makes sense for an old house?* and shows where it got the answer.” It's an open question. There's no database with the solution, and nobody can say when the search is over.

So define the end yourself. For example: *the report answers three sub-questions, every claim has a source, and it's done in five minutes.* That can be checked, and “a good report” can't.`,
        note('Done means', 'Sub-questions: 3|Sources per claim: 1|Minutes: 5'),
      ),
      page(
        'Which pattern goes where?',
        `Now you can use the whole unit. Each part of the job needs a different way of thinking, and an interviewer will be glad to hear a reason for each choice.`,
        walk(
          'Split the question=Plan first. Three sub-questions that a person could approve.|Search=Look first. What the agent reads next depends on what it has just found.|Compare numbers=Let code do it. Prices and sizes go into a small table.|Write=One draft from the notes, and nothing that isn’t in them.|Check=A second reader gets the report and the sources, and looks for claims without proof.',
        ),
      ),
    ],
    [
      page(
        'Draw it with the notes in the middle',
        `The heart of the design is a pile of notes. The searching part writes into it, and the writing part reads from it. Each note holds one claim, one quote and one link.

That's worth saying out loud, because it answers three follow-up questions at once: where the sources come from, how to find mistakes, and what survives if the agent crashes.`,
        wire(
          'Person:0:0|Planner:1:0|Search:2:0|Notes:2:1|Writer:1:1|Checker:0:1',
          '0>1 Asks a question|1>2 Three sub-questions|2>3 Claim, quote and link|3>4 Only what’s in the notes|4>5 Draft|5>0 Report with sources',
          [3],
        ),
      ),
      page(
        '“How do you know when to stop?”',
        `Count what each search brings. The first one is full of new facts, and the fifth mostly repeats them. When two searches in a row bring nothing new, more of them won't help.`,
        dial('Searches so far', [1, 8, 1], (n) => {
          const fresh = [9, 6, 4, 2, 1, 0, 0, 0]
          const sum = fresh.slice(0, n).reduce((s, x) => s + x, 0)
          return `Search {} brings **${fresh[n - 1]} new facts**, and there are ${sum} so far. ${n > 6 ? 'Two in a row brought nothing. **Time to write.**' : 'It’s worth going on.'}`
        }),
      ),
    ],
    [
      page(
        'The question behind the questions',
        `“What if two sources disagree?” is the follow-up to prepare for. A weak answer lets the model pick. A strong one keeps both, says who wrote them and when, and shows the disagreement to the reader.

People don't lose trust because an answer has open points. They lose it when they find out that nobody mentioned them.`,
        compare(
          'Weak=“The model decides which source is more reliable.”',
          'Strong=“Both go into the report with name and date. If it changes the recommendation, it’s in the first paragraph.”',
        ),
      ),
    ],
  ),
}
// The chance that more than half of n independent tries are right
function majority(p: number, n: number) {
  let sum = 0
  for (let k = (n + 1) / 2; k <= n; k++) {
    let ways = 1
    for (let i = 1; i <= k; i++) ways = (ways * (n - k + i)) / i
    sum += ways * p ** k * (1 - p) ** (n - k)
  }
  return sum
}
