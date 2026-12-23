import { python } from '../../run/model.ts'
import { bars, dot, fmt, heat, plane, swap, tune } from '../model.ts'
import { build, fill, match, place, rank, sort } from '../../play/model.ts'
import {
  arcs,
  compare,
  dial,
  formula,
  labels,
  lengths,
  lines,
  machine,
  map,
  page,
  sim,
  stack,
  story,
  teach,
  versus,
} from '../../read/model.ts'

export const vectors = [
  teach(
    [
      page(
        'A coat check for words',
        `Hand in your coat and you get a ticket, say number 41. The number tells the attendant which hook to go to. It says nothing about the coat.

Token IDs work like that ticket. ID 41 points to row 41 in a table, and what matters is on the hook: a list of numbers called an [[embedding]].`,
        machine('ID 41', 'Table', '0.8|0.2'),
      ),
      page(
        'Read the row, not the number',
        `In this small table, *cat* and *kitten* have rows with similar numbers, and *engine* looks nothing like either. Their IDs happen to be 0, 1 and 2, which would tell you that kitten sits exactly halfway between a cat and an engine. It doesn't.

A real table has many thousands of rows, each with hundreds or thousands of numbers. The idea is no different.`,
        heat(
          '0 cat|1 kitten|2 engine',
          'x|y',
          [
            [1, 0],
            [0.8, 0.2],
            [-0.6, 0.7],
          ],
          'ID on the left, learned numbers on the right',
        ),
      ),
    ],
    [
      page(
        'Where the numbers come from',
        `Nobody types these numbers in. The table starts out random, so at first *cat* is as close to *engine* as to anything else. Then training begins. Every wrong guess nudges the rows that were involved.

Words that turn up in similar sentences get similar nudges, so their rows drift together. By the end, the table has absorbed a good deal about how words are used, although no one ever described a cat to it.`,
        story(
          'Random start=*cat*, *kitten* and *engine* sit anywhere. The distances mean nothing.|After a little=*cat* and *kitten* both follow *the sleepy*, so both get nudged the same way.|After a lot=Thousands of shared sentences later, the two rows nearly match. *engine* went elsewhere.',
        ),
      ),
    ],
    [
      page(
        'You can shuffle the tickets',
        `Suppose someone reorders the whole list. *Cat* gets ID 900, *engine* gets ID 3, and each row of the table moves with its word.

The model behaves exactly as before. Every lookup still finds the right numbers, and nothing downstream ever sees the ID. That's the clearest sign that an ID is only an address.`,
        compare(
          'Before=cat is ID 0, and row 0 holds [1.0, 0.0].',
          'After=cat is ID 900, and row 900 holds [1.0, 0.0]. The network gets the same numbers.',
        ),
      ),
    ],
    [
      'An ID only says where to look. Similarity lives in the row it points to.',
      'Asking for a row by its ID returns the learned vector stored there.',
    ],
    sort(
      'What does each fact tell you about how similar two words are?',
      'Tells you something|Tells you nothing',
      'Their rows hold nearly equal numbers>0|Their rows point in the same direction>0|Their IDs are next to each other>1|One ID is double the other>1',
      'Imagine giving every word a new ID and moving its row to match. What would change?',
      'You could shuffle all the IDs, move the rows along with them, and the model would behave exactly as before. Only the rows carry meaning.',
    ),
  ),
  teach(
    [
      page(
        'One switch turned on',
        `There is another way to picture the lookup. Write the ID as a row of switches, one per word, with a single switch on. For the second word out of three, that is \`0 1 0\`. This is called a [[one-hot]] vector.

It is honest but wasteful. With 50,000 words, you would write 49,999 zeros just to say "the second one".`,
        bars('cat|kitten|engine', [0, 1, 0], 'One-hot for “kitten”', '', 1),
      ),
      page(
        'Multiplying picks a row',
        `Multiply a one-hot vector by the table. Every row gets multiplied by 0, apart from the one whose switch is on, which gets multiplied by 1. Add up the rows and that single row is all that survives.

So "look up row 2" and "multiply by a one-hot vector" are the same operation. Software takes the shortcut and copies the row directly.`,
        swap(
          '1 0 0|0 1 0|0 0 1',
          1,
          (i) =>
            heat(
              'cat|kitten|engine',
              'x|y',
              [
                [1, 0],
                [0.8, 0.2],
                [-0.6, 0.7],
              ].map((r, j) => (j === i ? r : [null, null])),
              'Only row ' + (i + 1) + ' survives the zeros',
            ),
          1,
        ),
      ),
    ],
    [
      page(
        'Why bother with the long way?',
        `If the shortcut gives the same answer, why learn the multiplication? Because it shows that the table is an ordinary layer of weights, trained like all the others.

It also explains which rows learn. A row multiplied by zero had no influence on the output, so it gets no correction. Only the words that actually appeared in a batch have their input rows updated.`,
        bars('cat|kitten|engine', [0, 0.4, 0], 'Input rows changed after training on “kitten”', '', 1),
        dial(
          'Words in the list',
          '3|1000|*50000|200000',
          (n) =>
            `With {} words, a one-hot vector holds one 1 and **${(n - 1).toLocaleString('en-US')}** zeros. Looking up a row skips all of them.`,
        ),
      ),
      page(
        'Dense means every number works',
        `The row you get back is called a *dense* vector. In a one-hot vector nearly every number is zero, and the single 1 only says "this one". In a dense vector each number carries a little of the meaning.

That's a much better use of space. A few hundred numbers can describe fifty thousand words, because words share them. One coordinate might help with *animal*, another with *plural*, and most with something no one has a name for.`,
        versus(
          'One-hot: 50,000 numbers; One is useful; No two words are alike',
          'Dense: 300 numbers; All are useful; Similar words look similar',
        ),
      ),
    ],
    [
      page(
        'Rows that never get called',
        `Correction only reaches a row when its word shows up. A word that appears in one document out of a million gets very little practice.

Such rows stay close to their random start. Now and then people find entries like that by accident: a strange token that makes a model stumble, because it was in the list but almost never in the text.`,
        bars('the|cat|blorptastic', [100, 24, 1], 'How often each row is corrected. Example figures.'),
      ),
    ],
    [
      'Multiplying by zeros and a single one is just a way of selecting a row.',
      'The position of the 1 decides which word you get, and nothing else about the vector matters.',
    ],
    place(
      'A vocabulary has 1,000 words. How many zeros are in the one-hot vector for one of them?',
      [990, 1010, 999],
      '',
      'Every word has a switch, and exactly one is on.',
      'There are 1,000 switches with one turned on, which leaves 999 zeros. A dense embedding might describe the same word with a few hundred useful numbers.',
    ),
  ),
  teach(
    [
      page(
        'Do these two agree?',
        `Imagine that two friends each rate a film on *action* and *romance*, from −5 to 5. To see how well their tastes match, multiply their scores on each topic and add the results.

If both love action, you get a big positive number. If one loves it and the other hates it, you get a negative one. That sum is a [[dot product]], and models use it constantly to ask how well two things fit.`,
        formula('2 × 3:action|+|1 × −1:romance|=|5:they mostly agree'),
      ),
      page(
        'Multiply, then add',
        `Take q = [2, 1] and k = [x, −1]. Slide x and follow the bars. The first product grows by 2 for each step, because q has a 2 in that place. The second stays put.

The total can cross zero. A positive score means the vectors pull in broadly the same direction, a negative one means they pull apart, and zero means that they don't help or oppose each other.`,
        tune('x', 6, 0, (x) =>
          bars(
            'First: 2 × x|Second: 1 × −1|Dot product',
            [2 * x, -1, dot([2, 1], [x, -1])],
            '[2, 1] · [' + x + ', −1] = ' + (2 * x - 1),
            '',
            12,
          ),
        ),
      ),
    ],
    [
      page(
        'One number from two lists',
        `Two lists went in and one number came out. That is the whole attraction. However long the vectors are, their match boils down to a single score that you can compare with other scores.

When the arrows point the same way, the score is large. At a right angle it's zero, and beyond that it turns negative. It's also something computer chips do extremely well. When people talk about the enormous arithmetic behind a language model, they mostly mean dot products, done by the trillion.`,
        sim(
          'vectors',
          { mode: 'pair', arrows: '3,1 1,3' },
          'Move arrow B until the two have nothing to do with each other: a dot product of exactly 0.',
          'dot=0',
        ),
      ),
      page(
        'Why a big number can mislead',
        `One coordinate can drown out the rest. Say two people agree a little on nine topics and clash badly on the tenth. The clash alone may push the total below zero.

It works in the other direction too. A single huge number makes a vector look like a great match for almost anything. That's why models keep the size of their vectors under control, as you'll see in the unit on transformer blocks.`,
        formula('9:nine small agreements|−|12:one big clash|=|−3:total score'),
      ),
    ],
    [
      page(
        'A trillion of these a second',
        `Multiply, add, repeat. It's dull work, and that's exactly what makes it fast. No step depends on the one before, so a chip can do thousands side by side.

Graphics cards were built for this kind of job, to color millions of pixels at once. It turned out that a neural network wants the same thing from a chip, which is how a part for video games ended up running language models.`,
        dial(
          'Numbers per vector',
          '2|100|*4096',
          (n) =>
            `Two vectors of {} numbers need **${n.toLocaleString('en-US')}** multiplications and **${(n - 1).toLocaleString('en-US')}** additions.`,
        ),
      ),
    ],
    [
      'A dot product is a sum of small agreements and disagreements, one for each coordinate.',
      'Moving one coordinate changes the score by an amount set by its partner in the other vector.',
    ],
    build(
      'Each card is the product of one pair of coordinates. Pick the pairs that give a dot product of 5.',
      '2 × 3:6|1 × −1:-1|2 × 2:4|1 × 2:2',
      5,
      '',
      'One of the products is negative. It can bring a total down.',
      'You can get there with 6 and −1. The negative product is one place where the two vectors disagree, and it takes a little off the total.',
    ),
  ),
  teach(
    [
      page(
        'Loud or well aimed?',
        `Someone can agree with you quietly, or agree with you at the top of their voice. The dot product mixes the two. It rises when vectors point the same way, and it also rises when one of them simply gets longer.

If you only care about direction, divide by both lengths. What is left is [[cosine similarity]], which runs from −1 for opposite to 1 for the same direction.`,
        map('q:5:9|quiet:3:3|loud:7:7', 'quiet>loud'),
      ),
      page(
        'Stretch one and watch',
        `Here k points along the x axis and q points up at 45°. Make k longer. The dot product climbs with each step, while the cosine stays at 0.71. The angle never changed.

Search engines for text often use cosine, so that a long document does not win just for being long. Attention uses the raw dot product, which lets a model turn up the volume when it is sure.`,
        tune(
          'Length of k',
          5,
          1,
          (x) =>
            plane(
              'q|k',
              [
                [1, 1],
                [x, 0],
              ],
              'Dot product ' + x + ' · cosine ' + fmt(1 / Math.SQRT2),
            ),
          1,
        ),
      ),
    ],
    [
      page(
        'What similarity can’t tell you',
        `A cosine of 0.9 sounds impressive, but there is no scale printed on it. In one model that could be a near match. In another, almost every pair may score above 0.8.

Compare scores from the same model with each other, and try some pairs you already understand. *Hot* and *cold* often score high, by the way. They turn up in the same kinds of sentences, and that is mostly what these vectors record.`,
        python(
          `seen_in = {  # which sentences did each word turn up in?
    "hot": {"the soup is", "the water is", "a day so"},
    "cold": {"the soup is", "the water is", "a day so"},
    "wrench": {"hand me the", "the rusty"},
}
word = "cold"  # try "wrench"

# Opposites keep the same company, so they look alike.
shared = seen_in["hot"] & seen_in[word]
print("hot and", word, "- shared places:", len(shared))`,
          'Compare the cold soup with a `"wrench"`.',
          'word = "cold" ~> word = "wrench"',
          'shared places: 0',
        ),
      ),
      page(
        'When length says something',
        `Length isn't only noise. In many tables the rows of very common words end up shorter or longer than average, so a vector's size can hint at how often a word appears or how specific it is.

Throw length away and that hint goes with it. Keep it and it may distort your ranking. Neither choice is wrong. You pick the one that fits the question, and you use the same one everywhere.`,
        map('the:1.6:1.2|cat:5:4|otter:8:6.6', 'the>cat|cat>otter'),
      ),
    ],
    [],
    [
      'Changing the length of a vector moves the dot product but leaves the cosine where it was.',
      'You can raise a dot product to any target just by scaling, without improving the direction at all.',
    ],
    sort(
      'Take two vectors at a fixed angle and make one of them twice as long. What happens to each measurement?',
      'Stays the same|Changes',
      'The angle between them>0|Cosine similarity>0|The dot product>1|The length of that vector>1',
      'Cosine divides the lengths away.',
      'Stretching a vector does not turn it. Anything that depends only on direction stays put, and anything that includes length moves.',
    ),
  ),
  teach(
    [
      page(
        'A map of meaning',
        `If every word is a list of numbers, then every word is a place. Two numbers give you a spot on a flat map. A thousand numbers give you a spot in a space nobody can picture, but distances still work.

On a good map, words that get used in similar ways end up as neighbors: animals over here, tools over there.`,
        map('cat:2:7|kitten:3:8.2|dog:3.6:6|engine:8:2.4|wrench:9:4|the:5.5:0.6'),
        python(
          `places = {"dog": (0.9, 0.6), "kitten": (0.4, 0.9),
          "wrench": (0.1, 0.0),
          "puppy": (0.1, 0.1)}  # try (0.8, 0.8)

def gap(a, b):
    return abs(a[0] - b[0]) + abs(a[1] - b[1])

# The first number says how much of a dog it is,
# the second one how young.
near = min(["dog", "kitten", "wrench"],
           key=lambda w: gap(places[w], places["puppy"]))
print("next to puppy:", near)`,
          'Give puppy a better place: `(0.8, 0.8)`.',
          '"puppy": (0.1, 0.1) ~> "puppy": (0.8, 0.8)',
          'next to puppy: dog',
        ),
      ),
      page(
        'Measuring the gap',
        `The simplest measure is the ruler, known as Euclidean distance. For *cat* at [1, 0] and *kitten* at [0.8, 0.2], each coordinate differs by 0.2, which makes a gap of about 0.28. *Engine* is roughly 1.75 away.

Switch the starting word and every distance is measured again from there. "Close" only means something once you have said close to what.`,
        swap('From cat|From kitten|From engine', 0, (i) => {
          const at = [
            [1, 0],
            [0.8, 0.2],
            [-0.6, 0.7],
          ]
          return bars(
            'cat|kitten|engine',
            at.map((v) => Math.hypot(v[0] - at[i][0], v[1] - at[i][1])),
            'Shorter bars are closer',
            '',
            2,
          )
        }),
      ),
    ],
    [
      page(
        'Searching the whole map',
        `A search tool turns your question into a point and asks for the nearest stored points. With a thousand of them you can check every one.

With a billion you can't, at least not while someone waits. Real systems group the points into neighborhoods first and only search the promising ones. Once in a while they miss the true nearest neighbor, and people accept that in return for the speed.`,
        lengths(
          'Check all:900|Check nearby groups:12',
          'ms',
          'An example with many millions of points. The quick search may miss one match in a hundred.',
        ),
      ),
      page(
        'Directions carry meaning too',
        `On a good map, it's not only the places that mean something. The *steps* do as well. The step from *man* to *king* is nearly the same as the one from *woman* to *queen*. So you can do sums with words: king, minus man, plus woman.

It works best for pairs that come up a lot, and it often fails for others. Still, nobody ever told the model that there's such a thing as royalty. It found a direction for it by reading.`,
        sim(
          'vectors',
          { mode: 'words', want: 'boy' },
          'Build a sum out of three other words that lands on *boy*.',
          'found=1',
        ),
      ),
    ],
    [
      page(
        'Read these maps with care',
        `You will see beautiful pictures of word maps with tidy clusters. Keep in mind that somebody had to squash a thousand dimensions onto a flat page. Some neighbors on the page are not real neighbors, and some real neighbors have been pulled apart.

The full vectors are the evidence. The picture is a sketch of it.`,
        compare(
          'On the page=*Bank* looks like a close neighbor of *river*.',
          'In the full space=They’re far apart in a direction that the page can’t show.',
          map('river:4:5|bank:5:5|lake:3:6'),
          map('river:2:3|bank:8:7|lake:2:5'),
        ),
      ),
    ],
    [
      'Closeness in the space stands in for similarity of use, so neighbors can be ranked by distance.',
      'Distance depends on where you start, so changing the anchor changes every number.',
    ],
    rank(
      'On this model’s map, cat sits at [1, 0]. Order these words from nearest to furthest.',
      'kitten at [0.8, 0.2]|dog at [0.5, 0.4]|wrench at [0, 0.6]|engine at [−0.6, 0.7]',
      ['Nearest to cat', 'Furthest from cat'],
      'Look at how much each coordinate differs from [1, 0].',
      'The gaps are about 0.28, 0.64, 1.17 and 1.75. The order also happens to match common sense, which is what a well-trained map gives you.',
    ),
  ),
  teach(
    [
      page(
        'New numbers from old ones',
        `A paint shop starts with a few base colors and mixes them into any shade. A [[matrix]] does this with numbers. It takes the coordinates you have and blends them into new ones, using a fixed recipe.

One recipe might be "add them". Another might be "take the difference". The matrix is just the card with the recipes on it.`,
        machine('x|y', 'Matrix', 'x + y|x − y'),
      ),
      page(
        'Each output asks a question',
        `The matrix here turns [x, y] into [x + y, x − y]. The first output asks "how much in total?" and the second asks "how different are they?" Slide y until it equals x, and the difference vanishes while the total keeps growing.

A trained model works out its own recipes. You can think of each output as a question the model found worth asking.`,
        tune('y', 4, 0, (y) =>
          plane(
            'Input|Output',
            [
              [2, y],
              [2 + y, 2 - y],
            ],
            '[2, ' + y + '] becomes [' + (2 + y) + ', ' + (2 - y) + ']',
          ),
        ),
      ),
    ],
    [
      page(
        'Same word, several views',
        `In the unit on attention, each token's vector will pass through three different matrices. One produces what the token is looking for, one what it offers, and one what it hands over. The input is the same each time. Only the recipe changes.

Passing a vector through a learned matrix is called a [[projection]]. When you see the word, read "the same information, seen from a chosen angle".`,
        stack(
          'One token’s vector|Matrix 1: what I look for|Matrix 2: what I offer|Matrix 3: what I hand over',
          0,
        ),
        labels(
          'row',
          'Query=What this word is looking for.|Key=What this word has to offer, so others can find it.|Value=What it hands over when somebody picks it.',
        ),
      ),
      page(
        'Mixing can throw things away',
        `A recipe with two inputs and one output has to lose something. If all you keep is the sum, then [1, 3] and [2, 2] look identical from then on.

That can be useful. A layer that needs to know *how much* and not *which kind* is better off without the distraction. It's also permanent. No later layer can bring back what an earlier one dropped, unless a copy was kept somewhere.`,
        machine('1 and 3|2 and 2', 'Keep the sum', '4|4'),
      ),
    ],
    [
      page(
        'What the network really learns',
        `When people say a model "learned" something, this is most of what they mean. The numbers on the recipe cards were adjusted, a little at a time, until the outputs became useful.

A large model holds thousands of these cards, and some have millions of entries. No one can read them the way you read [x + y, x − y]. The idea is the same all the same: numbers in, a fixed blend, numbers out.`,
        dial(
          'Width of the vectors',
          '2|64|*512|4096',
          (n) =>
            `A recipe that takes {} numbers and returns as many holds **${(n * n).toLocaleString('en-US')}** weights.`,
        ),
      ),
    ],
    [
      'Each output of a matrix is its own weighted blend of the inputs.',
      'A blend can cancel out completely, which is how a projection can ignore whatever two inputs share.',
    ],
    fill(
      'Send [2, 1] through the matrix that returns [x + y, x − y].',
      'x + y = [3] and x − y = [1]',
      '2|−1',
      'Work out the sum first, then the difference.',
      '2 + 1 is 3 and 2 − 1 is 1. The two old numbers were blended into two new ones that say something different.',
    ),
  ),
  teach(
    [
      page(
        'One row, two meanings',
        `There is one row for *bank*, and it has to serve every bank there is. So the starting vector is a compromise, sitting somewhere between rivers and money.

You would not call that understanding yet. The word needs its neighbors before it can settle down.`,
        map('water:1.5:7|bank:5:5|money:8.5:7'),
      ),
      page(
        'Context moves the point',
        `Pick a phrase and watch where *bank* ends up. The start is the same each time, because the table gives the same row. The move comes afterward, in the layers.

The vector after the layers is called the [[hidden state]], or a contextual embedding. It describes this word in this sentence, so a model may hold dozens of different vectors for one word in a single document.`,
        swap('just “bank”|river bank|central bank', 0, (i) =>
          plane(
            'From the table|After context',
            [
              [0, 1],
              [
                [0, 1],
                [-0.9, 0.9],
                [1, -0.4],
              ][i],
            ],
            [
              'No clues, so it stays put',
              'Pulled toward water, on the left',
              'Pulled toward money, on the right',
            ][i] + ' · example values',
          ),
        ),
      ),
    ],
    [
      page(
        'Clues only flow one way',
        `In a model that writes left to right, a word can only use what came before it. In *the bank of the river*, the word *river* arrives too late to change the vector at *bank*.

That sounds like a serious flaw, but the later positions can still sort things out. By the time the model reaches *river*, it can look back at *bank* and combine the two there. The meaning is kept, just further along.`,
        arcs('the|bank|of|the|river', 4, [1]),
        compare(
          'The bank of the river=At *bank*, nothing has mentioned water yet. The point stays in the middle, and *river* sorts it out later.',
          'The river bank=*river* has already gone by, so *bank* itself moves toward the water.',
          arcs('The|bank|of|the|river', 4, [1]),
          arcs('The|river|bank', 2, [1]),
        ),
      ),
      page(
        'Layers move it a little at a time',
        `The jump from "any bank" to "this bank" doesn't happen in one go. Each layer shifts the point slightly, using whatever the neighbors have to offer at that stage.

Researchers can look at the state after every layer and ask how well it predicts the next word. The answers start out vague and sharpen as you go up. Often the last few layers mostly polish a decision that was made earlier.`,
        lines('How sure the model is:8 14 26 45 68 80 86', 'Layer', 'Sure of river'),
      ),
    ],
    [
      page(
        'Two things called embedding',
        `People use *embedding* for both ideas, so ask which one they mean. The first is the fixed row in the table, one per token. The second is the vector after the layers have done their work, which depends on the sentence.

Search tools use the second kind, usually boiled down to one vector for a whole passage. That is what lets them match a question to an answer that shares none of its words.`,
        versus(
          'From the table: One per token; Never sees the sentence; Where the layers start',
          'After the layers: One per occurrence; Shaped by context; Used for search',
        ),
      ),
    ],
    [
      'The lookup gives every “bank” the same vector. Only the layers that follow can tell them apart.',
      'A word before “bank” can push its vector toward one meaning.',
    ],
  ),
  teach(
    [
      page(
        'Shapes are the plot summary',
        `Read any model code and you will meet comments like \`(4, 3)\`. They give the shape of a block of numbers: 4 rows and 3 columns. In this course, the rows are tokens and the columns are the coordinates of each token's vector.

Following the shapes is the quickest way to understand what a piece of code is doing, and the quickest way to find its bug.`,
        heat(
          'the|cat|sat|down',
          'x|y|z',
          [
            [1, 0, 0.2],
            [0, 1, 0.4],
            [0.3, 0.6, 1],
            [0.5, 0.1, 0.7],
          ],
          'Four tokens, three numbers each: a 4 × 3 block',
        ),
      ),
      page(
        'The inside numbers must match',
        `Multiply a 4 × 3 block by a 3 × 5 matrix and you get 4 × 5. The two inner numbers have to agree, because each token's 3 coordinates get paired with the matrix's 3 rows. Then they disappear.

The 4 comes through untouched. It is a useful fact: a projection works on each token separately, and it can never mix one token with another.`,
        formula('4 × 3:tokens × width|·|3 × 5:the matrix|=|4 × 5:tokens × new width'),
      ),
    ],
    [
      page(
        'Weights or activations?',
        `Two very different kinds of number have turned up here. The matrix holds [[weights]]. There are 3 × 5 = 15 of them, and they stay the same whatever you type.

The output holds [[activations|activation]], and there are 4 × 5 = 20 for this input. Type a longer sentence and there are more of them, while the weights don't budge. Mixing up the two is a common reason for memory estimates going wrong.`,
        bars(
          'Weights|Activations, 4 tokens|Activations, 8 tokens',
          [15, 20, 40],
          'Longer text needs more activations, not more weights',
        ),
        dial(
          'Tokens you type',
          [1, 12, 4],
          (n) =>
            `With {} ${n === 1 ? 'token' : 'tokens'} there are **${5 * n}** activations. The matrix still has **15** weights.`,
        ),
      ),
      page(
        'Debugging by shape',
        `Most mistakes in model code show up as a shape that doesn't fit. That's good news, because the program stops and tells you which numbers disagreed.

The dangerous ones are those that fit by accident. A 4 × 4 block looks the same after you swap its rows and columns, and the code runs happily with every token and coordinate mixed up. So test with sizes that are all different, such as 3 tokens and width 5.`,
        python(
          `tokens = 3
width = 3  # try 5

table = [[0] * width for _ in range(tokens)]
# A bug: rows and columns got swapped.
swapped = [list(column) for column in zip(*table)]

print("expected", (tokens, width), "got", (len(swapped), len(swapped[0])))
same = len(swapped) == tokens
print("looks fine, but it's wrong" if same else "caught it")`,
          'Test with sizes that differ: set `width` to `5`.',
          'width = 3 ~> width = 5',
          'caught it',
        ),
      ),
    ],
    [
      page(
        'From words to arithmetic',
        `Look at how far you've come in one unit. A word became an address, the address became a row of numbers, and you learned to compare and remix those rows.

One thing is still missing. Every token has been treated on its own, with no idea whether it came first or last. The next unit fixes that.`,
        stack('Token|ID|Row of numbers|Mixed features', 3),
      ),
    ],
    [
      'Tokens stay in their rows. A projection changes how many numbers describe each one.',
      'The size of the output is the number of tokens times the new width, so either one can use up a budget.',
    ],
    match(
      'Match each step with the shape that comes out. The input is four tokens and the table has width three.',
      'Token IDs=4|Embedding lookup=4 × 3|Projection to width 5=4 × 5|Scores for 50 tokens=4 × 50',
      'The number of tokens never changes. Follow the second number.',
      'Every step keeps the four rows. The width goes from nothing to 3, then 5, then one score for each of the 50 tokens in the vocabulary.',
    ),
  ),
]
