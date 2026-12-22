import { bars, budget, fmt, ribbon, tune } from '../model.ts'
import { build, fill, match, place, sketch, sort, spot } from '../../play/model.ts'
import {
  box,
  chips,
  formula,
  live,
  machine,
  note,
  page,
  shelf,
  steps,
  talk,
  teach,
  versus,
} from '../../read/model.ts'

export const tokens = [
  teach(
    [
      page(
        'Why not just use words?',
        `Splitting text at the spaces seems like the obvious plan. Then somebody types *unfriendliest*, or a street name, or a typo, and the model meets a word it has no entry for.

Single letters never run into that problem, but they make every sentence painfully long. [[Subword tokenization]] settles in between. Common words stay whole, and rarer ones are built from smaller pieces that turn up elsewhere.`,
        versus(
          'Whole words: Short sequences; Millions of entries; Stuck on new words',
          'Single letters: Very long sequences; A tiny list; Can spell anything',
        ),
      ),
      page(
        'See some cuts',
        `Pick an example above. The common word stays in one piece, while the made-up one falls apart into fragments the model does know. Nothing is ever "unknown". At worst, it is spelled out in crumbs.

The cuts often look sensible and sometimes don't. They come from counting which letters travel together, not from a grammar book.`,
        live('pieces'),
      ),
    ],
    [
      page(
        'Shared pieces, shared lessons',
        `Say *play*, *replay* and *playing* all contain the piece \`play\`. Each time the model learns something from one of them, the others benefit, since they use the same entry.

Give *replaying* its own entry and it costs a single token. The trade is that it no longer shares anything, and it takes up a place in the list that some other piece could have had.`,
        chips('play|re + play|play + ing|re + play + ing', [0]),
      ),
    ],
    [
      page(
        'Counting tokens',
        `For ordinary English, one token averages about three quarters of a word. Code, rare names and many other languages usually need more tokens for the same amount of meaning.

You will feel this in practice, because limits and prices are set in tokens. Two messages that look the same length on screen can differ a good deal once they are cut up. If it matters, count with the tokenizer your model actually uses.`,
      ),
    ],
    [
      'A model can write a word it has no entry for by joining smaller pieces it does have.',
      'Pieces such as “play” can be reused across many words, which one entry per word would not allow.',
    ],
    fill(
      'This tokenizer has no entry for “replaying”. Build the word from as few pieces as you can.',
      '[re] + [play] + [ing]',
      'pl|ay|in',
      'Look for the longest pieces that fit, working from the left.',
      'Three familiar pieces cover a word the list does not contain. You could get there with smaller scraps, but it would take more of them.',
    ),
  ),
  teach(
    [
      page(
        'The computer sees bytes',
        `Before any clever splitting, text is stored as [[bytes|byte]], which are numbers from 0 to 255. Plain English letters take one each. An accented letter takes two, many Chinese characters take three, and most emoji take four or more.

The rulebook for this is called [[UTF-8]]. It covers practically every writing system people use.`,
        tune('Character', 3, 0, (i) =>
          ribbon(
            ['The letter A', 'The letter é', 'The character 語', 'A wave emoji'][i],
            ['41', 'C3 A9', 'E8 AA 9E', 'F0 9F 8C 8A'][i].split(' '),
            ['1 byte', '2 bytes', '3 bytes', '4 bytes'][i] + ', written in hexadecimal',
          ),
        ),
      ),
      page(
        'A safety net of 256',
        `Here is the neat part. If a tokenizer starts with all 256 possible bytes in its list, there is no text it can't represent. Whatever you paste in, it can fall back on bytes.

Common bytes are then merged into larger pieces, so you rarely see the fallback at work. It shows up when you feed the model something unusual, such as an ancient script or a string of rare symbols.`,
        machine('any text', 'Bytes', '0 … 255'),
      ),
    ],
    [
      page(
        'Half a character',
        `A strange little bug follows from all this. An emoji may be split over two or three tokens, and a model writes one token at a time. If the screen updates in the middle, the bytes so far do not spell anything, and you see a \`�\` for a moment.

Good chat apps hold back incomplete bytes until the rest arrive. If you ever stream model output yourself, you will need to do the same.`,
      ),
    ],
    [],
    [
      'What looks like one character on screen can take anywhere from one to four bytes, or more.',
      'Length in bytes and length in characters are different things, so a limit in one is not a limit in the other.',
    ],
    match(
      'How much space does each character take in UTF-8?',
      'A=1 byte|é=2 bytes|語=3 bytes|🌊=4 bytes',
      'Basic English letters are cheapest. The further a character sits from them, the more it tends to need.',
      'All four look like one character. Underneath, they range from one byte to four.',
    ),
    build(
      'A form field accepts exactly 10 bytes. Choose characters that fill it.',
      'A:1|z:1|é:2|ñ:2|語:3|🌊:4|🎈:4',
      10,
      ' bytes',
      'Two emoji already use eight.',
      'There are several ways to do it, and they don’t all have the same number of characters. That is why a byte limit surprises people who write in other scripts.',
    ),
  ),
  teach(
    [
      page(
        'Which letters stick together?',
        `Somebody has to decide which pieces deserve a place in the list. [[Byte pair encoding]], or BPE, leaves it to the data. It breaks some training text into single letters and asks one question: which two neighbors appear together most often?

That pair becomes a new piece. Then it asks again.`,
        note('Neighbors in “banana”', 'a n:2|n a:2|b a:1'),
      ),
      page(
        'How to count a pair',
        `Slide a window two letters wide along the word. At each stop, note the pair you see. A six-letter word has five stops.

Watch the window on *banana*. Both \`an\` and \`na\` show up twice, so they tie. Any fixed rule can settle a tie, as long as it is always the same rule. Otherwise two people training on the same text could end up with different tokenizers.`,
        tune('Window', 4, 0, (x) =>
          ribbon(
            'b a n a n a',
            'b|a|n|a|n|a',
            'Pair ' + (x + 1) + ' of 5: “' + 'banana'.slice(x, x + 2) + '”',
            [x, x + 1],
          ),
        ),
      ),
    ],
    [
      page(
        'Overlaps get tricky',
        `Take *aaa*. The window finds \`aa\` twice, at the first and second letter. But you can only join one of those pairs, because the middle *a* can't belong to both.

So counts can overlap while merges cannot. The usual approach is to join from left to right and skip anything already used. It is a small detail, and just the sort that makes two versions of the same algorithm disagree.`,
        ribbon('Join from the left', 'aa|a', 'Two overlapping pairs, one merge', [0]),
      ),
    ],
    [],
    [
      'BPE has no idea what a word means. The most frequent pair wins.',
      'A pair is found by position, and the same pair can occur more than once in a word.',
    ],
    spot(
      'The training text is “hug pug hugs bun”. Which pair of neighbors would BPE merge first?',
      'h u|u g|p u|g s|b u|u n',
      '1',
      3,
      'Count each pair across all four words.',
      'The pair u g appears three times, in hug, pug and hugs. The runner-up, h u, appears twice. Every other pair appears once.',
    ),
  ),
  teach(
    [
      page(
        'Learn once, replay forever',
        `Training a tokenizer leaves behind an ordered list of merges: first join this pair, then that one. When new text arrives, there is no more counting to do. The tokenizer starts from letters and applies the list from the top.

That keeps things predictable. The same word, treated the same way, always gives the same tokens.`,
        steps('l + o → lo|lo + w → low|e + r → er'),
      ),
      page(
        'Try it on a new word',
        `The tokenizer above learned its merges from *low*, *lower*, *newest* and *widest*. It never saw *lowest*. Raise the slider and look at what happens anyway: \`est\` was learned from *newest* and *widest*, \`low\` came from *low*, and together they cover the new word.

Type words of your own as well. Something like *zebra* finds no useful merges and stays in letters.`,
        live('tokenize'),
      ),
    ],
    [
      page(
        'Order matters',
        `A merge can only join pieces that already exist. The rule \`lo\` + \`w\` is useless until \`l\` + \`o\` has made a \`lo\`. Later merges stand on earlier ones, much like steps in a recipe.

The slider also shows a choice that designers have to make. Stop early and you get many small, flexible pieces. Go on for longer and common words become single tokens, but the list keeps growing.`,
      ),
    ],
    [
      page(
        'Why models misspell',
        `Ask a model how many *r*s are in *strawberry* and it may stumble. The reason is less mysterious than it looks. It was never shown letters. It was shown a couple of pieces, each standing for several letters at once.

It can learn spellings as facts, the way you might learn a phone number. It just can't read them off the page the way you can.`,
        machine('strawberry', 'Tokenizer', 'str|aw|berry'),
      ),
    ],
    [
      'Each merge depends on earlier ones, so the list has to be replayed in the order it was learned.',
      'The number of merges sets how coarse the pieces are.',
    ],
  ),
  teach(
    [
      page(
        'The space comes along',
        `Look closely at a list of tokens and you will find many that start with a gap. The word after a space is often stored *with* its space, so \`cat\` and \`␠cat\` are two separate entries with two IDs.

It sounds fussy, but it saves room. Most words follow a space, so tucking the space inside the word avoids spending a token on every gap.`,
        ribbon('I like my cat', 'I|␠like|␠my|␠cat', 'Four tokens, and no separate spaces', [3]),
      ),
      page(
        'Same word, different entry',
        `Capitals count as well. *Cat*, *cat* and *CAT* look like close relatives to you, yet to the tokenizer they are unrelated entries, or even different numbers of pieces.

The model has to *learn* that they mean the same thing, and it usually does, since they appear in similar places. At this stage, though, nothing links them.`,
        chips('cat|␠cat|Cat|CAT'),
      ),
    ],
    [
      page(
        'A trailing space can hurt',
        `Suppose your prompt ends with a space: *The capital of France is␠*. The model would normally continue with \`␠Paris\`, space included. You have already written the space, so that token no longer fits, and it must reach for a less familiar one.

The result is often a slightly odd answer. When a prompt misbehaves for no clear reason, a stray space at the end is worth a look.`,
        box('> The capital of France is␠|# “␠Paris” would now add a second space.'),
      ),
    ],
    [],
    [
      'A space or a capital letter is enough to turn one token into another.',
      'The space is part of the token itself, not something added between tokens later.',
    ],
    sort(
      'In this tokenizer, “cat” with no space and no capital is one entry. Which of these can use that same entry?',
      'Uses “cat”|Needs another entry',
      'cat, at the very start of a prompt>0|cat, right after a bracket (cat>0|cat, after a space>1|Cat, starting a sentence>1',
      'Check for two things: a space before it, and a capital letter.',
      'Position and brackets make no difference as long as no space comes first. A space or a capital picks out a different entry.',
    ),
  ),
  teach(
    [
      page(
        'A chat is one long text',
        `On screen you see neat bubbles. The model sees a single stream of tokens. So how does it know who said what?

[[Special tokens|special token]] mark the boundaries. They act like stage directions in a script: *user speaks*, *end of turn*, *assistant speaks*. They are entries in the token list like any other, but no ordinary typing should produce them.`,
        talk('User: Hi|Assistant: Hello! How can I help?'),
      ),
      page(
        'The same chat, flattened',
        `Here is that conversation the way a model might receive it. The layout is called a [[chat template]], and each family of models has its own.

Notice the last line. The template ends by opening the assistant's turn and leaving it empty. The model does what it always does and continues the text. Continuing that text means writing the reply.`,
        box(
          'USER|> Hi|END|ASSISTANT|> Hello! How can I help?|END|USER|> What is a token?|END|ASSISTANT|# The model writes from here.',
        ),
      ),
    ],
    [
      page(
        'Use the right template',
        `A model learned its roles from one exact layout. Send it a different one and nothing crashes. It simply gets worse: it might talk to itself, answer as the user, or forget to stop.

People who run models on their own machines meet this often. A good model that seems broken may only be missing its end-of-turn marker.`,
      ),
    ],
    [],
    [
      'Turns exist only because markers say where they begin and end. Lose a marker and two voices run together.',
      'The template hands the turn to the assistant, so continuing the text becomes answering the user.',
    ],
    spot(
      'This chat was flattened with a mistake. Tap the line that should have an END marker after it but doesn’t.',
      'USER Hi|END|ASSISTANT Hello!|USER What is 2 + 2?|END|ASSISTANT',
      '2',
      1,
      'Every finished turn should be closed before the next speaker starts.',
      'The assistant’s “Hello!” runs straight into the user’s question. The last line stays open on purpose, because that is where the reply will go.',
    ),
  ),
  teach(
    [
      page(
        'How long should the list be?',
        `The full list of tokens is the [[vocabulary]]. Make it bigger and text gets shorter, because more words fit in one piece. So why not have a million entries?

Every entry needs its own row of numbers in the embedding table. The model must also score every entry each time it writes a token. A longer list is paid for on every step.`,
        shelf('Small list, long text:3|Large list, short text:9'),
      ),
      page(
        'What the table costs',
        `The sum is simple: entries × numbers per entry. With 256 numbers per entry, 4,000 entries need about a million weights, and doubling the list doubles that.

In a very large model the table is a small part of the whole. In a small model it can swallow a big share of the budget, which is why vocabulary size is a real decision there.`,
        tune(
          'Entries (thousands)',
          16,
          4,
          (x) =>
            bars(
              'Table size',
              [(x * 256) / 1000],
              fmt((x * 256) / 1000) + ' million weights at width 256',
              'M',
              4.2,
            ),
          4,
        ),
      ),
    ],
    [
      page(
        'Each step buys less',
        `The first few thousand merges catch the pieces everyone uses. After that, each new entry is rarer than the one before and saves fewer tokens. Later entries might be long words that appear a handful of times in a whole library.

Rare entries have a second problem. The model sees them so seldom that it hardly learns what they mean. Many current models settle somewhere between about 30,000 and 250,000 entries.`,
      ),
    ],
    [],
    [
      'A larger vocabulary shortens text, but each extra entry helps less than the last.',
      'The embedding table grows in step with the vocabulary, so a weight budget sets a hard limit on it.',
    ],
    sketch(
      'The same book is tokenized with larger and larger vocabularies. Sketch how many tokens it takes.',
      '1k|4k|16k|64k|256k',
      '95321',
      ['Vocabulary size', 'Tokens in the book'],
      'Common pieces are added first. What is left for the later ones to save?',
      'The first merges save the most, because they catch the most common pieces. The curve keeps falling, but it soon flattens out.',
    ),
  ),
  teach(
    [
      page(
        'Everything shares one window',
        `A model can only take in so many tokens at once. That limit is its [[context window]]. Your question goes in it, along with the template, any instructions, any documents and the whole conversation so far.

The reply goes in it too, which is easy to forget. Every token the model writes takes up a place in the same window.`,
        budget('Template|Question|Reply', [8, 12, 12], 32, 'A tiny window of 32 tokens, all used up'),
      ),
      page(
        'Plan the reply first',
        `Fill the window to the brim with documents and the model has nowhere left to answer. It may stop halfway through a sentence.

So work backward. Decide how long the answer needs to be and set that aside. Take off the fixed parts, such as the template and the question. Whatever remains is yours to spend on evidence.`,
        steps(
          'Set aside room for the reply|Subtract the template and question|Spend the rest on documents',
        ),
      ),
    ],
    [
      page(
        'When it doesn’t fit',
        `Long chats fill the window sooner or later. Something has to go, and apps make different choices. Some drop the oldest messages, some replace them with a summary, and some search for the parts that matter now.

All of these lose something. If an assistant forgets a decision from the start of a long chat, the message may simply no longer be in the window. Stating the key point again is a perfectly good fix.`,
        machine('40 old messages', 'Summary', '1 short note'),
      ),
    ],
    [
      page(
        'From text to numbers',
        `You now know what happens before the network does any work. Text becomes bytes, bytes become pieces, and each piece becomes an ID. Along the way you have seen why a space changes a token and why a reply can run out of room.

The IDs are still only labels. Next, they become something a network can do arithmetic with.`,
        formula('text:what you typed|→|tokens:pieces|→|IDs:row numbers|→|?:next unit'),
      ),
    ],
    [
      'Prompt and reply draw on the same limit, so whatever the prompt uses is gone from the answer.',
      'Reserving the reply first tells you exactly how much evidence you can afford.',
    ],
    place(
      'The window holds 32 tokens. The template uses 8 and the question uses 12. How many can the reply have?',
      [0, 32, 12],
      ' tokens',
      'Subtract everything that is already in the window.',
      '32 − 8 − 12 leaves 12. The model does not get a fresh allowance for its answer.',
    ),
  ),
]
