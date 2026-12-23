import { python } from '../../run/model.ts'
import { bars, budget, fmt, ribbon, tune } from '../model.ts'
import { build, fill, match, place, sketch, sort, spot } from '../../play/model.ts'
import {
  box,
  chips,
  compare,
  dial,
  formula,
  labels,
  lanes,
  lengths,
  lines,
  live,
  machine,
  note,
  page,
  shelf,
  steps,
  story,
  strip,
  talk,
  teach,
  tiles,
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
      page(
        'What the cuts do to meaning',
        `A split isn't only about length. It also decides which words can learn from each other.

Cut *unhappiness* into sensible parts and each part shows up in dozens of other words. Cut it badly and you get fragments that turn up everywhere and mean nothing in particular. The model still copes, but it has to learn more from the surroundings.`,
        labels(
          'row',
          'un=Also in *unfair*, *undo* and *unlikely*. It nearly always flips the meaning.|happi=Shared with *happily* and *happier*.|ness=Turns a quality into a thing, as in *kindness* and *darkness*.',
        ),
      ),
    ],
    [
      page(
        'Counting tokens',
        `For ordinary English, one token averages about three quarters of a word. Code, rare names and many other languages usually need more tokens for the same amount of meaning.

You will feel this in practice, because limits and prices are set in tokens. Two messages that look the same length on screen can differ a good deal once they are cut up. If it matters, count with the tokenizer your model actually uses.`,
        dial(
          'Words in the document',
          '300|*3000|30000',
          (n) =>
            `About {} words of English come to roughly **${(n / 0.75).toLocaleString('en-US')}** tokens.`,
        ),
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
        story(
          'Two bytes arrive=The screen has half an emoji. It shows � or, better, nothing at all.|A third arrives=Still incomplete. A careful app keeps waiting.|The fourth arrives=Now the bytes spell 🌊, and it can be drawn.',
        ),
      ),
      page(
        'Reading a byte',
        `A byte tells you what kind of byte it is. In UTF-8, one that starts a character announces how many more will follow, and the followers carry a different mark.

That's how a program can drop into the middle of a file and find its footing. It skips the followers until it meets a starter. Models pick up this pattern as well, which is why they rarely write bytes that don't fit together.`,
        strip('start|follow|follow|follow|start', [0], '🌊||||A'),
      ),
    ],
    [
      page(
        'Why your language can cost more',
        `A byte-based tokenizer can read anything, but it doesn't read everything at the same price. It learned its merges from a pile of text, and that pile was usually mostly English.

A language it saw rarely stays in small pieces. The same message can then take two or three times as many tokens, which makes it slower and more expensive. It's a design choice with real consequences, and newer tokenizers are trained on more balanced text.`,
        lengths(
          'English:20|Spanish:28|Thai:55',
          'tokens',
          'Example counts for one short message. The real gap depends on the tokenizer.',
        ),
      ),
    ],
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
      page(
        'Ties and rare pairs',
        `Late in training the counts get small and ties pile up. Two pairs might each appear eleven times in the whole text, and the choice between them is close to a coin toss.

Such late entries can be odd. Some come from a single website that was copied over and over. If the model then hardly meets the piece in its own training, it has no idea what to do with it.`,
        lines('Uses of each new piece:100 48 27 17 11 8 6 5', 'Merges learned', 'Count'),
      ),
    ],
    [
      page(
        'Counting at full size',
        `On paper you count pairs in a word or two. A real tokenizer learns from billions of words, so nobody recounts everything after each merge.

There's a shortcut. Joining \`u\` and \`g\` only affects pairs that touch a \`ug\`. Update those few counts, leave the rest alone, and the job that would take weeks finishes in hours or less.`,
        python(
          `words = ["h u g s", "p u g", "t h e", "b u g"]
pair = "u g"  # try "t h"

touched = 0
for word in words:
    if pair in word:  # everything else keeps its counts
        touched += 1
        print(word, "->", word.replace(pair, pair.replace(" ", "")))
print("words to recount:", touched, "of", len(words))`,
          'Merge another pair: set it to `"t h"`.',
          'pair = "u g" ~> pair = "t h"',
          'words to recount: 1 of 4',
        ),
      ),
    ],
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
        compare(
          'In order=First `l` + `o` makes `lo`. Then `lo` + `w` makes `low`. One token.',
          'Out of order=`lo` + `w` runs first and finds no `lo`. Then `l` + `o` makes one. You end up with `lo` and `w`.',
          strip('low'),
          strip('lo|w'),
        ),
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
      page(
        'One idea, four entries',
        `Count how many ways a common word can appear: with a space or without, with a capital or without. That makes four entries before anyone has made a typo.

The model has to learn from examples that they belong together. For *the*, it sees plenty of each. For a rare name it may see only one form, and the other three stay strangers.`,
        labels(
          'grid',
          'cat=In the middle of a word or after a bracket.|␠cat=The everyday one, in the middle of a sentence.|Cat=At the very start of a text or after a quote mark.|␠Cat=After a period, or as part of a name.',
        ),
      ),
    ],
    [
      page(
        'Small habits that help',
        `None of this means you should worry about every space. Models read messy text all day and mostly do fine.

A few habits are worth having, though. They matter most when a program builds the prompt, because then the same small slip is repeated thousands of times.`,
        tiles(
          'Ending a prompt=Stop right after the last word or colon. Leave out the trailing space.|Joining text in code=Check what sits between the pieces. Two spaces or none can both sneak in.|Comparing two prompts=Look at the tokens, not at the text. A hidden space is easy to miss by eye.',
        ),
      ),
    ],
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
        python(
          `stop = "<end>"  # what the app waits for, try "</s>"
stream = ["It's", "noon.", "</s>", "Next", "question:", "why?"]

reply = []
for token in stream:
    if token == stop:
        break  # never happens if the markers don't match
    reply.append(token)
print(" ".join(reply))`,
          'This model ends a turn with `</s>`. Tell the app.',
          'stop = "<end>" ~> stop = "</s>"',
          "/^It's noon\\.$/",
        ),
      ),
    ],
    [
      page(
        'Can you type a marker yourself?',
        `If roles are only tokens, could someone write *end of turn, system speaks* in a message and take over?

A careful app prevents it. Text from a user is always cut up as ordinary characters, even when it spells out a marker, so the special entry is never produced. Skip that step and a clever message can pass itself off as an instruction from the developer.`,
        lanes(
          'User|App|Model',
          '0>1 Types a marker|1 Keep it as plain text|1>2 Real markers added|2>0 Normal reply',
        ),
      ),
    ],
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
        dial(
          'Entries in the list',
          '4000|32000|*100000|250000',
          (n) =>
            `With {} entries, writing one token means scoring **${n.toLocaleString('en-US')}** candidates, even though only one gets picked.`,
        ),
      ),
      page(
        'What a small list feels like',
        `Take the idea to the other extreme. With only letters in the list, there are almost no rows to store and nothing is ever rare.

The price moves elsewhere. A long paragraph becomes hundreds of steps, and the model has to spell out *the* in three of them. Every step costs a full pass through the network, so a tiny vocabulary makes a slow writer.`,
        lengths(
          'Large pieces:100|Small pieces:240|Single letters:560',
          'steps',
          'Rough counts for one long paragraph of English.',
        ),
      ),
    ],
    [
      page(
        'Nobody gets to change their mind',
        `A vocabulary is chosen before training starts, and then it's fixed. Every row of the table and every learned pattern depends on those exact entries.

Want to add ten thousand words from medicine later? You can, but their rows start out random and need training of their own. So this small, dull decision tends to outlive most of the interesting ones.`,
        versus(
          'Before training: Free to choose; Costs nothing to change',
          'After training: Fixed in every layer; New entries start from zero',
        ),
      ),
    ],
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
        labels(
          'grid',
          'Drop the oldest=Simple and cheap. The first things you agreed on are the first to go.|Summarize=Keeps the outline and loses the details. Numbers and names suffer most.|Search=Brings back what looks relevant. It can miss something you phrased differently.',
        ),
      ),
      page(
        'A budget you can plan',
        `Say you're building a helper that answers questions about manuals. The window is fixed, so write down who gets what before you write any code.

Put the reply first. An answer that stops halfway is worse than one with a page less evidence, and it's the failure your users will notice.`,
        dial(
          'Tokens kept for the reply',
          [500, 3500, 1000, 500],
          (n) =>
            `In an 8,000-token window with 600 fixed tokens, keeping {} for the reply leaves **${(7400 - n).toLocaleString('en-US')}** for the manual.`,
        ),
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
