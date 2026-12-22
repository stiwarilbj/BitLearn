import { curve, fmt, heat, nums, pct, probs, ribbon, swap, tune } from '../model.ts'
import { match, place, sketch, sort, spot } from '../../play/model.ts'
import {
  arcs,
  box,
  cards,
  chips,
  choose,
  dial,
  flip,
  guess,
  live,
  loop,
  machine,
  note,
  page,
  stack,
  steps,
  talk,
  teach,
  versus,
  walk,
} from '../../read/model.ts'

export const prediction = [
  teach(
    [
      page(
        'You already do this',
        `Read the words above and your mind offers an ending before you ask it to. *Blue*, probably. Maybe *clear*, or *falling* if you are in a dramatic mood.

A [[language model]] plays the same game. It reads some text and works out what could come next. Everything else it seems to do, from answering questions to writing code, is built from that one move repeated many times.`,
        chips('The|sky|is|?'),
      ),
      page(
        'It answers with a list',
        `You might expect a model to hand back a word. What it gives you is a list, with a chance beside every piece of text it knows. Those pieces are called [[tokens|token]], and for now you can think of them as words.

The model above is real, only very small. It knows six tokens, counting *END*, which means "stop here". Add words and watch the whole list shift. Nothing gets chosen until something reads the list and picks.`,
        live('reader'),
      ),
    ],
    [
      page(
        'Scores first, chances second',
        `Inside the model, the list starts as raw scores called [[logits|logit]]. A logit can be any number, including a negative one, so it is hard to read by itself. A step called [[softmax]] turns the scores into chances that add up to 100%.

The split matters. The network's job ends with the scores. Choosing a token is a separate step with its own rules, which is why the same model can sound careful in one app and playful in another.`,
        machine('The sky is', 'Model', 'blue 4.1|gray 3.6|falling 1.2'),
      ),
      page(
        'Who does the picking?',
        `The list is ready, and nothing has been written yet. A short piece of ordinary code now has to pick a token, and it has choices of its own.

Always taking the top token gives you the same answer every time. Rolling a weighted die gives you variety, and now and then a surprise. Neither one touches the network.`,
        choose('Take the top|Roll the die', [
          '{} and you get *blue*, today and every day after.',
          '{} and you usually get *blue*, sometimes *gray*, and once in a while *falling*.',
        ]),
      ),
    ],
    [
      page(
        'What to keep',
        `A language model maps text to a [[distribution]]: one chance for every token it could write next. Change the text and the distribution changes, even though the model itself has not moved at all.

It also tells you something about trust. A high chance means "this continuation is common after text like that". It does not mean "this is true". The two often agree, and the gap between them is where confident mistakes come from.`,
      ),
    ],
    [
      'The network scores every token it knows. Picking one, and checking whether it is true, happen somewhere else.',
      'The same model gives a different distribution when the text in front of it changes.',
    ],
    sort(
      'One prediction step has just finished. Which of these came out of the network itself?',
      'From the network|From somewhere else',
      'A score for “blue”>0|A score for “falling”>0|A check that the sky is blue>1|The final choice of one word>1',
      'The network stops at the list. Ask whether each item is part of that list.',
      'The network returns scores for every token, likely or not. A separate rule picks one, and nothing in the step looks out of the window to check the sky.',
    ),
  ),
  teach(
    [
      page(
        'One sentence, many lessons',
        `Cover everything after *A* and guess the next word. Uncover *fox* and guess again. By the time you reach the period, one short sentence has quizzed you several times.

Models train the same way. Nobody writes the questions or marks the answers, because the text already contains both. That is the quiet reason a model can learn from billions of pages.`,
        ribbon(
          'Each word is the answer to the words before it',
          'A|fox|jumps|high|END',
          'Four words and an ending',
          [1],
        ),
      ),
      page(
        'Shift by one',
        `To set up the quiz, take the sentence and slide it one place to the left. The word sitting under each position is its [[target]], the answer the model should have given there.

Step through the positions. Notice that the target is always the *next* word, never the one the model is looking at. Repeating the current word would be an easy game and would teach nothing.`,
        tune('Position', 3, 0, (x) => {
          const w = 'A fox jumps high END'.split(' ')
          return ribbon(
            'Reading “' + w.slice(0, x + 1).join(' ') + '”',
            w,
            'The target here is ' + w[x + 1],
            [x + 1],
          )
        }),
      ),
    ],
    [
      page(
        'No peeking',
        `During training the whole sentence is in memory, answers included. So what stops the model from reading ahead?

A [[causal mask]] does. When the model works on a position, the mask hides everything to its right. Every position can then be graded at once, in a single pass, and none of them gets to cheat. It is like marking a whole class together while each student sees only their own part of the page.`,
        arcs('A|fox|jumps|high', 1, [0]),
      ),
      page(
        'What a mask looks like',
        `Picture a grid. Each row is one position doing its work, and each column is a word it might look at. The mask blanks out the upper right corner.

Row three can see words one to three. Row one can see only itself. During training all the rows run at the same moment, and that is where the speed comes from.`,
        heat(
          'A|fox|jumps|high',
          'A|fox|jumps|high',
          [
            [1, null, null, null],
            [1, 1, null, null],
            [1, 1, 1, null],
            [1, 1, 1, 1],
          ],
          'A cross marks a word that is hidden from that row.',
        ),
      ),
    ],
    [
      page(
        'Why this scales',
        `A page of 500 tokens holds about 500 small prediction problems, all with free answers. That is a remarkable bargain, and it is why this kind of training is called [[self-supervised]].

The habit is learned one word ahead. Yet to guess the next word well in a proof, a recipe or an argument, a model has to pick up something about proofs, recipes and arguments. Much of what it knows arrives by that side door.`,
        dial(
          'Tokens in the text',
          '10|100|*500|2000|100000',
          (n) =>
            `A text of {} tokens sets **${(n - 1).toLocaleString('en-US')}** quizzes, and nobody had to write a single one.`,
        ),
      ),
    ],
    [
      'Every position has its own target, and the target is always the token one step ahead.',
      'The answer at a position must stay out of its own input, so the prefix stops just before the target.',
    ],
    match(
      'The training text is “A fox jumps high”. Match what the model has read with the word it should predict.',
      'A=fox|A fox=jumps|A fox jumps=high|A fox jumps high=END',
      'Read the left side aloud and say the very next word in the sentence.',
      'Slide the sentence one place and the answers line up. After the last word, the target is the end marker, which is how a model learns where to stop.',
    ),
  ),
  teach(
    [
      page(
        'Keep a tally',
        `The simplest language model does nothing clever. It reads some text, and whenever it meets *rain*, it writes down the word that came next.

After enough reading, the tally becomes a prediction. If *fell* followed *rain* twice as often as *stopped* did, then *fell* gets twice the chance. Counting pairs of neighbors like this is called a [[bigram]] model.`,
        note('After “rain”', 'fell:4|stopped:2'),
      ),
      page(
        'Try the counting model',
        `This model has read exactly one short passage, the one above. Type a word and it highlights every place it saw that word, along with whatever came next. The bars are those counts turned into shares.

Start with *the*, then try *rain*. After that, ask about *umbrella*. The model has no tally for it, so it has nothing to say.`,
        live('tally'),
      ),
    ],
    [
      page(
        'Where counting breaks',
        `A tally has two problems. First, a pair it never saw gets a chance of exactly zero, even if the pair is perfectly sensible. Second, what it learns about *rain* tells it nothing about *drizzle*, although you would treat them alike.

Longer memories make this worse. Count what follows every five-word phrase and most phrases will turn up only once. A [[neural network]] gets around it by sharing: similar words lead to similar predictions, so evidence about one helps the other.`,
        versus(
          'Counting: Exact pairs only; Unseen means zero; Simple to check',
          'Neural network: Shares across similar words; Unseen gets a guess; Harder to inspect',
        ),
        dial(
          'Words in the phrase',
          [1, 4, 2],
          (n) =>
            `With 10,000 words to choose from, there are **${['10,000', '100 million', '1 trillion', '10 quadrillion'][n - 1]}** possible phrases of {} ${n === 1 ? 'word' : 'words'}. No library covers them all.`,
        ),
      ),
    ],
    [
      page(
        'Counts still matter',
        `Modern models do not keep a tally sheet, yet they are trained to match the same thing: how often each word really follows a piece of text. Counting gives you the plainest picture of what "learning from data" means.

Hold on to one detail from the last question. Each new example changes the total as well as the count, so the share climbs more slowly the more you already have. Later evidence nudges. It rarely leaps.`,
        tune('Extra examples of “falls”', 12, 0, (x) =>
          curve(
            nums(13).map((i) => (100 * (4 + i)) / (6 + i)),
            x,
            fmt((100 * (4 + x)) / (6 + x)) + '% after ' + (6 + x) + ' pairs',
            'Extra',
          ),
        ),
      ),
    ],
    [
      'A prediction can be nothing more than a count divided by a total.',
      'Adding an example raises the count and the total together, so a share grows in smaller and smaller steps.',
    ],
    place(
      'A model has seen “rain” six times. Four times the next word was “falls”. What chance does it give “falls” now?',
      [0, 100, 67],
      '%',
      'Divide the times it saw “falls” by all the times it saw “rain”.',
      'Four out of six is about 67%. No meaning is involved, only a count and a total.',
      1,
      2,
    ),
  ),
  teach(
    [
      page(
        'The same word, two stories',
        `Both sentences end in *bank*. In one you could get wet, in the other you could get a loan. You sorted that out without trying, because you had read the words before it.

The counting model from the last lesson can't. It looks at one word, sees *bank*, and gives the same answer both times.`,
        talk(
          'Ana: We rowed all morning, then rested on the bank|Raj: She signed for a loan at the bank',
        ),
      ),
      page(
        'Give it more to read',
        `The text a model can see is its [[context]], and the part before the next word is often called the [[prefix]]. Switch between the views above.

With only the last word, water and money look equally likely. With the whole prefix, one meaning pulls clear. The model has not learned anything new from one view to the next. It simply has more evidence to use.`,
        swap('Only “bank”|Rowed … bank|Loan … bank', 0, (i) =>
          probs(
            'water words|money words|other',
            [
              [0.42, 0.43, 0.15],
              [0.86, 0.05, 0.09],
              [0.04, 0.88, 0.08],
            ][i],
            ['One word leaves it undecided', 'Rowing points to a river', 'A loan points to money'][i] +
              ' · example numbers',
          ),
        ),
      ),
    ],
    [
      page(
        'A clue can sit far away',
        `In that sentence the deciding word came seven words before *bank*. A model that remembers two or three words would already have lost it.

This is the pressure that shaped modern designs. You want each word to look back over everything before it and take what it needs, however far away it is. The mechanism that does so is called [[attention]], and it gets a whole unit later on.`,
        arcs('rowing|all|day|we|reached|the|bank', 6, [0]),
      ),
      page(
        'More words, or better words?',
        `It's tempting to think that a longer prompt is a stronger prompt. Length only helps when the extra words carry evidence.

Ten polite words tell the model nothing about which bank you mean. One word, *loan*, settles it. When you edit a prompt, look for the line that would change the answer if you removed it. Those are the lines that work.`,
        guess(
          'Which addition helps most with "Tell me about the bank"?',
          '"Please be detailed and accurate"=Polite, but it fits either bank, so nothing is decided.|*"I want to open an account"=One clue, and the river is out of the picture.|"This is very important to me"=The model still has to guess what "this" is.',
        ),
      ),
    ],
    [
      page(
        'Context is evidence',
        `Think of the prefix as the evidence on the table. Some words decide the case, and many barely matter. *River*, *loan* and *fishing* each settle what *bank* means, while *the* settles nothing.

It explains a practical habit too. When a model misreads you, adding one telling detail usually helps more than asking again in a louder voice.`,
        cards(
          'A prompt that gets misread=Add the one detail that rules out the wrong reading. "Bank, as in the river" is plenty.|A pronoun with two owners=Repeat the name. "It" could be the printer or the laptop.|A word with a local meaning=Say which one. "Chips" depends on the country.',
        ),
      ),
    ],
    [
      'One earlier word can decide the meaning, so a model that reads only the last word must miss it.',
      'Different words can point to different senses, while the shared ending points nowhere.',
    ],
    spot(
      'Which word tells you what “bank” means here?',
      'After|rowing|all|day|we|finally|reached|the|bank',
      '1',
      3,
      'Cover the words one at a time. Which loss leaves you unsure?',
      'Take away “rowing” and the sentence could end at a cash machine. Every other word could stay the same in both stories.',
    ),
  ),
  teach(
    [
      page(
        'A chain of small bets',
        `Suppose you bet on one coin flip. Fair enough. Now bet on calling five in a row, and your odds fall apart, though no single flip got any harder.

Writing works like this. A sentence is a chain of choices, and each choice has its own chance. The chance of the *exact* sentence is all of those multiplied together.`,
        steps('“The” · 50%|“cat” · 50% of those times|“slept” · 50% of those'),
      ),
      page(
        'Even good odds shrink',
        `Move the slider to see a sentence where every word is 90% likely. That sounds like a sure thing. By 20 words, the chance of getting that exact sentence is about 12%.

Multiplying [[conditional|conditional probability]] chances is called the [[chain rule]]. "Conditional" just means that each chance assumes the earlier words have already happened.`,
        tune(
          'Words in the sentence',
          40,
          0,
          (x) =>
            curve(
              nums(41).map((i) => 100 * 0.9 ** i),
              x,
              'Each word is 90% likely. This exact sentence: ' + pct(0.9 ** x),
              'Words',
            ),
          1,
        ),
      ),
    ],
    [
      page(
        'Rare is not the same as wrong',
        `So every long sentence is unlikely, including the one you are reading. That is no reason to distrust it. There are simply a great many good ways to say something, and they share the total between them.

It does cause trouble when you compare. A three-word reply has fewer factors to multiply than a thirty-word one, so raw probability favors whatever is short. Fair comparisons adjust for length, often by looking at the average per token.`,
        dial(
          'Words in the reply',
          [1, 12, 3],
          (n) =>
            `A reply of {} words at 80% each has a **${pct(0.8 ** n)}** chance of coming out exactly like that. The average per word stays at 80%.`,
        ),
      ),
    ],
    [
      page(
        'Adding instead of multiplying',
        `Multiply a few hundred small numbers and a computer eventually rounds the answer down to zero. The fix is an old trick: take [[logarithms|logarithm]] and add them up.

Adding logs gives the same ranking as multiplying chances, without the vanishing numbers. When you see *log probability* later in this course, read it as a tidy way of keeping score along the chain.`,
        versus(
          'Multiply chances: 0.5 × 0.5 × 0.5; = 0.125; Shrinks toward zero',
          'Add log₂ chances: (−1) + (−1) + (−1); = −3; Stays a handy size',
        ),
      ),
    ],
    [
      'Multiplying a chance by itself drops it steeply at first, then flattens toward zero.',
      'A few ordinary steps are enough to make one exact path unlikely.',
    ],
    sketch(
      'Every word in a sentence is a 50/50 guess. Draw the chance of getting the whole sentence exactly right as it grows.',
      '0|1|2|3|4|5',
      '942110',
      ['Words', 'Chance'],
      'Each extra word keeps half of whatever was left.',
      'The chance halves each time: 100%, 50%, 25%, 12.5% and so on. It loses the most at the start and never quite reaches zero.',
      1,
    ),
  ),
  teach(
    [
      page(
        'Write one, read again',
        `A model that predicts one token can still write a page. After it picks a token, that token is added to the text, and the longer text goes back in at the start. Then the whole thing happens again.

This is called [[autoregressive]] generation. The word looks heavier than the idea: each output becomes part of the next input.`,
        loop('Read the text|Score each token|Choose one|Add it on'),
      ),
      page(
        'Watch the text grow',
        `Follow one short run. The model starts with a prompt, and every step leaves the text one token longer. The highlighted token is the newest one, and from the next step on it is treated like any other part of the text.

The model has no separate plan stored away. Whatever it "decided" earlier exists for it only as words on the page and the calculations it makes from them.`,
        tune('Step', 4, 0, (x) => {
          const w = 'The cat sleeps on the mat'.split(' ').slice(0, 2 + x)
          return ribbon(
            x ? 'After step ' + x : 'The prompt',
            w,
            w.length + ' tokens go into the next step',
            x ? [1 + x] : [],
          )
        }),
      ),
    ],
    [
      page(
        'An early slip travels',
        `Because the text is all it has, a model builds on its own words. If it writes *The capital of Australia is Sydney*, the next sentence will probably be about Sydney, told with a straight face.

It can sometimes notice and correct itself, since the mistake is there to be read. Still, nothing goes back to erase it. That is one reason a second attempt from the same prompt may turn out better than a long argument with the first one.`,
        box(
          '> What is the capital of Australia?|Sydney. It is known for its harbor and …|# Each new word now has to follow “Sydney”.',
        ),
        walk(
          'First token=The model writes *Sydney*. It was the second most likely word, and the dice landed on it.|Next sentence=The text now says Sydney is the capital, so the model writes about its *parliament*.|A question=You ask about the famous harbor. Everything on the page agrees that Sydney is the topic.|A correction=You write "Isn\'t it Canberra?" Now there is evidence against the slip, and the model can use it.',
        ),
      ),
    ],
    [
      page(
        'Knowing when to stop',
        `Two things end the loop. The model may choose an [[end token]], a special piece that means "finished", which it learned from the ends of real documents. Or the app may cut it off at a length limit, sometimes in the middle of a sentence.

Through all of this, the model itself has not changed. The loop makes the text longer. It does not teach the model anything.`,
      ),
      page(
        'Why the reply types itself out',
        `When a chatbot's answer appears word by word, that isn't a show put on for you. You are watching the loop turn.

Each token appears once it has been chosen, because there is nothing else to show yet. The rest of the sentence does not exist. A long answer takes longer for the same reason: twice the tokens means about twice the turns.`,
        dial(
          'Tokens in the answer',
          '50|*200|1000',
          (n) =>
            `At 50 tokens a second, {} tokens take about **${n / 50} ${n === 50 ? 'second' : 'seconds'}**.`,
        ),
      ),
    ],
    [
      'Generation changes the text, not the model. The chosen token joins the input for the next step.',
      'The four actions repeat in a fixed order, and only the last one changes what the model will read.',
    ],
  ),
  teach(
    [
      page(
        'Two kinds of memory',
        `You know how to read because of years of practice. You know what the last page said because you just read it. Both feel like knowing, but only one will still be there next month.

A model has the same split. Its [[weights]] hold what training left behind. Its [[context]] holds the text in front of it now.`,
        versus(
          'Weights: Set during training; The same for everyone; Stay fixed while you chat',
          'Context: Set by this conversation; Yours alone; Gone when it ends',
        ),
      ),
      page(
        'Learning without changing',
        `Tell a model that a *blicket* is a small wooden spoon, and it will use the word correctly two lines later. It looks like learning. Inside, no weight has moved.

Using facts and examples from the prompt is called [[in-context learning]]. The definition works because it is sitting in the text, where every later prediction can read it.`,
        talk(
          'You: A blicket is a small wooden spoon.|You: What should I stir the soup with?|Model: A blicket would do nicely.',
        ),
      ),
    ],
    [
      page(
        'So how do apps remember you?',
        `Some assistants greet you by name weeks later. The usual trick is simple. The app saves a note somewhere, then quietly puts it back into the context of your next conversation.

From the model's side the note is just more text to read. Changing the weights is possible as well, but that means training again, a separate and slower job called [[fine-tuning]]. An ordinary chat does not do it.`,
        machine('Saved note: “Name is Sam”|Your new message', 'Model', 'Hi Sam!'),
      ),
      page(
        'A quick way to tell them apart',
        `Here's a test you can run yourself. Tell a model a made-up fact, then open a fresh chat and ask about it.

If the fact is gone, it lived in the context. If some app feature brings it back, a note was saved and pasted in for you. Only facts from training survive with no help at all.`,
        guess(
          "You taught a chatbot a card game yesterday. Today, in a new chat with no memory feature, it doesn't know the rules. Why?",
          'It forgot overnight=Nothing faded. The rules were never stored in the model.|*The rules were only in that chat=Right. They were text in the context, and this chat starts empty.|The weights were reset=They never changed in the first place.',
        ),
      ),
    ],
    [
      page(
        'A useful question to ask',
        `When a model knows something, ask where it is keeping it. If the fact is in the weights, it is there in every chat, though it may be blurry or out of date. If it is in the context, the model can quote it exactly, but only while it stays in view.

You can often move a fact from one place to the other. Pasting in a document is the everyday example: you swap a vague memory for text the model can read.`,
        flip(
          'In the weights=Always there, in every chat. It may be blurry, and it stops at the date training ended.',
          'In the context=Exact and up to date. It lasts only as long as the text stays in view.',
        ),
      ),
    ],
    [
      'Facts from training are there in every chat. Facts from the conversation last as long as the text does.',
      'Tables and matrices learned in training are parameters. Prompts and outputs belong to one run.',
    ],
    sort(
      'Where does the model keep each of these?',
      'In its weights|In the context',
      'How English plurals work>0|The PDF you just pasted>1|Paris is in France>0|A nickname from two messages ago>1|Its own last reply>1',
      'Would a stranger in a new chat get it too?',
      'General knowledge was baked in during training. The PDF, the nickname and the last reply exist only as text in this conversation.',
    ),
  ),
  teach(
    [
      page(
        'The whole trip',
        `You have met the pieces one at a time. Now follow a single token through all of them.

Text goes in at the top. It is cut into tokens, and each token becomes a number, its ID. A table turns each ID into a list of numbers the network can work with. Many layers then refine those lists before the final scores come out.`,
        stack('Text|Token IDs|Vectors|Transformer layers|Scores'),
      ),
      page(
        'IDs carry no meaning',
        `The ID is a row number and nothing more. If *cat* is 1 and *dog* is 2, that says as little about them as neighboring seats say about two passengers.

Meaning starts at the [[embedding]] table. Row 1 holds the numbers learned for *cat*, and looking them up is the first thing the network does. Those numbers are weights, tuned in training like all the rest.`,
        machine('ID 1', 'Table', '0|1|0.4'),
      ),
    ],
    [
      page(
        'Where context gets in',
        `Up to the table, every token is handled alone. The *bank* in a river story and the *bank* in a loan story arrive with identical numbers.

The [[transformer]] layers are where they part ways. Each layer lets a token gather something from the tokens before it, so its numbers come to stand for *this* bank, in *this* sentence. By the last layer, the final position holds a summary good enough to score what comes next.`,
        arcs('we|rowed|to|the|bank', 4, [1]),
      ),
      page(
        'Same start, different finish',
        `Take one word and follow it through the layers in two different sentences. The path is the same, and so are the weights. The company it keeps is not.

This is why people speak of a token's *representation* at a certain layer. It isn't fixed. It is what the model has made of that word so far.`,
        walk(
          'Table=Both copies of *bank* get exactly the same list of numbers.|Early layers=Each one picks up its nearest neighbors, such as *river* or *loan*.|Middle layers=The lists have drifted apart. One leans toward water, the other toward money.|Last layer=Each list now scores a different set of next words.',
        ),
      ),
    ],
    [
      page(
        'You have the map',
        `Text, IDs, vectors, layers, scores, choice, repeat. That is a language model from end to end, and nothing in the rest of this course falls outside it.

The next units open one box at a time. First comes the cutting: why *unhappiness* might be three tokens, why a space can change an ID, and why that affects what you pay.`,
        steps(
          'Cut the text into tokens|Look up their vectors|Mix in context, layer by layer|Score every token|Choose one and go again',
        ),
      ),
    ],
    [
      'Each stage hands a different kind of thing to the next: IDs, then vectors, then vectors that know their context, then scores.',
      'The order is forced, since every stage needs what the one before it produces.',
    ],
    match(
      'Match each part of the model with what it hands on.',
      'Tokenizer=Token IDs|Embedding table=One vector per token|Transformer layers=Vectors that know their context|Output layer=A score for every token',
      'Follow the stack from the top. Text comes in first and scores come out last.',
      'The tokenizer deals in IDs and the table turns them into vectors. Layers add context to those vectors, and the output layer turns the last one into scores.',
    ),
  ),
]
