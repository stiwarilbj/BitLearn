import { python } from '../../run/model.ts'
import { bars, curve, fan, fmt, heat, probs, softmax, swap, tune } from '../model.ts'
import { build, fill, match, place, rank, sketch, sort } from '../../play/model.ts'
import {
  arcs,
  choose,
  code,
  compare,
  dial,
  formula,
  lengths,
  lines,
  live,
  page,
  sim,
  stack,
  steps,
  story,
  strip,
  talk,
  teach,
  tiles,
  versus,
  waffle,
} from '../../read/model.ts'

export const attention = [
  teach(
    [
      page(
        'What does “it” mean?',
        `*The dog chased the ball because it rolled.* You know that *it* is the ball. Swap one word, *because it was bored*, and now *it* is the dog.

To settle this, you glanced back and picked out the words that could answer the question. [[Attention]] gives a model that same glance. Every word gets to look back and decide which earlier words are worth listening to.`,
        arcs('the|dog|chased|the|ball|because|it', 6, [4, 1]),
      ),
      page(
        'Follow the gaze',
        `Tap a word to see where it looks. The thicker the line, the bigger the share it takes from that word. The shares always add up to 100%, so paying more to one word means paying less to the others.

These weights were picked for illustration. In a trained model they are worked out afresh for every sentence, which is the clever part, and the next few lessons build that calculation.`,
        live('picker'),
      ),
    ],
    [
      page(
        'Three roles for one word',
        `How does a word know where to look? Imagine a library. You arrive with a question. The books on the shelf have titles on their spines. When a title fits your question, you take the book down and read what is inside.

Attention gives these parts names. Your question is the [[query]], the title is the [[key]], and the contents are the [[value]]. Every word plays all three roles at once.`,
        steps('Query: what am I looking for?|Key: what do I offer?|Value: what do I hand over?'),
      ),
      page(
        'Listening by degrees',
        `Attention is rarely all or nothing. The word *it* doesn't pick a single neighbor and ignore the rest. It spreads 100% over everyone, giving most to a few and crumbs to many. If you multiply all the scores, the shares get harder, until one word takes everything.

The softness is what makes it trainable. With a hard choice, a tiny change in the numbers does nothing until the choice suddenly flips. With shares, every tiny change has a tiny effect, and training can follow it.`,
        sim(
          'attend',
          {
            words: 'the cat sat because it slept',
            keys: [
              [0.4, -0.6],
              [2.6, 1.4],
              [-1.8, 1.6],
              [-1.2, -1.4],
              [1.6, 2.4],
              [-2.6, 0.6],
            ],
            at: 4,
            query: [1.6, -0.2],
            sharp: 0.5,
          },
          'Turn this soft mix into a hard choice, with at least 98% for one word.',
          'top>=98',
        ),
      ),
    ],
    [
      page(
        'Look back at the arrows',
        `You now have the idea that made these models work: every word asks a question, and the text answers it. No one tells the model which words are related.

Still, "ask" and "answer" are only words so far. A computer needs numbers for them. Over the next lessons you'll build those numbers one step at a time, and by the end you could do the calculation by hand.`,
        stack('Project|Score|Share out|Mix', 0),
      ),
    ],
    [
      'Looking for something, advertising something and handing something over are three separate jobs.',
      'A better-matched query puts most of its attention on the word that helps.',
    ],
    match(
      'You walk into a library to find out how volcanoes work. Match each part of the visit with what it does in the search.',
      'Your question=Says what you need|The titles on the spines=Say what each book offers|The text inside the books=Is what you take away',
      'Think about what you compare first, and what you get at the end.',
      'You compare your question with titles, not with whole books. Only after choosing do you read the contents. Attention calls these parts the query, the keys and the values.',
    ),
  ),
  teach(
    [
      page(
        'One vector, three outfits',
        `Each word arrives with a single vector. Three learned matrices then turn it into three new ones: a query, a key and a value. You have met this move before. It is a [[projection]], used three times with different recipes.

The recipes are weights, so they are the same for every word in the text. What changes is the vector that goes in.`,
        heat(
          'Query|Key|Value',
          'x|y',
          [
            [2, 1],
            [1, -1],
            [0, 4],
          ],
          'Three views of the same word',
        ),
      ),
      page(
        'Why the title isn’t the book',
        `You could imagine using one vector for everything, but then a word would have to *advertise* exactly what it *delivers*. Splitting them is far more flexible.

A name might advertise "I am a person, singular", so that a later *she* can find it. What it hands over could be something else, such as facts about who that person is. The title gets you to the shelf. The contents are what you came for.`,
        versus(
          'Key: Says “person, singular”; Used for matching',
          'Value: Says which person; Used for the result',
        ),
      ),
    ],
    [
      page(
        'Everybody asks at once',
        `It's easy to picture one word looking around while the others sit still. In fact every word sends out a query, holds up a key and prepares a value, all in the same step.

For a sentence of eight words, that makes eight queries, eight keys and eight values. They come out of three matrix multiplications, whatever the length of the sentence.`,
        dial(
          'Words in the text',
          [1, 20, 8],
          (n) =>
            `With {} ${n === 1 ? 'word' : 'words'} there are **${3 * n}** vectors, made by the same **3** matrices.`,
        ),
      ),
      page(
        'One word advertises, another delivers',
        `Take the name *Maria*. To be found, it should say something short, like "a person, female". To be useful, it should hand over much more, such as her job or what she just did.

If both had to live in one vector, each would get in the way of the other. With two recipes, training can shape them separately.`,
        tiles(
          'Key of Maria=A person. Singular. Mentioned recently.|Value of Maria=The surgeon from the first paragraph, now on her way home.|Query of "she"=Looking for a person, singular, female.',
        ),
      ),
    ],
    [
      page(
        'Who multiplies whom',
        `Keep one thing straight and the rest follows. Queries meet keys, and that produces scores. Values wait on the side until the scores are settled.

A mix-up here is easy to make in code, because all three have similar shapes and nothing will complain. The model just learns badly.`,
        formula('query:the word looking|·|key:the word looked at|=|score:how well they fit'),
      ),
    ],
    [
      'The query and key settle how much. The value settles what.',
      'Scores come from queries and keys alone. Values join later.',
    ],
    fill(
      'Complete the description of one attention step.',
      'The [query] is compared with every [key]. The result decides how much of each [value] to take.',
      'mask|token ID',
      'Question first, then the titles, then the contents.',
      'Two of the three are used for matching. The third is what actually gets passed on.',
    ),
  ),
  teach(
    [
      page(
        'Score every candidate',
        `The word that is looking compares its query with the key of each word it can see. Each comparison is a dot product, the multiply-and-add you did by hand a few lessons ago. High means a good fit.

That gives one score per candidate: a row of numbers saying how interested this word is in each of the others.`,
        formula('[1, 2]:query|·|[0, 1]:key|=|2:score'),
      ),
      page(
        'Change the question',
        `The keys here stay put while you change the query. As its first number grows, keys with a large first number climb. The winner can change without any of the keys moving.

A real model does this for all its words together. Stack the queries in one block and the keys in another, multiply, and the full table of scores comes out in one go.`,
        tune('First number of the query', 5, 0, (x) =>
          bars('Key [1, 0]|Key [0, 1]|Key [1, 1]', [x, 2, x + 2], 'Query [' + x + ', 2]', '', 7),
        ),
      ),
    ],
    [
      page(
        'The price of looking at everyone',
        `Every word scores every word it can see. Double the length of the text and you have about four times as many scores to work out. For 1,000 words that is around a million pairs in the full table, and for 10,000 it is a hundred million.

This [[quadratic]] growth is the main reason that long inputs are slow and costly. Much of unit 13 is about ways to soften it.`,
        bars('1,000 words|2,000 words|4,000 words', [1, 4, 16], 'Pairs to score, in millions', 'M'),
        dial(
          'Words in the text',
          '100|1000|*2000|10000',
          (n) =>
            `A text of {} words has **${(n * n).toLocaleString('en-US')}** pairs in its score table.`,
        ),
      ),
      page(
        'Scores are not shares yet',
        `A row of scores can hold anything: 7, 0.3, −4. They tell you the order, and roughly how strong each match is. They don't tell you how much to take from each word.

For that you need numbers that are all positive and add up to 1. You already know the tool for the job, because it's the one that turned logits into chances at the very start of the course.`,
        compare(
          'Scores=A 5, B 2, C −1. A is ahead, but "5" of what?',
          'Shares=A 95%, B 5%, C 0.2%. Now you know how much to take from each.',
          bars('A|B|C', [5, 2, -1], 'Raw scores'),
          probs('A|B|C', softmax([5, 2, -1]), 'After softmax'),
        ),
      ),
    ],
    [],
    [
      'A score depends on the pair, so the same query ranks different keys differently.',
      'Raising one part of the query lifts every key that uses that part.',
    ],
    rank(
      'The query is [1, 2]. Rank these keys by their score, highest first.',
      '[0, 3]|[2, 1]|[1, 0]|[0, −1]',
      ['Best match', 'Worst match'],
      'Multiply first by first and second by second, then add. The query cares twice as much about the second number.',
      'The scores are 6, 4, 1 and −2. The second number of a key counts double here, because the query has a 2 in that place.',
    ),
  ),
  teach(
    [
      page(
        'Scores that shout',
        `Before scores can become shares, there is a problem to deal with. A dot product adds up one term per coordinate. Real keys have 64 or more coordinates, so the sums can get large, positive or negative, just because there are so many terms.

Large scores are bad news for [[softmax]]. A gap of 8 means the top word gets nearly everything and the others get crumbs.`,
        probs('A|B|C', softmax([16, 8, 0]), 'Scores 16, 8 and 0: one word takes almost all'),
      ),
      page(
        'Turn down the volume',
        `The cure is to divide every score by the square root of the key width. For width 64, that means dividing by 8.

Try the settings. With no scaling, A takes everything. Divided by 8, A still leads and the others stay in the running. Divided by 64, everyone looks about the same and the ranking barely shows.`,
        swap('No scaling|Divide by 8|Divide by 64', 0, (i) =>
          probs(
            'A|B|C',
            softmax([16, 8, 0], [1, 8, 64][i]),
            ['Nearly all or nothing', 'A clear lead, but others count', 'Almost a tie'][i],
          ),
        ),
      ),
    ],
    [
      page(
        'Why the square root?',
        `Think of each term as a random step, sometimes up and sometimes down. After 64 steps you are not usually 64 away from the start, since many steps cancel. You are typically about 8 away, which is √64.

Dividing by that typical distance brings scores back to a normal size, whatever the width. It also keeps training healthy, because a softmax stuck near 100% passes back almost no signal for learning.`,
        dial(
          'Key width',
          '4|16|*64|256',
          (n) =>
            `With {} coordinates, a typical score is about **${Math.sqrt(n)}** away from zero. Dividing by √${n} brings that back to **1**.`,
        ),
      ),
      page(
        'What happens when you forget',
        `Leave the division out and the code still runs. Nothing crashes, and the first results may even look fine.

But the shares are stuck near 0% and 100% from the start. Training works by nudging, and a share that's pinned to the ceiling hardly moves when you nudge it. The model learns at a crawl, and you're left wondering what is wrong with your data.`,
        lines('Scaled:9 6 4 3 2.4 2|Not scaled:9 8.6 8.3 8.1 7.9 7.8', 'Training steps', 'Loss'),
      ),
    ],
    [
      page(
        'A detail that carries its weight',
        `In the famous formula it's just a small √d in a corner. Without it, wide models would be hard to train at all.

You'll meet this pattern again. A design works on a small scale, gets wider, and something quietly grows with the width. Then somebody finds the right number to divide by, and the design works again.`,
        story(
          'Small=The design works.|Wider=Some number grows along with the width.|Trouble=Training stalls.|Divided=Divide by the right number, and it works again.',
        ),
      ),
    ],
    [
      'Random contributions partly cancel, so the typical score grows with the square root of the width.',
      'Dividing by √d keeps a ranking visible without letting the winner take everything.',
    ],
    sketch(
      'Sketch how large a typical dot product gets as keys get wider, when each term is as likely to be positive as negative.',
      '1|64|128|192|256',
      '15689',
      ['Key width', 'Typical size'],
      'Ups and downs cancel more and more. Does the line keep its slope?',
      'The sizes go roughly 1, 8, 11, 14 and 16. The curve bends over because the ups and downs partly cancel, and it follows a square root.',
      1,
    ),
  ),
  teach(
    [
      page(
        'Hiding a word properly',
        `You know that a word must not see the future. Now that scores exist, there is a precise moment to enforce it: *before* they become shares.

The tempting move is to set the forbidden scores to zero. But zero is a perfectly good score. It beats −3, and softmax will happily give it a share.`,
        probs(
          'a|fox|runs ✕|fast ✕',
          softmax([1, 2, 0, 0]),
          'Forbidden scores set to 0 still collect a share',
        ),
      ),
      page(
        'Minus infinity does it',
        `The trick is to replace each forbidden score with minus infinity. Softmax turns that into exactly 0%, and the words that remain split the full 100% between them.

Compare the three settings. Only one of them gives the future nothing at all.`,
        swap('No mask|Set to 0|Set to −∞', 0, (i) =>
          fan(
            'a|fox|runs|fast',
            1,
            i === 2 ? [...softmax([1, 2]), 0, 0] : softmax(i ? [1, 2, 0, 0] : [1, 2, 5, 4]),
            ['The future wins', 'The future still gets a share', 'The future gets nothing'][i],
          ),
        ),
      ),
    ],
    [
      page(
        'Cover first, then divide',
        `Order matters here as much as the number does. Suppose you take the softmax first and wipe out the future shares afterward. The rest no longer add up to 100%, and worse, they were computed with the future in the room.

Set the score to minus infinity *before* the softmax and both problems disappear.`,
        steps('Compute all scores|Set the future to −∞|Take the softmax|Mix the values'),
      ),
      page(
        'Why not just delete the word?',
        `You could cut the future words out of the row and compute each position separately. It would give the right answer, and it would be painfully slow.

A mask lets every position run in the same big multiplication, with the forbidden cells switched off afterward. The work on those cells is wasted. It's still far quicker than doing the rows one at a time, because chips love one large job.`,
        lengths(
          'One big job:1|Row by row:60',
          'ms',
          'Example times. The big job does twice the arithmetic and still wins easily.',
        ),
      ),
    ],
    [
      page(
        'Same trick, other uses',
        `Masks turn up wherever something should be ignored. Sentences in a batch have different lengths, so the short ones are padded with blanks, and a mask keeps anyone from paying attention to those blanks.

The recipe never changes. Put minus infinity where the score would be, do it before softmax, and let the rest share out the whole.`,
        choose('padding|the future|another document', [
          'With {} masked, short sentences can share a batch with long ones and nobody reads the blanks.',
          'With {} masked, a model can train on whole sentences without copying the answers.',
          'With {} masked, several texts can be packed into one row without reading each other.',
        ]),
      ),
    ],
    [
      'The mask has to act on scores before softmax, so that the allowed words still share 100%.',
      'A score of zero is not the same as no share. Only minus infinity removes a word completely.',
    ],
  ),
  teach(
    [
      page(
        'Only the gaps count',
        `Add 100 to every score in a row. What happens to the shares? Nothing at all. Softmax only cares about the *differences* between scores, much as a race is decided by the gaps and not by the time of day it started.

That gives you some freedom. You can shift a whole row up or down as you please and the answer stays the same.`,
        tune('Add to every score', 6, 0, (x) =>
          probs('A|B|C', softmax([3 + x, 1 + x, x]), 'Scores ' + (3 + x) + ', ' + (1 + x) + ' and ' + x),
        ),
      ),
      page(
        'Freedom put to good use',
        `Softmax raises *e* to the power of each score. A score of 1,000 would give a number too big for a computer to store, and the calculation breaks down.

So, before doing anything else, good code subtracts the largest score from the whole row. The biggest becomes 0, all others are negative, and every power is now between 0 and 1. The shares come out just the same.`,
        steps('Scores 1000, 999, 997|Subtract 1000|Scores 0, −1, −3|Safe to compute'),
      ),
    ],
    [
      page(
        'Overflow in real life',
        `When a number gets too large to store, it turns into infinity. Infinity divided by infinity is recorded as \`NaN\`, short for "not a number". One NaN spreads to everything it touches, and within a step or two the entire model is full of them.

If you ever see a training run suddenly report a loss of NaN, an unprotected exponential or division is a likely culprit.`,
        dial(
          'Largest score in the row',
          '1|10|*100|1000',
          (n) =>
            `*e* to the power of {} is ${n === 1 ? '**2.7**' : n === 10 ? 'about **22,000**' : n === 100 ? 'a number with **44 digits**' : '**too large to store**, so it becomes infinity'}. Subtract the maximum first, and it's always **1**.`,
        ),
      ),
      page(
        'The other end of the scale',
        `Very negative scores are harmless. *e* to the power of −1,000 is so close to zero that the computer simply writes 0, and a share of zero is a perfectly good share.

So the danger is all on one side. Push everything below zero, and the worst that can happen is that a hopeless word gets exactly nothing, which is what it was going to get anyway.`,
        curve(
          [0.05, 0.14, 0.37, 1, 2.7, 7.4, 20],
          3,
          'e to the power of a score, from −3 to 3. After subtracting the largest one, you are never right of the dot.',
          'Position',
        ),
      ),
    ],
    [
      page(
        'Nobody writes this twice',
        `In practice you'll rarely write this yourself. Every library has a softmax that subtracts the maximum for you, and a version that works with logarithms all the way through.

It's still worth knowing. Custom code creeps in sooner or later, and "divide the exponentials by their sum" is what everyone types the first time.`,
        code(
          'def softmax(scores):\n    top = max(scores)\n    powers = [exp(s - top) for s in scores]\n    total = sum(powers)\n    return [p / total for p in powers]',
          [1, 2],
          'The safe version. The highlighted lines keep every power at 1 or below.',
        ),
      ),
    ],
    [
      'Adding the same amount to every score leaves the shares exactly where they were.',
      'Moving the top score to zero makes the sum safe without changing its answer.',
    ],
    place(
      'Scores of 3, 1 and 0 give the first word 84%. Someone adds 100 to all three scores. What share does the first word get now?',
      [0, 100, 84],
      '%',
      'Have the gaps between the scores changed?',
      'Still 84%. The first word is ahead by 2 and 3, just as before, and those gaps are all softmax looks at.',
      1,
      2,
    ),
  ),
  teach(
    [
      page(
        'Take a bit of each',
        `You have the shares. Now for the payoff. Each word you looked at hands over its value, scaled by its share, and you add everything up. If you give 75% to one word and 25% to another, you get a blend that is three parts the first and one part the second.

That blend is the output of attention for this word.`,
        formula('0.75 × 2:from the first|+|0.25 × 10:from the second|=|4:the blend'),
      ),
      page(
        'Slide the blend',
        `Here one word offers a 2 and another offers a 10. Move the slider to shift attention from the first to the second. The output glides from 2 up to 10 and can never leave that range, because the shares are positive and add up to 1.

Also notice how much a modest share of a big value matters. At one quarter, the 10 already contributes more than the 2.`,
        tune('Share given to the 10 (eighths)', 8, 0, (x) =>
          bars(
            'From the 2|From the 10|Output',
            [2 * (1 - x / 8), (10 * x) / 8, 2 + x],
            fmt(100 - 12.5 * x) + '% and ' + fmt(12.5 * x) + '%',
            '',
            10,
          ),
        ),
      ),
    ],
    [
      page(
        'Be careful with heat maps',
        `Pictures of attention weights are appealing, and it is tempting to read them as reasons: the model looked *here*, so that must be *why* it said this.

But a weight only tells you how much was taken, not what was taken, or whether anything used it later. A word can receive a large share and hand over next to nothing. Treat a heat map as a lead worth following, not as an explanation.`,
        python(
          `words = {  # (share of the attention, value)
    "comma": (0.6, 0),  # try 9
    "fox": (0.3, 8),
    "red": (0.1, 5),
}
for word, (share, value) in words.items():
    # A big share of nothing is still nothing.
    print(word, "gave", round(share * value, 1))`,
          'Let the comma offer something: set its value to `9`.',
          '"comma": (0.6, 0) ~> "comma": (0.6, 9)',
          'comma gave 5.4',
        ),
      ),
      page(
        'Reading several at once',
        `A blend may sound like mush, as if you averaged a novel. With long vectors it holds up surprisingly well.

Say one word contributes in the first fifty coordinates and another in the next fifty. Their sum keeps both, side by side. A later layer can still tell what came from where, because the two pieces landed in different places.`,
        strip('subject|subject|-|-|verb|verb|-|tense', [], '1|2|3|4|5|6|7|8'),
      ),
    ],
    [
      page(
        'The step in one sentence',
        `Compare, share out, collect. Those three words describe attention from start to finish, and you can watch all of them here. The dashed arrow is compared with every word, the bars share out the whole, and the colors are collected into one mix.

What the word walks away with is new. It isn't its old vector and it isn't any neighbor's either. It is a summary of what this word needed from the text so far.`,
        sim(
          'attend',
          {
            words: 'the old bridge was closed',
            keys: [
              [0.3, -0.5],
              [-2, 1.6],
              [2.4, 1.2],
              [-0.8, -1.8],
              [1.4, -2.2],
            ],
            at: 4,
            query: [2, 0.8],
          },
          'Aim the arrow so that the mix comes from several words and nobody gets more than 45%.',
          'top<=45',
        ),
      ),
    ],
    [
      'The output is a weighted sum, so each word contributes its share times its value.',
      'Moving the weights slides the output anywhere between the values, and nowhere else.',
    ],
    build(
      'One word offers the value 2 and another offers 10. Choose the contributions that give an output of 4.',
      '75% of 2:1.5|25% of 2:0.5|75% of 10:7.5|25% of 10:2.5',
      4,
      '',
      'The two shares also have to add up to 100%.',
      '1.5 + 2.5 = 4. Three quarters of the attention went to the smaller value, so the result stays closer to 2 than to 10.',
    ),
  ),
  teach(
    [
      page(
        'The whole head on one page',
        `You have now built every part of an attention [[head|attention head]]. Put in order, it takes five short steps, and most of them are plain multiplication.

If you have seen the famous formula, softmax(QKᵀ / √d)V, read it again now. Queries times keys, shrink, turn into shares, mix the values. The mask slips in just before the softmax.`,
        steps(
          'Make queries, keys and values|Score queries against keys, divided by √d|Mask out the future|Softmax each row|Mix the values',
        ),
      ),
      page(
        'Watch the shapes',
        `Say there are T words and each head vector has d numbers. The queries form a block of T × d. So do the keys and the values.

The scores are the odd one out. Every word meets every word, so they form a square, T × T. After mixing, you are back to T × d: one result per word, ready for the next step.`,
        heat(
          'A|B|C',
          'A|B|C',
          [
            [1, null, null],
            [0.4, 0.6, null],
            [0.1, 0.7, 0.2],
          ],
          'Three words, so a 3 × 3 table. Each row adds up to 1',
        ),
      ),
    ],
    [
      page(
        'Nothing is stored',
        `One subtle point is worth a pause. The shares are not weights in the sense of learned numbers. They are recomputed for every text, and they vanish afterward. What training stored are the matrices that produce queries, keys and values.

So a head does not remember *where to look*. It has learned *how to decide* where to look. That is why the same head can handle a sentence nobody has ever written before.`,
        talk(
          'Curious reader: Where is the attention table kept?|Model: Nowhere. I make a new one every time.',
        ),
      ),
      page(
        'Do it once by hand',
        `If you do this calculation once with tiny numbers, the formula stops being scary. Two words and vectors of length two are plenty.

You need four dot products for the scores, one division each, a softmax per row and two weighted sums. It fits on the back of an envelope. A large model does the same with bigger blocks, billions of times over.`,
        story(
          'Scores=q · k gives 2 for the first word and 0 for the second.|Scale=Divide by √2. That leaves 1.41 and 0.|Shares=Softmax gives about 80% and 20%.|Mix=Take 80% of one value and 20% of the other. Done.',
        ),
      ),
    ],
    [
      page(
        "What a single head can't do",
        `One head gives you one set of shares per word, so it has to make up its mind. If *it* needs the noun it refers to *and* the verb that follows, both have to fit in the same 100%.

That feels cramped, and there's an easy cure. Use more heads.`,
        waffle('The noun:55|The verb:45'),
      ),
    ],
    [
      'Scores compare words with words, so they form a square. Everything else has one row per word.',
      'Each step uses the result of the one before, from projections to the final mix.',
    ],
    sort(
      'A head reads T words, and its vectors have d numbers. Which shape does each block have?',
      'T × T|T × d',
      'Scores>0|The causal mask>0|Shares after softmax>0|Queries>1|Values>1|The mixed output>1',
      'Is it about pairs of words, or about one word at a time?',
      'Anything that relates words to other words is a square table. Anything that describes single words has one row of d numbers for each.',
    ),
  ),
]
