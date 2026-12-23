import { python } from '../../run/model.ts'
import {
  bars,
  budget,
  fmt,
  pct,
  probs,
  ribbon,
  sample,
  softmax,
  swap,
  truncate,
  tune,
} from '../model.ts'
import { match, place, rank, sort, spot } from '../../play/model.ts'
import {
  box,
  choose,
  compare,
  dial,
  formula,
  lanes,
  lengths,
  lines,
  live,
  machine,
  map,
  page,
  sim,
  steps,
  story,
  talk,
  teach,
  tiles,
  versus,
} from '../../read/model.ts'

const drinks = 'tea|juice|water|soda'
const menu = [0.5, 0.3, 0.15, 0.05]
export const decoding = [
  teach(
    [
      page(
        'Back to words',
        `The last block leaves you with a single vector for the position you care about. It is dense with meaning, but it is not a word. So how do you get from one to the other?

You compare it with every word in the vocabulary. Each has its own direction, stored as a row in the output matrix, and one dot product per row gives you one score per word.`,
        machine('final vector', 'Output matrix', 'tea 2|juice 3|water −1'),
      ),
      page(
        'Aim at a word',
        `Here the final vector is [2, y], and three words point in three directions. Raise y and the vector swings toward *juice*, while *water* falls behind. At y = 2 two words tie.

So the job of all those layers can be put very simply: turn the vector until it points at a good next word.`,
        tune('y', 5, 0, (y) =>
          bars(
            'tea [1, 0]|juice [0, 1]|water [1, −1]',
            [2, y, 2 - y],
            'Final vector [2, ' + y + ']',
            '',
            5,
          ),
        ),
      ),
    ],
    [
      page(
        'The same table, twice',
        `You have seen a table with one row per word before. The embedding table turns a word into a vector, and this one turns a vector into words. Some models use a single table for both, which is called [[weight tying]].

It saves a lot of memory in a small model. It also has a pleasant logic: the direction that *means* tea going in is the direction that *says* tea coming out.`,
        versus(
          'Going in: Word to vector; Pick one row',
          'Coming out: Vector to words; Compare with all rows',
        ),
        choose('Two tables|One shared table', [
          'With {}, a model with 50,000 words and a width of 768 stores **77 million** numbers for reading and writing.',
          "With {}, the same model stores **38 million**. The other half simply isn't needed.",
        ]),
      ),
      page(
        'Every word is compared, every time',
        `This last step is more work than it looks. To write a single token, the model compares the final vector with the row of *every* word it knows, including thousands it would never consider.

That's one large matrix multiplication per token. In small models with a big vocabulary it can be a sizable part of the whole bill.`,
        dial(
          'Words in the list',
          '10000|*50000|200000',
          (n) =>
            `With {} words and a width of 1,000, one step of writing costs **${(n / 1000).toLocaleString('en-US')} million** multiplications here alone.`,
        ),
      ),
    ],
    [
      page(
        'Peeking in early',
        `Since the output table can read any vector of the right width, you can point it at a vector from the *middle* of the model. It tells you which word the model would choose if it had to stop there.

Early on, the guesses are vague or silly. They get sharper from layer to layer, and you can watch the answer take shape. Researchers call this trick the logit lens.`,
        story(
          'Layer 2=*The capital of France is* … the, a, not|Layer 12=… a, located, city|Layer 20=… city, Paris, London|Layer 32=… Paris',
        ),
      ),
    ],
    [
      'A word’s score measures how well the final vector lines up with that word’s row.',
      'Moving the final vector changes every score at once, and at some point the winner changes.',
    ],
    rank(
      'The final vector is [2, 3]. Rank the words by score.',
      'juice [0, 1]|tea [1, 0]|water [1, −1]|coal [0, −1]',
      ['Highest score', 'Lowest score'],
      'Take the dot product of [2, 3] with each row.',
      'The scores are 3, 2, −1 and −3. Every word gets one, even those that make no sense here.',
    ),
  ),
  teach(
    [
      page(
        'What a gap is worth',
        `A score of 5 tells you nothing until you know the others. What counts is how far ahead it is. In softmax, being ahead by 1 makes a word about 2.7 times as likely as the other one. Being ahead by 2 makes it about 7.4 times as likely.

Each extra point multiplies the odds by the same number, *e*, which is roughly 2.718.`,
        formula('1:point ahead|→|2.7×:as likely|→|2:points ahead|→|7.4×:as likely'),
      ),
      page(
        'Small steps, big swings',
        `Open up the gap and watch how quickly it stops being a contest. At 0 the words are level. By 3 the leader has about 95%, and by 5 there is hardly anything left for the other one.

It works in your favor, too. A model can express strong confidence with quite ordinary numbers, and no score needs to be enormous.`,
        tune('Gap between the scores', 6, 0, (g) =>
          probs('A|B', softmax([g, 0]), 'Odds of ' + fmt(Math.exp(g)) + ' to 1'),
        ),
      ),
    ],
    [
      page(
        'The others don’t matter',
        `Suppose *tea* and *coffee* are two points apart, and then *lemonade* shoots up. Both tea and coffee lose some of their share to it. Yet tea is still 7.4 times as likely as coffee, since their gap has not moved.

This makes scores easy to adjust. An app can add a small bonus to one word, or subtract a penalty for repeating, and you can say exactly how the odds will shift.`,
        bars(
          'tea|coffee|lemonade',
          [41, 6, 53],
          'Lemonade rose, but tea against coffee is unchanged',
          '%',
          100,
        ),
        python(
          `from math import exp
scores = {"tea": 5, "coffee": 3, "lemonade": 6}  # try -99

total = sum(exp(s) for s in scores.values())
tea = exp(scores["tea"]) / total
coffee = exp(scores["coffee"]) / total
print("tea has", round(100 * tea), "%")
print("coffee has", round(100 * coffee), "%")
# Compare only these two.
print("tea is", round(tea / coffee, 1), "times as likely as coffee")`,
          'Ban lemonade: set its score to `-99`.',
          '"lemonade": 6 ~> "lemonade": -99',
          'tea has 88 %',
        ),
      ),
      page(
        'Nudging a score on purpose',
        `Because the effect is so predictable, many services let you add a bonus to a word's score before the choice is made. Add 2 and its odds rise about sevenfold. Subtract 100 and it will never be seen again.

People use this to ban a word, to force *yes* or *no*, or to discourage repeats. It's a blunt tool. Ban *cheap* and the model will simply reach for *inexpensive*.`,
        dial(
          'Bonus',
          [-3, 3, 1],
          (n) =>
            `Adding {} multiplies the odds of that word by **${n < 0 ? Math.exp(n).toFixed(2) : fmt(Math.exp(n))}**.`,
        ),
      ),
    ],
    [
      page(
        'Why scores and not shares',
        `You might ask why the network doesn't produce shares directly. Shares come with a rule attached: they must be positive and add up to 1. A layer of plain multiplications can't promise that.

Scores have no rules. The network can push any of them up or down freely, and softmax tidies up at the end. The messy part and the strict part each stay simple that way.`,
        versus('Scores: Any number; Easy to nudge', 'Shares: Between 0 and 1; Must add up to 1'),
      ),
    ],
    [
      'The gap between two scores fixes their odds, and each extra point multiplies the odds by about 2.7.',
      'Odds grow by multiplying, so even a gap of 2 gives a clear favorite.',
    ],
    match(
      'Two words compete. Match the gap between their scores with the odds in favor of the leader.',
      'No gap=1 to 1|1 point=About 2.7 to 1|2 points=About 7.4 to 1|3 points=About 20 to 1',
      'Every extra point multiplies the odds by the same number.',
      'The odds go 1, 2.7, 7.4, 20. Each is about 2.7 times the one before, so confidence builds up fast.',
    ),
  ),
  teach(
    [
      page(
        'The adventure dial',
        `Order the same thing at a restaurant every time and you will never be disappointed, or surprised. Pick at random from the whole menu and one day you'll be eating something with too many legs.

[[Temperature]] sets where a model sits between those two. Low temperature sticks to the favorites. High temperature gives long shots a real chance.`,
        versus(
          'Low: Predictable; Repeats itself; Good for facts and code',
          'High: Surprising; More slips; Good for brainstorming',
        ),
      ),
      page(
        'Turn it and draw',
        `Set the dial, then draw 20 words. At 0.2 you will see *sunny* almost every time. At 2, even *purple* might sneak in.

Nothing about the model has changed. Temperature only divides the scores before they become shares. Dividing by a small number stretches the gaps, and dividing by a large one shrinks them.`,
        live('draws'),
      ),
    ],
    [
      page(
        'What zero means',
        `You can't divide by zero, so a temperature of 0 is handled as a special case: always take the top word. This is called [[greedy decoding]].

People often expect it to give exactly the same answer every time. It mostly does, though not always. Large systems split work differently from one run to the next, and tiny rounding differences can flip a near tie.`,
        compare(
          'Temperature 1=A lottery. Mostly *sunny*, sometimes something else.',
          'Temperature 0=No lottery. The top word wins every time.',
        ),
      ),
      page(
        'Which setting for which job?',
        `There's no best temperature, only a fitting one. If you're pulling dates out of invoices, you want the same dull answer every time. If you want ten names for a bakery, dull is the enemy.

A sensible way to choose is to run the same prompt twenty times at two or three settings and read what comes out. Your eyes will tell you quickly when it's too stiff or too wild.`,
        choose('extracting data|chatting|brainstorming', [
          'For {}, stay near **0**. Surprise has no value here.',
          'For {}, something around **0.7** keeps it natural.',
          'For {}, try **1** or a little higher, and throw away the odd ones.',
        ]),
      ),
    ],
    [
      page(
        "It doesn't make a model smarter",
        `People sometimes lower the temperature to stop a model from making things up. It rarely helps the way they hope. At the lowest setting, this writer always takes its favorite word, and soon it walks in circles.

Turn it up, and you get more variety out of the same few facts. If a model gives the wrong date a 60% chance, a low temperature picks the wrong date *every* time. Temperature decides how boldly the model picks from its list. It can't fix the list.`,
        sim(
          'babble',
          { text: 0, order: 1, heat: 1 },
          'Set the temperature to 0.2 and let it write 25 words. Does it know more now?',
          'heat<=0.2 words>=25',
        ),
      ),
    ],
    [
      'Temperature changes the size of the gaps, never the order of the words.',
      'A higher temperature takes share from the leader and hands it to the rest.',
    ],
    sort(
      'You raise the temperature from 1 to 2. What happens to each of these?',
      'Goes up|Goes down|Stays the same',
      'The top word’s chance>1|The least likely word’s chance>0|Which word is on top>2|The model’s weights>2',
      'All the gaps between the scores get smaller.',
      'Shares move from the favorite toward the outsiders. The order holds, because dividing every score by the same number cannot swap two of them.',
    ),
  ),
  teach(
    [
      page(
        'Throwing a dart',
        `You have the shares. Now something has to pick. Imagine a strip of paper divided up by share: half of it says *tea*, the next 30% says *juice*, and so on. Close your eyes and throw a dart.

That is [[sampling]]. Likely words get wide strips and are hit often. Unlikely words get narrow strips, and now and then one of them is hit too.`,
        budget(drinks, [50, 30, 15, 5], 100, 'One strip, split according to the shares'),
      ),
      page(
        'Move the dart',
        `The computer's dart is a random number between 0 and 1. Slide it along and see which word it lands on. From 0.50 up to just under 0.80 it is always juice, because juice owns that stretch.

Notice where the chance comes in. The model gave you fixed shares. The luck belongs to the dart, and to nothing before it.`,
        tune('Dart, in hundredths', 99, 35, (x) =>
          budget(
            drinks,
            [50, 30, 15, 5],
            100,
            'Dart at ' + fmt(x / 100) + ' lands on ' + drinks.split('|')[sample(menu, x / 100)],
          ),
        ),
      ),
    ],
    [
      page(
        'Replaying the luck',
        `Computers make their "random" numbers from a starting number called a [[seed]]. Use the same seed with the same shares and you get the same darts, and therefore the same text.

It is a handy thing to know when you are testing. If you change a prompt and the answer changes, you want to know whether your edit did it or whether the dart just landed somewhere else.`,
        python(
          `from random import randint, seed
prompt = "a drink"  # try "a cold drink"
seed(7)  # the same luck every time

tea = 20 if "cold" in prompt else 70  # share of tea
dart = randint(0, 99)
word = "tea" if dart < tea else "juice"
# If the word changes, it was your edit.
print("the dart was at", dart, "->", word)`,
          'Edit the prompt: make it `"a cold drink"`.',
          'prompt = "a drink" ~> prompt = "a cold drink"',
          '-> juice',
        ),
      ),
      page(
        'Twenty draws are not many',
        `Flip a coin ten times and you may well see seven heads. It says nothing about the coin. Samples from a model wobble in the same way.

So one good answer doesn't prove that a prompt works, and one bad answer doesn't prove that it fails. If you want to know how often something goes wrong, draw many times and count.`,
        dial(
          'Draws',
          '10|*100|1000',
          (n) =>
            `If a word has a true share of 30%, then {} draws will usually show between **${Math.round(30 - 200 * Math.sqrt(0.21 / n))}%** and **${Math.round(30 + 200 * Math.sqrt(0.21 / n))}%**.`,
        ),
      ),
    ],
    [
      page(
        'One dart per token',
        `A reply of 300 tokens takes 300 darts. Each one slightly changes what comes next, because the chosen word joins the text and the shares are worked out again.

That's why two replies often start the same and then drift apart completely. All it takes is one dart that landed on the other side of a line. From there on, they are different texts.`,
        story(
          'Word 1=Both replies start with *The*.|Word 2=Still the same: *best*.|Word 3=One dart lands on *way*, the other on *time*.|Word 40=One explains a method, and the other talks about spring.',
        ),
      ),
    ],
    [
      'Over many draws, each word turns up about as often as its share says it should.',
      'Each word owns a stretch as wide as its chance, and the dart’s position decides which one you get.',
    ],
    place(
      'Tea has 50%, juice 30%, water 15% and soda 5%. If you draw 1,000 times, about how often will you get juice?',
      [0, 1000, 300],
      ' times',
      'Its strip covers 30% of the line.',
      'About 300. A single draw can go anywhere, but over many draws the counts settle close to the shares.',
      50,
    ),
  ),
  teach(
    [
      page(
        'The long tail of odd words',
        `A vocabulary has tens of thousands of entries, and almost all of them are silly in any given spot. Each one has a tiny chance. Add up fifty thousand tiny chances, though, and you may find that a silly word is picked every few dozen steps.

In a long answer that is plenty of chances to go off the rails.`,
        bars(
          'Top 3 words|All the others',
          [94, 6],
          'Example: small shares add up to a real risk',
          '%',
          100,
        ),
      ),
      page(
        'Only the front runners',
        `[[Top-k]] sampling is a blunt and effective fix. Keep the k best words, drop the rest, and scale up the survivors so they total 100% again.

Lower k and see the survivors grow. Note that dropping *soda* does not hand its share to one lucky word. All the remaining words grow in proportion.`,
        tune(
          'Words to keep',
          4,
          4,
          (k) =>
            probs(drinks, truncate(menu, k), k + (k === 1 ? ' word' : ' words') + ' in the running'),
          1,
        ),
      ),
    ],
    [
      page(
        'Choosing k',
        `A k of 1 is just greedy decoding under another name. A k of 50,000 does nothing at all. Between them, 40 or 50 has been a popular middle for years, mostly because it worked well enough and nobody complained.

The filter is rarely the thing you notice in good output. You notice it when it's missing.`,
        lengths(
          'k = 1:1|k = 40:40|No filter:50000',
          'candidates',
          'What each setting leaves in the running.',
        ),
      ),
      page(
        'A tail made of dust',
        `It's hard to feel how much a crowd of tiny chances adds up to. Say the 200 sensible words share 97% between them, and the other 49,800 share the remaining 3%.

None of those words has a real chance by itself. Together they win once in every 33 draws. In a reply of 300 tokens, that's about nine odd words, and one is enough to derail a sentence.`,
        dial(
          'Tokens in the reply',
          '10|*100|300',
          (n) =>
            `With a 3% tail, a reply of {} tokens will contain at least one odd word **${pct(1 - 0.97 ** n)}** of the time.`,
        ),
      ),
    ],
    [
      page(
        'The trouble with a fixed number',
        `Sometimes there are a dozen good ways to go on. *My favorite animal is the…* could end in a hundred ways, and keeping 3 throws away perfectly good answers. After *The Eiffel Tower is in…*, keeping 3 means including two wrong ones.

A fixed k can't adapt. The next lesson lets the number of survivors change from word to word.`,
        versus(
          'Wide open: Many good words; A small k is too strict',
          'Nearly certain: One good word; A small k is too loose',
        ),
      ),
    ],
    [
      'Words outside the top k get no chance at all, however close they came.',
      'The survivors keep their proportions but grow until they fill 100% again.',
    ],
  ),
  teach(
    [
      page(
        'Keep enough, not a number',
        `Here is a more flexible rule. Go down the list from the top, adding up the chances, and stop once you have covered, say, 90%. Everything you passed stays in. Everything below is out.

This is [[top-p]], also called nucleus sampling. When the model is sure, one word may be enough. When it is torn, dozens may stay.`,
        budget(
          'tea|juice|water',
          [50, 30, 15],
          90,
          'Two words cover 80%, so the third is needed to pass 90%',
        ),
      ),
      page(
        'It adapts to the moment',
        `Compare two situations with the same 90% setting. In the first, one word is far ahead and is the only one left. In the second, the field is open and four words make the cut.

A fixed top-k would treat both the same way. This is why top-p has become a common default.`,
        swap('Nearly certain|Wide open', 0, (i) => {
          const p = [
            [0.93, 0.04, 0.02, 0.01],
            [0.3, 0.27, 0.23, 0.2],
          ][i]
          return probs(
            ['Paris|Lyon|Rome|a cake', 'cat|dog|otter|horse'][i],
            truncate(p, 4, 0.9),
            i ? 'Four words kept' : 'One word kept',
          )
        }),
      ),
    ],
    [
      page(
        'Crossing the line counts',
        `One detail trips people up. The word that takes you *past* the target is included. With shares of 50, 30, 15 and 5 and a target of 90%, two words give you only 80%, so *water* comes in as well, for a total of 95%.

You usually set top-p together with temperature. Changing both at once makes it hard to tell which one did what, so adjust one at a time.`,
        story(
          "Start with tea=50% covered. That's not 90 yet, so go on.|Add juice=80%. Still short.|Add water=95%. The line has been crossed, and water stays in.|Drop soda=Everything after the crossing is out. The three survivors are scaled up to 100%.",
        ),
      ),
      page(
        'Two filters at once',
        `Many services offer temperature, top-k and top-p side by side. They're applied one after the other, so they can hide each other's effect.

With k at 5 and p at 99%, the first filter does all the work and the second never gets a turn. If you change a setting and nothing happens, another one is probably stricter.`,
        machine('All scores', 'Temperature|Top-k|Top-p', 'Survivors'),
      ),
    ],
    [
      page(
        'What the filters protect you from',
        `Ask a model for a story with the filters off and it usually starts well. Then one strange word slips in. The model does its best to make sense of it, the next words get stranger, and within a paragraph the story is about a tax on lighthouses.

Trimming the tail doesn't make a model wiser. It only stops that first strange word from getting in, which turns out to be most of the battle.`,
        lanes(
          'Text|Model',
          '1>0 A sensible word|1>0 One strange word|0>1 Reads it back|1>0 Stranger still',
        ),
      ),
    ],
    [
      'Top-p keeps adding words until the target is covered, and the word that crosses the line stays.',
      'A tiny change in the target can bring in a whole new word.',
    ],
    spot(
      'Top-p is set to 90%. Tap every word that stays in the running.',
      'tea 50%|juice 30%|water 15%|soda 5%',
      '012',
      4,
      'Add from the left until you reach at least 90%.',
      'Tea and juice make 80%, which is not enough. Water takes the total to 95%, so it stays and soda goes.',
    ),
  ),
  teach(
    [
      page(
        'The scenic route',
        `Your map app does not simply take the widest road at each junction. The widest road might lead straight into a traffic jam. It looks at whole routes.

Always choosing the best next word has the same weakness. A slightly weaker first word may open the way to a much better sentence.`,
        map('start:0.5:5|A:4.5:8|B:4.5:2|A end:9:8|B end:9:2', 'start>A|start>B|A>A end|B>B end'),
      ),
      page(
        'Two paths, side by side',
        `Path A starts with a 60% word, path B with a 40% word. Greedy decoding picks A and never looks back. But A's best ending has a chance of only 40%, while B's has 90%.

Multiply along each path to compare the finished sentences.`,
        steps('A: 0.6, then 0.4|B: 0.4, then 0.9'),
      ),
    ],
    [
      page(
        'Keep several in play',
        `[[Beam search]] hedges its bets. It keeps the best few partial sentences at every step, extends them all, and prunes back to the best few again. With two beams, it would have kept B alive long enough to win.

It shines when there is roughly one right answer, as in translation. For open-ended writing it tends to be dull, because the single most likely sentence is usually the blandest one.`,
        dial(
          'Beams',
          [1, 5, 2],
          (n) =>
            `Keeping {} ${n === 1 ? 'path' : 'paths'} means running the model on **${n}** ${n === 1 ? 'sentence' : 'sentences'} at every step.${n === 1 ? ' That is greedy decoding.' : ` That is about ${n} times the work.`}`,
        ),
      ),
      page(
        'The likeliest sentence is dull',
        `Look for the single most likely reply to almost any message and you get something like *I don't know.* It fits everywhere, so it scores well everywhere.

People don't write that way. We keep choosing words that are a little less expected than they could be, and that's where the interest comes from. A search for the highest score sands all of it off.`,
        lines('People:3 7 2 8 4 9 3 6|Beam search:2 1 2 1 1 2 1 1', 'Words', 'Surprise'),
      ),
    ],
    [
      page(
        'Short answers cheat',
        `There's one more trap. Every extra word multiplies the chance by something below 1, so longer sentences always score lower. Left alone, a search will favor the shortest answer it can get away with.

The usual cure is to divide by the length, more or less, and compare the *average* per word. It's a patch, and it needs tuning. That's another reason beam search stays close to tasks like translation.`,
        compare(
          'Raw score="Yes." has a chance of 20%. A careful two-line answer has 0.001%. The short one wins.',
          'Per word="Yes." averages 20% a word. The careful answer averages 62%. Now it wins.',
        ),
      ),
    ],
    [
      'The path that starts worse can finish better, because the whole path is what gets multiplied.',
      'The lead changes only once the second step is counted, which is too late for a greedy choice.',
    ],
    place(
      'Path A has a chance of 0.6 × 0.4 = 24%. Path B starts at 0.4 and continues with 0.9. What is the chance of the whole of path B?',
      [0, 100, 36],
      '%',
      'Multiply the two steps.',
      '0.4 × 0.9 = 0.36, which beats 24%. Greedy decoding would never have found it, because B looked worse after one word.',
    ),
  ),
  teach(
    [
      page(
        'Who says stop?',
        `The model has no sense of being finished. The generation loop runs until something ends it. The best ending is when the model itself writes the [[end token]], because then it "thinks" the answer is complete.

The other endings come from outside: a limit on the number of tokens, or a [[stop sequence]] that you chose, such as a blank line.`,
        steps(
          'The model writes the end token|The text hits a stop sequence you set|The token limit runs out',
        ),
      ),
      page(
        'Cut off or done?',
        `Raise the limit and watch. With a small limit the reply breaks off, and nothing on the screen tells you so. Once the end token fits, raising the limit further makes no difference.

If you build on a model, check *why* it stopped. Most services report a reason. "Hit the limit" means that you are holding half an answer.`,
        tune(
          'Token limit',
          6,
          2,
          (x) => {
            const w = 'tea|is|ready|END'.split('|').slice(0, Math.min(4, x))
            return ribbon('Reply', w, x < 4 ? 'Cut off by the limit' : 'The model finished by itself', [
              w.length - 1,
            ])
          },
          1,
        ),
      ),
    ],
    [
      page(
        'Half a file is a broken file',
        `In a chat, a missing ending is a nuisance. When a program is reading the output, it is worse. A list without its closing bracket can't be read at all.

Two habits help. Leave more room than you think you need, and check that the output is complete before you use it. The model can't warn you. From its side, it was simply never asked for the next token.`,
        box('> Give me the list as JSON.|["tea", "juice", "wat|# Stopped at the token limit'),
        compare(
          'Limit too low=`{"items": ["tea", "milk", "br` and then nothing. No program can read this.',
          'Enough room=`{"items": ["tea", "milk", "bread"]}` followed by the end token.',
        ),
      ),
      page(
        'Read the reason it stopped',
        `Services usually return a short label with each reply. It takes one line of code to check, and it saves hours of puzzling over answers that end in the middle of a

Treat *length* as an error unless you expected it. Treat *stop* as normal. If you set your own stop sequence, pick something that can't turn up inside a good answer.`,
        tiles(
          'Reason: stop=The model finished, or it met your stop sequence. All good.|Reason: length=The limit cut it off. Raise the limit, or ask for something shorter.',
        ),
      ),
    ],
    [
      page(
        'Your controls, in order',
        `The model supplies scores. After that, everything is up to you: temperature reshapes them, top-k or top-p trims the tail, a dart picks, and a stopping rule ends the show.

It is worth remembering when a model seems to "behave badly". Before blaming the model, look at these settings. They are free to change, and they take effect on the very next word.`,
        talk('You: It keeps repeating itself!|Assistant: Try a little more temperature first.'),
      ),
    ],
    [
      'Only a rule stops the loop: an end token, a stop sequence or a limit. Being right or well punctuated does not.',
      'The end token uses up a place in the limit too, even when you never see it.',
    ],
    sort(
      'Which of these ends the generation loop?',
      'Ends it|Changes nothing',
      'The model writes the end token>0|The token limit is reached>0|A stop sequence you set appears>0|A sentence ends with a period>1|The answer is already correct>1',
      'The loop follows rules. It cannot judge the answer.',
      'A period is a token like any other, and nothing in the loop checks for correctness. Only the three rules can end it.',
    ),
  ),
]
